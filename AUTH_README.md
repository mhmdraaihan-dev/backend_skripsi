# Fitur Autentikasi - FullSnake Backend

## Deskripsi
Fitur autentikasi telah berhasil ditambahkan ke backend FullSnake dengan menggunakan JWT (JSON Web Token) dan bcrypt untuk hashing password.

## Fitur yang Tersedia

### 1. Register User Baru
- **Endpoint**: `POST /api/auth/register`
- **Fitur**:
  - Validasi input lengkap
  - Validasi format email
  - Validasi password minimal 6 karakter
  - Cek duplikasi username/email
  - Hash password dengan bcrypt
  - Generate JWT token
  - Response dengan data user (tanpa password)

### 2. Login User
- **Endpoint**: `POST /api/auth/login`
- **Fitur**:
  - Validasi email dan password
  - Verifikasi password dengan bcrypt
  - Generate JWT token
  - Response dengan data user (tanpa password)

### 3. Verifikasi Token
- **Endpoint**: `GET /api/auth/verify`
- **Fitur**:
  - Verifikasi JWT token
  - Cek apakah user masih ada di database
  - Response dengan data user

### 4. Logout
- **Endpoint**: `POST /api/auth/logout`
- **Fitur**:
  - Logout sederhana (JWT stateless)

## File yang Ditambahkan

### Controllers
- `controllers/authController.js` - Controller untuk semua operasi autentikasi

### Routes
- `routes/authRoutes.js` - Routes untuk endpoint autentikasi

### Middleware
- `middleware/authMiddleware.js` - Middleware untuk proteksi routes

### Config
- `config/config.js` - Konfigurasi aplikasi (JWT secret, dll)

### Testing
- `test-auth.http` - File untuk testing API endpoints

## File yang Dimodifikasi

### App.js
- Menambahkan import dan route untuk autentikasi

### User Routes
- Menambahkan middleware autentikasi untuk proteksi semua routes user

## Dependencies yang Ditambahkan
```bash
npm install jsonwebtoken bcryptjs
```

## Konfigurasi

### JWT Secret
- Default: `your-super-secret-jwt-key-change-this-in-production`
- **PENTING**: Ganti dengan secret key yang kuat di production!

### Token Expiration
- Default: `24h`
- Dapat dikonfigurasi melalui environment variable `JWT_EXPIRES_IN`

## Cara Penggunaan

### 1. Register User Baru
```bash
POST /api/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "jenisKelamin": "Laki-laki",
  "username": "johndoe",
  "noTelepon": "081234567890",
  "email": "john@example.com",
  "password": "password123"
}
```

### 2. Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

### 3. Menggunakan Token untuk Akses Protected Routes
```bash
GET /api/users
Authorization: Bearer YOUR_JWT_TOKEN_HERE
```

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Login berhasil",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "firstName": "John",
    "lastName": "Doe",
    "username": "johndoe",
    "email": "john@example.com",
    "jenisKelamin": "Laki-laki",
    "noTelepon": "081234567890",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Email atau password salah"
}
```

## Proteksi Routes

Semua routes di `/api/users` sekarang memerlukan autentikasi:
- `GET /api/users` - Memerlukan token
- `POST /api/users` - Memerlukan token
- `PUT /api/users/:id` - Memerlukan token
- `DELETE /api/users/:id` - Memerlukan token

## Testing

Gunakan file `test-auth.http` untuk testing semua endpoint autentikasi dengan VS Code REST Client extension.

## Security Features

1. **Password Hashing**: Menggunakan bcrypt dengan salt rounds 12
2. **JWT Token**: Secure token dengan expiration
3. **Input Validation**: Validasi lengkap untuk semua input
4. **Error Handling**: Error handling yang aman tanpa expose informasi sensitif
5. **Token Verification**: Verifikasi token di setiap request protected route

## Next Steps

1. **Environment Variables**: Setup environment variables untuk production
2. **Rate Limiting**: Tambahkan rate limiting untuk mencegah brute force
3. **Refresh Token**: Implementasi refresh token untuk security yang lebih baik
4. **Email Verification**: Tambahkan email verification untuk registrasi
5. **Password Reset**: Implementasi forgot password functionality
6. **Role-based Access**: Implementasi role-based access control

## Production Checklist

- [ ] Ganti JWT_SECRET dengan secret key yang kuat
- [ ] Setup environment variables
- [ ] Enable HTTPS
- [ ] Setup rate limiting
- [ ] Setup logging dan monitoring
- [ ] Test semua endpoint dengan data real
