import { Request, Response } from 'express';
import User from '../models/User';
import bcrypt from 'bcryptjs';

// Allowed roles (match the frontend exactly - all lowercase except proper nouns)
const allowedRoles = [
  'admin',
  'developer', // Fixed: changed from 'Developer' to 'developer'
  'Backend Developer',
  'UI/UX Designer',
  '3D Engineer',
  'DevOps Engineer',
  'Test Engineer'
];

/**
 * Create User
 */
export const createUser = async (req: Request, res: Response) => {
  try {
    const { username, password, role } = req.body;

    if (!username || !password || !role) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ 
        message: `Invalid role selected. Allowed roles: ${allowedRoles.join(', ')}` 
      });
    }

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username already exists' });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ username, password: hashed, role });
    await user.save();

    res.status(201).json({ message: 'User created successfully' });
  } catch (err) {
    console.error('Create user error:', err);
    res.status(500).json({ message: 'Server error creating user' });
  }
};

/**
 * Get Users
 */
export const getUsers = async (_req: Request, res: Response) => {
  try {
    const users = await User.find({}, { username: 1, role: 1 });
    res.json(users);
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ message: 'Server error fetching users' });
  }
};

/**
 * Delete User
 */
export const deleteUser = async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (user.username === 'admin') {
      return res.status(403).json({ message: 'Cannot delete the admin account' });
    }

    await User.findByIdAndDelete(id);
    res.status(200).json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ message: 'Server error deleting user' });
  }
};

/**
 * Change Admin Password
 */
export const changeAdminPassword = async (req: Request, res: Response) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: 'Both fields are required' });
    }

    const user = await User.findOne({ username: 'admin' });
    if (!user) return res.status(404).json({ message: 'Admin not found' });

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Old password is incorrect' });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ message: 'Server error changing password' });
  }
};