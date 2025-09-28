import express from 'express';
import { register, login, verifyToken, logout } from '../controllers/authController.js';

const router = express.Router();

// POST /api/auth/register - Daftar user baru
router.post('/register', register);

// POST /api/auth/login - Login user
router.post('/login', login);

// GET /api/auth/verify - Verifikasi token
router.get('/verify', verifyToken);

// POST /api/auth/logout - Logout user
router.post('/logout', logout);

export default router;
