import { Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { IAuthRequest } from '../middleware/auth.middleware.js';
import { Return } from '../models/Return.model.js';
import { Issue } from '../models/Issue.model.js';
import { Booking } from '../models/Booking.model.js';
import { Resource } from '../models/Resource.model.js';
import { ActivityLog } from '../models/ActivityLog.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { generateReturnReference } from '../utils/generateReference.js';

export const createReturn = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { issueId, returnedQuantity, condition, damageDescription, missingDescription, notes } = req.body;

    const issue = mongoose.Types.ObjectId.isValid(issueId)
      ? await Issue.findById(issueId)
      : await Issue.findOne({ issueReference: issueId });
    if (!issue) throw new ApiError(404, 'Issue record not found.');

    if ((issue.universityCode || '').toUpperCase() !== (req.user!.universityCode || '').toUpperCase()) {
      throw new ApiError(403, 'Access denied: cannot process returns outside your university.');
    }

    if (issue.outstandingQuantity <= 0) {
      throw new ApiError(400, 'All equipment has already been returned.');
    }

    if (returnedQuantity > issue.outstandingQuantity) {
      throw new ApiError(
        400,
        `Cannot return more than outstanding quantity (${issue.outstandingQuantity}).`
      );
    }

    const returnReference = generateReturnReference();
    const today = new Date().toISOString().split('T')[0];

    // Create return record
    const returnRecord = await Return.create({
      returnReference,
      issueId: issue._id,
      issueReference: issue.issueReference,
      bookingReference: issue.bookingReference,
      resourceId: issue.resourceId,
      studentName: issue.studentName,
      returnedQuantity,
      condition,
      damageDescription,
      missingDescription,
      actualReturnDate: today,
      receivedBy: req.user!.name,
      notes,
      universityCode: req.user!.universityCode,
    });

    // Update issue quantities
    issue.returnedQuantity += returnedQuantity;
    issue.outstandingQuantity -= returnedQuantity;
    issue.actualReturnDate = today;

    if (issue.outstandingQuantity === 0) {
      // Determine final status based on condition
      if (condition === 'DAMAGED') {
        issue.status = 'DAMAGED';
      } else if (condition === 'MISSING') {
        issue.status = 'MISSING';
      } else {
        issue.status = 'RETURNED';
      }
    } else {
      issue.status = 'PARTIALLY_RETURNED';
    }

    await issue.save();

    // If fully returned, mark booking as COMPLETED with condition metadata
    if (issue.outstandingQuantity === 0) {
      const formattedCondition =
        condition.charAt(0).toUpperCase() + condition.slice(1).toLowerCase();
      await Booking.findByIdAndUpdate(issue.bookingId, {
        status: 'COMPLETED',
        actualReturnDate: today,
        returnedCondition: formattedCondition,
        returnRemarks: notes || damageDescription || missingDescription || undefined,
        $push: {
          statusHistory: {
            status: 'COMPLETED',
            changedAt: new Date(),
            changedBy: req.user!.name,
            notes: `All equipment returned. Condition: ${formattedCondition}`,
          },
        },
      });
    }

    // Update resource damage/missing counts
    if (condition === 'DAMAGED' && returnedQuantity > 0) {
      await Resource.findByIdAndUpdate(issue.resourceId, {
        $inc: { damagedQuantity: returnedQuantity },
      });
    } else if (condition === 'MISSING' && returnedQuantity > 0) {
      await Resource.findByIdAndUpdate(issue.resourceId, {
        $inc: { missingQuantity: returnedQuantity },
      });
    }
    // EXCELLENT or GOOD: equipment goes back to usable pool automatically (no counter change needed)

    await ActivityLog.create({
      actorId: req.user!.id,
      actorName: req.user!.name,
      action: 'RETURN',
      entityType: 'RETURN',
      entityId: returnRecord._id.toString(),
      description: `Received ${returnedQuantity}x ${issue.resourceName} return from ${issue.studentName} (${returnReference}). Condition: ${condition}`,
    });

    res.status(201).json(new ApiResponse(201, { returnRecord, issue }, 'Equipment return recorded successfully.'));
  } catch (error) {
    next(error);
  }
};

export const getAllReturns = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { condition, search, page = '1', limit = '20', sort = '-createdAt' } = req.query;

    const filter: any = { universityCode: req.user!.universityCode };
    if (condition) filter.condition = condition;
    if (search) {
      filter.$or = [
        { returnReference: { $regex: search, $options: 'i' } },
        { issueReference: { $regex: search, $options: 'i' } },
        { bookingReference: { $regex: search, $options: 'i' } },
        { studentName: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(100, parseInt(limit as string));
    const skip = (pageNum - 1) * limitNum;

    const [returns, total] = await Promise.all([
      Return.find(filter).sort(sort as string).skip(skip).limit(limitNum),
      Return.countDocuments(filter),
    ]);

    res.status(200).json(
      new ApiResponse(200, {
        returns,
        pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
      }, 'Returns fetched.')
    );
  } catch (error) {
    next(error);
  }
};

export const getReturnById = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const returnRecord = await Return.findById(req.params.id);
    if (!returnRecord) throw new ApiError(404, 'Return record not found.');
    res.status(200).json(new ApiResponse(200, returnRecord, 'Return fetched.'));
  } catch (error) {
    next(error);
  }
};

export const getReturnHistory = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { issueId } = req.query;
    const filter: any = { universityCode: req.user!.universityCode };
    if (issueId) filter.issueId = issueId;

    const returns = await Return.find(filter).sort('-createdAt');
    res.status(200).json(new ApiResponse(200, returns, 'Return history fetched.'));
  } catch (error) {
    next(error);
  }
};
