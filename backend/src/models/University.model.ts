import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IUniversity extends Document {
  code: string; 
  name: string; 
  adminId: mongoose.Types.ObjectId;
  adminName: string;
  adminEmail: string;
  createdAt: Date;
  updatedAt: Date;
}

const universitySchema = new Schema<IUniversity>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    adminId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    adminName: {
      type: String,
      required: true,
    },
    adminEmail: {
      type: String,
      required: true,
      lowercase: true,
    },
  },
  {
    timestamps: true,
  }
);

export const University: Model<IUniversity> =
  mongoose.models.University || mongoose.model<IUniversity>('University', universitySchema);
