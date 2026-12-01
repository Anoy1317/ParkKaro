/**
 * User model — corresponds to parkkaro-users table.
 * Local demo identity used by the self-contained development application.
 * This model stores profile and role information.
 */

export type UserRole = 'DRIVER' | 'HOST' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'DELETED';
export type IdentityDocumentType = 'NID' | 'DRIVING_LICENSE';

export interface User {
  passwordHash?: string;
  userId: string;
  email: string;
  name: string;
  phone?: string;
  idDocumentType?: IdentityDocumentType;
  idDocumentNumber?: string;
  nidNumber?: string;
  drivingLicenseNumber?: string;
  nidVerified?: boolean;
  role: UserRole;
  profileImage?: string;
  status: UserStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateUserInput {
  userId: string;
  email: string;
  name: string;
  phone?: string;
  idDocumentType?: IdentityDocumentType;
  idDocumentNumber?: string;
  nidNumber?: string;
  drivingLicenseNumber?: string;
  role: UserRole;
  profileImage?: string;
}

export interface UpdateUserInput {
  name?: string;
  phone?: string;
  idDocumentType?: IdentityDocumentType;
  idDocumentNumber?: string;
  nidNumber?: string;
  drivingLicenseNumber?: string;
  nidVerified?: boolean;
  profileImage?: string;
}