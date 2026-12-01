export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'ACTIVE'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'DISPUTED';

export type PaymentStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'PAID'
  | 'FAILED'
  | 'REFUNDED';

export interface Booking {
  bookingId: string;
  listingId: string;
  listingTitle?: string;
  listingAddress?: string;
  listingArea?: string;
  latitude?: number;
  longitude?: number;
  hostId: string;
  hostName?: string;
  driverId: string;
  driverName?: string;
  driverPhone?: string;
  driverIdDocumentType?: 'NID' | 'DRIVING_LICENSE';
  driverIdDocumentMasked?: string;
  vehicleId: string;
  vehicleNumber?: string;
  vehicleModel?: string;
  startTime: string; // ISO 8601
  endTime: string;   // ISO 8601
  durationHours: number;

  isFullDay?: boolean;

  hourlyRate?: number;
  baseAmount: number;
  platformFee: number;
  tax: number;
  totalAmount: number;
  amount?: number;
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

  cancellationReason?: string;
  cancelledBy?: string;
  cancelledAt?: string;
  refundAmount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBookingRequest {
  listingId: string;
  vehicleId: string;
  date: string;       // YYYY-MM-DD
  isFullDay?: boolean;
  startTime?: string; // HH:mm
  endTime?: string;   // HH:mm or 24:00
}

export interface BookingSummary {
  hours: number;
  ratePerHour: number;
  baseAmount: number;
  platformFee: number;
  tax: number;
  totalAmount: number;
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

export interface DriverCheckOutRequest {
  paymentMethod?: 'BKASH' | 'NAGAD' | 'SSLCOMMERZ';
  paymentRef?: string;
  walletNumber?: string;
}

export interface CheckOutResponse {
  message: string;
  booking: Booking;
  overtime: OvertimeSummary;
}