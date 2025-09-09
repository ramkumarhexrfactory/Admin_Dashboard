import express from 'express';
import { protect, isAdmin } from '../middlewares/authMiddleware';
import { upload } from '../middlewares/upload';
import {
  createResource,
  deleteResource,
  getAllResources
} from '../controllers/resourceController';

const router = express.Router();

// Create resource (Admin only)
router.post('/:type', protect, isAdmin, upload.single('logo'), createResource);

// Delete resource (Admin only)
router.delete('/:type/:id', protect, isAdmin, deleteResource);

// Get all resources (All authenticated users)
router.get('/:type', protect, getAllResources);

export default router;
