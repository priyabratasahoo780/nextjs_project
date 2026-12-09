import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { IAuthRequest } from '../middleware/auth.middleware.js';
import { Booking } from '../models/Booking.model.js';
import { Issue } from '../models/Issue.model.js';
import { Resource } from '../models/Resource.model.js';
import { User } from '../models/User.model.js';
import { ActivityLog } from '../models/ActivityLog.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { checkAvailability } from '../services/availability.service.js';
import { generateBookingReference } from '../utils/generateReference.js';

export const createBooking = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { resourceId, bookingDate, startTime, endTime, requestedQuantity, purpose, notes, customResource } = req.body;

    const userRecord = await User.findById(req.user!.id).select('department universityCode universityName');
    const userUniCode = (userRecord?.universityCode || req.user?.universityCode || '').trim().toUpperCase();
    const userUniName = userRecord?.universityName || req.user?.universityName || '';

    if (!userUniCode) {
      throw new ApiError(403, 'Your account is not linked to a registered university.');
    }

    let resource: any = null;

    if (resourceId === 'CUSTOM' && customResource?.name) {
      resource = await Resource.create({
        name: customResource.name.trim(),
        category: customResource.category?.trim() || 'Other',
        location: customResource.location?.trim() || 'Custom Requested Asset',
        description: `Custom equipment requested by ${req.user!.name}. Purpose: ${purpose}`,
        totalQuantity: Math.max(1, Number(requestedQuantity) || 1),
        images: customResource.imageUrl ? [customResource.imageUrl] : [],
        features: ['Student Custom Requested Item', customResource.category?.trim() || 'Other'],
        requiresApproval: true,
        isActive: true,
        createdBy: req.user!.id,
        universityCode: userUniCode,
        universityName: userUniName,
      });
    } else {
      if (!mongoose.Types.ObjectId.isValid(resourceId)) {
        throw new ApiError(400, 'Invalid resource ID.');
      }

      resource = await Resource.findById(resourceId);
      if (!resource || !resource.isActive) {
        throw new ApiError(404, 'Resource not found or inactive.');
      }

      // Enforce strict multi-tenant university isolation: students can ONLY book their own university's resources
      if ((resource.universityCode || '').trim().toUpperCase() !== userUniCode) {
        throw new ApiError(403, 'Access denied: you can only book equipment belonging to your registered university.');
      }

      // Check availability
      const availability = await checkAvailability(
        resourceId,
        bookingDate,
        startTime,
        endTime,
        requestedQuantity
      );

      if (!availability.isAvailable) {
        throw new ApiError(409, availability.reason || 'Insufficient inventory for the requested time slot.');
      }
    }

    const bookingReference = generateBookingReference();
    const autoApprove = resource.requiresApproval === false;
    const initialStatus = autoApprove ? 'APPROVED' : 'PENDING';

    const booking = await Booking.create({
      bookingReference,
      userId: req.user!.id,
      userName: req.user!.name,
      userEmail: req.user!.email,
      department: userRecord?.department || '',
      resourceId: resource._id,
      resourceName: resource.name,
      category: resource.category,
      resourceImageUrl: resource.images?.[0] || '',
      bookingDate,
      startTime,
      endTime,
      requestedQuantity,
      purpose,
      notes,
      universityCode: userUniCode,
      universityName: userUniName,
      status: initialStatus,
      adminNotes: autoApprove ? 'Auto-approved per resource booking policy.' : undefined,
      statusHistory: [
        {
          status: initialStatus,
          changedAt: new Date(),
          changedBy: autoApprove ? 'System Policy' : req.user!.name,
          notes: autoApprove ? 'Auto-approved on submission.' : 'Booking request submitted.',
        },
      ],
    });

    await ActivityLog.create({
      actorId: req.user!.id,
      actorName: req.user!.name,
      action: 'CREATE',
      entityType: 'BOOKING',
      entityId: booking._id.toString(),
      description: `New booking ${bookingReference} for ${resource.name}`,
    });

    res.status(201).json(new ApiResponse(201, booking, 'Booking created successfully.'));
  } catch (error) {
    next(error);
  }
};

async function enrichBookingsWithIssueProgress(bookings: any[]): Promise<any[]> {
  if (!bookings.length) return [];
  const bookingIds = bookings.map((b) => b._id).filter(Boolean);
  const issues = await Issue.find({ bookingId: { $in: bookingIds } }).lean();
  const issueByBookingId = new Map<string, any>();
  for (const iss of issues) {
    if (iss.bookingId) {
      issueByBookingId.set(iss.bookingId.toString(), iss);
    }
  }

  return bookings.map((b) => {
    const obj = typeof b.toObject === 'function' ? b.toObject() : { ...b };
    const linkedIssue = issueByBookingId.get(obj._id?.toString());
    if (linkedIssue) {
      obj.issuedAt = obj.issuedAt || linkedIssue.createdAt || linkedIssue.issueDate;
      obj.expectedReturnDate = obj.expectedReturnDate || linkedIssue.expectedReturnDate;
      obj.actualReturnDate = obj.actualReturnDate || linkedIssue.actualReturnDate;
      obj.issueReference = linkedIssue.issueReference;
      obj.issueStatus = linkedIssue.status;
      obj.issuedQuantity = linkedIssue.issuedQuantity;
      obj.returnedQuantity = linkedIssue.returnedQuantity || 0;
      obj.outstandingQuantity = linkedIssue.outstandingQuantity;
      if (!obj.returnedCondition && (linkedIssue.status === 'DAMAGED' || linkedIssue.status === 'MISSING' || linkedIssue.status === 'RETURNED')) {
        obj.returnedCondition =
          linkedIssue.status === 'DAMAGED'
            ? 'Damaged'
            : linkedIssue.status === 'MISSING'
            ? 'Missing'
            : 'Good';
      }
    }
    return obj;
  });
}

export const getAllBookings = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status, category, date, search, page = '1', limit = '20', sort = '-createdAt' } = req.query;

    const filter: any = { universityCode: req.user!.universityCode };
    if (status && status !== 'ALL') filter.status = status;
    if (category) filter.category = category;
    if (date) filter.bookingDate = date;
    if (search) {
      filter.$or = [
        { bookingReference: { $regex: search, $options: 'i' } },
        { userName: { $regex: search, $options: 'i' } },
        { userEmail: { $regex: search, $options: 'i' } },
        { resourceName: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(100, parseInt(limit as string));
    const skip = (pageNum - 1) * limitNum;

    const [bookings, total] = await Promise.all([
      Booking.find(filter).sort(sort as string).skip(skip).limit(limitNum),
      Booking.countDocuments(filter),
    ]);
    const enrichedBookings = await enrichBookingsWithIssueProgress(bookings);

    res.status(200).json(
      new ApiResponse(200, {
        bookings: enrichedBookings,
        pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
      }, 'Bookings fetched.')
    );
  } catch (error) {
    next(error);
  }
};

export const getMyBookings = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status, page = '1', limit = '20', sort = '-createdAt' } = req.query;
    const filter: any = { userId: req.user!.id, universityCode: req.user!.universityCode };
    if (status && status !== 'ALL') filter.status = status;

    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(100, parseInt(limit as string));
    const skip = (pageNum - 1) * limitNum;

    const [bookings, total] = await Promise.all([
      Booking.find(filter).sort(sort as string).skip(skip).limit(limitNum),
      Booking.countDocuments(filter),
    ]);
    const enrichedBookings = await enrichBookingsWithIssueProgress(bookings);

    res.status(200).json(
      new ApiResponse(200, {
        bookings: enrichedBookings,
        pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
      }, 'Your bookings fetched.')
    );
  } catch (error) {
    next(error);
  }
};

export const getBookingById = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) throw new ApiError(404, 'Booking not found.');

    // Enforce multi-tenant isolation & user ownership
    if ((booking.universityCode || '').toUpperCase() !== (req.user!.universityCode || '').toUpperCase()) {
      throw new ApiError(403, 'Access denied: booking belongs to a different university.');
    }
    if (req.user!.role !== 'ADMIN' && booking.userId.toString() !== req.user!.id) {
      throw new ApiError(403, 'Access denied.');
    }

    const [enrichedBooking] = await enrichBookingsWithIssueProgress([booking]);
    res.status(200).json(new ApiResponse(200, enrichedBooking, 'Booking fetched.'));
  } catch (error) {
    next(error);
  }
};

export const approveBooking = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) throw new ApiError(404, 'Booking not found.');
    if ((booking.universityCode || '').toUpperCase() !== (req.user!.universityCode || '').toUpperCase()) {
      throw new ApiError(403, 'Access denied: cannot approve bookings outside your university.');
    }
    if (booking.status !== 'PENDING') {
      throw new ApiError(400, `Cannot approve a booking with status: ${booking.status}`);
    }

    // Re-check availability before approving
    const availability = await checkAvailability(
      booking.resourceId.toString(),
      booking.bookingDate,
      booking.startTime,
      booking.endTime,
      booking.requestedQuantity,
      booking._id.toString()
    );

    if (!availability.isAvailable) {
      throw new ApiError(409, `Cannot approve: ${availability.reason}`);
    }

    const { adminNotes } = req.body;

    booking.status = 'APPROVED';
    if (adminNotes) booking.adminNotes = adminNotes;
    booking.statusHistory.push({
      status: 'APPROVED',
      changedAt: new Date(),
      changedBy: req.user!.name,
      notes: adminNotes || 'Booking approved.',
    });

    await booking.save();

    await ActivityLog.create({
      actorId: req.user!.id,
      actorName: req.user!.name,
      action: 'APPROVE',
      entityType: 'BOOKING',
      entityId: booking._id.toString(),
      description: `Approved booking ${booking.bookingReference}`,
    });

    res.status(200).json(new ApiResponse(200, booking, 'Booking approved.'));
  } catch (error) {
    next(error);
  }
};

export const rejectBooking = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) throw new ApiError(404, 'Booking not found.');
    if ((booking.universityCode || '').toUpperCase() !== (req.user!.universityCode || '').toUpperCase()) {
      throw new ApiError(403, 'Access denied: cannot reject bookings outside your university.');
    }
    if (booking.status !== 'PENDING') {
      throw new ApiError(400, `Cannot reject a booking with status: ${booking.status}`);
    }

    const { rejectionReason } = req.body;

    booking.status = 'REJECTED';
    booking.rejectionReason = rejectionReason;
    booking.statusHistory.push({
      status: 'REJECTED',
      changedAt: new Date(),
      changedBy: req.user!.name,
      notes: rejectionReason,
    });

    await booking.save();

    await ActivityLog.create({
      actorId: req.user!.id,
      actorName: req.user!.name,
      action: 'REJECT',
      entityType: 'BOOKING',
      entityId: booking._id.toString(),
      description: `Rejected booking ${booking.bookingReference}: ${rejectionReason}`,
    });

    res.status(200).json(new ApiResponse(200, booking, 'Booking rejected.'));
  } catch (error) {
    next(error);
  }
};

export const cancelBooking = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) throw new ApiError(404, 'Booking not found.');

    if ((booking.universityCode || '').toUpperCase() !== (req.user!.universityCode || '').toUpperCase()) {
      throw new ApiError(403, 'Access denied: cannot cancel bookings outside your university.');
    }

    // Users can only cancel own bookings; admin can cancel any within same university
    if (req.user!.role !== 'ADMIN' && booking.userId.toString() !== req.user!.id) {
      throw new ApiError(403, 'Access denied.');
    }

    if (!['PENDING', 'APPROVED'].includes(booking.status)) {
      throw new ApiError(400, `Cannot cancel a booking with status: ${booking.status}`);
    }

    booking.status = 'CANCELLED';
    booking.statusHistory.push({
      status: 'CANCELLED',
      changedAt: new Date(),
      changedBy: req.user!.name,
      notes: 'Booking cancelled.',
    });

    await booking.save();

    await ActivityLog.create({
      actorId: req.user!.id,
      actorName: req.user!.name,
      action: 'CANCEL',
      entityType: 'BOOKING',
      entityId: booking._id.toString(),
      description: `Cancelled booking ${booking.bookingReference}`,
    });

    res.status(200).json(new ApiResponse(200, booking, 'Booking cancelled.'));
  } catch (error) {
    next(error);
  }
};
