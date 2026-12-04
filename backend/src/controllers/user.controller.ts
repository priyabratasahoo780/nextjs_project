import { Response, NextFunction } from 'express';
import { IAuthRequest } from '../middleware/auth.middleware.js';
import { User } from '../models/User.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';

export const getAllUsers = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { search, role, status, page = '1', limit = '20', sort = '-createdAt' } = req.query;

    const filter: any = { universityCode: req.user!.universityCode };
    if (role) filter.role = role;
    if (status) filter.accountStatus = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { studentOrEmployeeId: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(100, parseInt(limit as string));
    const skip = (pageNum - 1) * limitNum;

    const [users, total] = await Promise.all([
      User.find(filter).select('-password').sort(sort as string).skip(skip).limit(limitNum),
      User.countDocuments(filter),
    ]);

    res.status(200).json(
      new ApiResponse(200, {
        users,
        pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
      }, 'Users fetched.')
    );
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      universityCode: req.user!.universityCode,
    }).select('-password');
    if (!user) throw new ApiError(404, 'User not found.');
    res.status(200).json(new ApiResponse(200, user, 'User fetched.'));
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { status } = req.body;
    if (!['ACTIVE', 'SUSPENDED'].includes(status)) {
      throw new ApiError(400, 'Status must be ACTIVE or SUSPENDED.');
    }

    const user = await User.findOneAndUpdate(
      { _id: req.params.id, universityCode: req.user!.universityCode },
      { accountStatus: status },
      { new: true }
    ).select('-password');

    if (!user) throw new ApiError(404, 'User not found.');

    res.status(200).json(new ApiResponse(200, user, `User status updated to ${status}.`));
  } catch (error) {
    next(error);
  }
};
