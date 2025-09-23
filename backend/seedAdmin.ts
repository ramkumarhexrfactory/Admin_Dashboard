import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User';

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI!);
    console.log('✅ MongoDB Connected');

    const users = [
      { username: 'admin', password: 'admin123', role: 'admin' },
      { username: 'devuser', password: 'dev123', role: 'developer' },
      { username: 'enguser', password: 'eng123', role: 'backend developer' }
    ];

    for (const { username, password, role } of users) {
      const exists = await User.findOne({ username });
      if (!exists) {
        const hashed = await bcrypt.hash(password, 10);
        await User.create({ username, password: hashed, role });
        console.log(`✅ ${role} user created: ${username}`);
      } else {
        console.log(`ℹ️ ${username} already exists`);
      }
    }

    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding users:', err);
    process.exit(1);
  }
};

seed();
