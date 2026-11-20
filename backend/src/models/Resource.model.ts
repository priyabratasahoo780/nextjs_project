import mongoose, { Document, Model, Schema } from 'mongoose';

export type ResourceCategory = string;

export interface ISpecification {
  key: string;
  value: string;
}

export interface IResource extends Document {
  name: string;
  description: string;
  category: string;
  images: string[];
  location: string;
  totalQuantity: number;
  damagedQuantity: number;
  missingQuantity: number;
  maintenanceQuantity: number;
  isActive: boolean;
  features: string[];
  specifications: ISpecification[];
  usageInstructions: string[];
  requiresApproval: boolean;
  maxDurationHours: number;
  contactEmail?: string;
  universityCode: string;
  universityName?: string;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  usableQuantity: number;
}

const resourceSchema = new Schema<IResource>(
  {
    name: {
      type: String,
      required: [true, 'Resource name is required'],
      trim: true,
      index: true,
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      index: true,
    },
    images: {
      type: [String],
      default: [],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
      index: true,
    },
    totalQuantity: {
      type: Number,
      required: [true, 'Total quantity is required'],
      min: [1, 'Total quantity must be at least 1'],
    },
    damagedQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    missingQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    maintenanceQuantity: {
      type: Number,
      default: 0,
      min: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    features: {
      type: [String],
      default: [],
    },
    specifications: [
      {
        key: { type: String, required: true },
        value: { type: String, required: true },
      },
    ],
    usageInstructions: {
      type: [String],
      default: [],
    },
    requiresApproval: {
      type: Boolean,
      default: true,
    },
    maxDurationHours: {
      type: Number,
      default: 8,
    },
    contactEmail: {
      type: String,
      trim: true,
    },
    universityCode: {
      type: String,
      required: [true, 'University Code is required'],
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
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);


resourceSchema.virtual('usableQuantity').get(function (this: IResource) {
  return Math.max(
    0,
    this.totalQuantity - (this.damagedQuantity + this.missingQuantity + this.maintenanceQuantity)
  );
});

export const Resource: Model<IResource> =
  mongoose.models.Resource || mongoose.model<IResource>('Resource', resourceSchema);
