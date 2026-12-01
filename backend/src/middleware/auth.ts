import { Request, Response, NextFunction } from 'express';
import { UnauthorizedError } from '../utils/errors';
import { authService } from '../services/authService';
import { env } from '../config/env';

/**
 * Authenticated user attached to the request.
 */
export interface AuthenticatedUser {
  userId: string;
  email: string;
  name: string;
  role: 'DRIVER' | 'HOST' | 'ADMIN';
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

/**
 * Extract authenticated user from the Authorization Bearer JWT.
 */
export async function getAuthenticatedUser(req: Request): Promise<AuthenticatedUser | null> {
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const payload = authService.verifyToken(token);
    if (payload) {
      return {
        userId: payload.userId,
        email: payload.email,
        name: payload.name,
        role: payload.role,
      };
    }
    return null;
  }

  // Allow demo headers only in automated test suites
  if (env.nodeEnv === 'test') {
    return getDemoUser(req);
  }

  return null;
}

function getDemoUser(req: Request): AuthenticatedUser | null {
  const userId = req.headers['x-demo-user-id'] as string;
  const role = req.headers['x-demo-role'] as string;

  if (!userId || !role) {
    return null;
  }

  return {
    userId,
    email: (req.headers['x-demo-email'] as string) || `${userId}@demo.parkkaro.com`,
    name: (req.headers['x-demo-name'] as string) || `Demo User ${userId}`,
    role: role.toUpperCase() as 'DRIVER' | 'HOST' | 'ADMIN',
  };
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  getAuthenticatedUser(req)
    .then((user) => {
      if (!user) {
        throw new UnauthorizedError('Authentication required. Please sign in.');
      }
      req.user = user;
      next();
    })
    .catch(next);
}

export function optionalAuth(req: Request, res: Response, next: NextFunction): void {
  getAuthenticatedUser(req)
    .then((user) => {
      if (user) {
        req.user = user;
      }
      next();
    })
    .catch(next);
}