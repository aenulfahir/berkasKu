import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FileText, CheckCircle, AlertTriangle, XCircle, Bell, BookOpen, Info } from 'lucide-react';
import type { Document } from '../types';
import { DocumentStatus, DocumentType } from '../types';
import DocumentCard from '../components/DocumentCard';
import AddDocumentModal from '../components/AddDocumentModal';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useSettings } from '../contexts/SettingsContext';
import { useDocuments } from '../contexts/DocumentContext';

const Dashboard: React.FC = () => {
  const { authState } = useAuth();
  const { theme } = useTheme();
  const { language, t } = useLanguage();
  const { settings } = useSettings();
  const { documents, addDocument } = useDocuments();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const { user } = authState;


  const getDocumentStats = () => {
    const total = documents.length;
    const active = documents.filter(doc => doc.status === DocumentStatus.ACTIVE).length;
    const expiring = documents.filter(doc => doc.status === DocumentStatus.EXPIRING_SOON).length;
    const expired = documents.filter(doc => doc.status === DocumentStatus.EXPIRED).length;
    
    return { total, active, expiring, expired };
  };

  const stats = getDocumentStats();

  const getUpcomingRenewals = () => {
    const today = new Date();
    return documents
      .filter(doc => {
        const daysUntilExpiry = Math.ceil((new Date(doc.expiryDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return daysUntilExpiry > 0 && daysUntilExpiry <= doc.reminderDays;
      })
      .sort((a, b) => new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime());
  };

  const upcomingRenewals = getUpcomingRenewals();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="container-responsive py-6">
        {/* Welcome Section */}
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 rounded-2xl shadow-2xl p-responsive mb-8 text-white relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
          
          <div className="relative responsive-flex items-center justify-between">
            <div className="flex-1">
              <h1 className="text-responsive-lg font-bold mb-4 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                {language === 'id' ? `Selamat datang, ${user?.name || 'User'}!` : `Welcome, ${user?.name || 'User'}!`}
              </h1>
              <p className="text-blue-100 text-responsive-sm font-medium">
                {language === 'id' ? 'Kelola dokumen Anda dengan mudah dan efisien.' : 'Manage your documents with ease and efficiency.'}
              </p>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="bg-white/20 backdrop-blur-sm text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold hover:bg-white/30 transition-all duration-300 flex items-center space-x-2 border border-white/20 hover:border-white/40 transform hover:scale-105 shadow-lg hover:shadow-xl mt-4 sm:mt-0"
            >
              <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
              <span className="hidden sm:inline">{language === 'id' ? 'Tambah Dokumen' : 'Add Document'}</span>
              <span className="sm:hidden">{language === 'id' ? 'Tambah' : 'Add'}</span>
            </button>
          </div>
        </div>
      {/* Statistics Cards */}
        <div className="responsive-grid-4 gap-4 sm:gap-6 mb-8">
          <div className="card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-1">
                  {language === 'id' ? 'Total Dokumen' : 'Total Documents'}
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
              </div>
              <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full">
                <FileText className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          <div className="card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-1">
                  {language === 'id' ? 'Aktif' : 'Active'}
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-green-600 dark:text-green-400">{stats.active}</p>
              </div>
              <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-full">
                <CheckCircle className="h-5 w-5 sm:h-6 sm:w-6 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </div>

          <div className="card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-1">
                  {language === 'id' ? 'Akan Berakhir' : 'Expiring Soon'}
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-yellow-600 dark:text-yellow-400">{stats.expiring}</p>
              </div>
              <div className="bg-yellow-100 dark:bg-yellow-900/30 p-3 rounded-full">
                <AlertTriangle className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </div>

          <div className="card hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm font-medium mb-1">
                  {language === 'id' ? 'Kedaluwarsa' : 'Expired'}
                </p>
                <p className="text-2xl sm:text-3xl font-bold text-red-600 dark:text-red-400">{stats.expired}</p>
              </div>
              <div className="bg-red-100 dark:bg-red-900/30 p-3 rounded-full">
                <XCircle className="h-5 w-5 sm:h-6 sm:w-6 text-red-600 dark:text-red-400" />
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Upcoming Renewals */}
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
                  {language === 'id' ? 'Pengingat Perpanjangan' : 'Renewal Reminders'}
                </h2>
                <Link 
                  to="/documents"
                  className="btn-secondary text-sm"
                >
                  {language === 'id' ? 'Lihat Semua' : 'View All'}
                </Link>
              </div>
              
              {upcomingRenewals.length > 0 ? (
                <div className="space-y-4">
                  {upcomingRenewals.slice(0, 3).map((doc) => {
                    const daysLeft = Math.ceil((new Date(doc.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                    return (
                      <div key={doc.id} className="flex items-center justify-between p-3 sm:p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                        <div className="flex items-center space-x-3 flex-1 min-w-0">
                          <div className="w-8 h-8 sm:w-10 sm:h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg flex items-center justify-center text-yellow-600 dark:text-yellow-400 flex-shrink-0">
                            <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="font-medium text-gray-900 dark:text-white text-sm sm:text-base truncate">{doc.name}</p>
                            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate">{doc.number}</p>
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0 ml-2">
                          <p className="text-xs sm:text-sm font-medium text-yellow-800 dark:text-yellow-300">
                            {daysLeft} {language === 'id' ? 'hari lagi' : 'days left'}
                          </p>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {new Date(doc.expiryDate).toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US')}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="w-12 h-12 sm:w-16 sm:h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400 text-sm sm:text-base px-4">
                    {language === 'id' 
                      ? 'Tidak ada dokumen yang perlu diperpanjang dalam waktu dekat'
                      : 'No documents need renewal in the near future'
                    }
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="space-y-6">
            <div className="card">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === 'id' ? 'Aksi Cepat' : 'Quick Actions'}
              </h3>
              <div className="space-y-3">
                <button 
                  onClick={() => setIsAddModalOpen(true)}
                  className="w-full btn-primary flex items-center justify-center space-x-2 text-sm sm:text-base py-2 sm:py-3"
                >
                  <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>{language === 'id' ? 'Tambah Dokumen' : 'Add Document'}</span>
                </button>
                
                <button className="w-full btn-secondary flex items-center justify-center space-x-2 text-sm sm:text-base py-2 sm:py-3">
                  <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>{language === 'id' ? 'Atur Pengingat' : 'Set Reminder'}</span>
                </button>
                
                <button className="w-full btn-secondary flex items-center justify-center space-x-2 text-sm sm:text-base py-2 sm:py-3">
                  <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>{language === 'id' ? 'Panduan Perpanjangan' : 'Renewal Guide'}</span>
                </button>
              </div>
            </div>

            <div className="card">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === 'id' ? 'Tips Hari Ini' : 'Today\'s Tip'}
              </h3>
              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3 sm:p-4">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 sm:w-8 sm:h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Info className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs sm:text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                      {language === 'id' ? 'Siapkan Dokumen Lebih Awal' : 'Prepare Documents Early'}
                    </p>
                    <p className="text-xs text-blue-700 dark:text-blue-300 leading-relaxed">
                      {language === 'id' 
                        ? 'Mulai persiapkan dokumen perpanjangan 2-3 bulan sebelum masa berlaku habis untuk menghindari antrian panjang.'
                        : 'Start preparing renewal documents 2-3 months before expiration to avoid long queues.'
                      }
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-4">
                {language === 'id' ? 'Dokumen Terbaru' : 'Recent Documents'}
              </h3>
              {documents.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400 dark:text-gray-500" />
                  </div>
                  <p className="text-gray-500 dark:text-gray-400 mb-4 text-sm sm:text-base">
                    {language === 'id' ? 'Belum ada dokumen' : 'No documents yet'}
                  </p>
                  <button 
                    onClick={() => setIsAddModalOpen(true)}
                    className="btn-primary text-sm sm:text-base py-2 sm:py-3 px-4 sm:px-6"
                  >
                    {language === 'id' ? 'Tambah Dokumen Pertama' : 'Add First Document'}
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {documents.slice(0, 3).map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200">
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-gray-900 dark:text-white text-sm sm:text-base truncate">{doc.name}</p>
                          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate">{doc.number}</p>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0 ml-2">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          doc.status === DocumentStatus.ACTIVE ? 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300' :
                          doc.status === DocumentStatus.EXPIRING_SOON ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300' :
                          'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300'
                        }`}>
                          {doc.status === DocumentStatus.ACTIVE ? (language === 'id' ? 'Aktif' : 'Active') :
                           doc.status === DocumentStatus.EXPIRING_SOON ? (language === 'id' ? 'Segera Berakhir' : 'Expiring') :
                           (language === 'id' ? 'Kedaluwarsa' : 'Expired')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Recent Documents */}
        <div className="mt-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8 space-y-4 sm:space-y-0">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {language === 'id' ? 'Dokumen Terbaru' : 'Recent Documents'}
              </h2>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                {language === 'id' ? 'Kelola dan pantau dokumen penting Anda' : 'Manage and monitor your important documents'}
              </p>
            </div>
            <Link 
              to="/documents"
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-medium hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center space-x-2 text-sm sm:text-base"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <span className="hidden sm:inline">{language === 'id' ? 'Lihat Semua Dokumen' : 'View All Documents'}</span>
              <span className="sm:hidden">{language === 'id' ? 'Lihat Semua' : 'View All'}</span>
            </Link>
          </div>
          
          {documents.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {documents.slice(0, 4).map((doc, index) => (
                <div 
                  key={doc.id} 
                  className="transform hover:scale-105 transition-all duration-500 ease-out"
                  style={{
                    animationDelay: `${0.1 + index * 0.1}s`,
                    animation: 'fadeInUp 0.6s ease-out forwards'
                  }}
                >
                  <DocumentCard 
                    document={doc} 
                    onClick={() => console.log('Document clicked:', doc.id)}
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 sm:py-16 bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-800 dark:to-blue-900/20 rounded-2xl border border-gray-100 dark:border-gray-700">
              <div className="w-16 h-16 sm:w-24 sm:h-24 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6">
                <svg className="w-8 h-8 sm:w-12 sm:h-12 text-blue-500 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white mb-2">
                {language === 'id' ? 'Belum Ada Dokumen' : 'No Documents Yet'}
              </h3>
              <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-4 sm:mb-6 px-4">
                {language === 'id' ? 'Mulai dengan menambahkan dokumen pertama Anda' : 'Start by adding your first document'}
              </p>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 sm:px-8 py-2 sm:py-3 rounded-xl font-medium hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl inline-flex items-center space-x-2 text-sm sm:text-base"
              >
                <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                <span>{language === 'id' ? 'Tambah Dokumen Pertama' : 'Add First Document'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
      
      {/* Add Document Modal */}
      {isAddModalOpen && (
        <AddDocumentModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSubmit={(documentData) => {
            const documentWithId = {
              ...documentData,
              id: Date.now().toString(),
              createdAt: new Date(),
              updatedAt: new Date()
            };
            addDocument(documentWithId);
            setIsAddModalOpen(false);
          }}
        />
      )}
    </div>
  );
};

export default Dashboard;