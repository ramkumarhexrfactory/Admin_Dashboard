import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db';
import authRoutes from './routes/authRoutes';
import adminRoutes from './routes/adminRoutes';
import feedbackRoutes from './routes/feedbackRoutes';
import resourceRoutes from './routes/resourceRoutes';
import path from 'path';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 9941; // Use 9941 as default backend port

// Connect to MongoDB
connectDB();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/resources', resourceRoutes);

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Optional: Serve image uploads
app.use('/uploads', express.static('uploads'));

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
