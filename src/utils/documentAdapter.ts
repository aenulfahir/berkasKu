// Adapter untuk mengkonversi antara struktur database dan UI
import { Document as DBDocument } from '../services/documentService';
import { Document as UIDocument, DocumentType, DocumentStatus } from '../types';

// Mapping dari string database ke enum UI
const typeMapping: Record<string, DocumentType> = {
  'KTP': DocumentType.KTP,
  'SIM_A': DocumentType.SIM_A,
  'SIM_B': DocumentType.SIM_B,
  'SIM_C': DocumentType.SIM_C,
  'PASSPORT': DocumentType.PASSPORT,
  'PASPOR': DocumentType.PASSPORT,
  'STNK': DocumentType.STNK,
  'BPKB': DocumentType.BPKB,
  'KK': DocumentType.KK,
  'AKTA_LAHIR': DocumentType.AKTA_LAHIR,
  'NPWP': DocumentType.NPWP,
  'BPJS_KESEHATAN': DocumentType.BPJS_KESEHATAN,
  'BPJS_KETENAGAKERJAAN': DocumentType.BPJS_KETENAGAKERJAAN
};

// Reverse mapping dari enum UI ke string database
const typeReverseMapping: Record<DocumentType, string> = {
  [DocumentType.KTP]: 'KTP',
  [DocumentType.SIM_A]: 'SIM_A',
  [DocumentType.SIM_B]: 'SIM_B',
  [DocumentType.SIM_C]: 'SIM_C',
  [DocumentType.PASSPORT]: 'PASSPORT',
  [DocumentType.STNK]: 'STNK',
  [DocumentType.BPKB]: 'BPKB',
  [DocumentType.KK]: 'KK',
  [DocumentType.AKTA_LAHIR]: 'AKTA_LAHIR',
  [DocumentType.NPWP]: 'NPWP',
  [DocumentType.BPJS_KESEHATAN]: 'BPJS_KESEHATAN',
  [DocumentType.BPJS_KETENAGAKERJAAN]: 'BPJS_KETENAGAKERJAAN'
};

// Fungsi untuk menghitung status berdasarkan tanggal kedaluwarsa
function calculateStatus(expiryDate: Date): DocumentStatus {
  const now = new Date();
  const thirtyDaysFromNow = new Date(now.getTime() + (30 * 24 * 60 * 60 * 1000));
  
  if (expiryDate < now) {
    return DocumentStatus.EXPIRED;
  } else if (expiryDate <= thirtyDaysFromNow) {
    return DocumentStatus.EXPIRING_SOON;
  } else {
    return DocumentStatus.ACTIVE;
  }
}

// Konversi dari database document ke UI document
export function dbToUIDocument(dbDoc: DBDocument): UIDocument {
  const extractedData = dbDoc.extracted_data || {};
  
  // Parse tanggal dari extracted_data atau gunakan default
  const expiryDate = extractedData.expiry_date 
    ? new Date(extractedData.expiry_date)
    : new Date(Date.now() + (365 * 24 * 60 * 60 * 1000)); // Default 1 tahun dari sekarang
  
  const issueDate = extractedData.issue_date 
    ? new Date(extractedData.issue_date)
    : new Date();

  return {
    id: dbDoc.id || '',
    type: typeMapping[dbDoc.type] || DocumentType.KTP,
    name: dbDoc.title,
    number: extractedData.document_number || '',
    issueDate: issueDate,
    expiryDate: expiryDate,
    issuingAuthority: extractedData.issuer || '',
    status: calculateStatus(expiryDate),
    reminderDays: extractedData.reminder_days || 30,
    imageUrl: dbDoc.file_url,
    notes: extractedData.notes || '',
    createdAt: new Date(dbDoc.created_at || Date.now()),
    updatedAt: new Date(dbDoc.updated_at || Date.now())
  };
}

// Konversi dari UI document ke database document
export function uiToDBDocument(uiDoc: Omit<UIDocument, 'id' | 'createdAt' | 'updatedAt'>, userId: string): Omit<DBDocument, 'id' | 'created_at' | 'updated_at'> {
  return {
    user_id: userId,
    title: uiDoc.name,
    type: typeReverseMapping[uiDoc.type],
    file_url: uiDoc.imageUrl,
    extracted_data: {
      document_number: uiDoc.number,
      issue_date: uiDoc.issueDate.toISOString(),
      expiry_date: uiDoc.expiryDate.toISOString(),
      issuer: uiDoc.issuingAuthority,
      notes: uiDoc.notes,
      reminder_days: uiDoc.reminderDays
    }
  };
}

// Konversi array documents
export function dbToUIDocuments(dbDocs: DBDocument[]): UIDocument[] {
  return dbDocs.map(dbToUIDocument);
}

// Helper untuk membuat document baru dari form data
export function createDocumentFromForm(formData: any, userId: string): Omit<DBDocument, 'id' | 'created_at' | 'updated_at'> {
  return {
    user_id: userId,
    title: formData.name || `${formData.type} Document`,
    type: formData.type,
    extracted_data: {
      document_number: formData.number || '',
      issue_date: formData.issueDate || new Date().toISOString(),
      expiry_date: formData.expiryDate || new Date(Date.now() + (365 * 24 * 60 * 60 * 1000)).toISOString(),
      issuer: formData.issuingAuthority || '',
      notes: formData.notes || '',
      reminder_days: formData.reminderDays || 30
    }
  };
}