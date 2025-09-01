import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, FileText, Calendar, User, MoreVertical, Upload, AlertCircle } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useDocuments } from '../contexts/DocumentContext';
import { DocumentStatus, Document as UIDocument } from '../types';
import DocumentCard from '../components/DocumentCard';
import AddDocumentModal from '../components/AddDocumentModal';
import { DocumentService } from '../services/documentService';
import { dbToUIDocuments, createDocumentFromForm } from '../utils/documentAdapter';

const Documents: React.FC = () => {
  const { authState } = useAuth();
  const { language } = useLanguage();
  const { documents: contextDocuments, addDocument } = useDocuments();
  const [documents, setDocuments] = useState<UIDocument[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | DocumentStatus>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const { user } = authState;
  const documentService = new DocumentService();

  // Load documents from Supabase
  useEffect(() => {
    const loadDocuments = async () => {
      if (!user?.id) return;
      
      try {
        setIsLoading(true);
        setError(null);
        const dbDocuments = await documentService.getUserDocuments(user.id);
        const uiDocuments = dbToUIDocuments(dbDocuments);
        setDocuments(uiDocuments);
      } catch (err) {
        console.error('Error loading documents:', err);
        setError(language === 'id' ? 'Gagal memuat dokumen' : 'Failed to load documents');
      } finally {
        setIsLoading(false);
      }
    };

    loadDocuments();
  }, [user?.id, language]);

  // Handle document creation
  const handleCreateDocument = async (documentData: any, file?: File) => {
    if (!user?.id) return;

    try {
      setIsUploading(true);
      setError(null);
      
      // Convert form data to database format
      const dbDocumentData = createDocumentFromForm(documentData, user.id);
      
      // Create document in database
      const newDBDocument = await documentService.createDocument(dbDocumentData, file);
      
      // Convert back to UI format and add to state
      const newUIDocument = dbToUIDocuments([newDBDocument])[0];
      setDocuments(prev => [newUIDocument, ...prev]);
      
      setIsAddModalOpen(false);
    } catch (err) {
      console.error('Error creating document:', err);
      setError(language === 'id' ? 'Gagal membuat dokumen' : 'Failed to create document');
    } finally {
      setIsUploading(false);
    }
  };



  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.number.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'all' || doc.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: DocumentStatus) => {
    switch (status) {
      case DocumentStatus.ACTIVE:
        return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300';
      case DocumentStatus.EXPIRING_SOON:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300';
      case DocumentStatus.EXPIRED:
        return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  const getStatusText = (status: DocumentStatus) => {
    switch (status) {
      case DocumentStatus.ACTIVE:
        return language === 'id' ? 'Aktif' : 'Active';
      case DocumentStatus.EXPIRING_SOON:
        return language === 'id' ? 'Segera Berakhir' : 'Expiring Soon';
      case DocumentStatus.EXPIRED:
        return language === 'id' ? 'Kedaluwarsa' : 'Expired';
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-200 rounded-lg border border-red-200 dark:border-red-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              <span>{error}</span>
              <button
                onClick={() => setError(null)}
                className="ml-auto text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200"
              >
                ×
              </button>
            </div>
          </div>
        )}

        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                {language === 'id' ? 'Dokumen Saya' : 'My Documents'}
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                {language === 'id' ? 'Kelola dan pantau semua dokumen penting Anda' : 'Manage and monitor all your important documents'}
              </p>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              disabled={isUploading}
              className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2 shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              {isUploading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <Plus className="h-5 w-5" />
              )}
              <span>
                {isUploading 
                  ? (language === 'id' ? 'Mengunggah...' : 'Uploading...') 
                  : (language === 'id' ? 'Tambah Dokumen' : 'Add Document')
                }
              </span>
            </button>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="text"
                placeholder={language === 'id' ? 'Cari dokumen...' : 'Search documents...'}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as 'all' | DocumentStatus)}
                className="pl-10 pr-8 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white appearance-none cursor-pointer"
              >
                <option value="all">{language === 'id' ? 'Semua Status' : 'All Status'}</option>
                <option value={DocumentStatus.ACTIVE}>{language === 'id' ? 'Aktif' : 'Active'}</option>
                <option value={DocumentStatus.EXPIRING_SOON}>{language === 'id' ? 'Segera Berakhir' : 'Expiring Soon'}</option>
                <option value={DocumentStatus.EXPIRED}>{language === 'id' ? 'Kedaluwarsa' : 'Expired'}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Documents Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, index) => (
              <div key={index} className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700 animate-pulse">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : filteredDocuments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredDocuments.map((doc, index) => (
              <div 
                key={doc.id} 
                className="transform hover:scale-105 transition-all duration-300"
                style={{
                  animationDelay: `${index * 0.1}s`,
                  animation: 'fadeInUp 0.6s ease-out forwards'
                }}
              >
                <DocumentCard 
                  document={{
                    ...doc,
                    status: doc.status as DocumentStatus
                  }} 
                  onClick={() => console.log('Document clicked:', doc.id)}
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            {searchTerm || filterStatus !== 'all' ? (
              // No results found
              <div>
                <div className="w-24 h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {language === 'id' ? 'Tidak Ada Hasil' : 'No Results Found'}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {language === 'id' 
                    ? 'Coba ubah kata kunci pencarian atau filter yang digunakan'
                    : 'Try changing your search terms or filters'
                  }
                </p>
                <button
                  onClick={() => {
                    setSearchTerm('');
                    setFilterStatus('all');
                  }}
                  className="bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors"
                >
                  {language === 'id' ? 'Reset Filter' : 'Reset Filters'}
                </button>
              </div>
            ) : (
              // No documents at all
              <div>
                <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                  <FileText className="h-12 w-12 text-blue-500 dark:text-blue-400" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                  {language === 'id' ? 'Belum Ada Dokumen' : 'No Documents Yet'}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {language === 'id' 
                    ? 'Mulai dengan menambahkan dokumen pertama Anda untuk memulai mengelola dokumen penting'
                    : 'Start by adding your first document to begin managing your important documents'
                  }
                </p>
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-xl font-medium hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl inline-flex items-center space-x-2"
                >
                  <Plus className="h-5 w-5" />
                  <span>{language === 'id' ? 'Tambah Dokumen Pertama' : 'Add First Document'}</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Statistics */}
        {documents.length > 0 && (
          <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {language === 'id' ? 'Total Dokumen' : 'Total Documents'}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {documents.length}
                  </p>
                </div>
                <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {language === 'id' ? 'Aktif' : 'Active'}
                  </p>
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {documents.filter(doc => doc.status === DocumentStatus.ACTIVE).length}
                  </p>
                </div>
                <div className="p-3 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <Calendar className="h-6 w-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {language === 'id' ? 'Segera Berakhir' : 'Expiring Soon'}
                  </p>
                  <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                    {documents.filter(doc => doc.status === DocumentStatus.EXPIRING_SOON).length}
                  </p>
                </div>
                <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                  <Calendar className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {language === 'id' ? 'Kedaluwarsa' : 'Expired'}
                  </p>
                  <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {documents.filter(doc => doc.status === DocumentStatus.EXPIRED).length}
                  </p>
                </div>
                <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-lg">
                  <Calendar className="h-6 w-6 text-red-600 dark:text-red-400" />
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add Document Modal */}
      {isAddModalOpen && (
        <AddDocumentModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSubmit={handleCreateDocument}
          isUploading={isUploading}
        />
      )}
    </div>
  );
};

export default Documents;