import { randomUUID as uuidv4 } from 'node:crypto';
import { env } from '../config/env';
import { bookingRepository } from '../repositories/bookingRepository';
import { parkingRepository } from '../repositories/parkingRepository';
import { slotLockRepository } from '../repositories/slotLockRepository';
import { notificationRepository } from '../repositories/notificationRepository';
import { paymentRepository } from '../repositories/paymentRepository';
import { userRepository } from '../repositories/userRepository';
import { vehicleRepository } from '../repositories/vehicleRepository';
import { Booking, BookingStatus, DriverCheckOutInput } from '../models/Booking';
import { SlotLock } from '../models/SlotLock';
import { CreateBookingParams, CancelBookingParams } from '../validators/bookingValidator';
import { NotFoundError, ForbiddenError, ValidationError, BookingConflictError } from '../utils/errors';
import { calculatePrice } from '../utils/pricing';
import { generateQRData } from '../utils/qr';
import { getTimeSlotsForRange, timeToSlotIndex } from '../utils/slots';

const OVERTIME_GRACE_MINUTES = 15;
const OVERTIME_BLOCK_MINUTES = 30;
const OVERTIME_RATE_MULTIPLIER = 1.5;
const PLATFORM_FEE_RATE = 0.1;

// Prevent duplicate overtime alert notifications during concurrent reads
const notifiedOvertimeBookings = new Set<string>();

export interface VerifyCheckInResult {
  verified: boolean;
  alreadyCheckedIn: boolean;
  message: string;
  booking: Booking;
}

export interface OvertimeSummary {
  bookingId: string;
  bookingStatus: BookingStatus;
  scheduledEndTime: string;
  checkedAt: string;
  gracePeriodMinutes: number;
  overtimeMultiplier: number;
  hourlyRate: number;
  isOvertime: boolean;
  inGracePeriod: boolean;
  overtimeMinutes: number;
  billableOvertimeMinutes: number;
  billableBlocks: number;
  overtimeBaseAmount: number;
  overtimePlatformFee: number;
  overtimeFee: number;
  overtimeHostEarnings: number;
  requiresExtraPayment: boolean;
  originalTotalAmount: number;
  newTotalAmount: number;
}

export interface CheckOutResult {
  message: string;
  booking: Booking;
  overtime: OvertimeSummary;
}

function maskDocumentNumber(docType?: 'NID' | 'DRIVING_LICENSE', docNum?: string): string | undefined {
  if (!docNum) return undefined;
  const trimmed = docNum.trim();
  if (trimmed.length <= 4) return `${docType === 'DRIVING_LICENSE' ? 'DL' : 'NID'} ${trimmed}`;
  const last4 = trimmed.slice(-4);
  return `${docType === 'DRIVING_LICENSE' ? 'DL' : 'NID'} ••••${last4}`;
}

/**
 * Scheduled booking start/end strings are saved as Dhaka wall-clock time with `.000Z`.
 * Parse as Asia/Dhaka (+06:00) so overtime calculations align with local Bangladesh time.
 */
function parseScheduledDhakaTimeMs(isoWallClock: string): number {
  if (!isoWallClock) return Date.now();
  if (isoWallClock.endsWith('Z')) {
    const localPart = isoWallClock.substring(0, 19); // YYYY-MM-DDTHH:mm:ss
    return Date.parse(`${localPart}+06:00`);
  }
  return Date.parse(isoWallClock);
}

/**
 * Convert a Dhaka wall-clock endTime into a valid ISO string.
 * Maps '24:00' to the next calendar day's '00:00:00.000Z' so Date parsing & duration math stay valid.
 */
function buildWallClockEndIso(dateStr: string, endTime: string): string {
  if (endTime === '24:00') {
    const nextDay = new Date(`${dateStr}T00:00:00.000Z`);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    return `${nextDay.toISOString().substring(0, 10)}T00:00:00.000Z`;
  }
  return `${dateStr}T${endTime}:00.000Z`;
}

export class BookingService {
  /**
   * Compute live or final overtime duration and extra billing for a booking.
   */
  calculateOvertime(
    booking: Booking,
    listingHourlyRate?: number,
    referenceNow: Date = new Date()
  ): OvertimeSummary {
    const hourlyRate =
      listingHourlyRate ||
      booking.hourlyRate ||
      Math.max(20, Math.round((booking.baseAmount || 0) / Math.max(1, booking.durationHours || 1)));

    const scheduledEndMs = parseScheduledDhakaTimeMs(booking.endTime);
    const nowMs = referenceNow.getTime();
    const diffMs = nowMs - scheduledEndMs;

    const overtimeMinutes = diffMs > 0 ? Math.floor(diffMs / 60000) : 0;
    const isOvertime = overtimeMinutes > 0;
    const inGracePeriod = isOvertime && overtimeMinutes <= OVERTIME_GRACE_MINUTES;
    const billableOvertimeMinutes =
      overtimeMinutes > OVERTIME_GRACE_MINUTES ? overtimeMinutes - OVERTIME_GRACE_MINUTES : 0;

    const billableBlocks =
      billableOvertimeMinutes > 0
        ? Math.ceil(billableOvertimeMinutes / OVERTIME_BLOCK_MINUTES)
        : 0;

    const halfHourOvertimeRate = hourlyRate * 0.5 * OVERTIME_RATE_MULTIPLIER;
    const overtimeBaseAmount =
      billableBlocks > 0 ? Math.ceil(billableBlocks * halfHourOvertimeRate) : 0;
    const overtimePlatformFee =
      overtimeBaseAmount > 0 ? Math.round(overtimeBaseAmount * PLATFORM_FEE_RATE) : 0;
    const overtimeFee = overtimeBaseAmount + overtimePlatformFee;
    const overtimeHostEarnings = overtimeBaseAmount;

    return {
      bookingId: booking.bookingId,
      bookingStatus: booking.bookingStatus,
      scheduledEndTime: booking.endTime,
      checkedAt: referenceNow.toISOString(),
      gracePeriodMinutes: OVERTIME_GRACE_MINUTES,
      overtimeMultiplier: OVERTIME_RATE_MULTIPLIER,
      hourlyRate,
      isOvertime,
      inGracePeriod,
      overtimeMinutes,
      billableOvertimeMinutes,
      billableBlocks,
      overtimeBaseAmount,
      overtimePlatformFee,
      overtimeFee,
      overtimeHostEarnings,
      requiresExtraPayment: overtimeFee > 0,
      originalTotalAmount: booking.totalAmount,
      newTotalAmount: booking.totalAmount + overtimeFee,
    };
  }

  /**
   * Create a new booking with strict atomic slot locking and double-booking prevention.
   */
  async createBooking(driverId: string, input: CreateBookingParams): Promise<Booking> {
    const isFullDay =
      Boolean(input.isFullDay) || (input.startTime === '00:00' && input.endTime === '24:00');
    const startTimeStr = isFullDay ? '00:00' : (input.startTime || '');
    const endTimeStr = isFullDay ? '24:00' : (input.endTime || '');

    if (!startTimeStr || !endTimeStr) {
      throw new ValidationError('Start time and end time are required');
    }

    const reqStartIdx = timeToSlotIndex(startTimeStr);
    const reqEndIdx = timeToSlotIndex(endTimeStr);

    if (reqStartIdx >= reqEndIdx) {
      throw new ValidationError('End time must be after start time');
    }

    const listing = await parkingRepository.findById(input.listingId);
    if (!listing || listing.status === 'DELETED') {
      throw new NotFoundError('Parking listing', input.listingId);
    }
    if (listing.status !== 'ACTIVE') {
      throw new ValidationError('Parking listing is currently inactive');
    }

    // Verify operating hours (default 24-hour 00:00 - 24:00)
    const dayOfWeek = this.getDayOfWeek(input.date);
    const operatingHours = (listing.availability as any)?.[dayOfWeek] || {
      open: '00:00',
      close: '24:00',
    };

    const openIdx = timeToSlotIndex(operatingHours.open || '00:00');
    const closeIdx = timeToSlotIndex(operatingHours.close || '24:00');

    if (reqStartIdx < openIdx || reqEndIdx > closeIdx) {
      throw new ValidationError(
        `Requested time is outside operating hours (${operatingHours.open} - ${operatingHours.close})`
      );
    }

    const startIso = `${input.date}T${startTimeStr}:00.000Z`;
    const endIso = buildWallClockEndIso(input.date, endTimeStr);

    const pricing = calculatePrice(listing.pricePerHour, startIso, endIso, undefined, undefined, {
      isFullDay,
      pricePerDay: listing.pricePerDay,
    });
    const hostEarnings = Math.max(0, pricing.baseAmount - pricing.platformFee);

    const bookingId = `booking_${uuidv4().replace(/-/g, '').substring(0, 12)}`;
    const timestamp = new Date().toISOString();

    const existingLocks = await slotLockRepository.getLocksForListingAndDate(
      input.listingId,
      input.date
    );
    const activeLocks = existingLocks.filter((l) => l.status === 'BOOKED');
    const requestedSlots = getTimeSlotsForRange(input.date, startTimeStr, endTimeStr);

    let assignedSpaceIndex = -1;
    for (let s = 1; s <= listing.capacity; s++) {
      const spaceSuffix = `#space${s}`;
      const hasConflict = requestedSlots.some((slot) => {
        const fullKey = `${slot.slotKey}${spaceSuffix}`;
        return activeLocks.some((l) => l.slotKey === fullKey || l.slotKey === slot.slotKey);
      });

      if (!hasConflict) {
        assignedSpaceIndex = s;
        break;
      }
    }

    if (assignedSpaceIndex === -1) {
      throw new BookingConflictError('The requested time slot is no longer available');
    }

    const locksToAcquire: SlotLock[] = requestedSlots.map((slot) => ({
      listingId: input.listingId,
      slotKey: `${slot.slotKey}#space${assignedSpaceIndex}`,
      bookingId,
      driverId,
      startTime: startIso,
      endTime: endIso,
      status: 'BOOKED',
      createdAt: timestamp,
    }));

    const acquired = await slotLockRepository.acquireLocks(locksToAcquire);
    if (!acquired) {
      throw new BookingConflictError('The requested time slot is no longer available');
    }

    const qrResult = generateQRData({
      bookingId,
      listingId: input.listingId,
      driverId,
      startTime: startIso,
      endTime: endIso,
    });

    const [driver, driverVehicles] = await Promise.all([
      userRepository.findById(driverId),
      vehicleRepository.findByUserId(driverId),
    ]);
    const matchedVehicle = driverVehicles.find((v) => v.vehicleId === input.vehicleId);

    const docType =
      driver?.idDocumentType ||
      (driver?.nidNumber ? 'NID' : driver?.drivingLicenseNumber ? 'DRIVING_LICENSE' : undefined);
    const docNum = driver?.idDocumentNumber || driver?.nidNumber || driver?.drivingLicenseNumber;

    const newBooking: Booking = {
      bookingId,
      listingId: input.listingId,
      listingTitle: listing.title,
      listingAddress: `${listing.address}, ${listing.area}, ${listing.city}`,
      listingArea: listing.area,
      latitude: listing.latitude,
      longitude: listing.longitude,
      hostId: listing.hostId,
      driverId,
      driverName: driver?.name || 'Registered Driver',
      driverPhone: driver?.phone || '',
      driverIdDocumentType: docType,
      driverIdDocumentMasked: maskDocumentNumber(docType, docNum),
      vehicleId: input.vehicleId,
      vehicleNumber: matchedVehicle?.vehicleNumber || '',
      vehicleModel: matchedVehicle ? `${matchedVehicle.make} ${matchedVehicle.model}`.trim() : '',
      startTime: startIso,
      endTime: endIso,
      durationHours: pricing.durationHours,
      isFullDay,
      hourlyRate: listing.pricePerHour,
      gracePeriodMinutes: OVERTIME_GRACE_MINUTES,
      baseAmount: pricing.baseAmount,
      platformFee: pricing.platformFee,
      tax: pricing.tax,
      totalAmount: pricing.totalAmount,
      hostEarnings,
      paymentStatus: 'PENDING',
      bookingStatus: 'CONFIRMED',
      qrData: qrResult.encoded,
      qrVerificationCode: qrResult.payload.verificationCode,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    await bookingRepository.create(newBooking);

    const paymentId = `pay_${uuidv4().replace(/-/g, '').substring(0, 12)}`;
    await paymentRepository.create({
      paymentId,
      bookingId,
      userId: driverId,
      amount: pricing.totalAmount,
      currency: env.defaultCurrency,
      status: 'PENDING',
      provider: env.paymentProvider,
      createdAt: timestamp,
      updatedAt: timestamp,
    });

    const timeLabel = isFullDay ? 'Full Day (24h)' : `${startTimeStr} - ${endTimeStr}`;

    await Promise.all([
      notificationRepository.create({
        userId: driverId,
        type: 'BOOKING_CONFIRMED',
        title: 'Booking Confirmed!',
        message: `Your parking reservation at ${listing.title} on ${input.date} (${timeLabel}) is confirmed.`,
        data: { bookingId, listingId: input.listingId },
      }),
      notificationRepository.create({
        userId: listing.hostId,
        type: 'NEW_HOST_BOOKING',
        title: 'New Booking Received',
        message: `${driver?.name || 'A driver'} (${matchedVehicle?.vehicleNumber || 'Vehicle'}) reserved ${listing.title} for ${input.date} (${timeLabel}).`,
        data: { bookingId, listingId: input.listingId },
      }),
    ]);

    return newBooking;
  }

  /**
   * Get a booking by ID with ownership/access control.
   */
  async getBookingById(bookingId: string, userId: string, userRole: string): Promise<Booking> {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) {
      throw new NotFoundError('Booking', bookingId);
    }

    if (booking.driverId !== userId && booking.hostId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenError('You do not have permission to view this booking');
    }

    const [enriched] = await this.enrichBookings([booking], userRole === 'HOST' && booking.driverId !== userId);
    return enriched;
  }

  /**
   * Get live overtime breakdown for a booking prior to check-out.
   */
  async getOvertimeSummary(
    bookingId: string,
    userId: string,
    userRole: string
  ): Promise<OvertimeSummary> {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) {
      throw new NotFoundError('Booking', bookingId);
    }

    if (booking.driverId !== userId && booking.hostId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenError('You do not have permission to view overtime details for this booking');
    }

    const listing = await parkingRepository.findById(booking.listingId);
    const refDate =
      booking.bookingStatus === 'COMPLETED' && booking.actualCheckOutTime
        ? new Date(booking.actualCheckOutTime)
        : new Date();

    return this.calculateOvertime(booking, listing?.pricePerHour, refDate);
  }

  /**
   * List bookings for the authenticated user (driver or host).
   */
  async listUserBookings(
    userId: string,
    userRole: string,
    status?: BookingStatus,
    limit = 20
  ): Promise<{ items: Booking[]; pagination: { count: number; limit: number; nextToken: null } }> {
    let bookings: Booking[] = [];

    if (userRole === 'HOST') {
      bookings = await bookingRepository.findByHostId(userId);
    } else {
      bookings = await bookingRepository.findByDriverId(userId);
    }

    if (status) {
      bookings = bookings.filter((b) => b.bookingStatus === status);
    }

    bookings.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const paginated = bookings.slice(0, limit);
    const enriched = await this.enrichBookings(paginated, userRole === 'HOST');

    return {
      items: enriched,
      pagination: {
        count: enriched.length,
        limit,
        nextToken: null,
      },
    };
  }

  /**
   * Driver (or Host/Admin) Check-Out from an ACTIVE booking.
   * Automatically calculates overtime charges and requires payment settlement if overtime > 0.
   */
  async checkOutBooking(
    bookingId: string,
    userId: string,
    userRole: string,
    input?: DriverCheckOutInput
  ): Promise<CheckOutResult> {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) {
      throw new NotFoundError('Booking', bookingId);
    }

    const isDriver = booking.driverId === userId;
    const isHost = booking.hostId === userId;
    if (!isDriver && !isHost && userRole !== 'ADMIN') {
      throw new ForbiddenError('You do not have permission to check out this booking');
    }

    if (booking.bookingStatus !== 'ACTIVE') {
      throw new ValidationError(
        `Only ACTIVE bookings can be checked out (current status: ${booking.bookingStatus})`
      );
    }

    const listing = await parkingRepository.findById(booking.listingId);
    const now = new Date();
    const nowIso = now.toISOString();
    const overtime = this.calculateOvertime(booking, listing?.pricePerHour, now);

    const paymentMethod = input?.paymentMethod;
    if (overtime.requiresExtraPayment && isDriver && !paymentMethod) {
      throw new ValidationError(
        `Overtime charge of ৳${overtime.overtimeFee} (${overtime.overtimeMinutes} min over schedule) must be settled before checkout. Select bKash, Nagad, or Card.`
      );
    }

    const overtimePaid = overtime.requiresExtraPayment ? Boolean(paymentMethod) : true;
    const overtimePaymentRef =
      overtime.requiresExtraPayment && paymentMethod
        ? input?.paymentRef || `${paymentMethod.toLowerCase()}_overtime_${Date.now()}`
        : undefined;

    // Record overtime sandbox payment transaction when settled
    if (overtime.requiresExtraPayment && paymentMethod) {
      const overtimePaymentId = `pay_ot_${uuidv4().replace(/-/g, '').substring(0, 10)}`;
      await paymentRepository.create({
        paymentId: overtimePaymentId,
        bookingId,
        userId: booking.driverId,
        amount: overtime.overtimeFee,
        currency: env.defaultCurrency,
        status: 'PAID',
        provider: paymentMethod as any,
        createdAt: nowIso,
        updatedAt: nowIso,
      });
    }

    // Release reserved slot locks for this booking
    await this.releaseBookingSlotLocks(booking);

    const updatedBooking = await bookingRepository.updateFields(bookingId, {
      bookingStatus: 'COMPLETED',
      actualCheckOutTime: nowIso,
      checkedOutBy: userId,
      hourlyRate: overtime.hourlyRate,
      gracePeriodMinutes: overtime.gracePeriodMinutes,
      isOvertime: overtime.isOvertime,
      overtimeMinutes: overtime.overtimeMinutes,
      billableOvertimeMinutes: overtime.billableOvertimeMinutes,
      overtimeFee: overtime.overtimeFee,
      overtimePlatformFee: overtime.overtimePlatformFee,
      overtimeHostEarnings: overtime.overtimeHostEarnings,
      overtimePaid,
      overtimePaymentProvider: paymentMethod,
      overtimePaymentRef,
      platformFee: booking.platformFee + overtime.overtimePlatformFee,
      totalAmount: booking.totalAmount + overtime.overtimeFee,
      hostEarnings: booking.hostEarnings + overtime.overtimeHostEarnings,
    });

    if (!updatedBooking) {
      throw new NotFoundError('Booking', bookingId);
    }

    const spotName = booking.listingTitle || listing?.title || 'the parking bay';

    try {
      await Promise.all([
        notificationRepository.create({
          userId: booking.driverId,
          type: 'REVIEW_REMINDER',
          title: overtime.requiresExtraPayment
            ? 'Checked Out & Overtime Settled'
            : 'Checked Out Successfully',
          message: overtime.requiresExtraPayment
            ? `You checked out from ${spotName}. Overtime charge of ৳${overtime.overtimeFee} (${overtime.overtimeMinutes} min extra) was settled via ${paymentMethod || 'sandbox'}.`
            : `You checked out on time from ${spotName}. Thank you for using ParkKaro!`,
          data: { bookingId, listingId: booking.listingId },
        }),
        notificationRepository.create({
          userId: booking.hostId,
          type: 'BOOKING_CONFIRMED',
          title: 'Driver Checked Out',
          message: overtime.requiresExtraPayment
            ? `${booking.driverName || 'Driver'} checked out from ${spotName} (${overtime.overtimeMinutes} min overtime). Extra host earnings of ৳${overtime.overtimeHostEarnings} credited.`
            : `${booking.driverName || 'Driver'} has checked out from ${spotName}. Your parking bay is now free.`,
          data: { bookingId, listingId: booking.listingId },
        }),
      ]);
    } catch {
      // Non-critical notification failure
    }

    const [enriched] = await this.enrichBookings([updatedBooking], userRole === 'HOST' && !isDriver);

    return {
      message: overtime.requiresExtraPayment
        ? `Checked out successfully! Extra overtime fee of ৳${overtime.overtimeFee} settled.`
        : 'Checked out successfully! Your parking session is now completed.',
      booking: enriched,
      overtime,
    };
  }

  /**
   * Cancel a booking, release reserved slot locks, and update statuses.
   */
  async cancelBooking(
    bookingId: string,
    userId: string,
    userRole: string,
    input?: CancelBookingParams
  ): Promise<{
    bookingId: string;
    bookingStatus: string;
    paymentStatus: string;
    cancellationReason?: string;
    cancelledBy: string;
    cancelledAt: string;
    refundAmount: number;
  }> {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) {
      throw new NotFoundError('Booking', bookingId);
    }

    if (booking.driverId !== userId && booking.hostId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenError('You do not have permission to cancel this booking');
    }

    if (booking.bookingStatus === 'CANCELLED' || booking.bookingStatus === 'COMPLETED') {
      throw new ValidationError(`Cannot cancel a booking in ${booking.bookingStatus} status`);
    }

    const timestamp = new Date().toISOString();
    const reason = input?.reason || 'Cancelled by user';

    await this.releaseBookingSlotLocks(booking);

    await bookingRepository.updateStatus(bookingId, 'CANCELLED', {
      reason,
      cancelledBy: userId,
      cancelledAt: timestamp,
    });

    await bookingRepository.updatePaymentStatus(bookingId, 'REFUNDED');

    const targetUserId = userId === booking.driverId ? booking.hostId : booking.driverId;
    await notificationRepository.create({
      userId: targetUserId,
      type: 'BOOKING_CANCELLED',
      title: 'Booking Cancelled',
      message: `Booking ${bookingId} was cancelled. Reason: ${reason}`,
      data: { bookingId },
    });

    return {
      bookingId,
      bookingStatus: 'CANCELLED',
      paymentStatus: 'REFUNDED',
      cancellationReason: reason,
      cancelledBy: userId,
      cancelledAt: timestamp,
      refundAmount: booking.totalAmount,
    };
  }

  /**
   * Complete a booking (Host check-out). Also records any accrued overtime billing.
   */
  async completeBooking(bookingId: string, userId: string, userRole: string): Promise<Booking> {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) {
      throw new NotFoundError('Booking', bookingId);
    }

    if (booking.hostId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenError('Only the host or admin can complete this booking');
    }

    const listing = await parkingRepository.findById(booking.listingId);
    const now = new Date();
    const nowIso = now.toISOString();
    const overtime = this.calculateOvertime(booking, listing?.pricePerHour, now);

    await this.releaseBookingSlotLocks(booking);

    const updated = await bookingRepository.updateFields(bookingId, {
      bookingStatus: 'COMPLETED',
      actualCheckOutTime: nowIso,
      checkedOutBy: userId,
      hourlyRate: overtime.hourlyRate,
      gracePeriodMinutes: overtime.gracePeriodMinutes,
      isOvertime: overtime.isOvertime,
      overtimeMinutes: overtime.overtimeMinutes,
      billableOvertimeMinutes: overtime.billableOvertimeMinutes,
      overtimeFee: overtime.overtimeFee,
      overtimePlatformFee: overtime.overtimePlatformFee,
      overtimeHostEarnings: overtime.overtimeHostEarnings,
      overtimePaid: !overtime.requiresExtraPayment,
      platformFee: booking.platformFee + overtime.overtimePlatformFee,
      totalAmount: booking.totalAmount + overtime.overtimeFee,
      hostEarnings: booking.hostEarnings + overtime.overtimeHostEarnings,
    });

    if (!updated) {
      throw new NotFoundError('Booking', bookingId);
    }

    try {
      await notificationRepository.create({
        userId: booking.driverId,
        type: 'REVIEW_REMINDER',
        title: overtime.requiresExtraPayment
          ? 'Session Completed — Overtime Fee Billed'
          : 'Booking Completed',
        message: overtime.requiresExtraPayment
          ? `Your parking session at ${booking.listingTitle || booking.listingId} ended with ${overtime.overtimeMinutes} min overtime. Extra fee billed: ৳${overtime.overtimeFee}.`
          : `Your parking session at ${booking.listingTitle || booking.listingId} is completed. Please leave a review!`,
        data: { bookingId, listingId: booking.listingId },
      });
    } catch {
      // Non-critical
    }

    const [enriched] = await this.enrichBookings([updated], userRole === 'HOST');
    return enriched;
  }

  /**
   * Verify QR access on a specific bookingId and activate booking.
   */
  async verifyQr(
    bookingId: string,
    userId: string,
    userRole: string,
    verificationCode?: string
  ): Promise<Booking> {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) {
      throw new NotFoundError('Booking', bookingId);
    }

    if (booking.hostId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenError('Only the host or admin can verify QR codes for this space');
    }

    if (!verificationCode) {
      throw new ValidationError('Gate verification PIN is required');
    }

    if (verificationCode.trim().toUpperCase() !== (booking.qrVerificationCode || '').trim().toUpperCase()) {
      throw new ValidationError('Invalid Gate Verification PIN — does not match this reservation');
    }

    if (booking.bookingStatus === 'CANCELLED' || booking.bookingStatus === 'COMPLETED') {
      throw new ValidationError(`Booking cannot be checked in because it is ${booking.bookingStatus}`);
    }

    const updated = await bookingRepository.updateFields(bookingId, {
      bookingStatus: 'ACTIVE',
      actualCheckInTime: booking.actualCheckInTime || new Date().toISOString(),
    });
    if (!updated) {
      throw new NotFoundError('Booking', bookingId);
    }

    const [enriched] = await this.enrichBookings([updated], false);
    return enriched;
  }

  /**
   * Host Gate Check-In: verifies a driver's Gate PIN or scanned QR payload
   * against the host's bookings, confirms ownership, and transitions CONFIRMED -> ACTIVE.
   */
  async verifyCheckInByPinOrQr(
    hostId: string,
    userRole: string,
    codeOrQr: string,
    bookingId?: string
  ): Promise<VerifyCheckInResult> {
    const raw = (codeOrQr || '').trim();
    if (!raw) {
      throw new ValidationError('Please enter the driver PIN or scan/paste the QR code');
    }

    let parsedBookingId = bookingId?.trim();
    let parsedPin = raw.toUpperCase();

    if (raw.startsWith('PARKKARO-AUTH:')) {
      const parts = raw.split(':');
      if (parts[1]) parsedBookingId = parts[1];
    } else if (raw.length > 16) {
      try {
        const decodedStr = Buffer.from(raw, 'base64').toString('utf8');
        const decodedJson = JSON.parse(decodedStr);
        if (decodedJson?.bookingId) parsedBookingId = decodedJson.bookingId;
        if (decodedJson?.verificationCode) parsedPin = String(decodedJson.verificationCode).toUpperCase();
      } catch {
        // Not base64 JSON — treat as direct PIN or raw qrData string
      }
    }

    let matchedBooking: Booking | null = null;

    if (parsedBookingId) {
      const candidate = await bookingRepository.findById(parsedBookingId);
      if (candidate) {
        if (candidate.hostId !== hostId && userRole !== 'ADMIN') {
          throw new ForbiddenError('This reservation belongs to a different host');
        }
        const pinMatches =
          (candidate.qrVerificationCode || '').trim().toUpperCase() === parsedPin;
        const qrMatches = candidate.qrData === raw;
        if (pinMatches || qrMatches) {
          matchedBooking = candidate;
        }
      }
    } else {
      const hostBookings = await bookingRepository.findByHostId(hostId);
      matchedBooking =
        hostBookings.find(
          (b) =>
            (b.qrVerificationCode || '').trim().toUpperCase() === parsedPin ||
            b.qrData === raw
        ) || null;
    }

    if (!matchedBooking) {
      throw new ValidationError('No matching reservation found for this PIN / QR code');
    }

    if (matchedBooking.bookingStatus === 'CANCELLED') {
      throw new ValidationError('This reservation was CANCELLED and is no longer valid');
    }

    if (matchedBooking.bookingStatus === 'COMPLETED') {
      throw new ValidationError('This reservation has already been COMPLETED');
    }

    const alreadyCheckedIn = matchedBooking.bookingStatus === 'ACTIVE';
    const finalBooking = alreadyCheckedIn
      ? matchedBooking
      : (await bookingRepository.updateFields(matchedBooking.bookingId, {
          bookingStatus: 'ACTIVE',
          actualCheckInTime: matchedBooking.actualCheckInTime || new Date().toISOString(),
        })) || matchedBooking;

    if (!alreadyCheckedIn) {
      try {
        await notificationRepository.create({
          userId: finalBooking.driverId,
          type: 'BOOKING_CONFIRMED',
          title: 'Checked In Successfully!',
          message: `Your host verified your PIN at ${finalBooking.listingTitle || 'the parking bay'}. Your session is now ACTIVE.`,
          data: { bookingId: finalBooking.bookingId, listingId: finalBooking.listingId },
        });
      } catch {
        // Non-critical
      }
    }

    const [enriched] = await this.enrichBookings([finalBooking], false);

    return {
      verified: true,
      alreadyCheckedIn,
      message: alreadyCheckedIn
        ? 'Verified! This driver is already checked in (ACTIVE).'
        : 'PIN verified! Driver has been checked in and session is now ACTIVE.',
      booking: enriched,
    };
  }

  /**
   * Enrich bookings with listing, driver, vehicle, ID badge, and live overtime status.
   * Triggers a one-time overtime alert notification when an ACTIVE booking exceeds scheduled endTime.
   */
  async enrichBookings(bookings: Booking[], maskSecretsForHost = false): Promise<Booking[]> {
    if (bookings.length === 0) return [];

    const uniqueListingIds = [...new Set(bookings.map((b) => b.listingId))];
    const uniqueDriverIds = [...new Set(bookings.map((b) => b.driverId))];

    const [listingEntries, driverEntries, vehicleEntries] = await Promise.all([
      Promise.all(uniqueListingIds.map(async (id) => [id, await parkingRepository.findById(id)] as const)),
      Promise.all(uniqueDriverIds.map(async (id) => [id, await userRepository.findById(id)] as const)),
      Promise.all(uniqueDriverIds.map(async (id) => [id, await vehicleRepository.findByUserId(id)] as const)),
    ]);

    const listingMap = new Map(listingEntries);
    const driverMap = new Map(driverEntries);
    const vehicleMap = new Map(vehicleEntries);

    const now = new Date();
    const overtimeAlertTasks: Promise<void>[] = [];

    const enrichedList = bookings.map((b) => {
      const listing = listingMap.get(b.listingId);
      const driver = driverMap.get(b.driverId);
      const vehicles = vehicleMap.get(b.driverId) || [];
      const vehicle = vehicles.find((v) => v.vehicleId === b.vehicleId);

      const docType =
        b.driverIdDocumentType ||
        driver?.idDocumentType ||
        (driver?.nidNumber ? 'NID' : driver?.drivingLicenseNumber ? 'DRIVING_LICENSE' : undefined);
      const docNum = driver?.idDocumentNumber || driver?.nidNumber || driver?.drivingLicenseNumber;

      let liveOvertimeFields: Partial<Booking> = {};
      if (b.bookingStatus === 'ACTIVE') {
        const ot = this.calculateOvertime(b, listing?.pricePerHour, now);
        liveOvertimeFields = {
          hourlyRate: ot.hourlyRate,
          gracePeriodMinutes: ot.gracePeriodMinutes,
          isOvertime: ot.isOvertime,
          overtimeMinutes: ot.overtimeMinutes,
          billableOvertimeMinutes: ot.billableOvertimeMinutes,
          overtimeFee: ot.overtimeFee,
          overtimePlatformFee: ot.overtimePlatformFee,
          overtimeHostEarnings: ot.overtimeHostEarnings,
        };

        // Measure: auto-notify both Driver and Host once overtime begins
        if (
          ot.isOvertime &&
          !b.overtimeNotifiedAt &&
          !notifiedOvertimeBookings.has(b.bookingId)
        ) {
          notifiedOvertimeBookings.add(b.bookingId);
          const spotTitle = b.listingTitle || listing?.title || 'your parking bay';
          overtimeAlertTasks.push(
            this.dispatchOvertimeAlerts(b, spotTitle, ot).catch(() => {
              // Non-critical
            })
          );
        }
      }

      const enriched: Booking = {
        ...b,
        ...liveOvertimeFields,
        listingTitle: b.listingTitle || listing?.title,
        listingAddress:
          b.listingAddress ||
          (listing ? `${listing.address}, ${listing.area}, ${listing.city}` : undefined),
        listingArea: b.listingArea || listing?.area,
        latitude: b.latitude ?? listing?.latitude,
        longitude: b.longitude ?? listing?.longitude,
        driverName: b.driverName || driver?.name || 'Registered Driver',
        driverPhone: b.driverPhone || driver?.phone || '',
        driverIdDocumentType: docType,
        driverIdDocumentMasked: b.driverIdDocumentMasked || maskDocumentNumber(docType, docNum),
        vehicleNumber: b.vehicleNumber || vehicle?.vehicleNumber || '',
        vehicleModel:
          b.vehicleModel || (vehicle ? `${vehicle.make} ${vehicle.model}`.trim() : ''),
      };

      if (maskSecretsForHost) {
        return {
          ...enriched,
          qrData: '',
          qrVerificationCode: '',
        };
      }

      return enriched;
    });

    if (overtimeAlertTasks.length > 0) {
      await Promise.all(overtimeAlertTasks);
    }

    return enrichedList;
  }

  private async dispatchOvertimeAlerts(
    booking: Booking,
    spotTitle: string,
    overtime: OvertimeSummary
  ): Promise<void> {
    const notifiedAt = new Date().toISOString();
    await bookingRepository.updateFields(booking.bookingId, {
      overtimeNotifiedAt: notifiedAt,
    });

    await Promise.all([
      notificationRepository.create({
        userId: booking.driverId,
        type: 'BOOKING_CONFIRMED',
        title: 'Overtime Warning — Please Check Out',
        message: overtime.requiresExtraPayment
          ? `You are ${overtime.overtimeMinutes} min past your scheduled end time at ${spotTitle}. Extra fee of ৳${overtime.overtimeFee} (1.5× rate) is accruing. Please check out from Driver Hub.`
          : `Your session at ${spotTitle} just passed its scheduled end time (${overtime.overtimeMinutes} min). Check out within the ${overtime.gracePeriodMinutes}-min grace period to avoid 1.5× overtime fees.`,
        data: { bookingId: booking.bookingId, listingId: booking.listingId },
      }),
      notificationRepository.create({
        userId: booking.hostId,
        type: 'NEW_HOST_BOOKING',
        title: 'Driver Overtime Alert',
        message: `${booking.driverName || 'Driver'} (${booking.vehicleNumber || 'Vehicle'}) at ${spotTitle} is ${overtime.overtimeMinutes} min past scheduled checkout. Overtime billing (1.5× rate) is active.`,
        data: { bookingId: booking.bookingId, listingId: booking.listingId },
      }),
    ]);
  }

  private async releaseBookingSlotLocks(booking: Booking): Promise<void> {
    const startDate = booking.startTime.substring(0, 10);
    const endDate = booking.endTime.substring(0, 10);
    const startHourMin = booking.startTime.substring(11, 16);
    const rawEndHourMin = booking.endTime.substring(11, 16);
    const endHourMin =
      booking.isFullDay || (endDate !== startDate && rawEndHourMin === '00:00')
        ? '24:00'
        : rawEndHourMin;

    const slots = getTimeSlotsForRange(startDate, startHourMin, endHourMin);
    const slotKeysToRelease: string[] = [];

    const existingLocks = await slotLockRepository.getLocksForListingAndDate(
      booking.listingId,
      startDate
    );
    for (const lock of existingLocks) {
      if (lock.bookingId === booking.bookingId) {
        slotKeysToRelease.push(lock.slotKey);
      }
    }
    if (slotKeysToRelease.length === 0) {
      slotKeysToRelease.push(...slots.map((s) => s.slotKey));
    }

    if (slotKeysToRelease.length > 0) {
      await slotLockRepository.releaseLocks(booking.listingId, slotKeysToRelease);
    }
  }

  private getDayOfWeek(dateStr: string): string {
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const d = new Date(`${dateStr}T00:00:00.000Z`);
    return days[d.getUTCDay()];
  }
}

export const bookingService = new BookingService();