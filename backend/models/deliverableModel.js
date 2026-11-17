import mongoose from 'mongoose';
import { DELIVERABLE_STATUS } from '../utils/constants.js';

const deliverableSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: true,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Deliverable must belong to a project'],
    },
    title: {
      type: String,
      required: [true, 'Deliverable title is required'],
      trim: true,
    },
    description: {
      type: String,
    },
    fileUrl: {
      type: String,
    },
    status: {
      type: String,
      enum: Object.values(DELIVERABLE_STATUS),
      default: DELIVERABLE_STATUS.PENDING,
    },
    dueDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

const Deliverable = mongoose.model('Deliverable', deliverableSchema);

export default Deliverable;

