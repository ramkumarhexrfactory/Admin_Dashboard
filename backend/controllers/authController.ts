// backend/controllers/authController.ts
import { Request, Response } from 'express';
import User from '../models/User';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { loginAttempts } from '../metrics'; // 👈 NEW

export const login = async (req: Request, res: Response) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    loginAttempts.inc({ status: 'invalid_credentials' }); // 🔔
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  loginAttempts.inc({ status: 'success' }); // 🔔

  const token = jwt.sign(
    { id: user._id, username: user.username, role: user.role },
    process.env.JWT_SECRET!,
    { expiresIn: '1d' }
  );

  res.json({ token, role: user.role });
};