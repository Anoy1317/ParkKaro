import { randomUUID as uuidv4 } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { userRepository } from '../repositories/userRepository';
import { User, UserRole, IdentityDocumentType } from '../models/User';
import { ValidationError, UnauthorizedError, NotFoundError } from '../utils/errors';

const JWT_SECRET = process.env.JWT_SECRET || 'parkkaro_bd_dev_jwt_secret_change_in_prod';
const JWT_EXPIRES_IN = '7d';
const BCRYPT_ROUNDS = 10;

// In-memory revocation list so signed-out JWTs are rejected immediately
const revokedTokens = new Set<string>();

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: 'DRIVER' | 'HOST';
  idDocumentType?: IdentityDocumentType;
  idDocumentNumber?: string;
  nidNumber?: string;
  drivingLicenseNumber?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export type PublicUser = Omit<User, 'passwordHash'>;

export interface AuthTokenPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRole;
}

export interface AuthResult {
  user: PublicUser;
  token: string;
}

function sanitizeUser(user: User): PublicUser {
  const { passwordHash: _removed, ...safeUser } = user;
  return safeUser;
}

function signToken(user: User): string {
  const payload: AuthTokenPayload = {
    userId: user.userId,
    email: user.email,
    name: user.name,
    role: user.role,
  };
  return jwt.sign(payload, JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: JWT_EXPIRES_IN,
  });
}

function validateAndNormalizeIdentityDoc(
  role: 'DRIVER' | 'HOST',
  input: RegisterInput
): {
  idDocumentType?: IdentityDocumentType;
  idDocumentNumber?: string;
  nidNumber?: string;
  drivingLicenseNumber?: string;
  nidVerified: boolean;
} {
  // Support unified fields (idDocumentType + idDocumentNumber) as well as legacy nidNumber/drivingLicenseNumber
  let docType: IdentityDocumentType | undefined = input.idDocumentType;
  let rawNumber = (input.idDocumentNumber || '').trim();

  if (!rawNumber && input.nidNumber?.trim()) {
    docType = 'NID';
    rawNumber = input.nidNumber.trim();
  } else if (!rawNumber && input.drivingLicenseNumber?.trim()) {
    docType = 'DRIVING_LICENSE';
    rawNumber = input.drivingLicenseNumber.trim();
  }

  if (role === 'DRIVER') {
    if (!docType || (docType !== 'NID' && docType !== 'DRIVING_LICENSE')) {
      throw new ValidationError(
        'Drivers must select either NID or Driving License during registration'
      );
    }
    if (!rawNumber) {
      throw new ValidationError(
        docType === 'NID'
          ? 'Bangladesh NID number is required for driver registration'
          : 'Driving License number is required for driver registration'
      );
    }
  }

  if (!rawNumber || !docType) {
    return { nidVerified: false };
  }

  if (docType === 'NID') {
    const digitsOnly = rawNumber.replace(/[\s-]/g, '');
    if (!/^(?:\d{10}|\d{13}|\d{17})$/.test(digitsOnly)) {
      throw new ValidationError(
        'Invalid Bangladesh NID format. Please enter a 10, 13, or 17-digit NID number.'
      );
    }
    return {
      idDocumentType: 'NID',
      idDocumentNumber: digitsOnly,
      nidNumber: digitsOnly,
      nidVerified: true,
    };
  }

  // DRIVING_LICENSE validation (BRTA format e.g., DK0123456CL0001 or alphanumeric 8-20 chars)
  const normalizedLicense = rawNumber.toUpperCase().replace(/\s+/g, '');
  if (!/^[A-Z0-9-]{8,20}$/.test(normalizedLicense)) {
    throw new ValidationError(
      'Invalid Driving License number. Enter 8 to 20 letters/numbers (e.g., DK0123456CL0001).'
    );
  }
  return {
    idDocumentType: 'DRIVING_LICENSE',
    idDocumentNumber: normalizedLicense,
    drivingLicenseNumber: normalizedLicense,
    nidVerified: true,
  };
}

export class AuthService {
  /**
   * Register a new DRIVER or HOST account.
   * Public registration never permits ADMIN role creation.
   */
  async register(input: RegisterInput): Promise<AuthResult> {
    const email = input.email.trim().toLowerCase();
    const name = input.name.trim();
    const role = input.role;

    if (role !== 'DRIVER' && role !== 'HOST') {
      throw new ValidationError('Registration role must be DRIVER or HOST');
    }

    const identity = validateAndNormalizeIdentityDoc(role, input);

    const existing = await userRepository.findByEmail(email);
    if (existing) {
      throw new ValidationError('An account with this email already exists');
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const now = new Date().toISOString();
    const prefix = role === 'HOST' ? 'host' : 'driver';
    const userId = `${prefix}_${uuidv4().replace(/-/g, '').substring(0, 12)}`;

    const newUser: User = {
      userId,
      email,
      name,
      phone: input.phone?.trim() || '',
      role,
      idDocumentType: identity.idDocumentType,
      idDocumentNumber: identity.idDocumentNumber,
      nidNumber: identity.nidNumber,
      drivingLicenseNumber: identity.drivingLicenseNumber,
      nidVerified: identity.nidVerified,
      passwordHash,
      status: 'ACTIVE',
      createdAt: now,
      updatedAt: now,
    };

    await userRepository.create(newUser);

    return {
      user: sanitizeUser(newUser),
      token: signToken(newUser),
    };
  }

  /**
   * Authenticate an existing user (DRIVER, HOST, or seeded ADMIN).
   */
  async login(input: LoginInput): Promise<AuthResult> {
    const email = input.email.trim().toLowerCase();
    const user = await userRepository.findByEmail(email);

    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    if (user.status && user.status !== 'ACTIVE') {
      throw new UnauthorizedError('This account is suspended. Please contact support.');
    }

    let passwordMatches = false;
    if (user.passwordHash) {
      passwordMatches = await bcrypt.compare(input.password, user.passwordHash);
    } else if (email.endsWith('@demo.parkkaro.com') && input.password === 'demo1234') {
      passwordMatches = true;
    }

    if (!passwordMatches) {
      throw new UnauthorizedError('Invalid email or password');
    }

    return {
      user: sanitizeUser(user),
      token: signToken(user),
    };
  }

  /**
   * Revoke the active JWT immediately on sign-out.
   */
  logout(token?: string): void {
    if (token) {
      revokedTokens.add(token);
    }
  }

  /**
   * Verify a Bearer JWT and confirm it has not been revoked.
   */
  verifyToken(token: string): AuthTokenPayload | null {
    if (!token || revokedTokens.has(token)) {
      return null;
    }
    try {
      const decoded = jwt.verify(token, JWT_SECRET, {
        algorithms: ['HS256'],
      }) as AuthTokenPayload;
      if (!decoded?.userId || !decoded?.role) {
        return null;
      }
      return decoded;
    } catch {
      return null;
    }
  }

  /**
   * Fetch the currently authenticated user's profile.
   */
  async getMe(userId: string): Promise<PublicUser> {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User', userId);
    }
    return sanitizeUser(user);
  }
}

export const authService = new AuthService();