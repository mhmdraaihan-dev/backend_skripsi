# ✅ Akun yang Sudah Dibuat - FullSnake

## 🎉 Status: AKUN BERHASIL DIBUAT!

Script `createAccounts.js` telah berhasil membuat 4 akun di database MongoDB.

## 📋 Daftar Akun yang Tersedia

### 🔑 **ADMIN ACCOUNT**
- **Username**: `admin`
- **Email**: `admin@fullsnake.com`
- **Password**: `admin123`
- **Role**: `admin`
- **User ID**: `68d8c7be42b5902d25d12c09`
- **Access**: Full access ke semua fitur admin

### 👤 **USER ACCOUNTS**

#### **John Doe**
- **Username**: `johndoe`
- **Email**: `john@example.com`
- **Password**: `password123`
- **Role**: `user`
- **User ID**: `68d8c7bf42b5902d25d12c0a`
- **Access**: User profile management

#### **Jane Smith**
- **Username**: `janesmith`
- **Email**: `jane@example.com`
- **Password**: `password123`
- **Role**: `user`
- **User ID**: `68d8c7c042b5902d25d12c0b`
- **Access**: User profile management

#### **Bob Wilson**
- **Username**: `bobwilson`
- **Email**: `bob@example.com`
- **Password**: `password123`
- **Role**: `user`
- **User ID**: `68d8c7c042b5902d25d12c0c`
- **Access**: User profile management

## 🚀 Cara Login

### **1. Via Frontend (Recommended)**
1. Pastikan backend server berjalan:
   ```bash
   cd C:\fullSnake\backend
   npm run dev
   ```

2. Pastikan frontend server berjalan:
   ```bash
   cd C:\fullSnake\frontend
   npm start
   ```

3. Buka browser ke: `http://localhost:3000/login`

4. Gunakan salah satu akun di atas untuk login

### **2. Via API Testing**
Gunakan file `test-registration.http` dengan VS Code REST Client extension.

### **3. Via Script Testing**
```bash
cd C:\fullSnake\backend
npm run test-login
```

## 🔐 Testing Login

### **Test Admin Login**
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "admin@fullsnake.com",
  "password": "admin123"
}
```

### **Test User Login**
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

## 📱 Quick Start Guide

### **Step 1: Start Backend**
```bash
cd C:\fullSnake\backend
npm run dev
```
Server akan berjalan di `http://localhost:5000`

### **Step 2: Start Frontend**
```bash
cd C:\fullSnake\frontend
npm start
```
Frontend akan berjalan di `http://localhost:3000`

### **Step 3: Login**
1. Buka `http://localhost:3000/login`
2. Pilih salah satu akun:
   - **Admin**: `admin@fullsnake.com` / `admin123`
   - **User**: `john@example.com` / `password123`
3. Klik Login
4. Enjoy! 🎉

## 🛠️ Fitur yang Bisa Dicoba

### **Setelah Login sebagai Admin:**
- ✅ Akses semua halaman
- ✅ Lihat semua user di halaman Users
- ✅ Buat, edit, hapus user
- ✅ Aktifkan/nonaktifkan user
- ✅ Ubah role user

### **Setelah Login sebagai User:**
- ✅ Akses halaman utama
- ✅ Lihat profil sendiri
- ✅ Update profil sendiri
- ✅ Ubah password sendiri
- ❌ Tidak bisa akses fitur admin

## 🔍 Database Verification

Akun sudah tersimpan di MongoDB dengan struktur:
```javascript
{
  _id: ObjectId,
  firstName: String,
  lastName: String,
  jenisKelamin: String,
  username: String (unique),
  noTelepon: String,
  email: String (unique),
  password: String (hashed),
  role: String,
  isActive: Boolean,
  loginAttempts: Number,
  createdAt: Date,
  updatedAt: Date
}
```

## 🎯 Next Steps

1. **Test Login**: Coba login dengan semua akun
2. **Test Features**: Coba semua fitur sesuai role
3. **Create More Users**: Gunakan script `register-user` untuk buat akun baru
4. **Frontend Integration**: Pastikan frontend bisa login dengan akun ini

## 📞 Support

Jika ada masalah:
1. Pastikan backend server berjalan di port 5000
2. Pastikan frontend server berjalan di port 3000
3. Cek database connection
4. Cek console untuk error messages

## 🎉 Success!

Akun sudah siap digunakan! Silakan login dan explore fitur-fitur yang tersedia.

**Happy Coding!** 🚀
