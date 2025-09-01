import React from 'react';
import { useDocuments } from '../contexts/DocumentContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import { Bell, Calendar, Clock, AlertTriangle, CheckCircle } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { id, enUS } from 'date-fns/locale';

const Reminders: React.FC = () => {
  const { documents } = useDocuments();
  const { language } = useLanguage();
  const { authState } = useAuth();
  const { user } = authState;

  // Filter dokumen berdasarkan status kedaluwarsa
  const expiredDocs = documents.filter(doc => {
    const expiryDate = new Date(doc.expiryDate);
    return expiryDate < new Date();
  });

  const expiringSoon = documents.filter(doc => {
    const expiryDate = new Date(doc.expiryDate);
    const daysUntilExpiry = differenceInDays(expiryDate, new Date());
    return daysUntilExpiry > 0 && daysUntilExpiry <= 30;
  });

  const upcomingRenewals = documents.filter(doc => {
    const expiryDate = new Date(doc.expiryDate);
    const daysUntilExpiry = differenceInDays(expiryDate, new Date());
    return daysUntilExpiry > 30 && daysUntilExpiry <= 90;
  });

  const getUrgencyColor = (daysLeft: number) => {
    if (daysLeft < 0) return 'text-red-600 bg-red-50 border-red-200';
    if (daysLeft <= 7) return 'text-red-600 bg-red-50 border-red-200';
    if (daysLeft <= 30) return 'text-orange-600 bg-orange-50 border-orange-200';
    return 'text-blue-600 bg-blue-50 border-blue-200';
  };

  const getUrgencyIcon = (daysLeft: number) => {
    if (daysLeft < 0) return <AlertTriangle className="h-5 w-5 text-red-500" />;
    if (daysLeft <= 7) return <AlertTriangle className="h-5 w-5 text-red-500" />;
    if (daysLeft <= 30) return <Clock className="h-5 w-5 text-orange-500" />;
    return <Calendar className="h-5 w-5 text-blue-500" />;
  };

  const ReminderCard = ({ doc, daysLeft }: { doc: any; daysLeft: number }) => (
    <div className={`card p-4 sm:p-6 border-l-4 ${getUrgencyColor(daysLeft)}`}>
      <div className="responsive-flex items-start justify-between gap-4">
        <div className="flex items-start space-x-3 sm:space-x-4 flex-1">
          <div className="flex-shrink-0">
            {getUrgencyIcon(daysLeft)}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-1 truncate">{doc.name}</h3>
            <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-2">{doc.documentNumber}</p>
            <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 text-xs sm:text-sm text-gray-500 dark:text-gray-400 space-y-1 sm:space-y-0">
              <span>
                {language === 'id' ? 'Berlaku hingga: ' : 'Valid until: '}
                {format(new Date(doc.expiryDate), 'dd MMMM yyyy', { locale: language === 'id' ? id : enUS })}
              </span>
              <span className="hidden sm:inline">•</span>
              <span>
                {language === 'id' ? 'Penerbit: ' : 'Issuer: '}{doc.issuingAuthority}
              </span>
            </div>
          </div>
        </div>
        <div className={`px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium ${getUrgencyColor(daysLeft)} whitespace-nowrap`}>
          {daysLeft < 0 
            ? (language === 'id' ? `${Math.abs(daysLeft)} hari lalu` : `${Math.abs(daysLeft)} days ago`)
            : (language === 'id' ? `${daysLeft} hari lagi` : `${daysLeft} days left`)
          }
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="container-responsive py-6 sm:py-8">
        {/* Header */}
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 dark:from-blue-700 dark:via-blue-800 dark:to-purple-800 rounded-xl sm:rounded-2xl shadow-lg p-6 sm:p-8 mb-6 sm:mb-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
          <div className="absolute -top-4 -right-4 w-16 h-16 sm:w-24 sm:h-24 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute -bottom-4 -left-4 w-20 h-20 sm:w-32 sm:h-32 bg-white/5 rounded-full blur-2xl"></div>
          
          <div className="relative responsive-flex items-center space-x-3 sm:space-x-4">
            <div className="w-12 h-12 sm:w-16 sm:h-16 bg-white/20 backdrop-blur-sm rounded-xl sm:rounded-2xl flex items-center justify-center flex-shrink-0">
              <Bell className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-1 sm:mb-2 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                {language === 'id' ? 'Pengingat' : 'Reminders'}
              </h1>
              <p className="text-blue-100 text-sm sm:text-base lg:text-lg font-medium">
                {language === 'id' 
                  ? 'Pantau dokumen yang akan kedaluwarsa dan perlu diperpanjang'
                  : 'Monitor documents that are expiring and need renewal'
                }
              </p>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="responsive-grid-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <div className="card p-4 sm:p-6 border border-red-100 dark:border-red-800 hover:border-red-200 dark:hover:border-red-700">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{expiredDocs.length}</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-medium">
                  {language === 'id' ? 'Sudah Kedaluwarsa' : 'Already Expired'}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-4 sm:p-6 border border-orange-100 dark:border-orange-800 hover:border-orange-200 dark:hover:border-orange-700">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0">
                <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{expiringSoon.length}</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-medium">
                  {language === 'id' ? 'Akan Kedaluwarsa (30 hari)' : 'Expiring Soon (30 days)'}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-4 sm:p-6 border border-blue-100 dark:border-blue-800 hover:border-blue-200 dark:hover:border-blue-700">
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0">
                <Calendar className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">{upcomingRenewals.length}</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 font-medium">
                  {language === 'id' ? 'Perpanjangan Mendatang' : 'Upcoming Renewals'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Dokumen Kedaluwarsa */}
        {expiredDocs.length > 0 && (
          <div className="mb-6 sm:mb-8">
            <div className="responsive-flex space-x-2 sm:space-x-3 mb-4 sm:mb-6">
              <AlertTriangle className="h-5 w-5 sm:h-6 sm:w-6 text-red-500 flex-shrink-0" />
              <h2 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white">
                {language === 'id' ? 'Dokumen Kedaluwarsa' : 'Expired Documents'}
              </h2>
              <span className="bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap">
                {expiredDocs.length} {language === 'id' ? 'dokumen' : 'documents'}
              </span>
            </div>
            <div className="space-y-3 sm:space-y-4">
              {expiredDocs.map(doc => {
                const daysLeft = differenceInDays(new Date(doc.expiryDate), new Date());
                return <ReminderCard key={doc.id} doc={doc} daysLeft={daysLeft} />;
              })}
            </div>
          </div>
        )}

        {/* Dokumen Akan Kedaluwarsa */}
        {expiringSoon.length > 0 && (
          <div className="mb-6 sm:mb-8">
            <div className="responsive-flex space-x-2 sm:space-x-3 mb-4 sm:mb-6">
              <Clock className="h-5 w-5 sm:h-6 sm:w-6 text-orange-500 flex-shrink-0" />
              <h2 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white">
                {language === 'id' ? 'Akan Kedaluwarsa (30 Hari)' : 'Expiring Soon (30 Days)'}
              </h2>
              <span className="bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap">
                {expiringSoon.length} {language === 'id' ? 'dokumen' : 'documents'}
              </span>
            </div>
            <div className="space-y-3 sm:space-y-4">
              {expiringSoon.map(doc => {
                const daysLeft = differenceInDays(new Date(doc.expiryDate), new Date());
                return <ReminderCard key={doc.id} doc={doc} daysLeft={daysLeft} />;
              })}
            </div>
          </div>
        )}

        {/* Perpanjangan Mendatang */}
        {upcomingRenewals.length > 0 && (
          <div className="mb-6 sm:mb-8">
            <div className="responsive-flex space-x-2 sm:space-x-3 mb-4 sm:mb-6">
              <Calendar className="h-5 w-5 sm:h-6 sm:w-6 text-blue-500 flex-shrink-0" />
              <h2 className="text-lg sm:text-2xl font-bold text-gray-900 dark:text-white">
                {language === 'id' ? 'Perpanjangan Mendatang' : 'Upcoming Renewals'}
              </h2>
              <span className="bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap">
                {upcomingRenewals.length} {language === 'id' ? 'dokumen' : 'documents'}
              </span>
            </div>
            <div className="space-y-3 sm:space-y-4">
              {upcomingRenewals.map(doc => {
                const daysLeft = differenceInDays(new Date(doc.expiryDate), new Date());
                return <ReminderCard key={doc.id} doc={doc} daysLeft={daysLeft} />;
              })}
            </div>
          </div>
        )}

        {/* Empty State */}
        {expiredDocs.length === 0 && expiringSoon.length === 0 && upcomingRenewals.length === 0 && (
          <div className="card p-8 sm:p-12 text-center border border-gray-100 dark:border-gray-700">
            <CheckCircle className="h-16 w-16 sm:h-20 sm:w-20 text-green-500 mx-auto mb-4 sm:mb-6" />
            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">
              {language === 'id' ? 'Semua Dokumen Dalam Kondisi Baik' : 'All Documents Are in Good Condition'}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-base sm:text-lg mb-4 sm:mb-6">
              {language === 'id' 
                ? 'Tidak ada dokumen yang memerlukan perhatian khusus saat ini.'
                : 'No documents require special attention at this time.'}
            </p>
            <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 sm:p-6 border border-green-100 dark:border-green-800">
              <p className="text-green-800 dark:text-green-200 font-medium text-sm sm:text-base">
                💡 {language === 'id' 
                  ? 'Tip: Periksa kembali pengingat ini secara berkala untuk memastikan dokumen Anda selalu up-to-date.'
                  : 'Tip: Check these reminders regularly to ensure your documents are always up-to-date.'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reminders;