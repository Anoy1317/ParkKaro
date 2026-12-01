import { z } from 'zod';

const START_TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const END_TIME_REGEX = /^(([01]\d|2[0-3]):[0-5]\d|24:00)$/;

export const createBookingSchema = z
  .object({
    listingId: z.string().min(1, 'Listing ID is required'),
    vehicleId: z.string().min(1, 'Vehicle ID is required'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    isFullDay: z.boolean().optional(),
    startTime: z.string().regex(START_TIME_REGEX, 'Invalid start time format (HH:mm)').optional(),
    endTime: z.string().regex(END_TIME_REGEX, 'Invalid end time format (HH:mm or 24:00)').optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.isFullDay) {
      if (!data.startTime) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['startTime'],
          message: 'Start time is required unless Full Day parking is selected',
        });
      }
      if (!data.endTime) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['endTime'],
          message: 'End time is required unless Full Day parking is selected',
        });
      }
    }
  });

export const cancelBookingSchema = z.object({
  reason: z.string().max(500).optional(),
});

export const verifyQrSchema = z.object({
  verificationCode: z.string().min(1).optional(),
  qrData: z.string().optional(),
});

export type CreateBookingParams = z.infer<typeof createBookingSchema>;
export type CancelBookingParams = z.infer<typeof cancelBookingSchema>;