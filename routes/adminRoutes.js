import express from 'express';
import { 
  getAllUsers, 
  getUserById, 
  createUser, 
  updateUser, 
  deleteUser, 
  toggleUserStatus 
} from '../controllers/adminController.js';
import { authenticateToken, requireAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Semua routes admin memerlukan autentikasi dan role admin
router.use(authenticateToken);
router.use(requireAdmin);

// GET /api/admin/users - Admin melihat semua user
router.get('/users', getAllUsers);

// GET /api/admin/users/:id - Admin melihat detail user
router.get('/users/:id', getUserById);

// POST /api/admin/users - Admin membuat user baru
router.post('/users', createUser);

// PUT /api/admin/users/:id - Admin update user
router.put('/users/:id', updateUser);

// DELETE /api/admin/users/:id - Admin hapus user
router.delete('/users/:id', deleteUser);

// PATCH /api/admin/users/:id/status - Admin aktifkan/nonaktifkan user
router.patch('/users/:id/status', toggleUserStatus);

export default router;
