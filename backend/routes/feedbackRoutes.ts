import express from 'express';
import { submitFeedback, getAllFeedback, deleteFeedback } from '../controllers/feedbackController';
import { protect } from '../middlewares/authMiddleware';

const router = express.Router();

router.post('/', protect, submitFeedback);      // User submits feedback
router.get('/', protect, getAllFeedback);       // Admin views feedback
router.delete('/:id', protect, deleteFeedback); // Admin deletes feedback

export default router;
