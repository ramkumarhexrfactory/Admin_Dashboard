import { Schema, model, Document, Types } from 'mongoose';

export interface IFeedback extends Document {
  userId: Types.ObjectId;
  username: string;
  message: string;
  createdAt: Date;
  updatedAt: Date;
}

const feedbackSchema = new Schema<IFeedback>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    message: { type: String, required: true },
  },
  { timestamps: true }
);

export default model<IFeedback>('Feedback', feedbackSchema);
