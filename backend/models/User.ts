import { Schema, model, Document } from 'mongoose';

export interface IUser extends Document {
  username: string;
  password: string;
  role:
    | 'admin'
    | 'developer'
    | 'Backend Developer'
    | 'UI/UX Designer'
    | '3D Engineer'
    | 'DevOps Engineer'
    | 'Test Engineer';
}

const userSchema = new Schema<IUser>({
  username: { type: String, unique: true, required: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: [
      'admin',
      'developer',
      'Backend Developer',
      'UI/UX Designer',
      '3D Engineer',
      'DevOps Engineer',
      'Test Engineer'
    ],
    required: true
  }
});

const User = model<IUser>('User', userSchema);
export default User;
