import express from 'express';
import { protect, isAdmin } from '../middlewares/authMiddleware';
import { upload } from '../middlewares/upload';
import {
  createResource,
  deleteResource,
  getAllResources
} from '../controllers/resourceController';

const router = express.Router();

// /api/resources/:type
router.post('/:type', protect, isAdmin, upload.single('logo'), createResource);
router.delete('/:type/:id', protect, isAdmin, deleteResource);
router.get('/:type', protect, isAdmin, getAllResources);
router.post('/:type', upload.single('logo'), createResource);

export default router;
