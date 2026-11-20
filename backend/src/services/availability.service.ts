import mongoose from 'mongoose';
import { Booking } from '../models/Booking.model.js';
import { Issue } from '../models/Issue.model.js';
import { Resource } from '../models/Resource.model.js';

export interface AvailabilityResult {
  isAvailable: boolean;
  remainingQuantity: number;
  totalQuantity: number;
  usableQuantity: number;
  maxConcurrentBooked: number;
  reason?: string;
}


export async function checkAvailability(
  resourceId: string,
  bookingDate: string,
  startTime: string,
  endTime: string,
  requestedQuantity: number,
  excludeBookingId?: string
): Promise<AvailabilityResult> {
  if (!mongoose.Types.ObjectId.isValid(resourceId)) {
    return {
      isAvailable: false,
      remainingQuantity: 0,
      totalQuantity: 0,
      usableQuantity: 0,
      maxConcurrentBooked: 0,
      reason: 'Invalid resource ID.',
    };
  }

  const resource = await Resource.findById(resourceId);
  if (!resource || !resource.isActive) {
    return {
      isAvailable: false,
      remainingQuantity: 0,
      totalQuantity: 0,
      usableQuantity: 0,
      maxConcurrentBooked: 0,
      reason: 'Resource not found or inactive.',
    };
  }

  const usableQuantity =
    resource.totalQuantity -
    (resource.damagedQuantity || 0) -
    (resource.missingQuantity || 0) -
    (resource.maintenanceQuantity || 0);

  if (usableQuantity <= 0) {
    return {
      isAvailable: false,
      remainingQuantity: 0,
      totalQuantity: resource.totalQuantity,
      usableQuantity: 0,
      maxConcurrentBooked: resource.totalQuantity,
      reason: 'No usable inventory available (damaged/missing/maintenance).',
    };
  }

  const bookingQuery: any = {
    resourceId: new mongoose.Types.ObjectId(resourceId),
    bookingDate,
    status: { $in: ['PENDING', 'APPROVED'] },
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  };

  if (excludeBookingId) {
    bookingQuery._id = { $ne: new mongoose.Types.ObjectId(excludeBookingId) };
  }

  const overlappingBookings = await Booking.find(bookingQuery).select(
    'startTime endTime requestedQuantity'
  );

  let maxConcurrentBooked = 0;

  if (overlappingBookings.length > 0) {
    // Collect boundary points within [startTime, endTime]
    const boundaryPoints = new Set<string>();
    boundaryPoints.add(startTime);
    boundaryPoints.add(endTime);

    for (const b of overlappingBookings) {
      if (b.startTime > startTime && b.startTime < endTime) {
        boundaryPoints.add(b.startTime);
      }
      if (b.endTime > startTime && b.endTime < endTime) {
        boundaryPoints.add(b.endTime);
      }
    }

    const sortedPoints = Array.from(boundaryPoints).sort();

    for (let i = 0; i < sortedPoints.length - 1; i++) {
      const subStart = sortedPoints[i];
      const subEnd = sortedPoints[i + 1];

      const concurrent = overlappingBookings
        .filter((b) => b.startTime <= subStart && b.endTime >= subEnd)
        .reduce((sum, b) => sum + b.requestedQuantity, 0);

      if (concurrent > maxConcurrentBooked) {
        maxConcurrentBooked = concurrent;
      }
    }
  }

  const outstandingIssues = await Issue.find({
    resourceId: new mongoose.Types.ObjectId(resourceId),
    status: { $in: ['ISSUED', 'PARTIALLY_RETURNED', 'OVERDUE'] },
    outstandingQuantity: { $gt: 0 },
  }).select('outstandingQuantity');

  const outstandingIssued = outstandingIssues.reduce(
    (sum, issue) => sum + issue.outstandingQuantity,
    0
  );

  const remainingQuantity = usableQuantity - maxConcurrentBooked - outstandingIssued;

  return {
    isAvailable: remainingQuantity >= requestedQuantity,
    remainingQuantity: Math.max(0, remainingQuantity),
    totalQuantity: resource.totalQuantity,
    usableQuantity,
    maxConcurrentBooked,
    reason:
      remainingQuantity < requestedQuantity
        ? `Only ${Math.max(0, remainingQuantity)} units available during the requested time slot.`
        : undefined,
  };
}
