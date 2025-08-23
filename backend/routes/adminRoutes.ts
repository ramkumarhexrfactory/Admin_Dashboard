import express from 'express';
import { protect, isAdmin } from '../middlewares/authMiddleware';
import {
  getUsers,
  createUser,
  changeAdminPassword,
  deleteUser
} from '../controllers/adminController';


const router = express.Router();

router.get('/users', protect, isAdmin, getUsers);
router.post('/create-user', protect, isAdmin, createUser);
router.post('/change-password', protect, isAdmin, changeAdminPassword);
router.delete('/user/:id', protect, isAdmin, deleteUser);

export default router;