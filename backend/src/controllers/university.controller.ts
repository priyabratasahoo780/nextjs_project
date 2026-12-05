import { Request, Response, NextFunction } from 'express';
import { University } from '../models/University.model.js';
import { User } from '../models/User.model.js';
import { IAuthRequest } from '../middleware/auth.middleware.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';

export const validateUniversityCode = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const rawCode = String(req.params.code || '').trim().toUpperCase();
    if (!rawCode) {
      throw new ApiError(400, 'University code is required.');
    }

    const uni = await University.findOne({ code: rawCode });
    let resolvedCode = uni?.code || '';
    let resolvedName = uni?.name || '';

    if (!uni) {
      const adminUser = await User.findOne({ role: 'ADMIN', universityCode: rawCode });
      if (adminUser) {
        resolvedCode = adminUser.universityCode;
        resolvedName = adminUser.universityName;
      } else {
        throw new ApiError(404, `University code "${rawCode}" not found. Please contact your college administrator.`);
      }
    }

    res.status(200).json(
      new ApiResponse(200, {
        code: resolvedCode,
        name: resolvedName,
      }, 'University verified successfully.')
    );
  } catch (error) {
    next(error);
  }
};

export const getAllUniversities = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const universities = await University.find({}).select('code name createdAt').sort('name');
    res.status(200).json(new ApiResponse(200, universities, 'Universities retrieved successfully.'));
  } catch (error) {
    next(error);
  }
};

export const getMyUniversity = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const uniCode = req.user!.universityCode;
    const uni = await University.findOne({ code: uniCode });
    if (!uni) {
      res.status(200).json(
        new ApiResponse(200, {
          code: uniCode,
          name: req.user!.universityName || 'Campus Partner',
        }, 'University details retrieved.')
      );
      return;
    }

    res.status(200).json(new ApiResponse(200, uni, 'University details retrieved.'));
  } catch (error) {
    next(error);
  }
};
