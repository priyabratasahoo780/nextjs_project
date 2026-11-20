import mongoose from 'mongoose';
import { Resource } from '../models/Resource.model.js';
import { Booking } from '../models/Booking.model.js';
import { Issue } from '../models/Issue.model.js';

export interface InventoryStats {
  resourceId: string;
  resourceName: string;
  category: string;
  totalQuantity: number;
  usableQuantity: number;
  damagedQuantity: number;
  missingQuantity: number;
  maintenanceQuantity: number;
  pendingBookings: number;
  approvedBookings: number;
  reservedQuantity: number;
  outstandingIssued: number;
  availableQuantity: number;
}

export async function getInventoryForResource(resourceId: string): Promise<InventoryStats | null> {
  if (!mongoose.Types.ObjectId.isValid(resourceId)) return null;

  const resource = await Resource.findById(resourceId);
  if (!resource) return null;

  const usableQuantity =
    resource.totalQuantity -
    (resource.damagedQuantity || 0) -
    (resource.missingQuantity || 0) -
    (resource.maintenanceQuantity || 0);

  const today = new Date().toISOString().split('T')[0];

  // Count pending/approved bookings from today onwards
  const pendingCount = await Booking.countDocuments({
    resourceId: resource._id,
    status: 'PENDING',
    bookingDate: { $gte: today },
  });

  const approvedCount = await Booking.countDocuments({
    resourceId: resource._id,
    status: 'APPROVED',
    bookingDate: { $gte: today },
  });

  // Outstanding issued (not fully returned)
  const outstandingIssues = await Issue.find({
    resourceId: resource._id,
    status: { $in: ['ISSUED', 'PARTIALLY_RETURNED', 'OVERDUE'] },
    outstandingQuantity: { $gt: 0 },
  }).select('outstandingQuantity');

  const outstandingIssued = outstandingIssues.reduce(
    (sum, issue) => sum + issue.outstandingQuantity,
    0
  );

  const approvedBookingsAgg = await Booking.aggregate([
    {
      $match: {
        resourceId: resource._id,
        status: 'APPROVED',
        bookingDate: { $gte: today },
      },
    },
    {
      $group: { _id: null, total: { $sum: '$requestedQuantity' } },
    },
  ]);
  const reservedQuantity = approvedBookingsAgg[0]?.total || 0;

  const availableQuantity = Math.max(0, usableQuantity - reservedQuantity - outstandingIssued);

  return {
    resourceId: resource._id.toString(),
    resourceName: resource.name,
    category: resource.category,
    totalQuantity: resource.totalQuantity,
    usableQuantity,
    damagedQuantity: resource.damagedQuantity || 0,
    missingQuantity: resource.missingQuantity || 0,
    maintenanceQuantity: resource.maintenanceQuantity || 0,
    pendingBookings: pendingCount,
    approvedBookings: approvedCount,
    reservedQuantity,
    outstandingIssued,
    availableQuantity,
  };
}
