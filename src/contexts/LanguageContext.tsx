import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'id' | 'en';

interface Translations {
  [key: string]: {
    id: string;
    en: string;
  };
}

const translations: Translations = {
  // Navigation
  dashboard: { id: 'Dashboard', en: 'Dashboard' },
  documents: { id: 'Dokumen', en: 'Documents' },
  reminders: { id: 'Pengingat', en: 'Reminders' },
  guide: { id: 'Panduan', en: 'Guide' },
  profile: { id: 'Profil', en: 'Profile' },
  settings: { id: 'Pengaturan', en: 'Settings' },
  about: { id: 'Tentang', en: 'About' },
  logout: { id: 'Keluar', en: 'Logout' },
  
  // Common
  save: { id: 'Simpan', en: 'Save' },
  cancel: { id: 'Batal', en: 'Cancel' },
  edit: { id: 'Edit', en: 'Edit' },
  delete: { id: 'Hapus', en: 'Delete' },
  add: { id: 'Tambah', en: 'Add' },
  search: { id: 'Cari', en: 'Search' },
  
  // Dashboard
  welcomeMessage: { id: 'Selamat datang di BerkasKu', en: 'Welcome to BerkasKu' },
  recentDocuments: { id: 'Dokumen Terbaru', en: 'Recent Documents' },
  viewAllDocuments: { id: 'Lihat Semua Dokumen', en: 'View All Documents' },
  
  // Documents
  documentType: { id: 'Jenis Dokumen', en: 'Document Type' },
  documentNumber: { id: 'Nomor Dokumen', en: 'Document Number' },
  expiryDate: { id: 'Tanggal Kedaluwarsa', en: 'Expiry Date' },
  issuer: { id: 'Penerbit', en: 'Issuer' },
  status: { id: 'Status', en: 'Status' },
  active: { id: 'Aktif', en: 'Active' },
  expired: { id: 'Kedaluwarsa', en: 'Expired' },
  expiringSoon: { id: 'Segera Berakhir', en: 'Expiring Soon' },
  
  // Settings
  appearance: { id: 'Tampilan', en: 'Appearance' },
  language: { id: 'Bahasa', en: 'Language' },
  theme: { id: 'Tema', en: 'Theme' },
  fontSize: { id: 'Ukuran Font', en: 'Font Size' },
  notifications: { id: 'Notifikasi', en: 'Notifications' },
  lightMode: { id: 'Mode Terang', en: 'Light Mode' },
  darkMode: { id: 'Mode Gelap', en: 'Dark Mode' },
  indonesian: { id: 'Bahasa Indonesia', en: 'Indonesian' },
  english: { id: 'Bahasa Inggris', en: 'English' },
  small: { id: 'Kecil', en: 'Small' },
  medium: { id: 'Sedang', en: 'Medium' },
  large: { id: 'Besar', en: 'Large' },
  
  // Auth
  login: { id: 'Masuk', en: 'Login' },
  register: { id: 'Daftar', en: 'Register' },
  email: { id: 'Email', en: 'Email' },
  password: { id: 'Kata Sandi', en: 'Password' },
  confirmPassword: { id: 'Konfirmasi Kata Sandi', en: 'Confirm Password' },
  fullName: { id: 'Nama Lengkap', en: 'Full Name' },
  
  // Reminders
  upcomingExpirations: { id: 'Kedaluwarsa Mendatang', en: 'Upcoming Expirations' },
  daysLeft: { id: 'hari lagi', en: 'days left' },
  
  // Guide
  userGuide: { id: 'Panduan Pengguna', en: 'User Guide' },
  gettingStarted: { id: 'Memulai', en: 'Getting Started' },
  
  // About
  aboutApp: { id: 'Tentang Aplikasi', en: 'About Application' },
  version: { id: 'Versi', en: 'Version' },
  developer: { id: 'Pengembang', en: 'Developer' }
};

interface LanguageContextType {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    // Check localStorage first
    const savedLanguage = localStorage.getItem('berkasKu-language') as Language;
    if (savedLanguage && (savedLanguage === 'id' || savedLanguage === 'en')) {
      return savedLanguage;
    }
    
    // Check browser language
    const browserLanguage = navigator.language.toLowerCase();
    if (browserLanguage.startsWith('id')) {
      return 'id';
    }
    
    return 'id'; // Default to Indonesian
  });

  useEffect(() => {
    // Save to localStorage
    localStorage.setItem('berkasKu-language', language);
  }, [language]);

  const setLanguage = (newLanguage: Language) => {
    setLanguageState(newLanguage);
  };

  const t = (key: string): string => {
    const translation = translations[key];
    if (!translation) {
      console.warn(`Translation key '${key}' not found`);
      return key;
    }
    return translation[language] || key;
  };

  const value = {
    language,
    setLanguage,
    t
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};