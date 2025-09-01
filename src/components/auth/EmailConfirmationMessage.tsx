import React from 'react';
import { Mail, ArrowLeft, RefreshCw } from 'lucide-react';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';

interface EmailConfirmationMessageProps {
  email: string;
  onBackToLogin: () => void;
  onResendEmail?: () => void;
  isResending?: boolean;
}

const EmailConfirmationMessage: React.FC<EmailConfirmationMessageProps> = ({
  email,
  onBackToLogin,
  onResendEmail,
  isResending = false
}) => {
  const { language } = useLanguage();
  const { theme } = useTheme();

  const t = {
    title: language === 'id' ? 'Periksa Email Anda' : 'Check Your Email',
    message: language === 'id' 
      ? 'Kami telah mengirimkan link konfirmasi ke email Anda. Silakan periksa inbox dan klik link tersebut untuk mengaktifkan akun Anda.'
      : 'We have sent a confirmation link to your email. Please check your inbox and click the link to activate your account.',
    emailSentTo: language === 'id' ? 'Email dikirim ke:' : 'Email sent to:',
    checkSpam: language === 'id' 
      ? 'Tidak menemukan email? Periksa folder spam atau junk mail Anda.'
      : 'Can\'t find the email? Check your spam or junk mail folder.',
    resendEmail: language === 'id' ? 'Kirim Ulang Email' : 'Resend Email',
    resending: language === 'id' ? 'Mengirim...' : 'Sending...',
    backToLogin: language === 'id' ? 'Kembali ke Login' : 'Back to Login',
    instructions: language === 'id'
      ? 'Setelah mengklik link konfirmasi, Anda dapat kembali ke halaman ini untuk masuk.'
      : 'After clicking the confirmation link, you can return to this page to sign in.'
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className={`rounded-2xl shadow-xl p-8 animate-fade-in-up ${
        theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'
      }`}>
        {/* Icon */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-scale-in">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <h2 className={`text-2xl font-bold mb-2 ${
            theme === 'dark' ? 'text-white' : 'text-gray-900'
          }`}>
            {t.title}
          </h2>
        </div>

        {/* Message */}
        <div className="text-center mb-8">
          <p className={`text-sm mb-4 leading-relaxed ${
            theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
          }`}>
            {t.message}
          </p>
          
          <div className={`p-4 rounded-lg mb-4 ${
            theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
          }`}>
            <p className={`text-xs mb-1 ${
              theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
            }`}>
              {t.emailSentTo}
            </p>
            <p className={`font-medium ${
              theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
            }`}>
              {email}
            </p>
          </div>

          <p className={`text-xs ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
          }`}>
            {t.checkSpam}
          </p>
        </div>

        {/* Instructions */}
        <div className={`p-4 rounded-lg mb-6 border-l-4 border-blue-500 ${
          theme === 'dark' ? 'bg-blue-900/20' : 'bg-blue-50'
        }`}>
          <p className={`text-sm ${
            theme === 'dark' ? 'text-blue-300' : 'text-blue-700'
          }`}>
            {t.instructions}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          {onResendEmail && (
            <button
              onClick={onResendEmail}
              disabled={isResending}
              className={`w-full py-3 px-4 rounded-xl font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
                isResending
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:scale-105 hover:shadow-lg hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
              }`}
            >
              {isResending ? (
                <>
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                  <span>{t.resending}</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4" />
                  <span>{t.resendEmail}</span>
                </>
              )}
            </button>
          )}
          
          <button
            onClick={onBackToLogin}
            className={`w-full py-3 px-4 rounded-xl border-2 font-medium transition-all duration-200 flex items-center justify-center space-x-2 hover:scale-105 ${
              theme === 'dark'
                ? 'border-gray-600 text-gray-300 hover:bg-gray-700 hover:border-gray-500'
                : 'border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
            }`}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.backToLogin}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default EmailConfirmationMessage;