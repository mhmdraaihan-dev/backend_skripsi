import { ObjectId } from "mongodb";
import { getDB } from "../config/Database.js";

// GET ALL USERS - Admin melihat semua user
export const getAllUsers = async (req, res) => {
  try {
    const db = getDB();
    const users = await db
      .collection("users")
      .find({}, { projection: { password: 0 } }) // Exclude password
      .sort({ _id: -1 })
      .toArray();
    
    res.json({
      success: true,
      users: users,
      total: users.length
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ 
      success: false,
      message: "Terjadi kesalahan server" 
    });
  }
};

// GET USER BY ID - Admin melihat detail user
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDB();
    
    const user = await db.collection("users").findOne(
      { _id: new ObjectId(id) },
      { projection: { password: 0 } } // Exclude password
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
    console.error('Get user by ID error:', error);
    res.status(500).json({ 
      success: false,
      message: "Terjadi kesalahan server" 
    });
  }
};

// CREATE USER - Admin membuat user baru
export const createUser = async (req, res) => {
  try {
    const { firstName, lastName, jenisKelamin, username, noTelepon, email, password, role } = req.body;

    // Validasi input
    if (!firstName || !jenisKelamin || !username || !noTelepon || !email || !password) {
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
    const bcrypt = await import('bcryptjs');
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
      role: role || 'user',
      isActive: true,
      loginAttempts: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "User berhasil dibuat",
      userId: result.insertedId
    });

  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ 
      success: false,
      message: "Terjadi kesalahan server" 
    });
  }
};

// UPDATE USER - Admin update user
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, jenisKelamin, username, noTelepon, email, role, isActive } = req.body;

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
      _id: { $ne: new ObjectId(id) },
      $or: [{ username }, { email }],
    });

    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: "Username atau Email sudah dipakai user lain" 
      });
    }

    // Update user
    const updateData = {
      firstName,
      lastName,
      jenisKelamin,
      username,
      noTelepon,
      email,
      updatedAt: new Date(),
    };

    // Tambahkan role dan isActive jika ada
    if (role) updateData.role = role;
    if (typeof isActive === 'boolean') updateData.isActive = isActive;

    await db.collection("users").updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    res.json({ 
      success: true,
      message: "User berhasil diupdate" 
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ 
      success: false,
      message: "Terjadi kesalahan server" 
    });
  }
};

// DELETE USER - Admin hapus user
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const db = getDB();

    // Cek apakah user ada
    const user = await db.collection("users").findOne({ _id: new ObjectId(id) });
    
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: "User tidak ditemukan" 
      });
    }

    // Hapus user
    await db.collection("users").deleteOne({ _id: new ObjectId(id) });
    
    res.json({ 
      success: true,
      message: "User berhasil dihapus" 
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ 
      success: false,
      message: "Terjadi kesalahan server" 
    });
  }
};

// ACTIVATE/DEACTIVATE USER - Admin aktifkan/nonaktifkan user
export const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== 'boolean') {
      return res.status(400).json({ 
        success: false,
        message: "isActive harus boolean" 
      });
    }

    const db = getDB();

    // Cek apakah user ada
    const user = await db.collection("users").findOne({ _id: new ObjectId(id) });
    
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: "User tidak ditemukan" 
      });
    }

    // Update status
    await db.collection("users").updateOne(
      { _id: new ObjectId(id) },
      { 
        $set: { 
          isActive: isActive,
          updatedAt: new Date()
        } 
      }
    );

    res.json({ 
      success: true,
      message: `User berhasil ${isActive ? 'diaktifkan' : 'dinonaktifkan'}` 
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ 
      success: false,
      message: "Terjadi kesalahan server" 
    });
  }
};
