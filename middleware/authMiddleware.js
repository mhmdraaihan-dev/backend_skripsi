import jwt from 'jsonwebtoken';
import { getDB } from '../config/Database.js';
import { config } from '../config/config.js';
import { ObjectId } from 'mongodb';

// Middleware untuk memverifikasi JWT token
export const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: "Access token diperlukan" 
      });
    }

    // Verifikasi token
    const decoded = jwt.verify(token, config.JWT_SECRET);
    
    // Cari user di database untuk memastikan user masih ada
    const db = getDB();
    const user = await db.collection("users").findOne({ 
      _id: new ObjectId(decoded.userId) 
    });

    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: "User tidak ditemukan" 
      });
    }

    // Tambahkan user info ke request object
    req.user = {
      id: user._id,
      email: user.email,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName
    };

    next(); // Lanjut ke controller berikutnya

  } catch (error) {
    console.error('Auth middleware error:', error);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false,
        message: "Token tidak valid" 
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false,
        message: "Token sudah expired" 
      });
    }

    return res.status(500).json({ 
      success: false,
      message: "Terjadi kesalahan server" 
    });
  }
};

// Middleware untuk memverifikasi admin (optional)
export const requireAdmin = async (req, res, next) => {
  try {
    // Pastikan user sudah ter-authenticate
    if (!req.user) {
      return res.status(401).json({ 
        success: false,
        message: "Authentication diperlukan" 
      });
    }

    // Cek apakah user adalah admin
    const db = getDB();
    const user = await db.collection("users").findOne({ 
      _id: new ObjectId(req.user.id) 
    });

    if (!user || user.role !== 'admin') {
      return res.status(403).json({ 
        success: false,
        message: "Akses ditolak. Admin role diperlukan" 
      });
    }

    next();

  } catch (error) {
    console.error('Admin middleware error:', error);
    return res.status(500).json({ 
      success: false,
      message: "Terjadi kesalahan server" 
    });
  }
};
