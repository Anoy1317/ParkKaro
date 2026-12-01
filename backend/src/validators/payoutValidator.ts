


import { z } from 'zod';

export const createPayoutSchema = z.object({
  period: z.string().regex(/^\d{4}-\d{2}$/, 'Period must be in YYYY-MM format').optional(),
  bookingIds: z.array(z.string()).optional(),
  payoutMethod: z.enum(['BKASH', 'NAGAD', 'ROCKET', 'BANK']).optional(),
  payoutAccount: z.string().trim().min(5).max(50).optional(),
});

