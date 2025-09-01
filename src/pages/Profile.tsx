import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { User, Mail, Phone, MapPin, Calendar, Camera, Edit3, Save, X, Shield, Key } from 'lucide-react';
import { format } from 'date-fns';
import { id, enUS } from 'date-fns/locale';

interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  birthDate: string;
  joinDate: string;
  avatar?: string;
}

const Profile: React.FC = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { language } = useLanguage();
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  
  // Mock user profile data - in real app, this would come from API
  const [profile, setProfile] = useState<UserProfile>({
    fullName: user?.name || (language === 'id' ? 'Pengguna BerkasKu' : 'BerkasKu User'),
    email: user?.email || 'user@berkasKu.com',
    phone: '+62 812-3456-7890',
    address: language === 'id' ? 'Jakarta, Indonesia' : 'Jakarta, Indonesia',
    birthDate: '1990-01-01',
    joinDate: '2024-01-01'
  });

  const [editedProfile, setEditedProfile] = useState<UserProfile>(profile);
  const [passwords, setPasswords] = useState({
    current: '',
    new: '',
    confirm: ''
  });

  const handleSaveProfile = () => {
    setProfile(editedProfile);
    setIsEditing(false);
    // In real app, send to API
  };

  const handleCancelEdit = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  const handleChangePassword = () => {
    // In real app, validate and send to API
    if (passwords.new === passwords.confirm && passwords.current) {
      setPasswords({ current: '', new: '', confirm: '' });
      setShowPasswordModal(false);
      alert(language === 'id' ? 'Password berhasil diubah!' : 'Password successfully changed!');
    } else {
      alert(language === 'id' ? 'Password tidak cocok atau password lama salah!' : 'Passwords do not match or current password is incorrect!');
    }
  };

  const ProfileField = ({ label, value, field, type = 'text', editable = true }: {
    label: string;
    value: string;
    field: keyof UserProfile;
    type?: string;
    editable?: boolean;
  }) => (
    <div className="space-y-2">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
      {isEditing && editable ? (
        <input
          type={type}
          value={editedProfile[field]}
          onChange={(e) => setEditedProfile({ ...editedProfile, [field]: e.target.value })}
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
        />
      ) : (
        <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700 rounded-xl text-gray-900 dark:text-gray-100">
          {type === 'date' ? format(new Date(value), 'dd MMMM yyyy', { locale: language === 'id' ? id : enUS }) : value}
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-900">
      <div className="container-responsive py-6">
        {/* Header */}
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 rounded-2xl shadow-2xl p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
          <div className="absolute -top-4 -right-4 w-16 h-16 sm:w-24 sm:h-24 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute -bottom-4 -left-4 w-24 h-24 sm:w-32 sm:h-32 bg-white/5 rounded-full blur-2xl"></div>
          
          <div className="relative flex flex-col sm:flex-row items-center sm:justify-between gap-4 sm:gap-6">
            <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
              <div className="relative">
                <div className="w-20 h-20 sm:w-24 sm:h-24 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-4 border-white/30">
                  {profile.avatar ? (
                    <img src={profile.avatar} alt="Profile" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <User className="h-10 w-10 sm:h-12 sm:w-12 text-white" />
                  )}
                </div>
                <button className="absolute -bottom-2 -right-2 w-7 h-7 sm:w-8 sm:h-8 bg-white text-blue-600 rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-200">
                  <Camera className="h-3 w-3 sm:h-4 sm:w-4" />
                </button>
              </div>
              <div className="text-center sm:text-left">
                <h1 className="text-2xl sm:text-3xl font-bold mb-2 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                  {profile.fullName}
                </h1>
                <p className="text-blue-100 text-base sm:text-lg font-medium">{profile.email}</p>
                <p className="text-blue-200 text-sm">
                  {language === 'id' ? 'Bergabung sejak' : 'Member since'} {format(new Date(profile.joinDate), 'MMMM yyyy', { locale: language === 'id' ? id : enUS })}
                </p>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
              {isEditing ? (
                <>
                  <button
                    onClick={handleSaveProfile}
                    className="bg-green-500 hover:bg-green-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center space-x-2 shadow-lg hover:shadow-xl text-sm sm:text-base"
                  >
                    <Save className="h-4 w-4 sm:h-5 sm:w-5" />
                    <span>{language === 'id' ? 'Simpan' : 'Save'}</span>
                  </button>
                  <button
                    onClick={handleCancelEdit}
                    className="bg-white/20 backdrop-blur-sm text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold hover:bg-white/30 transition-all duration-300 flex items-center justify-center space-x-2 border border-white/20 text-sm sm:text-base"
                  >
                    <X className="h-4 w-4 sm:h-5 sm:w-5" />
                    <span>{language === 'id' ? 'Batal' : 'Cancel'}</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="bg-white/20 backdrop-blur-sm text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold hover:bg-white/30 transition-all duration-300 flex items-center justify-center space-x-2 border border-white/20 hover:border-white/40 text-sm sm:text-base"
                >
                  <Edit3 className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span>{language === 'id' ? 'Edit Profil' : 'Edit Profile'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Information */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-4 sm:p-6 lg:p-8">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                  <User className="h-5 w-5 text-white" />
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {language === 'id' ? 'Informasi Pribadi' : 'Personal Information'}
                </h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                <ProfileField
                  label={language === 'id' ? 'Nama Lengkap' : 'Full Name'}
                  value={profile.fullName}
                  field="fullName"
                />
                <ProfileField
                  label="Email"
                  value={profile.email}
                  field="email"
                  type="email"
                />
                <ProfileField
                  label={language === 'id' ? 'Nomor Telepon' : 'Phone Number'}
                  value={profile.phone}
                  field="phone"
                  type="tel"
                />
                <ProfileField
                  label={language === 'id' ? 'Tanggal Lahir' : 'Birth Date'}
                  value={profile.birthDate}
                  field="birthDate"
                  type="date"
                />
                <div className="md:col-span-2">
                  <ProfileField
                    label={language === 'id' ? 'Alamat' : 'Address'}
                    value={profile.address}
                    field="address"
                  />
                </div>
                <ProfileField
                  label={language === 'id' ? 'Tanggal Bergabung' : 'Join Date'}
                  value={profile.joinDate}
                  field="joinDate"
                  type="date"
                  editable={false}
                />
              </div>
            </div>
          </div>

          {/* Security & Settings */}
          <div className="space-y-6">
            {/* Security Card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-4 sm:p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100">
                  {language === 'id' ? 'Keamanan' : 'Security'}
                </h3>
              </div>
              
              <div className="space-y-4">
                <button
                  onClick={() => setShowPasswordModal(true)}
                  className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-xl transition-colors duration-200"
                >
                  <div className="flex items-center space-x-3">
                    <Key className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                    <span className="font-medium text-gray-900 dark:text-gray-100 text-sm sm:text-base">
                      {language === 'id' ? 'Ubah Password' : 'Change Password'}
                    </span>
                  </div>
                  <Edit3 className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                </button>
                
                <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-xl border border-green-200 dark:border-green-800">
                  <div className="flex items-center space-x-2 mb-2">
                    <Shield className="h-4 w-4 text-green-600 dark:text-green-400" />
                    <span className="text-sm font-medium text-green-800 dark:text-green-300">
                      {language === 'id' ? 'Akun Terverifikasi' : 'Verified Account'}
                    </span>
                  </div>
                  <p className="text-xs text-green-700 dark:text-green-400">
                    {language === 'id' ? 'Email Anda telah terverifikasi' : 'Your email has been verified'}
                  </p>
                </div>
              </div>
            </div>

            {/* Statistics Card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700 p-4 sm:p-6">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                {language === 'id' ? 'Statistik Akun' : 'Account Statistics'}
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
                    {language === 'id' ? 'Total Dokumen' : 'Total Documents'}
                  </span>
                  <span className="font-semibold text-gray-900 dark:text-gray-100">12</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
                    {language === 'id' ? 'Dokumen Aktif' : 'Active Documents'}
                  </span>
                  <span className="font-semibold text-green-600 dark:text-green-400">8</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
                    {language === 'id' ? 'Perlu Diperpanjang' : 'Need Renewal'}
                  </span>
                  <span className="font-semibold text-orange-600 dark:text-orange-400">3</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
                    {language === 'id' ? 'Kedaluwarsa' : 'Expired'}
                  </span>
                  <span className="font-semibold text-red-600 dark:text-red-400">1</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Password Change Modal */}
        {showPasswordModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-4 sm:p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-gray-100">
                  {language === 'id' ? 'Ubah Password' : 'Change Password'}
                </h3>
                <button
                  onClick={() => setShowPasswordModal(false)}
                  className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
                >
                  <X className="h-5 w-5 sm:h-6 sm:w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                    {language === 'id' ? 'Password Lama' : 'Current Password'}
                  </label>
                  <input
                    type="password"
                    value={passwords.current}
                    onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    placeholder={language === 'id' ? 'Masukkan password lama' : 'Enter current password'}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                    {language === 'id' ? 'Password Baru' : 'New Password'}
                  </label>
                  <input
                    type="password"
                    value={passwords.new}
                    onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    placeholder={language === 'id' ? 'Masukkan password baru' : 'Enter new password'}
                  />
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                    {language === 'id' ? 'Konfirmasi Password Baru' : 'Confirm New Password'}
                  </label>
                  <input
                    type="password"
                    value={passwords.confirm}
                    onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    placeholder={language === 'id' ? 'Konfirmasi password baru' : 'Confirm new password'}
                  />
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 mt-6">
                <button
                  onClick={handleChangePassword}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-semibold transition-colors duration-200 text-sm sm:text-base"
                >
                  {language === 'id' ? 'Ubah Password' : 'Change Password'}
                </button>
                <button
                  onClick={() => setShowPasswordModal(false)}
                  className="flex-1 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 text-gray-800 dark:text-gray-200 py-3 rounded-xl font-semibold transition-colors duration-200 text-sm sm:text-base"
                >
                  {language === 'id' ? 'Batal' : 'Cancel'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;