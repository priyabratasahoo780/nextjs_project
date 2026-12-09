import { Response, NextFunction } from 'express';
import { IAuthRequest } from '../middleware/auth.middleware.js';
import { Issue } from '../models/Issue.model.js';
import { Booking } from '../models/Booking.model.js';
import { ActivityLog } from '../models/ActivityLog.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { generateIssueReference } from '../utils/generateReference.js';

export const createIssue = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { bookingId, issuedQuantity, expectedReturnDate, issueNotes } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) throw new ApiError(404, 'Booking not found.');
    if ((booking.universityCode || '').toUpperCase() !== (req.user!.universityCode || '').toUpperCase()) {
      throw new ApiError(403, 'Access denied: cannot issue bookings outside your university.');
    }
    if (booking.status !== 'APPROVED') {
      throw new ApiError(400, 'Only approved bookings can be issued.');
    }

    // Prevent duplicate issue
    const existingIssue = await Issue.findOne({ bookingId });
    if (existingIssue) {
      throw new ApiError(409, 'This booking has already been issued.');
    }

    if (issuedQuantity > booking.requestedQuantity) {
      throw new ApiError(400, `Cannot issue more than approved quantity (${booking.requestedQuantity}).`);
    }

    const issueReference = generateIssueReference();
    const today = new Date().toISOString().split('T')[0];

    const issue = await Issue.create({
      issueReference,
      bookingId: booking._id,
      bookingReference: booking.bookingReference,
      userId: booking.userId,
      studentName: booking.userName,
      studentEmail: booking.userEmail,
      department: booking.department,
      resourceId: booking.resourceId,
      resourceName: booking.resourceName,
      category: booking.category,
      resourceImageUrl: booking.resourceImageUrl,
      approvedQuantity: booking.requestedQuantity,
      issuedQuantity,
      returnedQuantity: 0,
      outstandingQuantity: issuedQuantity,
      issueDate: today,
      expectedReturnDate,
      issuedBy: req.user!.name,
      issueNotes,
      universityCode: req.user!.universityCode,
      universityName: req.user!.universityName,
      status: 'ISSUED',
    });

    // Update booking with issue date
    booking.issuedAt = new Date();
    booking.expectedReturnDate = expectedReturnDate;
    await booking.save();

    await ActivityLog.create({
      actorId: req.user!.id,
      actorName: req.user!.name,
      action: 'ISSUE',
      entityType: 'ISSUE',
      entityId: issue._id.toString(),
      description: `Issued ${issuedQuantity}x ${booking.resourceName} to ${booking.userName} (${issueReference})`,
    });

    res.status(201).json(new ApiResponse(201, issue, 'Resource issued successfully.'));
  } catch (error) {
    next(error);
  }
};

export const getAllIssues = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status, category, date, search, page = '1', limit = '20', sort = '-createdAt' } = req.query;

    const filter: any = { universityCode: req.user!.universityCode };
    if (status && status !== 'ALL') filter.status = status;
    if (category) filter.category = category;
    if (date) filter.issueDate = date;
    if (search) {
      filter.$or = [
        { issueReference: { $regex: search, $options: 'i' } },
        { bookingReference: { $regex: search, $options: 'i' } },
        { studentName: { $regex: search, $options: 'i' } },
        { studentEmail: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(100, parseInt(limit as string));
    const skip = (pageNum - 1) * limitNum;

    const today = new Date().toISOString().split('T')[0];

    const [issues, total] = await Promise.all([
      Issue.find(filter).sort(sort as string).skip(skip).limit(limitNum),
      Issue.countDocuments(filter),
    ]);

    // Mark overdue issues dynamically (do not persist here — just annotate in response)
    const annotatedIssues = issues.map((issue) => {
      const obj = issue.toObject() as any;
      if (
        issue.outstandingQuantity > 0 &&
        issue.expectedReturnDate < today &&
        issue.status !== 'RETURNED'
      ) {
        obj.isOverdue = true;
        const msPerDay = 24 * 60 * 60 * 1000;
        obj.daysOverdue = Math.floor(
          (new Date(today).getTime() - new Date(issue.expectedReturnDate).getTime()) / msPerDay
        );
      } else {
        obj.isOverdue = false;
        obj.daysOverdue = 0;
      }
      return obj;
    });

    res.status(200).json(
      new ApiResponse(200, {
        issues: annotatedIssues,
        pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
      }, 'Issues fetched.')
    );
  } catch (error) {
    next(error);
  }
};

export const getIssueById = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) throw new ApiError(404, 'Issue not found.');
    res.status(200).json(new ApiResponse(200, issue, 'Issue fetched.'));
  } catch (error) {
    next(error);
  }
};

export const getOverdueIssues = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const overdueIssues = await Issue.find({
      universityCode: req.user!.universityCode,
      outstandingQuantity: { $gt: 0 },
      expectedReturnDate: { $lt: today },
      status: { $nin: ['RETURNED'] },
    }).sort({ expectedReturnDate: 1 });

    const msPerDay = 24 * 60 * 60 * 1000;
    const annotated = overdueIssues.map((issue) => {
      const obj = issue.toObject() as any;
      obj.daysOverdue = Math.floor(
        (new Date(today).getTime() - new Date(issue.expectedReturnDate).getTime()) / msPerDay
      );
      return obj;
    });

    res.status(200).json(
      new ApiResponse(200, { issues: annotated, total: annotated.length }, 'Overdue issues fetched.')
    );
  } catch (error) {
    next(error);
  }
};
