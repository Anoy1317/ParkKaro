import { Router, Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { authService } from '../../services/authService';
import { requireAuth } from '../../middleware/auth';
import { validate } from '../../middleware/validation';
import { sendSuccess, sendCreated } from '../../utils/response';

const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(6, 'Password must be at least 6 characters').max(128),
    phone: z
      .string()
      .regex(/^(\+?8801|01)[3-9]\d{8}$/, 'Enter a valid Bangladesh phone number (e.g. 017XXXXXXXX)')
      .optional()
      .or(z.literal('')),
    role: z.enum(['DRIVER', 'HOST']),
    idDocumentType: z.enum(['NID', 'DRIVING_LICENSE']).optional(),
    idDocumentNumber: z.string().trim().max(30).optional().or(z.literal('')),
    nidNumber: z.string().trim().max(30).optional().or(z.literal('')),
    drivingLicenseNumber: z.string().trim().max(30).optional().or(z.literal('')),
  })
  .superRefine((data, ctx) => {
    const docType =
      data.idDocumentType ||
      (data.nidNumber?.trim()
        ? 'NID'
        : data.drivingLicenseNumber?.trim()
        ? 'DRIVING_LICENSE'
        : undefined);
    const rawNum = (
      data.idDocumentNumber ||
      data.nidNumber ||
      data.drivingLicenseNumber ||
      ''
    ).trim();

    if (data.role === 'DRIVER') {
      if (!docType) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['idDocumentType'],
          message: 'Drivers must choose either NID or Driving License',
        });
        return;
      }
      if (!rawNum) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['idDocumentNumber'],
          message:
            docType === 'NID'
              ? 'Bangladesh NID number is required for drivers'
              : 'Driving License number is required for drivers',
        });
        return;
      }
    }

    if (rawNum && docType === 'NID') {
      const digitsOnly = rawNum.replace(/[\s-]/g, '');
      if (!/^(?:\d{10}|\d{13}|\d{17})$/.test(digitsOnly)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['idDocumentNumber'],
          message: 'Enter a valid 10, 13, or 17-digit Bangladesh NID number',
        });
      }
    }

    if (rawNum && docType === 'DRIVING_LICENSE') {
      const normalized = rawNum.toUpperCase().replace(/\s+/g, '');
      if (!/^[A-Z0-9-]{8,20}$/.test(normalized)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['idDocumentNumber'],
          message: 'Enter a valid Driving License number (8–20 letters/numbers)',
        });
      }
    }
  });

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const authRouter = Router();

// POST /auth/register
authRouter.post(
  '/register',
  validate(registerSchema, 'body'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await authService.register(req.body);
      sendCreated(res, result);
    } catch (err) {
      next(err);
    }
  }
);

// POST /auth/login
authRouter.post(
  '/login',
  validate(loginSchema, 'body'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await authService.login(req.body);
      sendSuccess(res, result);
    } catch (err) {
      next(err);
    }
  }
);

// POST /auth/logout
authRouter.post('/logout', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    authService.logout(authHeader.slice(7).trim());
  }
  sendSuccess(res, { message: 'Signed out successfully' });
});

// GET /auth/me
authRouter.get('/me', requireAuth, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await authService.getMe(req.user!.userId);
    sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
});