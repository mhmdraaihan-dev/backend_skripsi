# Informasi Akun untuk Login - FullSnake

## 🎯 Cara Membuat Akun

### 1. **Menggunakan Script Otomatis** (Recommended)
```bash
cd C:\fullSnake\backend
npm run create-accounts
```

Script ini akan membuat 4 akun sekaligus:
- 1 Admin account
- 3 User accounts

### 2. **Menggunakan Script Manual**
```bash
cd C:\fullSnake\backend
npm run register-user
```

Script ini akan meminta input manual untuk membuat akun baru.

### 3. **Menggunakan API Endpoint**
```bash
POST http://localhost:5000/api/users/register
Content-Type: application/json

{
  "firstName": "Your Name",
  "lastName": "Your Last Name",
  "jenisKelamin": "Laki-laki",
  "username": "yourusername",
  "noTelepon": "081234567890",
  "email": "your@email.com",
  "password": "yourpassword"
}
```

### 4. **Menggunakan File Testing**
Gunakan file `test-registration.http` dengan VS Code REST Client extension.

## 📋 Akun yang Akan Dibuat (Script Otomatis)

### 🔑 **Admin Account**
- **Username**: `admin`
- **Email**: `admin@fullsnake.com`
- **Password**: `admin123`
- **Role**: `admin`
- **Access**: Full access ke semua fitur admin

### 👤 **User Accounts**

#### **John Doe**
- **Username**: `johndoe`
- **Email**: `john@example.com`
- **Password**: `password123`
- **Role**: `user`
- **Access**: User profile management

#### **Jane Smith**
- **Username**: `janesmith`
- **Email**: `jane@example.com`
- **Password**: `password123`
- **Role**: `user`
- **Access**: User profile management

#### **Bob Wilson**
- **Username**: `bobwilson`
- **Email**: `bob@example.com`
- **Password**: `password123`
- **Role**: `user`
- **Access**: User profile management

## 🚀 Cara Login

### 1. **Via Frontend**
1. Buka `http://localhost:3000/login`
2. Masukkan email dan password
3. Klik Login

### 2. **Via API**
```bash
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "admin@fullsnake.com",
  "password": "admin123"
}
```

## 🔐 Fitur Keamanan

### **Account Locking**
- Account akan terkunci setelah 5 percobaan login gagal
- Lock selama 2 jam
- Reset attempts setelah login berhasil

### **Password Requirements**
- Minimal 6 karakter
- Hash dengan bcrypt (salt rounds 12)

### **Role-based Access**
- **Admin**: Bisa akses semua fitur admin
- **User**: Hanya bisa akses profil sendiri

## 📱 Testing Login

### **Test Admin Login**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@fullsnake.com","password":"admin123"}'
```

### **Test User Login**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

## 🛠️ Troubleshooting

### **Error: "Email atau password salah"**
- Pastikan email dan password benar
- Cek apakah account sudah dibuat
- Cek apakah account aktif

### **Error: "Akun terkunci"**
- Tunggu 2 jam atau reset manual di database
- Cek field `lockUntil` di database

### **Error: "Akun dinonaktifkan"**
- Account dinonaktifkan oleh admin
- Cek field `isActive` di database

## 📊 Database Schema

```javascript
{
  firstName: String (required),
  lastName: String,
  jenisKelamin: String (required, enum: ["Laki-laki", "Perempuan"]),
  username: String (required, unique),
  noTelepon: String (required),
  email: String (required, unique),
  password: String (required, hashed),
  role: String (default: "user", enum: ["user", "admin"]),
  isActive: Boolean (default: true),
  lastLogin: Date,
  loginAttempts: Number (default: 0),
  lockUntil: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## 🎉 Quick Start

1. **Start Backend Server**
   ```bash
   cd C:\fullSnake\backend
   npm run dev
   ```

2. **Create Accounts**
   ```bash
   npm run create-accounts
   ```

3. **Start Frontend**
   ```bash
   cd C:\fullSnake\frontend
   npm start
   ```

4. **Login**
   - Buka `http://localhost:3000/login`
   - Gunakan salah satu akun di atas
   - Enjoy! 🚀

## 📝 Notes

- Semua password default adalah `password123` kecuali admin (`admin123`)
- Admin account memiliki akses penuh ke semua fitur
- User account hanya bisa mengelola profil sendiri
- Database akan otomatis dibuat jika belum ada
- Script akan skip jika user sudah ada

Happy coding! 🎯
