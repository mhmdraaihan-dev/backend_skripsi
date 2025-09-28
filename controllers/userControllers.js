import { ObjectId } from "mongodb";
import { getDB } from "../config/Database.js";
import bcrypt from 'bcryptjs';
import { config } from '../config/config.js';

// REGISTER - Mendaftarkan user baru untuk login
export const registerUser = async (req, res) => {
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
      password: hashedPassword,
      role: 'user', // Default role
      isActive: true,
      loginAttempts: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "User berhasil didaftarkan",
      userId: result.insertedId
    });

  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ 
      success: false,
      message: "Terjadi kesalahan server" 
    });
  }
};

// GET USER PROFILE - Mendapatkan profil user yang sedang login
export const getUserProfile = async (req, res) => {
  try {
    const userId = req.user.id; // Dari middleware auth
    const db = getDB();
    
    const user = await db.collection("users").findOne(
      { _id: new ObjectId(userId) },
      { projection: { password: 0 } } // Exclude password dari response
    );

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: "User tidak ditemukan" 
      });
    }

    res.json({
      success: true,
      user: user
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ 
      success: false,
      message: "Terjadi kesalahan server" 
    });
  }
};

// UPDATE USER PROFILE - Update profil user yang sedang login
export const updateUserProfile = async (req, res) => {
  try {
    const userId = req.user.id; // Dari middleware auth
    const { firstName, lastName, jenisKelamin, username, noTelepon, email } = req.body;

    // Validasi input
    if (!firstName || !jenisKelamin || !username || !noTelepon || !email) {
      return res.status(400).json({ 
        success: false,
        message: "Field wajib ada yang kosong" 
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

    const db = getDB();

    // Cek apakah username atau email sudah dipakai user lain
    const existingUser = await db.collection("users").findOne({
      _id: { $ne: new ObjectId(userId) },
      $or: [{ username }, { email }],
    });

    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: "Username atau Email sudah dipakai user lain" 
      });
    }

    await db.collection("users").updateOne(
      { _id: new ObjectId(userId) },
      {
        $set: {
          firstName,
          lastName,
          jenisKelamin,
          username,
          noTelepon,
          email,
          updatedAt: new Date(),
        },
      }
    );

    res.json({ 
      success: true,
      message: "Profil berhasil diupdate" 
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ 
      success: false,
      message: "Terjadi kesalahan server" 
    });
  }
};

// CHANGE PASSWORD - Ubah password user yang sedang login
export const changePassword = async (req, res) => {
  try {
    const userId = req.user.id; // Dari middleware auth
    const { currentPassword, newPassword } = req.body;

    // Validasi input
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ 
        success: false,
        message: "Current password dan new password wajib diisi" 
      });
    }

    // Validasi password baru minimal 6 karakter
    if (newPassword.length < 6) {
      return res.status(400).json({ 
        success: false,
        message: "Password baru minimal 6 karakter" 
      });
    }

    const db = getDB();

    // Ambil user dengan password
    const user = await db.collection("users").findOne({ _id: new ObjectId(userId) });

    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: "User tidak ditemukan" 
      });
    }

    // Verifikasi password lama
    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);

    if (!isCurrentPasswordValid) {
      return res.status(400).json({ 
        success: false,
        message: "Password lama salah" 
      });
    }

    // Hash password baru
    const saltRounds = 12;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    // Update password
    await db.collection("users").updateOne(
      { _id: new ObjectId(userId) },
      {
        $set: {
          password: hashedNewPassword,
          updatedAt: new Date(),
        },
      }
    );

    res.json({ 
      success: true,
      message: "Password berhasil diubah" 
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ 
      success: false,
      message: "Terjadi kesalahan server" 
    });
  }
};
