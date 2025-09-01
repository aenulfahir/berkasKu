import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import AuthForm from '../components/auth/AuthForm';
import { FileText, Shield, Clock, Users } from 'lucide-react';

type AuthMode = 'login' | 'register';

export default function AuthPage() {
  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const { authState } = useAuth();
  const navigate = useNavigate();

  // Redirect if already authenticated
  useEffect(() => {
    if (authState.user) {
      navigate('/', { replace: true });
    }
  }, [authState.user, navigate]);

  const features = [
    {
      icon: FileText,
      title: 'Kelola Dokumen',
      description: 'Simpan dan atur semua dokumen penting Anda dalam satu tempat'
    },
    {
      icon: Shield,
      title: 'Aman & Terpercaya',
      description: 'Data Anda dilindungi dengan enkripsi tingkat enterprise'
    },
    {
      icon: Clock,
      title: 'Pengingat Otomatis',
      description: 'Dapatkan notifikasi sebelum dokumen Anda kedaluwarsa'
    },
    {
      icon: Users,
      title: 'Mudah Digunakan',
      description: 'Interface yang intuitif dan mudah dipahami untuk semua kalangan'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="flex min-h-screen">
        {/* Left Side - Features */}
        <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 to-indigo-700 p-12 flex-col justify-center relative overflow-hidden">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 left-0 w-full h-full">
              <div className="grid grid-cols-8 gap-4 transform rotate-12 scale-150">
                {Array.from({ length: 64 }).map((_, i) => (
                  <div key={i} className="w-8 h-8 bg-white rounded-lg animate-pulse" style={{ animationDelay: `${i * 0.1}s` }} />
                ))}
              </div>
            </div>
          </div>

          <div className="relative z-10">
            {/* Logo & Title */}
            <div className="mb-12 animate-fade-in-up">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center mr-4">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
                <h1 className="text-3xl font-bold text-white">BerkasKu</h1>
              </div>
              <p className="text-blue-100 text-lg leading-relaxed">
                Platform terpercaya untuk mengelola semua dokumen penting Anda dengan mudah dan aman.
              </p>
            </div>

            {/* Features */}
            <div className="space-y-6">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div 
                    key={feature.title} 
                    className="flex items-start space-x-4 animate-fade-in-up"
                    style={{ animationDelay: `${(index + 1) * 0.2}s` }}
                  >
                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="text-white font-semibold mb-1">{feature.title}</h3>
                      <p className="text-blue-100 text-sm">{feature.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Stats */}
            <div className="mt-12 grid grid-cols-3 gap-6 animate-fade-in-up" style={{ animationDelay: '1s' }}>
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-1">10K+</div>
                <div className="text-blue-100 text-sm">Pengguna Aktif</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-1">50K+</div>
                <div className="text-blue-100 text-sm">Dokumen Tersimpan</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white mb-1">99.9%</div>
                <div className="text-blue-100 text-sm">Uptime</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Auth Forms */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <div className="lg:hidden text-center mb-8 animate-fade-in-up">
              <div className="flex items-center justify-center mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mr-3">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900">BerkasKu</h1>
              </div>
              <p className="text-gray-600">Kelola dokumen Anda dengan mudah</p>
            </div>

            {/* Auth Forms */}
            <div className="transition-all duration-500 ease-in-out">
              <AuthForm 
                mode={authMode} 
                onToggleMode={() => setAuthMode(prev => prev === 'login' ? 'register' : 'login')} 
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}