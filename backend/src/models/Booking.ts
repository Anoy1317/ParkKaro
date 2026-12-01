/**
 * Booking model — corresponds to parkkaro-bookings table.
 */

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'DISPUTED';
export type PaymentStatus = 'PENDING' | 'PROCESSING' | 'PAID' | 'FAILED' | 'REFUNDED';

export interface Booking {
  durationHours: number;
  isFullDay?: boolean;

  listingTitle?: string;
  listingAddress?: string;
  listingArea?: string;
  latitude?: number;
  longitude?: number;
  driverName?: string;
  driverPhone?: string;
  driverIdDocumentType?: 'NID' | 'DRIVING_LICENSE';
  driverIdDocumentMasked?: string;
  vehicleNumber?: string;
  vehicleModel?: string;

  bookingId: string;
  listingId: string;
  hostId: string;
  driverId: string;
  vehicleId: string;
  startTime: string;
  endTime: string;
  
  hourlyRate?: number;
  baseAmount: number;
  platformFee: number;
  tax: number;
  totalAmount: number;
  hostEarnings: number;
  paymentStatus: PaymentStatus;
  bookingStatus: BookingStatus;
  qrData: string;
  qrVerificationCode: string;

  // Check-in / Check-out & Overtime Billing
  actualCheckInTime?: string;
  actualCheckOutTime?: string;
  checkedOutBy?: string;
  gracePeriodMinutes?: number;
  isOvertime?: boolean;
  overtimeMinutes?: number;
  billableOvertimeMinutes?: number;
  overtimeFee?: number;
  overtimePlatformFee?: number;
  overtimeHostEarnings?: number;
  overtimePaid?: boolean;
  overtimePaymentProvider?: string;
  overtimePaymentRef?: string;
  overtimeNotifiedAt?: string;

  cancellationReason?: string;
  cancelledBy?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingInput {
  listingId: string;
  vehicleId: string;
  date: string;       // YYYY-MM-DD
  isFullDay?: boolean;
  startTime?: string; // HH:mm
  endTime?: string;   // HH:mm or 24:00
}

export interface CancelBookingInput {
  reason?: string;
}

export interface DriverCheckOutInput {
  paymentMethod?: 'BKASH' | 'NAGAD' | 'SSLCOMMERZ';
  paymentRef?: string;
}

/**
 * Valid booking status transitions.
 */
export const VALID_BOOKING_TRANSITIONS: Record<BookingStatus, BookingStatus[]> = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['ACTIVE', 'CANCELLED', 'DISPUTED'],
  ACTIVE: ['COMPLETED', 'DISPUTED'],
  COMPLETED: [],
  CANCELLED: [],
  DISPUTED: ['RESOLVED' as any],
};