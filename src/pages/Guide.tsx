import React, { useState } from 'react';
import { Book, ChevronRight, ChevronDown, FileText, Bell, User, Settings, Search, Plus, Eye, Edit, Trash2, Download } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';

interface GuideSection {
  id: string;
  title: {
    id: string;
    en: string;
  };
  icon: React.ReactNode;
  content: {
    subtitle: {
      id: string;
      en: string;
    };
    steps: {
      id: string;
      en: string;
    }[];
    tips?: {
      id: string;
      en: string;
    }[];
  }[];
}

const Guide: React.FC = () => {
  const { theme } = useTheme();
  const { language } = useLanguage();

  const getText = (text: { id: string; en: string }) => {
    return language === 'id' ? text.id : text.en;
  };
  const [expandedSection, setExpandedSection] = useState<string>('getting-started');

  const guideSections: GuideSection[] = [
    {
      id: 'getting-started',
      title: {
        id: 'Memulai Menggunakan BerkasKu',
        en: 'Getting Started with BerkasKu'
      },
      icon: <Book className="h-4 w-4 sm:h-5 sm:w-5" />,
      content: [
        {
          subtitle: {
            id: 'Langkah Pertama',
            en: 'First Steps'
          },
          steps: [
            {
              id: 'Buat akun baru atau masuk dengan akun yang sudah ada',
              en: 'Create a new account or sign in with an existing account'
            },
            {
              id: 'Lengkapi profil Anda di halaman Profil',
              en: 'Complete your profile on the Profile page'
            },
            {
              id: 'Mulai menambahkan dokumen pertama Anda',
              en: 'Start adding your first document'
            }
          ],
          tips: [
            {
              id: 'Gunakan email yang aktif untuk notifikasi pengingat',
              en: 'Use an active email for reminder notifications'
            },
            {
              id: 'Pastikan informasi profil lengkap untuk pengalaman terbaik',
              en: 'Ensure complete profile information for the best experience'
            }
          ]
        }
      ]
    },
    {
      id: 'document-management',
      title: {
        id: 'Mengelola Dokumen',
        en: 'Document Management'
      },
      icon: <FileText className="h-4 w-4 sm:h-5 sm:w-5" />,
      content: [
        {
          subtitle: {
            id: 'Menambah Dokumen Baru',
            en: 'Adding New Documents'
          },
          steps: [
            {
              id: 'Klik tombol "Tambah Dokumen" di Dashboard',
              en: 'Click the "Add Document" button on the Dashboard'
            },
            {
              id: 'Pilih jenis dokumen (KTP, SIM, Paspor, atau STNK)',
              en: 'Select document type (ID Card, Driver\'s License, Passport, or Vehicle Registration)'
            },
            {
              id: 'Isi informasi dokumen dengan lengkap',
              en: 'Fill in the document information completely'
            },
            {
              id: 'Masukkan tanggal kedaluwarsa dengan benar',
              en: 'Enter the expiration date correctly'
            },
            {
              id: 'Klik "Simpan" untuk menyimpan dokumen',
              en: 'Click "Save" to save the document'
            }
          ],
          tips: [
            {
              id: 'Pastikan tanggal kedaluwarsa sesuai dengan dokumen asli',
              en: 'Make sure the expiration date matches the original document'
            },
            {
              id: 'Isi catatan tambahan jika diperlukan untuk referensi',
              en: 'Fill in additional notes if needed for reference'
            }
          ]
        },
        {
          subtitle: {
            id: 'Melihat dan Mengedit Dokumen',
            en: 'Viewing and Editing Documents'
          },
          steps: [
            {
              id: 'Buka halaman "Dokumen" dari menu navigasi',
              en: 'Open the "Documents" page from the navigation menu'
            },
            {
              id: 'Klik pada kartu dokumen untuk melihat detail',
              en: 'Click on the document card to view details'
            },
            {
              id: 'Gunakan tombol "Edit" untuk mengubah informasi',
              en: 'Use the "Edit" button to change information'
            },
            {
              id: 'Simpan perubahan setelah selesai mengedit',
              en: 'Save changes after finishing editing'
            }
          ]
        },
        {
          subtitle: {
            id: 'Menghapus Dokumen',
            en: 'Deleting Documents'
          },
          steps: [
            {
              id: 'Buka detail dokumen yang ingin dihapus',
              en: 'Open the details of the document you want to delete'
            },
            {
              id: 'Klik tombol "Hapus" (ikon tempat sampah)',
              en: 'Click the "Delete" button (trash icon)'
            },
            {
              id: 'Konfirmasi penghapusan pada dialog yang muncul',
              en: 'Confirm deletion in the dialog that appears'
            },
            {
              id: 'Dokumen akan dihapus secara permanen',
              en: 'The document will be permanently deleted'
            }
          ],
          tips: [
            {
              id: 'Hati-hati saat menghapus dokumen, tindakan ini tidak dapat dibatalkan',
              en: 'Be careful when deleting documents, this action cannot be undone'
            }
          ]
        }
      ]
    },
    {
      id: 'reminders',
      title: {
        id: 'Sistem Pengingat',
        en: 'Reminder System'
      },
      icon: <Bell className="h-4 w-4 sm:h-5 sm:w-5" />,
      content: [
        {
          subtitle: {
            id: 'Memahami Status Dokumen',
            en: 'Understanding Document Status'
          },
          steps: [
            {
              id: 'Aktif: Dokumen masih berlaku (hijau)',
              en: 'Active: Document is still valid (green)'
            },
            {
              id: 'Segera Berakhir: Dokumen akan kedaluwarsa dalam 30 hari (kuning)',
              en: 'Expiring Soon: Document will expire within 30 days (yellow)'
            },
            {
              id: 'Kedaluwarsa: Dokumen sudah tidak berlaku (merah)',
              en: 'Expired: Document is no longer valid (red)'
            }
          ]
        },
        {
          subtitle: {
            id: 'Menggunakan Halaman Pengingat',
            en: 'Using the Reminders Page'
          },
          steps: [
            {
              id: 'Buka halaman "Pengingat" dari menu navigasi',
              en: 'Open the "Reminders" page from the navigation menu'
            },
            {
              id: 'Lihat ringkasan dokumen berdasarkan status',
              en: 'View document summary by status'
            },
            {
              id: 'Periksa dokumen yang perlu diperpanjang',
              en: 'Check documents that need renewal'
            },
            {
              id: 'Rencanakan perpanjangan dokumen yang akan kedaluwarsa',
              en: 'Plan renewal for documents that will expire'
            }
          ],
          tips: [
            {
              id: 'Periksa halaman pengingat secara rutin',
              en: 'Check the reminders page regularly'
            },
            {
              id: 'Perpanjang dokumen sebelum tanggal kedaluwarsa',
              en: 'Renew documents before the expiration date'
            }
          ]
        }
      ]
    },
    {
      id: 'profile-settings',
      title: {
        id: 'Profil dan Pengaturan',
        en: 'Profile and Settings'
      },
      icon: <User className="h-4 w-4 sm:h-5 sm:w-5" />,
      content: [
        {
          subtitle: {
            id: 'Mengelola Profil',
            en: 'Managing Profile'
          },
          steps: [
            {
              id: 'Buka halaman "Profil" dari menu navigasi',
              en: 'Open the "Profile" page from the navigation menu'
            },
            {
              id: 'Edit informasi personal Anda',
              en: 'Edit your personal information'
            },
            {
              id: 'Ubah foto profil jika diperlukan',
              en: 'Change profile photo if needed'
            },
            {
              id: 'Simpan perubahan',
              en: 'Save changes'
            }
          ]
        },
        {
          subtitle: {
            id: 'Pengaturan Aplikasi',
            en: 'Application Settings'
          },
          steps: [
            {
              id: 'Akses halaman "Pengaturan"',
              en: 'Access the "Settings" page'
            },
            {
              id: 'Atur preferensi notifikasi',
              en: 'Set notification preferences'
            },
            {
              id: 'Kelola pengaturan keamanan',
              en: 'Manage security settings'
            },
            {
              id: 'Sesuaikan tampilan aplikasi',
              en: 'Customize application appearance'
            }
          ]
        }
      ]
    },
    {
      id: 'tips-tricks',
      title: {
        id: 'Tips dan Trik',
        en: 'Tips and Tricks'
      },
      icon: <Settings className="h-4 w-4 sm:h-5 sm:w-5" />,
      content: [
        {
          subtitle: {
            id: 'Mengoptimalkan Penggunaan',
            en: 'Optimizing Usage'
          },
          steps: [
            {
              id: 'Gunakan fitur pencarian untuk menemukan dokumen dengan cepat',
              en: 'Use the search feature to find documents quickly'
            },
            {
              id: 'Manfaatkan filter untuk mengelompokkan dokumen',
              en: 'Use filters to group documents'
            },
            {
              id: 'Atur pengingat sesuai kebutuhan Anda',
              en: 'Set reminders according to your needs'
            },
            {
              id: 'Backup data secara berkala',
              en: 'Backup data regularly'
            }
          ],
          tips: [
            {
              id: 'Periksa dashboard secara rutin untuk update terbaru',
              en: 'Check the dashboard regularly for the latest updates'
            },
            {
              id: 'Gunakan catatan untuk informasi tambahan penting',
              en: 'Use notes for important additional information'
            },
            {
              id: 'Perpanjang dokumen 1-2 bulan sebelum kedaluwarsa',
              en: 'Renew documents 1-2 months before expiration'
            }
          ]
        }
      ]
    }
  ];

  const toggleSection = (sectionId: string) => {
    setExpandedSection(expandedSection === sectionId ? '' : sectionId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className={`bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 rounded-2xl shadow-2xl p-6 sm:p-8 mb-6 sm:mb-8 text-white relative overflow-hidden ${
          theme === 'dark' ? 'from-gray-800 via-gray-900 to-blue-900' : ''
        }`}>
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
          <div className="absolute -top-4 -right-4 w-16 h-16 sm:w-24 sm:h-24 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute -bottom-4 -left-4 w-24 h-24 sm:w-32 sm:h-32 bg-white/5 rounded-full blur-2xl"></div>
          
          <div className="relative flex flex-col sm:flex-row items-start sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
              <Book className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                {getText({ id: 'Panduan Penggunaan', en: 'User Guide' })}
              </h1>
              <p className="text-blue-100 text-base sm:text-lg font-medium">
                {getText({ id: 'Pelajari cara menggunakan BerkasKu dengan efektif', en: 'Learn how to use BerkasKu effectively' })}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className={`rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-3 sm:p-4 text-center border hover:border-blue-200 transform hover:-translate-y-1 ${
            theme === 'dark' ? 'bg-gray-800 border-gray-700 hover:border-blue-500' : 'bg-white border-gray-100'
          }`}>
            <Plus className="h-6 w-6 sm:h-8 sm:w-8 text-blue-500 mx-auto mb-2" />
            <p className={`text-xs sm:text-sm font-medium ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              {getText({ id: 'Tambah Dokumen', en: 'Add Document' })}
            </p>
          </div>
          <div className={`rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-3 sm:p-4 text-center border hover:border-green-200 transform hover:-translate-y-1 ${
            theme === 'dark' ? 'bg-gray-800 border-gray-700 hover:border-green-500' : 'bg-white border-gray-100'
          }`}>
            <Eye className="h-6 w-6 sm:h-8 sm:w-8 text-green-500 mx-auto mb-2" />
            <p className={`text-xs sm:text-sm font-medium ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              {getText({ id: 'Lihat Dokumen', en: 'View Documents' })}
            </p>
          </div>
          <div className={`rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-3 sm:p-4 text-center border hover:border-orange-200 transform hover:-translate-y-1 ${
            theme === 'dark' ? 'bg-gray-800 border-gray-700 hover:border-orange-500' : 'bg-white border-gray-100'
          }`}>
            <Bell className="h-6 w-6 sm:h-8 sm:w-8 text-orange-500 mx-auto mb-2" />
            <p className={`text-xs sm:text-sm font-medium ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              {getText({ id: 'Pengingat', en: 'Reminders' })}
            </p>
          </div>
          <div className={`rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 p-3 sm:p-4 text-center border hover:border-purple-200 transform hover:-translate-y-1 ${
            theme === 'dark' ? 'bg-gray-800 border-gray-700 hover:border-purple-500' : 'bg-white border-gray-100'
          }`}>
            <Search className="h-6 w-6 sm:h-8 sm:w-8 text-purple-500 mx-auto mb-2" />
            <p className={`text-xs sm:text-sm font-medium ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              {getText({ id: 'Cari Dokumen', en: 'Search Documents' })}
            </p>
          </div>
        </div>

        {/* Guide Sections */}
        <div className="space-y-3 sm:space-y-4">
          {guideSections.map((section) => (
            <div key={section.id} className={`rounded-2xl shadow-lg border overflow-hidden ${
              theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'
            }`}>
              <button
                onClick={() => toggleSection(section.id)}
                className={`w-full px-4 sm:px-6 py-3 sm:py-4 flex items-center justify-between transition-colors duration-200 ${
                  theme === 'dark' ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-white">
                    {section.icon}
                  </div>
                  <h2 className={`text-lg sm:text-xl font-semibold ${
                    theme === 'dark' ? 'text-white' : 'text-gray-900'
                  }`}>
                    {getText(section.title)}
                  </h2>
                </div>
                {expandedSection === section.id ? (
                  <ChevronDown className={`h-5 w-5 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                  }`} />
                ) : (
                  <ChevronRight className={`h-5 w-5 ${
                    theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                  }`} />
                )}
              </button>
              
              {expandedSection === section.id && (
                <div className={`px-4 sm:px-6 pb-4 sm:pb-6 border-t ${
                  theme === 'dark' ? 'border-gray-700' : 'border-gray-100'
                }`}>
                  {section.content.map((item, index) => (
                    <div key={index} className="mt-4 sm:mt-6">
                      <h3 className={`text-base sm:text-lg font-semibold mb-3 sm:mb-4 ${
                        theme === 'dark' ? 'text-gray-200' : 'text-gray-800'
                      }`}>
                        {getText(item.subtitle)}
                      </h3>
                      
                      <div className="space-y-2 sm:space-y-3 mb-3 sm:mb-4">
                        {item.steps.map((step, stepIndex) => (
                          <div key={stepIndex} className="flex items-start space-x-3">
                            <div className="w-5 h-5 sm:w-6 sm:h-6 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                              <span className="text-white text-xs font-bold">{stepIndex + 1}</span>
                            </div>
                            <p className={`text-sm sm:text-base leading-relaxed ${
                              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
                            }`}>
                              {getText(step)}
                            </p>
                          </div>
                        ))}
                      </div>
                      
                      {item.tips && (
                        <div className={`rounded-xl p-3 sm:p-4 border ${
                          theme === 'dark' 
                            ? 'bg-gradient-to-r from-blue-900/30 to-indigo-900/30 border-blue-800/50' 
                            : 'bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-100'
                        }`}>
                          <h4 className={`text-sm font-semibold mb-2 flex items-center ${
                            theme === 'dark' ? 'text-blue-300' : 'text-blue-800'
                          }`}>
                            <Settings className="h-3 w-3 sm:h-4 sm:w-4 mr-2" />
                            {getText({ id: 'Tips Berguna', en: 'Useful Tips' })}
                          </h4>
                          <ul className="space-y-1">
                            {item.tips.map((tip, tipIndex) => (
                              <li key={tipIndex} className={`text-xs sm:text-sm flex items-start ${
                                theme === 'dark' ? 'text-blue-200' : 'text-blue-700'
                              }`}>
                                <span className={`mr-2 ${
                                  theme === 'dark' ? 'text-blue-400' : 'text-blue-500'
                                }`}>•</span>
                                {getText(tip)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Help Section */}
        <div className={`mt-6 sm:mt-8 rounded-2xl p-4 sm:p-6 border ${
          theme === 'dark' 
            ? 'bg-gradient-to-r from-green-900/30 to-emerald-900/30 border-green-800/50' 
            : 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-100'
        }`}>
          <div className="text-center">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
              <Book className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
            </div>
            <h3 className={`text-lg sm:text-xl font-semibold mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              {getText({ id: 'Butuh Bantuan Lebih Lanjut?', en: 'Need Further Assistance?' })}
            </h3>
            <p className={`text-sm sm:text-base mb-4 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              {getText({ 
                id: 'Jika Anda masih memiliki pertanyaan atau mengalami kesulitan, jangan ragu untuk menghubungi tim support kami.', 
                en: 'If you still have questions or experience difficulties, don\'t hesitate to contact our support team.' 
              })}
            </p>
            <div className="flex flex-col sm:flex-row justify-center space-y-2 sm:space-y-0 sm:space-x-4">
              <button className="bg-green-500 hover:bg-green-600 text-white px-4 sm:px-6 py-2 rounded-xl font-medium transition-colors duration-200 text-sm sm:text-base">
                {getText({ id: 'Hubungi Support', en: 'Contact Support' })}
              </button>
              <button className={`px-4 sm:px-6 py-2 rounded-xl font-medium border transition-colors duration-200 text-sm sm:text-base ${
                theme === 'dark' 
                  ? 'bg-gray-800 hover:bg-gray-700 text-green-400 border-green-700 hover:border-green-600' 
                  : 'bg-white hover:bg-gray-50 text-green-600 border-green-200 hover:border-green-300'
              }`}>
                {getText({ id: 'FAQ', en: 'FAQ' })}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Guide;