import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { getDB } from '../config/Database.js';
import { config } from '../config/config.js';

// REGISTER - Mendaftarkan user baru
export const register = async (req, res) => {
  try {
    const { firstName, lastName, jenisKelamin, username, noTelepon, email, password } = req.body;

    // Validasi input
    if (!firstName || !jenisKelamin || !username || !noTelepon || !email || !password) {
      return res.status(400).json({ 
        success: false,
        message: "Semua field wajib diisi" 
      });
    }

    // Validasi email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ 
        success: false,
        message: "Format email tidak valid" 
      });
    }

    // Validasi password minimal 6 karakter
    if (password.length < 6) {
      return res.status(400).json({ 
        success: false,
        message: "Password minimal 6 karakter" 
      });
    }

    const db = getDB();

    // Cek apakah username atau email sudah ada
    const existingUser = await db.collection("users").findOne({
      $or: [{ username }, { email }],
    });

    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: "Username atau Email sudah digunakan" 
      });
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Buat user baru
    const result = await db.collection("users").insertOne({
      firstName,
      lastName: lastName || '',
      jenisKelamin,
      username,
      noTelepon,
      email,
      password: hashedPassword, // Simpan password yang sudah di-hash
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: result.insertedId.toString(),
        email: email,
        username: username
      },
      config.JWT_SECRET,
      { expiresIn: config.JWT_EXPIRES_IN }
    );

    res.status(201).json({
      success: true,
      message: "User berhasil didaftarkan",
      token: token,
      user: {
        id: result.insertedId,
        firstName,
        lastName,
        username,
        email,
        jenisKelamin,
        noTelepon
      }
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ 
      success: false,
      message: "Terjadi kesalahan server" 
    });
  }
};

// LOGIN - Login user
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validasi input
    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        message: "Email dan password wajib diisi" 
      });
    }

    const db = getDB();

    // Cari user berdasarkan email
    const user = await db.collection("users").findOne({ email });

    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: "Email atau password salah" 
      });
    }

    // Cek apakah user aktif
    if (!user.isActive) {
      return res.status(401).json({ 
        success: false,
        message: "Akun Anda telah dinonaktifkan" 
      });
    }

    // Cek apakah account terkunci
    if (user.lockUntil && user.lockUntil > Date.now()) {
      return res.status(401).json({ 
        success: false,
        message: "Akun terkunci karena terlalu banyak percobaan login gagal" 
      });
    }

    // Verifikasi password
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      // Increment login attempts
      await db.collection("users").updateOne(
        { _id: user._id },
        { 
          $inc: { loginAttempts: 1 },
          $set: { 
            lockUntil: user.loginAttempts + 1 >= 5 ? Date.now() + 2 * 60 * 60 * 1000 : null // Lock 2 jam jika 5x gagal
          }
        }
      );
      
      return res.status(401).json({ 
        success: false,
        message: "Email atau password salah" 
      });
    }

    // Reset login attempts setelah login berhasil
    await db.collection("users").updateOne(
      { _id: user._id },
      { 
        $unset: { loginAttempts: 1, lockUntil: 1 },
        $set: { lastLogin: new Date() }
      }
    );

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user._id.toString(),
        email: user.email,
        username: user.username
      },
      config.JWT_SECRET,
      { expiresIn: config.JWT_EXPIRES_IN }
    );

    // Hapus password dari response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: "Login berhasil",
      token: token,
      user: userWithoutPassword
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false,
      message: "Terjadi kesalahan server" 
    });
  }
};

// VERIFY TOKEN - Verifikasi token JWT
export const verifyToken = async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: "Token tidak ditemukan" 
      });
    }

    const decoded = jwt.verify(token, config.JWT_SECRET);
    const db = getDB();

    // Cari user berdasarkan ID dari token
    const user = await db.collection("users").findOne({ 
      _id: new ObjectId(decoded.userId) 
    });

    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: "Token tidak valid" 
      });
    }

    // Hapus password dari response
    const { password: _, ...userWithoutPassword } = user;

    res.json({
      success: true,
      message: "Token valid",
      user: userWithoutPassword
    });

  } catch (error) {
    console.error('Verify token error:', error);
    res.status(401).json({ 
      success: false,
      message: "Token tidak valid atau expired" 
    });
  }
};

// LOGOUT - Logout user (optional, karena JWT stateless)
export const logout = async (req, res) => {
  res.json({
    success: true,
    message: "Logout berhasil"
  });
};
