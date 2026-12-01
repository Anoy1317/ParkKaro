export type UserRole = 'DRIVER' | 'HOST' | 'ADMIN';

export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'DELETED';

export type IdentityDocumentType = 'NID' | 'DRIVING_LICENSE';

export interface User {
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

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
  role: UserRole;
}