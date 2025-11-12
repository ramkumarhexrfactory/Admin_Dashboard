// backend/src/index.ts
import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import path from 'node:path'; // ✅ fixed S7772
import connectDB from './config/db';
import authRoutes from './routes/authRoutes';
import adminRoutes from './routes/adminRoutes';
import feedbackRoutes from './routes/feedbackRoutes';
import resourceRoutes from './routes/resourceRoutes';
import { register, httpRequestDuration } from './metrics';

dotenv.config();
connectDB();

const app = express();
const PORT = process.env.PORT || 9941;

// === Middleware ===
app.use(cors());
app.use(express.json());

// === HTTP Duration Middleware ===
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const originalSend = res.send;

  res.send = function (body?: unknown) {
    const duration = (Date.now() - start) / 1000;
    const route = req.route?.path || req.originalUrl || 'unknown';
    const statusCode = res.statusCode.toString();

    httpRequestDuration.labels(req.method, route, statusCode).observe(duration);
    return originalSend.call(this, body); // ✅ fixed S4325
  };

  next();
});

// === API Routes ===
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/resources', resourceRoutes);

// === Static uploads ===
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// === /metrics endpoint for Prometheus ===
app.get('/metrics', async (_req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} — metrics available at /metrics`);
});
