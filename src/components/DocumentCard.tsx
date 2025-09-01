import React from 'react';
import type { Document } from '../types';
import { DocumentStatus, DocumentType } from '../types';

interface DocumentCardProps {
  document: Document;
  onClick?: () => void;
}

const DocumentCard: React.FC<DocumentCardProps> = ({ document, onClick }) => {
  const getStatusColor = (status: DocumentStatus) => {
    switch (status) {
      case DocumentStatus.ACTIVE:
        return 'bg-green-100 text-green-800 border-green-200';
      case DocumentStatus.EXPIRED:
        return 'bg-red-100 text-red-800 border-red-200';
      case DocumentStatus.EXPIRING_SOON:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case DocumentStatus.RENEWAL_IN_PROGRESS:
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: DocumentStatus) => {
    switch (status) {
      case DocumentStatus.ACTIVE:
        return 'Aktif';
      case DocumentStatus.EXPIRED:
        return 'Kedaluwarsa';
      case DocumentStatus.EXPIRING_SOON:
        return 'Segera Berakhir';
      case DocumentStatus.RENEWAL_IN_PROGRESS:
        return 'Dalam Perpanjangan';
      default:
        return 'Tidak Diketahui';
    }
  };

  const getDocumentIcon = (type: DocumentType) => {
    switch (type) {
      case DocumentType.KTP:
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-6 0" />
          </svg>
        );
      case DocumentType.SIM_A:
      case DocumentType.SIM_B:
      case DocumentType.SIM_C:
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
          </svg>
        );
      case DocumentType.PASSPORT:
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        );
      case DocumentType.STNK:
      case DocumentType.BPKB:
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        );
      default:
        return (
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        );
    }
  };

  const getDaysUntilExpiry = () => {
    const today = new Date();
    const expiry = new Date(document.expiryDate);
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysUntilExpiry = getDaysUntilExpiry();

  return (
    <div 
      className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 group cursor-pointer border border-gray-100 hover:border-blue-200 transform hover:-translate-y-2 overflow-hidden relative"
      onClick={onClick}
    >
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-transparent to-purple-50/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
      
      <div className="relative p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl flex items-center justify-center text-blue-600 group-hover:from-blue-200 group-hover:to-purple-200 transition-all duration-300 shadow-md group-hover:shadow-lg transform group-hover:scale-110">
              <div className="transform group-hover:rotate-12 transition-transform duration-300">
                {getDocumentIcon(document.type)}
              </div>
            </div>
            <div>
              <h3 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300 text-lg">{document.name}</h3>
              <p className="text-sm text-gray-500 group-hover:text-gray-600 transition-colors duration-300">{document.number}</p>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all duration-300 hover:scale-110 shadow-sm ${getStatusColor(document.status)}`}>
            {getStatusText(document.status)}
          </span>
        </div>

        <div className="space-y-3">
          <div className="flex justify-between text-sm items-center bg-gray-50/50 group-hover:bg-blue-50/50 p-3 rounded-xl transition-all duration-300 border border-transparent group-hover:border-blue-100">
            <span className="text-gray-600 font-medium flex items-center space-x-2">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3a2 2 0 012-2h4a2 2 0 012 2v4m-6 0V6a2 2 0 012-2h4a2 2 0 012 2v1m-6 0h8m-8 0H6a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V9a2 2 0 00-2-2h-2" />
              </svg>
              <span>Berlaku hingga</span>
            </span>
            <span className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
              {new Date(document.expiryDate).toLocaleDateString('id-ID')}
            </span>
          </div>
          
          {daysUntilExpiry > 0 && daysUntilExpiry <= 90 && (
            <div className="flex justify-between text-sm items-center bg-gray-50/50 group-hover:bg-blue-50/50 p-3 rounded-xl transition-all duration-300 border border-transparent group-hover:border-blue-100">
              <span className="text-gray-600 font-medium flex items-center space-x-2">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Sisa waktu</span>
              </span>
              <span className={`font-bold px-2 py-1 rounded-lg text-xs transition-all duration-300 ${
                daysUntilExpiry <= 30 ? 'bg-red-100 text-red-700 group-hover:bg-red-200' : 
                daysUntilExpiry <= 60 ? 'bg-yellow-100 text-yellow-700 group-hover:bg-yellow-200' : 'bg-green-100 text-green-700 group-hover:bg-green-200'
              }`}>
                {daysUntilExpiry} hari
              </span>
            </div>
          )}
          
          <div className="flex justify-between text-sm items-center bg-gray-50/50 group-hover:bg-blue-50/50 p-3 rounded-xl transition-all duration-300 border border-transparent group-hover:border-blue-100">
            <span className="text-gray-600 font-medium flex items-center space-x-2">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <span>Penerbit</span>
            </span>
            <span className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">{document.issuingAuthority}</span>
          </div>
        </div>

        {document.notes && (
          <div className="mt-4 pt-4 border-t border-gray-100 group-hover:border-blue-100 transition-colors duration-300">
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-3 rounded-xl border border-blue-100">
              <p className="text-xs text-gray-700 font-medium leading-relaxed">{document.notes}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentCard;