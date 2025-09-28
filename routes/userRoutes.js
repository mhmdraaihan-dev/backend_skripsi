import express from 'express';
import { 
  registerUser, 
  getUserProfile, 
  updateUserProfile, 
  changePassword 
} from '../controllers/userControllers.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// POST /api/users/register - Register user baru (tidak perlu autentikasi)
router.post('/register', registerUser);

// Routes yang memerlukan autentikasi
router.use(authenticateToken);

// GET /api/users/profile - User melihat profil sendiri
router.get('/profile', getUserProfile);

// PUT /api/users/profile - User update profil sendiri
router.put('/profile', updateUserProfile);

// PUT /api/users/password - User ubah password
router.put('/password', changePassword);

export default router;
