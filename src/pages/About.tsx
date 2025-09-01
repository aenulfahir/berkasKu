import React from 'react';
import { Info, Heart, Code, Shield, Users, Star, Github, Mail, Globe } from 'lucide-react';

const About: React.FC = () => {
  const features = [
    {
      icon: <Shield className="h-6 w-6" />,
      title: "Keamanan Terjamin",
      description: "Data dokumen Anda disimpan dengan enkripsi tingkat tinggi untuk menjaga privasi dan keamanan."
    },
    {
      icon: <Users className="h-6 w-6" />,
      title: "Mudah Digunakan",
      description: "Interface yang intuitif dan user-friendly memudahkan siapa saja untuk mengelola dokumen."
    },
    {
      icon: <Code className="h-6 w-6" />,
      title: "Teknologi Modern",
      description: "Dibangun dengan teknologi web terdepan untuk performa optimal dan pengalaman terbaik."
    },
    {
      icon: <Star className="h-6 w-6" />,
      title: "Fitur Lengkap",
      description: "Sistem pengingat otomatis, kategorisasi dokumen, dan berbagai fitur canggih lainnya."
    }
  ];

  const teamMembers = [
    {
      name: "Tim Pengembang",
      role: "Full Stack Developer",
      description: "Bertanggung jawab atas pengembangan dan pemeliharaan aplikasi BerkasKu.",
      avatar: "👨‍💻"
    },
    {
      name: "Tim Desain",
      role: "UI/UX Designer",
      description: "Merancang antarmuka yang indah dan pengalaman pengguna yang optimal.",
      avatar: "🎨"
    },
    {
      name: "Tim Keamanan",
      role: "Security Specialist",
      description: "Memastikan keamanan data dan privasi pengguna terjaga dengan baik.",
      avatar: "🔒"
    }
  ];

  const stats = [
    { label: "Pengguna Aktif", value: "10,000+", icon: <Users className="h-5 w-5" /> },
    { label: "Dokumen Dikelola", value: "50,000+", icon: <Shield className="h-5 w-5" /> },
    { label: "Rating Pengguna", value: "4.9/5", icon: <Star className="h-5 w-5" /> },
    { label: "Uptime", value: "99.9%", icon: <Globe className="h-5 w-5" /> }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 rounded-2xl shadow-2xl p-8 mb-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
          
          <div className="relative text-center">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Info className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">Tentang BerkasKu</h1>
            <p className="text-blue-100 text-xl font-medium max-w-3xl mx-auto leading-relaxed">
              Solusi digital terdepan untuk mengelola dokumen penting Anda dengan aman, mudah, dan efisien
            </p>
          </div>
        </div>

        {/* Mission Statement */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 mb-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Heart className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Misi Kami</h2>
            <p className="text-lg text-gray-600 max-w-4xl mx-auto leading-relaxed">
              BerkasKu hadir untuk memudahkan hidup Anda dalam mengelola dokumen-dokumen penting. 
              Kami percaya bahwa setiap orang berhak mendapatkan akses mudah dan aman untuk mengorganisir 
              dokumen pribadi mereka tanpa khawatir kehilangan atau lupa masa berlaku.
            </p>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 text-center hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                <div className="text-white">{stat.icon}</div>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Features */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 mb-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Mengapa Memilih BerkasKu?</h2>
            <p className="text-lg text-gray-600">Fitur-fitur unggulan yang membuat BerkasKu menjadi pilihan terbaik</p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start space-x-4 p-6 rounded-xl bg-gradient-to-br from-gray-50 to-blue-50 hover:shadow-lg transition-all duration-300">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
                  <div className="text-white">{feature.icon}</div>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                  <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Team */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 mb-8">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Tim Kami</h2>
            <p className="text-lg text-gray-600">Profesional berpengalaman yang berdedikasi untuk memberikan yang terbaik</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {teamMembers.map((member, index) => (
              <div key={index} className="text-center p-6 rounded-xl bg-gradient-to-br from-gray-50 to-blue-50 hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
                <div className="text-6xl mb-4">{member.avatar}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{member.name}</h3>
                <p className="text-blue-600 font-semibold mb-3">{member.role}</p>
                <p className="text-gray-600 text-sm leading-relaxed">{member.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Technology Stack */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 mb-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Code className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Teknologi yang Digunakan</h2>
            <p className="text-lg text-gray-600 mb-8">BerkasKu dibangun dengan teknologi modern dan terpercaya</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: "React", description: "Frontend Framework" },
              { name: "TypeScript", description: "Type Safety" },
              { name: "Tailwind CSS", description: "Styling" },
              { name: "Vite", description: "Build Tool" }
            ].map((tech, index) => (
              <div key={index} className="text-center p-4 rounded-xl bg-gradient-to-br from-gray-50 to-blue-50 hover:shadow-md transition-all duration-300">
                <div className="text-2xl font-bold text-blue-600 mb-2">{tech.name}</div>
                <div className="text-sm text-gray-600">{tech.description}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Contact & Support */}
        <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 rounded-2xl shadow-2xl p-8 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
          <div className="absolute -top-4 -right-4 w-24 h-24 bg-white/10 rounded-full blur-xl"></div>
          <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-white/5 rounded-full blur-2xl"></div>
          
          <div className="relative text-center">
            <h2 className="text-3xl font-bold mb-4">Butuh Bantuan?</h2>
            <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
              Tim support kami siap membantu Anda 24/7. Jangan ragu untuk menghubungi kami!
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="mailto:support@berkasku.com"
                className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center space-x-2"
              >
                <Mail className="h-5 w-5" />
                <span>Email Support</span>
              </a>
              <a
                href="https://github.com/berkasku"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center space-x-2"
              >
                <Github className="h-5 w-5" />
                <span>GitHub</span>
              </a>
            </div>
          </div>
        </div>

        {/* Version Info */}
        <div className="text-center mt-8 text-gray-500">
          <p className="text-sm">
            BerkasKu v1.0.0 • Dibuat dengan ❤️ di Indonesia • © 2024 BerkasKu Team
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;