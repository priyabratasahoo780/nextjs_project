import { Response, NextFunction } from 'express';
import { IAuthRequest } from '../middleware/auth.middleware.js';
import { Booking } from '../models/Booking.model.js';
import { Resource } from '../models/Resource.model.js';
import { Issue } from '../models/Issue.model.js';
import { Return } from '../models/Return.model.js';
import { User } from '../models/User.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const getDashboardStats = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const uniCode = req.user!.universityCode;

    const [
      totalResources,
      activeResources,
      totalBookings,
      pendingBookings,
      approvedBookings,
      rejectedBookings,
      cancelledBookings,
      completedBookings,
      activeIssues,
      overdueIssues,
      totalUsers,
    ] = await Promise.all([
      Resource.countDocuments({ universityCode: uniCode }),
      Resource.countDocuments({ universityCode: uniCode, isActive: true }),
      Booking.countDocuments({ universityCode: uniCode }),
      Booking.countDocuments({ universityCode: uniCode, status: 'PENDING' }),
      Booking.countDocuments({ universityCode: uniCode, status: 'APPROVED' }),
      Booking.countDocuments({ universityCode: uniCode, status: 'REJECTED' }),
      Booking.countDocuments({ universityCode: uniCode, status: 'CANCELLED' }),
      Booking.countDocuments({ universityCode: uniCode, status: 'COMPLETED' }),
      Issue.countDocuments({ universityCode: uniCode, status: { $in: ['ISSUED', 'PARTIALLY_RETURNED'] } }),
      Issue.countDocuments({
        universityCode: uniCode,
        outstandingQuantity: { $gt: 0 },
        expectedReturnDate: { $lt: today },
        status: { $nin: ['RETURNED'] },
      }),
      User.countDocuments({ universityCode: uniCode, role: 'USER' }),
    ]);

    // Resources currently booked (approved bookings from today onwards)
    const currentlyBooked = await Booking.countDocuments({
      universityCode: uniCode,
      status: 'APPROVED',
      bookingDate: { $gte: today },
    });

    res.status(200).json(
      new ApiResponse(200, {
        resources: {
          total: totalResources,
          active: activeResources,
          inactive: totalResources - activeResources,
          currentlyBooked,
        },
        bookings: {
          total: totalBookings,
          pending: pendingBookings,
          approved: approvedBookings,
          rejected: rejectedBookings,
          cancelled: cancelledBookings,
          completed: completedBookings,
        },
        issues: {
          active: activeIssues,
          overdue: overdueIssues,
        },
        users: {
          total: totalUsers,
        },
      }, 'Dashboard stats fetched.')
    );
  } catch (error) {
    next(error);
  }
};

export const getBookingAnalytics = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const uniCode = req.user!.universityCode;
    // Monthly booking trends for last 12 months
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const monthlyTrends = await Booking.aggregate([
      { $match: { universityCode: uniCode, createdAt: { $gte: twelveMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
          },
          total: { $sum: 1 },
          approved: { $sum: { $cond: [{ $eq: ['$status', 'APPROVED'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'PENDING'] }, 1, 0] } },
          rejected: { $sum: { $cond: [{ $eq: ['$status', 'REJECTED'] }, 1, 0] } },
          completed: { $sum: { $cond: [{ $eq: ['$status', 'COMPLETED'] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Status distribution
    const statusDistribution = await Booking.aggregate([
      { $match: { universityCode: uniCode } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.status(200).json(
      new ApiResponse(200, { monthlyTrends, statusDistribution }, 'Booking analytics fetched.')
    );
  } catch (error) {
    next(error);
  }
};

export const getResourceAnalytics = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const uniCode = req.user!.universityCode;

    // Category distribution
    const categoryDistribution = await Resource.aggregate([
      { $match: { universityCode: uniCode } },
      { $group: { _id: '$category', count: { $sum: 1 }, totalQuantity: { $sum: '$totalQuantity' } } },
      { $sort: { count: -1 } },
    ]);

    // Most booked resources
    const mostBooked = await Booking.aggregate([
      { $match: { universityCode: uniCode, status: { $in: ['APPROVED', 'COMPLETED'] } } },
      { $group: { _id: '$resourceId', resourceName: { $first: '$resourceName' }, category: { $first: '$category' }, bookingCount: { $sum: 1 } } },
      { $sort: { bookingCount: -1 } },
      { $limit: 10 },
    ]);

    // Booking by category
    const bookingByCategory = await Booking.aggregate([
      { $match: { universityCode: uniCode } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    res.status(200).json(
      new ApiResponse(200, { categoryDistribution, mostBooked, bookingByCategory }, 'Resource analytics fetched.')
    );
  } catch (error) {
    next(error);
  }
};

export const getInventoryAnalytics = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const uniCode = req.user!.universityCode;
    const resources = await Resource.find({ universityCode: uniCode }).select('name category totalQuantity damagedQuantity missingQuantity maintenanceQuantity');

    const stats = resources.map((r) => ({
      name: r.name,
      category: r.category,
      total: r.totalQuantity,
      damaged: r.damagedQuantity || 0,
      missing: r.missingQuantity || 0,
      maintenance: r.maintenanceQuantity || 0,
      usable: r.totalQuantity - (r.damagedQuantity || 0) - (r.missingQuantity || 0) - (r.maintenanceQuantity || 0),
    }));

    res.status(200).json(new ApiResponse(200, stats, 'Inventory analytics fetched.'));
  } catch (error) {
    next(error);
  }
};

export const getIssueReturnAnalytics = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const uniCode = req.user!.universityCode;

    const [issueStatusDist, returnConditionDist, overdueCount] = await Promise.all([
      Issue.aggregate([
        { $match: { universityCode: uniCode } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Return.aggregate([
        { $match: { universityCode: uniCode } },
        { $group: { _id: '$condition', count: { $sum: 1 } } },
      ]),
      Issue.countDocuments({
        universityCode: uniCode,
        outstandingQuantity: { $gt: 0 },
        expectedReturnDate: { $lt: today },
        status: { $nin: ['RETURNED'] },
      }),
    ]);

    res.status(200).json(
      new ApiResponse(200, { issueStatusDist, returnConditionDist, overdueCount }, 'Issue/return analytics fetched.')
    );
  } catch (error) {
    next(error);
  }
};
