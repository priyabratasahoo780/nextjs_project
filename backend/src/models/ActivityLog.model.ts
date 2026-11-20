import mongoose, { Document, Model, Schema } from 'mongoose';

export interface IActivityLog extends Document {
  actorId?: mongoose.Types.ObjectId;
  actorName: string;
  action: string;
  entityType: 'RESOURCE' | 'BOOKING' | 'ISSUE' | 'RETURN' | 'USER' | 'INVENTORY';
  entityId?: string;
  description: string;
  createdAt: Date;
}

const activityLogSchema = new Schema<IActivityLog>(
  {
    actorId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    actorName: {
      type: String,
      required: true,
      default: 'System',
    },
    action: {
      type: String,
      required: true,
      trim: true,
    },
    entityType: {
      type: String,
      required: true,
      enum: ['RESOURCE', 'BOOKING', 'ISSUE', 'RETURN', 'USER', 'INVENTORY'],
      index: true,
    },
    entityId: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

export const ActivityLog: Model<IActivityLog> =
  mongoose.models.ActivityLog || mongoose.model<IActivityLog>('ActivityLog', activityLogSchema);
