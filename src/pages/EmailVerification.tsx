import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { Mail, ArrowLeft, RefreshCw, CheckCircle, XCircle } from 'lucide-react';

const EmailVerification: React.FC = () => {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { language } = useLanguage();
  const { theme } = useTheme();
  
  const email = searchParams.get('email') || '';

  const t = {
    title: language === 'id' ? 'Verifikasi Email' : 'Email Verification',
    subtitle: language === 'id' 
      ? 'Masukkan kode 6 digit yang telah dikirim ke email Anda'
      : 'Enter the 6-digit code sent to your email',
    emailSentTo: language === 'id' ? 'Kode dikirim ke:' : 'Code sent to:',
    enterCode: language === 'id' ? 'Masukkan kode verifikasi' : 'Enter verification code',
    verify: language === 'id' ? 'Verifikasi' : 'Verify',
    verifying: language === 'id' ? 'Memverifikasi...' : 'Verifying...',
    resendCode: language === 'id' ? 'Kirim Ulang Kode' : 'Resend Code',
    resending: language === 'id' ? 'Mengirim...' : 'Sending...',
    backToRegister: language === 'id' ? 'Kembali ke Registrasi' : 'Back to Register',
    success: language === 'id' ? 'Email berhasil diverifikasi!' : 'Email verified successfully!',
    successMessage: language === 'id' 
      ? 'Akun Anda telah diaktifkan. Anda akan diarahkan ke halaman login.'
      : 'Your account has been activated. You will be redirected to the login page.',
    invalidCode: language === 'id' ? 'Kode verifikasi tidak valid' : 'Invalid verification code',
    expiredCode: language === 'id' ? 'Kode verifikasi telah kedaluwarsa' : 'Verification code has expired',
    networkError: language === 'id' ? 'Terjadi kesalahan jaringan' : 'Network error occurred',
    checkSpam: language === 'id' 
      ? 'Tidak menerima kode? Periksa folder spam Anda'
      : 'Didn\'t receive the code? Check your spam folder'
  };

  useEffect(() => {
    // Focus on first input when component mounts
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleCodeChange = (index: number, value: string) => {
    // Only allow numbers
    if (!/^\d*$/.test(value)) return;
    
    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);
    setError('');

    // Auto-focus next input
    if (value && index < 5 && inputRefs.current[index + 1]) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      // Focus previous input on backspace if current is empty
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'Enter') {
      handleVerify();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    const newCode = [...code];
    
    for (let i = 0; i < pastedData.length; i++) {
      newCode[i] = pastedData[i];
    }
    
    setCode(newCode);
    setError('');
    
    // Focus the next empty input or the last input
    const nextEmptyIndex = newCode.findIndex(digit => !digit);
    const focusIndex = nextEmptyIndex !== -1 ? nextEmptyIndex : 5;
    inputRefs.current[focusIndex]?.focus();
  };

  const handleVerify = async () => {
    const verificationCode = code.join('');
    
    if (verificationCode.length !== 6) {
      setError(language === 'id' ? 'Masukkan kode 6 digit' : 'Please enter 6-digit code');
      return;
    }

    setIsVerifying(true);
    setError('');

    try {
      const { data, error: verifyError } = await supabase.auth.verifyOtp({
        email,
        token: verificationCode,
        type: 'signup'
      });

      if (verifyError) {
        console.error('Verification error:', verifyError);
        
        if (verifyError.message.includes('expired')) {
          setError(t.expiredCode);
        } else if (verifyError.message.includes('invalid')) {
          setError(t.invalidCode);
        } else {
          setError(verifyError.message || t.networkError);
        }
        return;
      }

      if (data.user) {
        setSuccess(true);
        // Redirect to login after 2 seconds
        setTimeout(() => {
          navigate('/auth', { replace: true });
        }, 2000);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError(t.networkError);
    } finally {
      setIsVerifying(false);
    }
  };

  const handleResendCode = async () => {
    if (!email) {
      setError(language === 'id' ? 'Email tidak ditemukan' : 'Email not found');
      return;
    }

    setIsResending(true);
    setError('');

    try {
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email: email
      });

      if (resendError) {
        setError(resendError.message || t.networkError);
      } else {
        // Clear the code inputs
        setCode(['', '', '', '', '', '']);
        inputRefs.current[0]?.focus();
      }
    } catch (err) {
      console.error('Resend error:', err);
      setError(t.networkError);
    } finally {
      setIsResending(false);
    }
  };

  const handleBackToRegister = () => {
    navigate('/auth', { replace: true });
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <div className="w-full max-w-md mx-auto">
          <div className={`rounded-2xl shadow-xl p-8 animate-fade-in-up ${
            theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'
          }`}>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-scale-in">
                <CheckCircle className="w-8 h-8 text-white" />
              </div>
              <h2 className={`text-2xl font-bold mb-2 ${
                theme === 'dark' ? 'text-white' : 'text-gray-900'
              }`}>
                {t.success}
              </h2>
              <p className={`text-sm ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
              }`}>
                {t.successMessage}
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md mx-auto">
        <div className={`rounded-2xl shadow-xl p-8 animate-fade-in-up ${
          theme === 'dark' ? 'bg-gray-800 border border-gray-700' : 'bg-white'
        }`}>
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-scale-in">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <h2 className={`text-2xl font-bold mb-2 ${
              theme === 'dark' ? 'text-white' : 'text-gray-900'
            }`}>
              {t.title}
            </h2>
            <p className={`text-sm ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
            }`}>
              {t.subtitle}
            </p>
          </div>

          {/* Email Display */}
          {email && (
            <div className={`p-4 rounded-lg mb-6 ${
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
          )}

          {/* Code Input */}
          <div className="mb-6">
            <label className={`block text-sm font-medium mb-3 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}>
              {t.enterCode}
            </label>
            <div className="flex justify-center space-x-3">
              {code.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => (inputRefs.current[index] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleCodeChange(index, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(index, e)}
                  onPaste={handlePaste}
                  className={`w-12 h-12 text-center text-lg font-bold border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                    theme === 'dark'
                      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500'
                      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500'
                  } ${error ? 'border-red-500' : ''}`}
                />
              ))}
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center space-x-2">
              <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
            </div>
          )}

          {/* Help Text */}
          <p className={`text-xs text-center mb-6 ${
            theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
          }`}>
            {t.checkSpam}
          </p>

          {/* Action Buttons */}
          <div className="space-y-3">
            <button
              onClick={handleVerify}
              disabled={isVerifying || code.join('').length !== 6}
              className={`w-full py-3 px-4 rounded-xl font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
                isVerifying || code.join('').length !== 6
                  ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:scale-105 hover:shadow-lg hover:from-blue-700 hover:to-blue-800 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2'
              }`}
            >
              {isVerifying ? (
                <>
                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                  <span>{t.verifying}</span>
                </>
              ) : (
                <span>{t.verify}</span>
              )}
            </button>

            <button
              onClick={handleResendCode}
              disabled={isResending}
              className={`w-full py-3 px-4 rounded-xl font-medium transition-all duration-200 flex items-center justify-center space-x-2 ${
                isResending
                  ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-orange-600 to-orange-700 text-white hover:scale-105 hover:shadow-lg hover:from-orange-700 hover:to-orange-800 focus:ring-2 focus:ring-orange-500 focus:ring-offset-2'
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
                  <span>{t.resendCode}</span>
                </>
              )}
            </button>

            <button
              onClick={handleBackToRegister}
              className={`w-full py-3 px-4 rounded-xl border-2 font-medium transition-all duration-200 flex items-center justify-center space-x-2 hover:scale-105 ${
                theme === 'dark'
                  ? 'border-gray-600 text-gray-300 hover:bg-gray-700 hover:border-gray-500'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backToRegister}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmailVerification;