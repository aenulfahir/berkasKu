import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { CheckCircle, XCircle, Loader2, Mail } from 'lucide-react';

type ConfirmationStatus = 'loading' | 'success' | 'error' | 'expired';

const EmailConfirmation: React.FC = () => {
  const [status, setStatus] = useState<ConfirmationStatus>('loading');
  const [message, setMessage] = useState('');
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const { theme } = useTheme();

  const t = {
    title: language === 'id' ? 'Konfirmasi Email' : 'Email Confirmation',
    confirming: language === 'id' ? 'Mengonfirmasi email Anda...' : 'Confirming your email...',
    success: language === 'id' ? 'Email berhasil dikonfirmasi!' : 'Email confirmed successfully!',
    successMessage: language === 'id' 
      ? 'Akun Anda telah diaktifkan. Anda sekarang dapat masuk ke aplikasi.' 
      : 'Your account has been activated. You can now sign in to the application.',
    error: language === 'id' ? 'Konfirmasi gagal' : 'Confirmation failed',
    expired: language === 'id' ? 'Link kedaluwarsa' : 'Link expired',
    expiredMessage: language === 'id'
      ? 'Link konfirmasi telah kedaluwarsa. Silakan minta link konfirmasi baru.'
      : 'The confirmation link has expired. Please request a new confirmation link.',
    errorMessage: language === 'id'
      ? 'Terjadi kesalahan saat mengonfirmasi email. Silakan coba lagi.'
      : 'An error occurred while confirming your email. Please try again.',
    goToLogin: language === 'id' ? 'Masuk ke Aplikasi' : 'Go to Login',
    requestNew: language === 'id' ? 'Minta Link Baru' : 'Request New Link'
  };

  useEffect(() => {
    const confirmEmail = async () => {
      try {
        const token = searchParams.get('token');
        const type = searchParams.get('type');

        if (!token || type !== 'signup') {
          setStatus('error');
          setMessage(t.errorMessage);
          return;
        }

        const { data, error } = await supabase.auth.verifyOtp({
          token_hash: token,
          type: 'signup'
        });

        if (error) {
          console.error('Email confirmation error:', error);
          
          if (error.message.includes('expired')) {
            setStatus('expired');
            setMessage(t.expiredMessage);
          } else {
            setStatus('error');
            setMessage(error.message || t.errorMessage);
          }
          return;
        }

        if (data.user) {
          setStatus('success');
          setMessage(t.successMessage);
          
          // Redirect to login after 3 seconds
          setTimeout(() => {
            navigate('/login');
          }, 3000);
        }
      } catch (err) {
        console.error('Unexpected error:', err);
        setStatus('error');
        setMessage(t.errorMessage);
      }
    };

    confirmEmail();
  }, [searchParams, navigate, t]);

  const handleGoToLogin = () => {
    navigate('/login');
  };

  const handleRequestNewLink = () => {
    navigate('/register');
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'loading':
        return <Loader2 className="w-16 h-16 text-blue-500 animate-spin" />;
      case 'success':
        return <CheckCircle className="w-16 h-16 text-green-500" />;
      case 'error':
      case 'expired':
        return <XCircle className="w-16 h-16 text-red-500" />;
      default:
        return <Mail className="w-16 h-16 text-gray-500" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'success':
        return 'text-green-600 dark:text-green-400';
      case 'error':
      case 'expired':
        return 'text-red-600 dark:text-red-400';
      default:
        return 'text-blue-600 dark:text-blue-400';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className={`max-w-md w-full rounded-2xl shadow-xl p-8 text-center ${
        theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'
      }`}>
        {/* Icon */}
        <div className="flex justify-center mb-6">
          {getStatusIcon()}
        </div>

        {/* Title */}
        <h1 className={`text-2xl font-bold mb-4 ${
          theme === 'dark' ? 'text-white' : 'text-gray-900'
        }`}>
          {t.title}
        </h1>

        {/* Status Message */}
        <div className="mb-8">
          {status === 'loading' && (
            <p className={`text-lg ${getStatusColor()}`}>
              {t.confirming}
            </p>
          )}
          
          {status === 'success' && (
            <div>
              <p className={`text-lg font-semibold mb-2 ${getStatusColor()}`}>
                {t.success}
              </p>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>
                {message}
              </p>
              <p className={`text-xs mt-2 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}>
                {language === 'id' 
                  ? 'Anda akan diarahkan ke halaman login dalam beberapa detik...'
                  : 'You will be redirected to the login page in a few seconds...'
                }
              </p>
            </div>
          )}
          
          {(status === 'error' || status === 'expired') && (
            <div>
              <p className={`text-lg font-semibold mb-2 ${getStatusColor()}`}>
                {status === 'expired' ? t.expired : t.error}
              </p>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>
                {message}
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="space-y-3">
          {status === 'success' && (
            <button
              onClick={handleGoToLogin}
              className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl font-medium transition-all duration-200 hover:scale-105 hover:shadow-lg hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
            >
              {t.goToLogin}
            </button>
          )}
          
          {status === 'expired' && (
            <button
              onClick={handleRequestNewLink}
              className="w-full py-3 px-4 bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-xl font-medium transition-all duration-200 hover:scale-105 hover:shadow-lg hover:from-orange-700 hover:to-orange-800 focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
            >
              {t.requestNew}
            </button>
          )}
          
          {status === 'error' && (
            <div className="space-y-2">
              <button
                onClick={handleRequestNewLink}
                className="w-full py-3 px-4 bg-gradient-to-r from-orange-600 to-orange-700 text-white rounded-xl font-medium transition-all duration-200 hover:scale-105 hover:shadow-lg hover:from-orange-700 hover:to-orange-800 focus:ring-2 focus:ring-orange-500 focus:ring-offset-2"
              >
                {t.requestNew}
              </button>
              <button
                onClick={handleGoToLogin}
                className={`w-full py-3 px-4 rounded-xl border-2 font-medium transition-all duration-200 hover:scale-105 ${
                  theme === 'dark'
                    ? 'border-gray-600 text-gray-300 hover:bg-gray-700 hover:border-gray-500'
                    : 'border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
                }`}
              >
                {t.goToLogin}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EmailConfirmation;