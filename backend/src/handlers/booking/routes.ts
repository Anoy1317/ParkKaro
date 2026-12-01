import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../../middleware/auth';
import { requireRole } from '../../middleware/role';
import { validate } from '../../middleware/validation';
import {
  createBookingSchema,
  cancelBookingSchema,
  verifyQrSchema,
} from '../../validators/bookingValidator';
import {
  createBookingHandler,
  listBookingsHandler,
  getBookingHandler,
  getBookingOvertimeHandler,
  checkOutBookingHandler,
  cancelBookingHandler,
  completeBookingHandler,
  verifyQrHandler,
} from './handlers';
import { verifyCheckInHandler } from './verifyCheckInHandler';

const checkOutSchema = z.object({
  paymentMethod: z.enum(['BKASH', 'NAGAD', 'SSLCOMMERZ']).optional(),
  paymentRef: z.string().trim().max(120).optional(),
  walletNumber: z.string().trim().max(30).optional(),
});

export const bookingRouter = Router();

// POST /bookings — Create booking (DRIVER, ADMIN)
bookingRouter.post(
  '/',
  requireAuth,
  requireRole('DRIVER', 'ADMIN'),
  validate(createBookingSchema, 'body'),
  createBookingHandler
);

// GET /bookings — List user's bookings
bookingRouter.get('/', requireAuth, listBookingsHandler);

// POST /bookings/verify-checkin — Host verifies driver PIN or QR code (HOST, ADMIN)
bookingRouter.post(
  '/verify-checkin',
  requireAuth,
  requireRole('HOST', 'ADMIN'),
  verifyCheckInHandler
);

// GET /bookings/:id — Get booking details
bookingRouter.get('/:id', requireAuth, getBookingHandler);

// GET /bookings/:id/overtime — Get live overtime & extra-billing preview
bookingRouter.get('/:id/overtime', requireAuth, getBookingOvertimeHandler);

// POST /bookings/:id/checkout — Driver (or Host/Admin) check-out with overtime settlement
bookingRouter.post(
  '/:id/checkout',
  requireAuth,
  validate(checkOutSchema, 'body'),
  checkOutBookingHandler
);

// POST /bookings/:id/cancel — Cancel booking
bookingRouter.post(
  '/:id/cancel',
  requireAuth,
  validate(cancelBookingSchema, 'body'),
  cancelBookingHandler
);

// POST /bookings/:id/complete — Complete booking (HOST, ADMIN)
bookingRouter.post(
  '/:id/complete',
  requireAuth,
  requireRole('HOST', 'ADMIN'),
  completeBookingHandler
);

// POST /bookings/:id/verify-qr — Verify QR check-in by bookingId (HOST, ADMIN)
bookingRouter.post(
  '/:id/verify-qr',
  requireAuth,
  requireRole('HOST', 'ADMIN'),
  validate(verifyQrSchema, 'body'),
  verifyQrHandler
);