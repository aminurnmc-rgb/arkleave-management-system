
export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
  SUPER_ADMIN = 'SUPER_ADMIN',
  GUEST = 'GUEST'
}

export enum CalcMode {
  ADD = 'ADD',
  DEDUCT = 'DEDUCT'
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Company {
  id: string;
  name: string;
  logoUrl?: string;
}

export interface RateItem {
  category: string;
  vatRate: number;
  taxRate: number;
}

export interface CalculationRecord {
  id: string;
  date: string;
  companyName: string;
  category: string;
  mode: CalcMode;
  amount: number;
  vatAmount: number;
  taxAmount: number;
  total: number;
  userId: string;
  currency: string;
  vendorName?: string;
  remarks?: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  // Added password property to satisfy Login.tsx registration and login logic
  password?: string;
  age: string;
  profession: string;
  gender: string;
  role: UserRole;
  isLoggedIn: boolean;
  preferredCurrency: string;
  language: 'EN' | 'BN';
  mobile: string;
  countryCode: string;
  address?: string;
  organization?: string;
  natureOfBusiness?: string;
  isPaid?: boolean;
  isWhatsAppVerified?: boolean;
  profileImage?: string;
  isPhotoVerified?: boolean;
  guestCalcCount?: number;
  kycStatus: 'PENDING' | 'VERIFIED' | 'REJECTED';
  securityQuestion?: string;
  securityAnswer?: string;
  resetRequested?: boolean;
  resetAnswerProvided?: string;
  nidNumber?: string;
  nidImage?: string;
  financialInstitution?: string;
}

export interface GlobalSettings {
  adminEmail: string;
  adminWhatsApp: string;
  adminAddress: string[];
  activeDriveIndex: number;
  masterDrives: string[];
  backupDriveUrl?: string;
  portalLink?: string;
  inviteMessageTemplate?: string;
  updateLink?: string;
  lastUpdateDate?: string;
  facebookLink?: string;
  twitterLink?: string;
  telegramLink?: string;
  whatsappLink?: string;
  messengerLink?: string;
  reviews?: Review[];
}
