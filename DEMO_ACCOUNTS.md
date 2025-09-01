# 🔐 Akun Demo BerkasKu

Berikut adalah akun demo yang tersedia untuk login ke aplikasi BerkasKu:

## 📋 Daftar Akun Demo

### 1. Admin Account
- **Email:** `admin@berkasKu.com`
- **Password:** `admin123`
- **Role:** Administrator
- **Nama:** Admin BerkasKu

### 2. Demo Account
- **Email:** `demo@berkasKu.com`
- **Password:** `demo123`
- **Role:** Demo User
- **Nama:** Demo User

### 3. Regular User Account
- **Email:** `user@berkasKu.com`
- **Password:** `user123`
- **Role:** Regular User
- **Nama:** Regular User

## 🚀 Cara Login

1. Buka aplikasi di browser: `http://localhost:5173/`
2. Klik tombol "Masuk" di halaman utama
3. Masukkan salah satu kombinasi email dan password di atas
4. Klik "Masuk" untuk login ke dashboard

## 📝 Catatan

- Semua akun demo memiliki akses penuh ke fitur aplikasi
- Data yang diinput akan tersimpan di localStorage browser
- Untuk logout, klik tombol logout di dashboard
- Akun demo ini hanya untuk testing dan development

## 🔧 Development

Untuk menambah akun demo baru, edit file:
`src/contexts/AuthContext.tsx` pada bagian `demoAccounts` array.