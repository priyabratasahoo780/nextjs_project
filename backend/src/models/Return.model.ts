import mongoose, { Document, Model, Schema } from 'mongoose';

export type ReturnCondition = 'EXCELLENT' | 'GOOD' | 'DAMAGED' | 'MISSING';

export interface IReturn extends Document {
  returnReference: string;
  issueId: mongoose.Types.ObjectId;
  issueReference: string;
  bookingReference: string;
  resourceId: mongoose.Types.ObjectId;
  studentName: string;
  returnedQuantity: number;
  condition: ReturnCondition;
  damageDescription?: string;
  missingDescription?: string;
  actualReturnDate: string;
  receivedBy: string;
  notes?: string;
  universityCode: string;
  createdAt: Date;
  updatedAt: Date;
}

const returnSchema = new Schema<IReturn>(
  {
    returnReference: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    issueId: {
      type: Schema.Types.ObjectId,
      ref: 'Issue',
      required: true,
      index: true,
    },
    issueReference: {
      type: String,
      required: true,
      trim: true,
    },
    bookingReference: {
      type: String,
      required: true,
      trim: true,
    },
    resourceId: {
      type: Schema.Types.ObjectId,
      ref: 'Resource',
      required: true,
      index: true,
    },
    studentName: {
      type: String,
      required: true,
      trim: true,
    },
    returnedQuantity: {
      type: Number,
      required: true,
      min: 1,
    },
    condition: {
      type: String,
      enum: ['EXCELLENT', 'GOOD', 'DAMAGED', 'MISSING'],
      required: true,
      index: true,
    },
    damageDescription: {
      type: String,
      trim: true,
    },
    missingDescription: {
      type: String,
      trim: true,
    },
    actualReturnDate: {
      type: String,
      required: true,
    },
    receivedBy: {
      type: String,
      required: true,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    universityCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
      default: 'UNI-SWARNIM-2026',
    },
  },
  {
    timestamps: true,
  }
);

export const Return: Model<IReturn> =
  mongoose.models.Return || mongoose.model<IReturn>('Return', returnSchema);
