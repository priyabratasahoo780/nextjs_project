import mongoose, { Document, Model, Schema } from 'mongoose';

export type BookingStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';

export interface IStatusHistoryEntry {
  status: BookingStatus;
  changedAt: Date;
  changedBy?: string;
  notes?: string;
}

export interface IBooking extends Document {
  bookingReference: string;
  userId: mongoose.Types.ObjectId;
  userName: string;
  userEmail: string;
  department?: string;
  resourceId: mongoose.Types.ObjectId;
  resourceName: string;
  category: string;
  resourceImageUrl?: string;
  bookingDate: string;
  startTime: string;
  endTime: string;
  requestedQuantity: number;
  purpose: string;
  notes?: string;
  status: BookingStatus;
  rejectionReason?: string;
  adminNotes?: string;
  statusHistory: IStatusHistoryEntry[];
  issuedAt?: Date;
  expectedReturnDate?: string;
  actualReturnDate?: string;
  returnedCondition?: string;
  returnRemarks?: string;
  universityCode: string;
  universityName?: string;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    bookingReference: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    userName: {
      type: String,
      required: true,
      trim: true,
    },
    userEmail: {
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
      index: true,
    },
    resourceImageUrl: {
      type: String,
    },
    bookingDate: {
      type: String,
      required: [true, 'Booking date is required'],
      index: true,
    },
    startTime: {
      type: String,
      required: [true, 'Start time is required'],
    },
    endTime: {
      type: String,
      required: [true, 'End time is required'],
    },
    requestedQuantity: {
      type: Number,
      required: [true, 'Requested quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    purpose: {
      type: String,
      required: [true, 'Purpose is required'],
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'COMPLETED'],
      default: 'PENDING',
      index: true,
    },
    rejectionReason: {
      type: String,
      trim: true,
    },
    adminNotes: {
      type: String,
      trim: true,
    },
    statusHistory: [
      {
        status: { type: String, required: true },
        changedAt: { type: Date, default: Date.now },
        changedBy: { type: String },
        notes: { type: String },
      },
    ],
    issuedAt: {
      type: Date,
    },
    expectedReturnDate: {
      type: String,
    },
    actualReturnDate: {
      type: String,
    },
    returnedCondition: {
      type: String,
      trim: true,
    },
    returnRemarks: {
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

export const Booking: Model<IBooking> =
  mongoose.models.Booking || mongoose.model<IBooking>('Booking', bookingSchema);
