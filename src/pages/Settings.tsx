import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Bell, Shield, Palette, Globe, Download, Trash2, Moon, Sun, Monitor, Volume2, VolumeX, Smartphone, Layout, Zap, Eye, Save, RotateCcw, Upload, User, Mail, Lock, CheckCircle } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useSettings } from '../contexts/SettingsContext';
import { useAuth } from '../contexts/AuthContext';
import { UserSettingsService } from '../services/userSettingsService';
import type { FontSize, Layout as LayoutType, AnimationSpeed } from '../contexts/SettingsContext';

const Settings: React.FC = () => {
  const { theme, toggleTheme, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { authState, updateProfile, updatePassword, updateEmail, sendEmailVerification } = useAuth();
  const { 
    settings, 
    updateNotificationSettings, 
    updateAppearanceSettings, 
    updatePrivacySettings, 
    resetSettings,
    exportSettings,
    importSettings
  } = useSettings();
  const { user } = authState;
  
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [importText, setImportText] = useState('');
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [exportedSettings, setExportedSettings] = useState('');
  
  // Profile form states
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  
  // Password form states
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  
  // Email form states
  const [emailForm, setEmailForm] = useState({
    newEmail: '',
    password: ''
  });
  const [isUpdatingEmail, setIsUpdatingEmail] = useState(false);
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);
  
  // Success/error messages
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleExportSettings = () => {
    const exported = exportSettings();
    setExportedSettings(exported);
    setShowExportDialog(true);
  };

  const handleImportSettings = () => {
    if (importSettings(importText)) {
      setShowImportDialog(false);
      setImportText('');
      alert(t('settingsImported') || 'Pengaturan berhasil diimpor!');
    } else {
      alert(t('settingsImportError') || 'Gagal mengimpor pengaturan. Pastikan format JSON valid.');
    }
  };

  // Update profile form when user changes
  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || '',
        email: user.email || ''
      });
    }
  }, [user]);

  // Auto-hide messages after 5 seconds
  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  // Sync settings to Supabase when they change
  useEffect(() => {
    const syncSettings = async () => {
      if (user?.id) {
        try {
          await UserSettingsService.syncSettingsToSupabase(user.id, {
            theme,
            language,
            display: settings.appearance,
            notifications: settings.notifications,
            privacy: settings.privacy
          });
        } catch (error) {
          console.error('Failed to sync settings:', error);
        }
      }
    };

    syncSettings();
  }, [user?.id, theme, language, settings]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsUpdatingProfile(true);
    setMessage(null);

    try {
      await updateProfile({
        name: profileForm.name
      });
      setMessage({ type: 'success', text: language === 'id' ? 'Profil berhasil diperbarui!' : 'Profile updated successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to update profile' });
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setMessage({ type: 'error', text: language === 'id' ? 'Password baru dan konfirmasi tidak sama' : 'New password and confirmation do not match' });
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setMessage({ type: 'error', text: language === 'id' ? 'Password minimal 6 karakter' : 'Password must be at least 6 characters' });
      return;
    }

    setIsUpdatingPassword(true);
    setMessage(null);

    try {
      await updatePassword(passwordForm.currentPassword, passwordForm.newPassword);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setMessage({ type: 'success', text: language === 'id' ? 'Password berhasil diperbarui!' : 'Password updated successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to update password' });
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleUpdateEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsUpdatingEmail(true);
    setMessage(null);

    try {
      await updateEmail(emailForm.newEmail, emailForm.password);
      setEmailForm({ newEmail: '', password: '' });
      setMessage({ type: 'success', text: language === 'id' ? 'Email berhasil diperbarui! Periksa email untuk verifikasi.' : 'Email updated successfully! Check your email for verification.' });
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to update email' });
    } finally {
      setIsUpdatingEmail(false);
    }
  };

  const handleSendEmailVerification = async () => {
    if (!user) return;

    setIsVerifyingEmail(true);
    setMessage(null);

    try {
      await sendEmailVerification();
      setMessage({ type: 'success', text: language === 'id' ? 'Email verifikasi telah dikirim!' : 'Verification email sent!' });
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : 'Failed to send verification email' });
    } finally {
      setIsVerifyingEmail(false);
    }
  };

  const SettingCard: React.FC<{ title: string; description: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, description, icon, children }) => (
    <div className="card p-responsive">
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
          {icon}
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-1">{title}</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{description}</p>
          {children}
        </div>
      </div>
    </div>
  );

  const ToggleSwitch: React.FC<{ checked: boolean; onChange: (checked: boolean) => void; label: string }> = ({ checked, onChange, label }) => (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm sm:text-base font-medium text-gray-700 dark:text-gray-300">{label}</span>
      <button
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 sm:h-6 sm:w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
          checked ? 'bg-blue-600' : 'bg-gray-200 dark:bg-gray-700'
        }`}
      >
        <span
          className={`inline-block h-3 w-3 sm:h-4 sm:w-4 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-5 sm:translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  const SelectField: React.FC<{ value: string; onChange: (value: string) => void; options: { value: string; label: string }[]; label: string }> = ({ value, onChange, options, label }) => (
    <div className="py-2">
      <label className="block text-sm sm:text-base text-gray-700 dark:text-gray-300 mb-2">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 text-sm sm:text-base"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );

  const SliderField: React.FC<{ value: number; onChange: (value: number) => void; min: number; max: number; label: string }> = ({ value, onChange, min, max, label }) => (
    <div className="py-2">
      <div className="flex justify-between items-center mb-2">
        <label className="text-sm sm:text-base text-gray-700 dark:text-gray-300">{label}</label>
        <span className="text-sm sm:text-base text-gray-500 dark:text-gray-400">{value}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
        className="w-full h-2 sm:h-3 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
      />
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900">
      <div className="container-responsive py-6">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <div className="responsive-flex items-center space-x-3 sm:space-x-4 mb-4">
            <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
              <SettingsIcon className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100">
                {language === 'id' ? 'Pengaturan' : 'Settings'}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
                {language === 'id' ? 'Kelola preferensi dan konfigurasi aplikasi' : 'Manage your app preferences and configuration'}
              </p>
            </div>
          </div>
        </div>

        {/* Success/Error Message */}
        {message && (
          <div className={`p-3 sm:p-4 rounded-lg mb-4 sm:mb-6 ${
            message.type === 'success' 
              ? 'bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800'
              : 'bg-red-100 dark:bg-red-900/20 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'
          }`}>
            <div className="flex items-center gap-2">
              {message.type === 'success' ? (
                <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5" />
              ) : (
                <Shield className="h-4 w-4 sm:h-5 sm:w-5" />
              )}
              <span className="text-sm sm:text-base">{message.text}</span>
            </div>
          </div>
        )}

      <div className="space-y-4 sm:space-y-6">
        {/* Profile Settings */}
        <SettingCard
          title={language === 'id' ? 'Profil Pengguna' : 'User Profile'}
          description={language === 'id' ? 'Kelola informasi profil Anda' : 'Manage your profile information'}
          icon={<User className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />}
        >
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {language === 'id' ? 'Nama' : 'Name'}
              </label>
              <input
                type="text"
                value={profileForm.name}
                onChange={(e) => setProfileForm(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {language === 'id' ? 'Email' : 'Email'}
              </label>
              <input
                type="email"
                value={profileForm.email}
                disabled
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-600 text-gray-500 dark:text-gray-400"
              />
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {language === 'id' ? 'Gunakan form ubah email di bawah untuk mengubah email' : 'Use the change email form below to update your email'}
              </p>
            </div>
            <button
              type="submit"
              disabled={isUpdatingProfile}
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {isUpdatingProfile ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Save className="h-4 w-4" />
              )}
              {language === 'id' ? 'Simpan Profil' : 'Save Profile'}
            </button>
          </form>
        </SettingCard>

        {/* Password Settings */}
        <SettingCard
          title={language === 'id' ? 'Ubah Password' : 'Change Password'}
          description={language === 'id' ? 'Perbarui password akun Anda' : 'Update your account password'}
          icon={<Lock className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />}
        >
          <form onSubmit={handleUpdatePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {language === 'id' ? 'Password Saat Ini' : 'Current Password'}
              </label>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {language === 'id' ? 'Password Baru' : 'New Password'}
              </label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                minLength={6}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                {language === 'id' ? 'Konfirmasi Password Baru' : 'Confirm New Password'}
              </label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                minLength={6}
                required
              />
            </div>
            <button
              type="submit"
              disabled={isUpdatingPassword}
              className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {isUpdatingPassword ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Lock className="h-4 w-4" />
              )}
              {language === 'id' ? 'Ubah Password' : 'Change Password'}
            </button>
          </form>
        </SettingCard>

        {/* Email Settings */}
        <SettingCard
          title={language === 'id' ? 'Pengaturan Email' : 'Email Settings'}
          description={language === 'id' ? 'Kelola email dan verifikasi akun' : 'Manage email and account verification'}
          icon={<Mail className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />}
        >
          <div className="space-y-6">
            {/* Email Verification */}
            <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-yellow-800 dark:text-yellow-200">
                    {language === 'id' ? 'Verifikasi Email' : 'Email Verification'}
                  </h4>
                  <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                    {language === 'id' ? 'Verifikasi email Anda untuk keamanan tambahan' : 'Verify your email for additional security'}
                  </p>
                </div>
                <button
                  onClick={handleSendEmailVerification}
                  disabled={isVerifyingEmail}
                  className="px-3 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2 text-sm"
                >
                  {isVerifyingEmail ? (
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                  ) : (
                    <CheckCircle className="h-3 w-3" />
                  )}
                  {language === 'id' ? 'Kirim Verifikasi' : 'Send Verification'}
                </button>
              </div>
            </div>

            {/* Change Email */}
            <form onSubmit={handleUpdateEmail} className="space-y-4">
              <h4 className="font-medium text-gray-900 dark:text-gray-100">
                {language === 'id' ? 'Ubah Email' : 'Change Email'}
              </h4>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {language === 'id' ? 'Email Baru' : 'New Email'}
                </label>
                <input
                  type="email"
                  value={emailForm.newEmail}
                  onChange={(e) => setEmailForm(prev => ({ ...prev, newEmail: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {language === 'id' ? 'Password untuk Konfirmasi' : 'Password for Confirmation'}
                </label>
                <input
                  type="password"
                  value={emailForm.password}
                  onChange={(e) => setEmailForm(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={isUpdatingEmail}
                className="w-full sm:w-auto px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
              >
                {isUpdatingEmail ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <Mail className="h-4 w-4" />
                )}
                {language === 'id' ? 'Ubah Email' : 'Change Email'}
              </button>
            </form>
          </div>
        </SettingCard>

        {/* Appearance Settings */}
        <SettingCard
          title={language === 'id' ? 'Pengaturan Tampilan' : 'Appearance Settings'}
          description={language === 'id' ? 'Kustomisasi tema dan tampilan aplikasi' : 'Customize app theme and appearance'}
          icon={<Palette className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />}
        >
          <div className="space-y-4 sm:space-y-6">
            {/* Theme Selection */}
            <div className="space-y-3">
              <label className="text-sm sm:text-base font-medium text-gray-700 dark:text-gray-300">
                {language === 'id' ? 'Tema' : 'Theme'}
              </label>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                <button
                  onClick={() => setTheme('light')}
                  className={`p-2 sm:p-3 rounded-lg border-2 transition-all duration-200 flex flex-col items-center space-y-1 sm:space-y-2 ${
                    theme === 'light'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <Sun className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500" />
                  <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                    {language === 'id' ? 'Terang' : 'Light'}
                  </span>
                </button>
                <button
                  onClick={() => setTheme('dark')}
                  className={`p-2 sm:p-3 rounded-lg border-2 transition-all duration-200 flex flex-col items-center space-y-1 sm:space-y-2 ${
                    theme === 'dark'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <Moon className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500" />
                  <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                    {language === 'id' ? 'Gelap' : 'Dark'}
                  </span>
                </button>
                <button
                  onClick={() => setTheme('system')}
                  className={`p-2 sm:p-3 rounded-lg border-2 transition-all duration-200 flex flex-col items-center space-y-1 sm:space-y-2 ${
                    theme === 'system'
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <Monitor className="h-4 w-4 sm:h-5 sm:w-5 text-gray-500" />
                  <span className="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300">
                    {language === 'id' ? 'Sistem' : 'System'}
                  </span>
                </button>
              </div>
            </div>

            {/* Language Selection */}
            <SelectField
              value={language}
              onChange={(value) => setLanguage(value as 'id' | 'en')}
              label={t('language')}
              options={[
                { value: 'id', label: t('indonesian') },
                { value: 'en', label: t('english') }
              ]}
            />

            {/* Font Size */}
            <SelectField
              value={settings.appearance.fontSize}
              onChange={(value) => updateAppearanceSettings({ fontSize: value as FontSize })}
              label={t('fontSize')}
              options={[
                { value: 'small', label: t('small') },
                { value: 'medium', label: t('medium') },
                { value: 'large', label: t('large') }
              ]}
            />

            {/* Layout */}
            <SelectField
              value={settings.appearance.layout}
              onChange={(value) => updateAppearanceSettings({ layout: value as LayoutType })}
              label={language === 'id' ? 'Tata Letak' : 'Layout'}
              options={[
                { value: 'compact', label: language === 'id' ? 'Kompak' : 'Compact' },
                { value: 'comfortable', label: language === 'id' ? 'Nyaman' : 'Comfortable' },
                { value: 'spacious', label: language === 'id' ? 'Luas' : 'Spacious' }
              ]}
            />

            {/* Animation Speed */}
            <SelectField
              value={settings.appearance.animationSpeed}
              onChange={(value) => updateAppearanceSettings({ animationSpeed: value as AnimationSpeed })}
              label={language === 'id' ? 'Kecepatan Animasi' : 'Animation Speed'}
              options={[
                { value: 'slow', label: language === 'id' ? 'Lambat' : 'Slow' },
                { value: 'normal', label: language === 'id' ? 'Normal' : 'Normal' },
                { value: 'fast', label: language === 'id' ? 'Cepat' : 'Fast' },
                { value: 'none', label: language === 'id' ? 'Tidak Ada' : 'None' }
              ]}
            />

            <ToggleSwitch
              checked={settings.appearance.showAnimations}
              onChange={(checked) => updateAppearanceSettings({ showAnimations: checked })}
              label={language === 'id' ? 'Tampilkan Animasi' : 'Show Animations'}
            />

            <ToggleSwitch
              checked={settings.appearance.compactMode}
              onChange={(checked) => updateAppearanceSettings({ compactMode: checked })}
              label={language === 'id' ? 'Mode Kompak' : 'Compact Mode'}
            />
          </div>
        </SettingCard>

        {/* Notification Settings */}
        <SettingCard
          title={language === 'id' ? 'Pengaturan Notifikasi' : 'Notification Settings'}
          description={language === 'id' ? 'Kelola preferensi notifikasi dan pengingat' : 'Manage notification and reminder preferences'}
          icon={<Bell className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />}
        >
          <div className="space-y-3 sm:space-y-4">
            <ToggleSwitch
              checked={settings.notifications.emailNotifications}
              onChange={(checked) => updateNotificationSettings({ emailNotifications: checked })}
              label={language === 'id' ? 'Notifikasi Email' : 'Email Notifications'}
            />
            <ToggleSwitch
              checked={settings.notifications.pushNotifications}
              onChange={(checked) => updateNotificationSettings({ pushNotifications: checked })}
              label={language === 'id' ? 'Notifikasi Push' : 'Push Notifications'}
            />
            <ToggleSwitch
              checked={settings.notifications.soundEnabled}
              onChange={(checked) => updateNotificationSettings({ soundEnabled: checked })}
              label={language === 'id' ? 'Suara Notifikasi' : 'Sound Notifications'}
            />
            <SliderField
              value={settings.notifications.reminderDays}
              onChange={(value) => updateNotificationSettings({ reminderDays: value })}
              min={1}
              max={30}
              label={language === 'id' ? 'Hari Pengingat' : 'Reminder Days'}
            />
          </div>
        </SettingCard>

        {/* Privacy Settings */}
        <SettingCard
          title={language === 'id' ? 'Privasi & Keamanan' : 'Privacy & Security'}
          description={language === 'id' ? 'Kelola pengaturan privasi dan keamanan akun' : 'Manage privacy and security settings'}
          icon={<Shield className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />}
        >
          <div className="space-y-3 sm:space-y-4">
            <ToggleSwitch
              checked={settings.privacy.autoLogout}
              onChange={(checked) => updatePrivacySettings({ autoLogout: checked })}
              label={language === 'id' ? 'Logout Otomatis' : 'Auto Logout'}
            />
            <ToggleSwitch
              checked={settings.privacy.biometricAuth}
              onChange={(checked) => updatePrivacySettings({ biometricAuth: checked })}
              label={language === 'id' ? 'Autentikasi Biometrik' : 'Biometric Authentication'}
            />
            <ToggleSwitch
              checked={settings.privacy.dataEncryption}
              onChange={(checked) => updatePrivacySettings({ dataEncryption: checked })}
              label={language === 'id' ? 'Enkripsi Data' : 'Data Encryption'}
            />
          </div>
        </SettingCard>

        {/* Data Management */}
        <SettingCard
          title={language === 'id' ? 'Manajemen Data' : 'Data Management'}
          description={language === 'id' ? 'Ekspor, impor, dan reset pengaturan aplikasi' : 'Export, import, and reset application settings'}
          icon={<Download className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />}
        >
          <div className="space-y-3 sm:space-y-0 sm:flex sm:gap-4">
            <button
              onClick={handleExportSettings}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-3 sm:px-4 py-2 sm:py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm sm:text-base"
            >
              <Download className="h-3 w-3 sm:h-4 sm:w-4" />
              {language === 'id' ? 'Ekspor Pengaturan' : 'Export Settings'}
            </button>
            <button
              onClick={() => setShowImportDialog(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-3 sm:px-4 py-2 sm:py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm sm:text-base"
            >
              <Upload className="h-3 w-3 sm:h-4 sm:w-4" />
              {language === 'id' ? 'Impor Pengaturan' : 'Import Settings'}
            </button>
            <button
              onClick={() => {
                if (confirm(language === 'id' ? 'Yakin ingin mereset semua pengaturan?' : 'Are you sure you want to reset all settings?')) {
                  resetSettings();
                }
              }}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-3 sm:px-4 py-2 sm:py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm sm:text-base"
            >
              <RotateCcw className="h-3 w-3 sm:h-4 sm:w-4" />
              {language === 'id' ? 'Reset Pengaturan' : 'Reset Settings'}
            </button>
          </div>
        </SettingCard>
      </div>
    </div>

      {/* Export Dialog */}
      {showExportDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 w-full max-w-md">
            <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-gray-900 dark:text-gray-100">
              {language === 'id' ? 'Pengaturan Diekspor' : 'Settings Exported'}
            </h3>
            <textarea
              value={exportedSettings}
              readOnly
              className="w-full h-32 sm:h-40 p-2 sm:p-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-gray-700 text-xs sm:text-sm font-mono"
            />
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mt-3 sm:mt-4">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(exportedSettings);
                  alert(language === 'id' ? 'Disalin ke clipboard!' : 'Copied to clipboard!');
                }}
                className="btn-primary flex-1 text-sm sm:text-base py-2 sm:py-3"
              >
                {language === 'id' ? 'Salin' : 'Copy'}
              </button>
              <button
                onClick={() => setShowExportDialog(false)}
                className="btn-secondary flex-1 text-sm sm:text-base py-2 sm:py-3"
              >
                {language === 'id' ? 'Tutup' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Import Dialog */}
      {showImportDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 sm:p-6 w-full max-w-md">
            <h3 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4 text-gray-900 dark:text-gray-100">
              {language === 'id' ? 'Impor Pengaturan' : 'Import Settings'}
            </h3>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder={language === 'id' ? 'Tempel JSON pengaturan di sini...' : 'Paste settings JSON here...'}
              className="w-full h-32 sm:h-40 p-2 sm:p-3 border border-gray-300 dark:border-gray-600 rounded-lg text-xs sm:text-sm font-mono dark:bg-gray-700 dark:text-gray-100"
            />
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mt-3 sm:mt-4">
              <button
                onClick={handleImportSettings}
                className="btn-primary flex-1 text-sm sm:text-base py-2 sm:py-3"
                disabled={!importText.trim()}
              >
                {language === 'id' ? 'Impor' : 'Import'}
              </button>
              <button
                onClick={() => {
                  setShowImportDialog(false);
                  setImportText('');
                }}
                className="btn-secondary flex-1 text-sm sm:text-base py-2 sm:py-3"
              >
                {language === 'id' ? 'Batal' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;