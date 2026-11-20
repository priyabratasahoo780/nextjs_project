import mongoose, { Document, Model, Schema } from 'mongoose';

export type IssueStatus =
  | 'ISSUED'
  | 'PARTIALLY_RETURNED'
  | 'RETURNED'
  | 'OVERDUE'
  | 'DAMAGED'
  | 'MISSING';

export interface IIssue extends Document {
  issueReference: string;
  bookingId: mongoose.Types.ObjectId;
  bookingReference: string;
  userId: mongoose.Types.ObjectId;
  studentName: string;
  studentEmail: string;
  department?: string;
  resourceId: mongoose.Types.ObjectId;
  resourceName: string;
  category: string;
  resourceImageUrl?: string;
  approvedQuantity: number;
  issuedQuantity: number;
  returnedQuantity: number;
  outstandingQuantity: number;
  issueDate: string;
  expectedReturnDate: string;
  actualReturnDate?: string;
  issuedBy: string;
  issueNotes?: string;
  status: IssueStatus;
  universityCode: string;
  universityName?: string;
  createdAt: Date;
  updatedAt: Date;
}

const issueSchema = new Schema<IIssue>(
  {
    issueReference: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    bookingId: {
      type: Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      unique: true,
      index: true,
    },
    bookingReference: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    studentName: {
      type: String,
      required: true,
      trim: true,
    },
    studentEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    department: {
      type: String,
      trim: true,
    },
    resourceId: {
      type: Schema.Types.ObjectId,
      ref: 'Resource',
      required: true,
      index: true,
    },
    resourceName: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      trim: true,
    },
    resourceImageUrl: {
      type: String,
    },
    approvedQuantity: {
      type: Number,
      required: true,
      min: 1,
    },
    issuedQuantity: {
      type: Number,
      required: true,
      min: 1,
    },
    returnedQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    outstandingQuantity: {
      type: Number,
      required: true,
      min: 0,
    },
    issueDate: {
      type: String,
      required: true,
    },
    expectedReturnDate: {
      type: String,
      required: true,
      index: true,
    },
    actualReturnDate: {
      type: String,
    },
    issuedBy: {
      type: String,
      required: true,
      trim: true,
    },
    issueNotes: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['ISSUED', 'PARTIALLY_RETURNED', 'RETURNED', 'OVERDUE', 'DAMAGED', 'MISSING'],
      default: 'ISSUED',
      index: true,
    },
    universityCode: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      index: true,
      default: 'UNI-SWARNIM-2026',
    },
    universityName: {
      type: String,
      trim: true,
      default: 'Swarnim Startup & Innovation University',
    },
  },
  {
    timestamps: true,
  }
);

export const Issue: Model<IIssue> =
  mongoose.models.Issue || mongoose.model<IIssue>('Issue', issueSchema);
