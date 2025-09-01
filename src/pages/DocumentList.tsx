import React, { useState } from 'react';
import { Search, Plus, FileText } from 'lucide-react';
import type { Document } from '../types';
import { DocumentStatus, DocumentType } from '../types';
import DocumentCard from '../components/DocumentCard';
import AddDocumentModal from '../components/AddDocumentModal';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useSettings } from '../contexts/SettingsContext';
import { useDocuments } from '../contexts/DocumentContext';

interface DocumentListProps {}

const DocumentList: React.FC<DocumentListProps> = () => {
  const { theme } = useTheme();
  const { language, t } = useLanguage();
  const { settings } = useSettings();
  const { documents, addDocument } = useDocuments();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<DocumentStatus | 'ALL'>('ALL');
  const [filterType, setFilterType] = useState<DocumentType | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<'name' | 'expiryDate' | 'createdAt'>('expiryDate');

  const filteredAndSortedDocuments = documents
    .filter(doc => {
      const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           doc.number.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === 'ALL' || doc.status === filterStatus;
      const matchesType = filterType === 'ALL' || doc.type === filterType;
      return matchesSearch && matchesStatus && matchesType;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'expiryDate':
          return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
        case 'createdAt':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        default:
          return 0;
      }
    });

  const handleAddDocument = (newDocument: Omit<Document, 'id' | 'createdAt' | 'updatedAt'>) => {
    const documentWithId: Document = {
      ...newDocument,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date()
    };
    addDocument(documentWithId);
    setIsAddModalOpen(false);
  };

  const getStatusColor = (status: DocumentStatus) => {
    switch (status) {
      case DocumentStatus.ACTIVE:
        return 'bg-green-100 text-green-800 border-green-200';
      case DocumentStatus.EXPIRING_SOON:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case DocumentStatus.EXPIRED:
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getTypeIcon = (type: DocumentType) => {
    switch (type) {
      case DocumentType.KTP:
        return '🆔';
      case DocumentType.SIM_A:
      case DocumentType.SIM_B:
      case DocumentType.SIM_C:
        return '🚗';
      case DocumentType.PASSPORT:
        return '📘';
      case DocumentType.STNK:
        return '📋';
      default:
        return '📄';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="container-responsive py-6 sm:py-8">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="responsive-flex items-center justify-between">
            <div className="flex-1">
              <h1 className="text-responsive-lg font-bold text-gray-900 dark:text-white mb-2">
                {language === 'id' ? 'Semua Dokumen 📁' : 'All Documents 📁'}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-responsive-sm">
                {language === 'id' 
                  ? 'Kelola dan pantau semua dokumen Anda dalam satu tempat.'
                  : 'Manage and monitor all your documents in one place.'
                }
              </p>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="mt-4 sm:mt-0 btn-primary flex items-center space-x-2 text-sm sm:text-base py-2 sm:py-3 px-4 sm:px-6"
            >
              <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="hidden sm:inline">{language === 'id' ? 'Tambah Dokumen' : 'Add Document'}</span>
              <span className="sm:hidden">{language === 'id' ? 'Tambah' : 'Add'}</span>
            </button>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="mb-6 sm:mb-8">
          <div className="card p-4 sm:p-6">
            <div className="responsive-grid-4 gap-4">
              {/* Search */}
              <div className="col-span-full sm:col-span-2">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {language === 'id' ? 'Cari Dokumen' : 'Search Documents'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder={language === 'id' ? 'Nama atau nomor dokumen...' : 'Document name or number...'}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-field pl-10 w-full text-sm sm:text-base"
                  />
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                </div>
              </div>

              {/* Status Filter */}
              <div className="col-span-full sm:col-span-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {language === 'id' ? 'Status' : 'Status'}
                </label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as DocumentStatus | 'ALL')}
                  className="input-field w-full text-sm sm:text-base"
                >
                  <option value="ALL">{language === 'id' ? 'Semua Status' : 'All Status'}</option>
                  <option value={DocumentStatus.ACTIVE}>{language === 'id' ? 'Aktif' : 'Active'}</option>
                  <option value={DocumentStatus.EXPIRING_SOON}>{language === 'id' ? 'Segera Berakhir' : 'Expiring Soon'}</option>
                  <option value={DocumentStatus.EXPIRED}>{language === 'id' ? 'Kedaluwarsa' : 'Expired'}</option>
                </select>
              </div>

              {/* Type Filter */}
              <div className="col-span-full sm:col-span-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {language === 'id' ? 'Jenis Dokumen' : 'Document Type'}
                </label>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value as DocumentType | 'ALL')}
                  className="input-field w-full text-sm sm:text-base"
                >
                  <option value="ALL">{language === 'id' ? 'Semua Jenis' : 'All Types'}</option>
                  <option value={DocumentType.KTP}>KTP</option>
                  <option value={DocumentType.SIM_A}>SIM A</option>
                  <option value={DocumentType.SIM_B}>SIM B</option>
                  <option value={DocumentType.SIM_C}>SIM C</option>
                  <option value={DocumentType.PASSPORT}>{language === 'id' ? 'Paspor' : 'Passport'}</option>
                  <option value={DocumentType.STNK}>STNK</option>
                </select>
              </div>

              {/* Sort */}
              <div className="col-span-full sm:col-span-1">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {language === 'id' ? 'Urutkan' : 'Sort By'}
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'name' | 'expiryDate' | 'createdAt')}
                  className="input-field w-full text-sm sm:text-base"
                >
                  <option value="expiryDate">{language === 'id' ? 'Tanggal Berakhir' : 'Expiry Date'}</option>
                  <option value="name">{language === 'id' ? 'Nama Dokumen' : 'Document Name'}</option>
                  <option value="createdAt">{language === 'id' ? 'Tanggal Ditambahkan' : 'Date Added'}</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="responsive-grid-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="card p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">
                  {language === 'id' ? 'Total Dokumen' : 'Total Documents'}
                </p>
                <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{documents.length}</p>
              </div>
              <div className="p-2 sm:p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
                <FileText className="w-4 h-4 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </div>

          <div className="card p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">
                  {language === 'id' ? 'Aktif' : 'Active'}
                </p>
                <p className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400">
                  {documents.filter(d => d.status === DocumentStatus.ACTIVE).length}
                </p>
              </div>
              <div className="p-2 sm:p-3 bg-green-100 dark:bg-green-900 rounded-full">
                <svg className="w-4 h-4 sm:w-6 sm:h-6 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="card p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">
                  {language === 'id' ? 'Akan Berakhir' : 'Expiring Soon'}
                </p>
                <p className="text-xl sm:text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                  {documents.filter(d => d.status === DocumentStatus.EXPIRING_SOON).length}
                </p>
              </div>
              <div className="p-2 sm:p-3 bg-yellow-100 dark:bg-yellow-900 rounded-full">
                <svg className="w-4 h-4 sm:w-6 sm:h-6 text-yellow-600 dark:text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="card p-4 sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-600 dark:text-gray-400">
                  {language === 'id' ? 'Kedaluwarsa' : 'Expired'}
                </p>
                <p className="text-xl sm:text-2xl font-bold text-red-600 dark:text-red-400">
                  {documents.filter(d => d.status === DocumentStatus.EXPIRED).length}
                </p>
              </div>
              <div className="p-2 sm:p-3 bg-red-100 dark:bg-red-900 rounded-full">
                <svg className="w-4 h-4 sm:w-6 sm:h-6 text-red-600 dark:text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        {/* Documents Grid */}
        {filteredAndSortedDocuments.length > 0 ? (
          <div className="responsive-grid-3 gap-4 sm:gap-6">
            {filteredAndSortedDocuments.map((document) => (
              <DocumentCard
                key={document.id}
                document={document}
                onUpdate={(updatedDoc) => {
                  const updatedDocs = documents.map(d => d.id === updatedDoc.id ? updatedDoc : d);
                  // Update through context
                }}
                onDelete={(docId) => {
                  const updatedDocs = documents.filter(d => d.id !== docId);
                  // Delete through context
                }}
              />
            ))}
          </div>
        ) : (
          <div className="card text-center py-8 sm:py-12">
            <div className="mx-auto w-16 h-16 sm:w-24 sm:h-24 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
              <FileText className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400 dark:text-gray-500" />
            </div>
            <h3 className="text-base sm:text-lg font-medium text-gray-900 dark:text-white mb-2">
              {language === 'id' ? 'Tidak ada dokumen ditemukan' : 'No documents found'}
            </h3>
            <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 mb-6">
              {searchTerm || filterStatus !== 'ALL' || filterType !== 'ALL' 
                ? (language === 'id' ? 'Coba ubah filter atau kata kunci pencarian Anda.' : 'Try changing the filters or search keywords.')
                : (language === 'id' ? 'Mulai dengan menambahkan dokumen pertama Anda.' : 'Start by adding your first document.')
              }
            </p>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="btn-primary text-sm sm:text-base py-2 sm:py-3 px-4 sm:px-6"
            >
              {language === 'id' ? 'Tambah Dokumen Pertama' : 'Add First Document'}
            </button>
          </div>
        )}
      </div>

      {/* Add Document Modal */}
      {isAddModalOpen && (
        <AddDocumentModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onAdd={handleAddDocument}
        />
      )}
    </div>
  );
};

export default DocumentList;