export interface Document {
  id: string;
  type: DocumentType;
  name: string;
  number: string;
  issueDate: Date;
  expiryDate: Date;
  issuingAuthority: string;
  status: DocumentStatus;
  reminderDays: number;
  imageUrl?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export enum DocumentType {
  KTP = 'KTP',
  SIM_A = 'SIM_A',
  SIM_B = 'SIM_B',
  SIM_C = 'SIM_C',
  PASSPORT = 'PASSPORT',
  STNK = 'STNK',
  BPKB = 'BPKB',
  KK = 'KK',
  AKTA_LAHIR = 'AKTA_LAHIR',
  NPWP = 'NPWP',
  BPJS_KESEHATAN = 'BPJS_KESEHATAN',
  BPJS_KETENAGAKERJAAN = 'BPJS_KETENAGAKERJAAN'
}

export enum DocumentStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  EXPIRING_SOON = 'EXPIRING_SOON',
  RENEWAL_IN_PROGRESS = 'RENEWAL_IN_PROGRESS'
}

export interface DocumentTypeInfo {
  type: DocumentType;
  displayName: string;
  description: string;
  icon: string;
  color: string;
  renewalProcess: string[];
  requiredDocuments: string[];
  estimatedProcessingTime: string;
  fees?: string;
}

export interface ReminderSettings {
  documentId: string;
  reminderDays: number[];
  emailEnabled: boolean;
  smsEnabled: boolean;
  pushEnabled: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}