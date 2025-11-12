// backend/routes/adminRoutes.ts
import express from 'express';
import { protect, isAdmin } from '../middlewares/authMiddleware';
import {
  getUsers,
  createUser,
  changeAdminPassword,
  deleteUser,
  updateUser
} from '../controllers/adminController';
import { AuthRequest } from '../types/express';
import User from '../models/User';

const router = express.Router();

router.get('/users', protect, isAdmin, getUsers);
router.post('/create-user', protect, isAdmin, createUser);
router.post('/change-password', protect, isAdmin, changeAdminPassword);
router.put('/user/:id', protect, isAdmin, updateUser);
router.delete('/user/:id', protect, isAdmin, deleteUser);

// ✅ Add this route to get current logged-in user's info
router.get('/users/me', protect, async (req: AuthRequest, res) => {
  try {
    const user = await User.findById(req.user?.id, { username: 1, role: 1 });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('Get current user error:', err);
    res.status(500).json({ message: 'Server error fetching user' });
  }
});

export default router;
