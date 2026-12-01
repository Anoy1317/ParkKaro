


/**
 * Payout model — corresponds to parkkaro-payouts table.
 */

export type PayoutStatus = 'PENDING' | 'PROCESSING' | 'COMPLETED' | 'FAILED';
export type PayoutMethod = 'BKASH' | 'NAGAD' | 'ROCKET' | 'BANK';

export interface Payout {
  payoutId: string;
  hostId: string;
  amount: number;
  currency: string;
  status: PayoutStatus;
  payoutMethod?: PayoutMethod;
  payoutAccount?: string; // e.g., bKash/Nagad number (+8801...) or bank account
  period: string; // e.g., '2026-09'
  bookingIds: string[];
  createdAt: string;
  updatedAt: string;
}