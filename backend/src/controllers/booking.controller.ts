import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { IAuthRequest } from '../middleware/auth.middleware.js';
import { Booking } from '../models/Booking.model.js';
import { Resource } from '../models/Resource.model.js';
import { ActivityLog } from '../models/ActivityLog.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { checkAvailability } from '../services/availability.service.js';
import { generateBookingReference } from '../utils/generateReference.js';

export const createBooking = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { resourceId, bookingDate, startTime, endTime, requestedQuantity, purpose, notes } = req.body;

    if (!mongoose.Types.ObjectId.isValid(resourceId)) {
      throw new ApiError(400, 'Invalid resource ID.');
    }

    const resource = await Resource.findById(resourceId);
    if (!resource || !resource.isActive) {
      throw new ApiError(404, 'Resource not found or inactive.');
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

    const bookingReference = generateBookingReference();

    const booking = await Booking.create({
      bookingReference,
      userId: req.user!.id,
      userName: req.user!.name,
      userEmail: req.user!.email,
      department: '', // Will be fetched from user profile if needed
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
      universityCode: req.user!.universityCode,
      universityName: req.user!.universityName,
      status: 'PENDING',
      statusHistory: [
        {
          status: 'PENDING',
          changedAt: new Date(),
          changedBy: req.user!.name,
          notes: 'Booking request submitted.',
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

    res.status(200).json(
      new ApiResponse(200, {
        bookings,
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

    res.status(200).json(
      new ApiResponse(200, {
        bookings,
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

    // Users can only see their own bookings; admins can see all
    if (req.user!.role !== 'ADMIN' && booking.userId.toString() !== req.user!.id) {
      throw new ApiError(403, 'Access denied.');
    }

    res.status(200).json(new ApiResponse(200, booking, 'Booking fetched.'));
  } catch (error) {
    next(error);
  }
};

export const approveBooking = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) throw new ApiError(404, 'Booking not found.');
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

    // Users can only cancel own bookings; admin can cancel any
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
