# Sistem Autentikasi yang Diupdate - FullSnake Backend

## Deskripsi
Sistem autentikasi telah diupdate untuk memisahkan antara **User Authentication** (untuk user yang login) dan **Admin Management** (untuk admin mengelola user). Skema database juga telah diperbarui untuk mendukung fitur keamanan yang lebih baik.

## Perubahan Utama

### 🔄 Perubahan Skema Database

#### User Model yang Diupdate:
```javascript
{
  firstName: String (required),
  lastName: String,
  jenisKelamin: String (required, enum: ["Laki-laki", "Perempuan"]),
  username: String (required, unique),
  noTelepon: String (required),
  email: String (required, unique),
  password: String (required), // NEW: Password untuk login
  role: String (default: "user", enum: ["user", "admin"]), // NEW: Role user
  isActive: Boolean (default: true), // NEW: Status aktif user
  lastLogin: Date, // NEW: Waktu login terakhir
  loginAttempts: Number (default: 0), // NEW: Jumlah percobaan login gagal
  lockUntil: Date, // NEW: Waktu lock jika terlalu banyak percobaan gagal
  createdAt: Date,
  updatedAt: Date
}
```

### 🔐 Fitur Keamanan Baru:
1. **Password Hashing**: Menggunakan bcrypt dengan salt rounds 12
2. **Account Locking**: Lock account setelah 5 percobaan login gagal selama 2 jam
3. **Role-based Access**: Sistem role user dan admin
4. **Account Status**: Admin bisa aktifkan/nonaktifkan user
5. **Login Tracking**: Tracking waktu login terakhir dan percobaan gagal

## Struktur Controller yang Baru

### 1. **User Controller** (`controllers/userControllers.js`)
**Untuk user yang sedang login mengelola profil sendiri:**

- `registerUser()` - Register user baru
- `getUserProfile()` - Lihat profil sendiri
- `updateUserProfile()` - Update profil sendiri
- `changePassword()` - Ubah password sendiri

### 2. **Admin Controller** (`controllers/adminController.js`)
**Untuk admin mengelola semua user:**

- `getAllUsers()` - Lihat semua user
- `getUserById()` - Lihat detail user tertentu
- `createUser()` - Buat user baru
- `updateUser()` - Update user
- `deleteUser()` - Hapus user
- `toggleUserStatus()` - Aktifkan/nonaktifkan user

### 3. **Auth Controller** (`controllers/authController.js`)
**Untuk autentikasi login/logout:**

- `login()` - Login dengan security features
- `register()` - Register (moved to user controller)
- `verifyToken()` - Verifikasi token
- `logout()` - Logout

## Struktur Routes yang Baru

### 1. **User Routes** (`/api/users`)
```
POST   /api/users/register     - Register user baru (public)
GET    /api/users/profile      - Lihat profil sendiri (auth required)
PUT    /api/users/profile      - Update profil sendiri (auth required)
PUT    /api/users/password     - Ubah password (auth required)
```

### 2. **Admin Routes** (`/api/admin`)
```
GET    /api/admin/users           - Lihat semua user (admin required)
GET    /api/admin/users/:id       - Lihat detail user (admin required)
POST   /api/admin/users           - Buat user baru (admin required)
PUT    /api/admin/users/:id       - Update user (admin required)
DELETE /api/admin/users/:id       - Hapus user (admin required)
PATCH  /api/admin/users/:id/status - Toggle status user (admin required)
```

### 3. **Auth Routes** (`/api/auth`)
```
POST   /api/auth/login     - Login user
GET    /api/auth/verify    - Verifikasi token
POST   /api/auth/logout    - Logout user
```

## Middleware yang Diupdate

### 1. **authenticateToken**
- Verifikasi JWT token
- Cek apakah user masih ada di database
- Tambahkan user info ke request object

### 2. **requireAdmin**
- Cek apakah user sudah ter-authenticate
- Cek apakah user memiliki role admin
- Block access jika bukan admin

## Cara Penggunaan

### 1. **User Registration & Login**
```bash
# Register user baru
POST /api/users/register
{
  "firstName": "John",
  "lastName": "Doe",
  "jenisKelamin": "Laki-laki",
  "username": "johndoe",
  "noTelepon": "081234567890",
  "email": "john@example.com",
  "password": "password123"
}

# Login
POST /api/auth/login
{
  "email": "john@example.com",
  "password": "password123"
}
```

### 2. **User Profile Management**
```bash
# Lihat profil sendiri
GET /api/users/profile
Authorization: Bearer TOKEN

# Update profil
PUT /api/users/profile
Authorization: Bearer TOKEN
{
  "firstName": "John Updated",
  "username": "johndoe_updated",
  // ... other fields
}

# Ubah password
PUT /api/users/password
Authorization: Bearer TOKEN
{
  "currentPassword": "password123",
  "newPassword": "newpassword123"
}
```

### 3. **Admin User Management**
```bash
# Lihat semua user
GET /api/admin/users
Authorization: Bearer ADMIN_TOKEN

# Buat user baru
POST /api/admin/users
Authorization: Bearer ADMIN_TOKEN
{
  "firstName": "Jane",
  "username": "janesmith",
  "email": "jane@example.com",
  "password": "password123",
  "role": "user"
}

# Update user
PUT /api/admin/users/USER_ID
Authorization: Bearer ADMIN_TOKEN
{
  "firstName": "Jane Updated",
  "role": "admin",
  "isActive": true
}

# Nonaktifkan user
PATCH /api/admin/users/USER_ID/status
Authorization: Bearer ADMIN_TOKEN
{
  "isActive": false
}
```

## Security Features

### 1. **Account Locking**
- Lock account setelah 5 percobaan login gagal
- Lock selama 2 jam
- Reset attempts setelah login berhasil

### 2. **Password Security**
- Password minimal 6 karakter
- Hash dengan bcrypt (salt rounds 12)
- Verifikasi password lama saat ubah password

### 3. **Role-based Access**
- User: Hanya bisa akses profil sendiri
- Admin: Bisa akses semua user dan fitur admin

### 4. **Account Status**
- Admin bisa aktifkan/nonaktifkan user
- User yang dinonaktifkan tidak bisa login

## Testing

Gunakan file `test-updated-system.http` untuk testing semua endpoint dengan VS Code REST Client extension.

## Migration dari Sistem Lama

### 1. **Database Migration**
- Tambahkan field baru ke collection users yang sudah ada
- Set default values untuk field baru
- Update existing users dengan role "user"

### 2. **Frontend Update**
- Update API calls untuk menggunakan endpoint yang baru
- Update halaman Users untuk menggunakan admin endpoints
- Tambahkan halaman Profile untuk user management

### 3. **Backward Compatibility**
- Endpoint lama masih bisa digunakan sementara
- Gradual migration ke sistem baru

## Next Steps

1. **Frontend Integration**: Update frontend untuk menggunakan endpoint baru
2. **Database Migration**: Script untuk migrate data existing
3. **Testing**: Comprehensive testing semua fitur
4. **Documentation**: Update API documentation
5. **Monitoring**: Setup logging dan monitoring

## Benefits

1. **Better Security**: Account locking, role-based access
2. **Clear Separation**: User vs Admin functionality
3. **Scalability**: Easy to add new roles and permissions
4. **Maintainability**: Clear separation of concerns
5. **User Experience**: Users can manage their own profiles

Sistem autentikasi yang baru lebih aman, terstruktur, dan mudah dikembangkan! 🚀
