// backend/controllers/feedbackController.ts
import { Response } from 'express';
import { AuthRequest } from '../types/express';
import Feedback from '../models/Feedback';
import { feedbackOperations } from '../metrics'; // 👈 NEW

export const submitFeedback = async (req: AuthRequest, res: Response) => {
  try {
    const { message } = req.body;
    const user = req.user;

    if (!user) return res.status(401).json({ message: 'Unauthorized' });
    if (!message || message.trim() === '') {
      return res.status(400).json({ message: 'Feedback message is required' });
    }

    const feedback = new Feedback({
      userId: user.id,
      username: user.username,
      message,
    });

    await feedback.save();
    feedbackOperations.inc({ operation: 'submit' }); // 🔔
    res.status(201).json({ message: 'Feedback submitted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error submitting feedback', error: err });
  }
};

export const getAllFeedback = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });

    const feedbacks = await Feedback.find().sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching feedback', error: err });
  }
};

export const deleteFeedback = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });

    const { id } = req.params;
    const feedback = await Feedback.findByIdAndDelete(id);

    if (!feedback) {
      return res.status(404).json({ message: 'Feedback not found' });
    }

    feedbackOperations.inc({ operation: 'delete' }); // 🔔
    res.json({ message: 'Feedback deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting feedback', error: err });
  }
};