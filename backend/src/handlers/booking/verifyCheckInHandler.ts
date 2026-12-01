import { Request, Response, NextFunction } from 'express';
import { bookingService } from '../../services/bookingService';
import { sendSuccess } from '../../utils/response';

/**
 * POST /bookings/verify-checkin
 * Host enters the driver's Gate Verification PIN or scans/pastes QR code.
 */
export async function verifyCheckInHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const hostId = req.user!.userId;
    const userRole = req.user!.role;
    const codeOrQr = req.body.code || req.body.verificationCode || req.body.qrData || '';
    const bookingId = req.body.bookingId;

    const result = await bookingService.verifyCheckInByPinOrQr(
      hostId,
      userRole,
      codeOrQr,
      bookingId
    );
    sendSuccess(res, result);
  } catch (err) {
    next(err);
  }
}