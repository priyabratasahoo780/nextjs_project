import { Response, NextFunction } from 'express';
import { IAuthRequest } from '../middleware/auth.middleware.js';
import { Resource } from '../models/Resource.model.js';
import { ActivityLog } from '../models/ActivityLog.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { checkAvailability } from '../services/availability.service.js';

export const createResource = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const resource = await Resource.create({
      ...req.body,
      createdBy: req.user!.id,
      universityCode: req.user!.universityCode,
      universityName: req.user!.universityName,
    });

    await ActivityLog.create({
      actorId: req.user!.id,
      actorName: req.user!.name,
      action: 'CREATE',
      entityType: 'RESOURCE',
      entityId: resource._id.toString(),
      description: `Created resource: ${resource.name}`,
    });

    res.status(201).json(new ApiResponse(201, resource, 'Resource created successfully.'));
  } catch (error) {
    next(error);
  }
};

export const getAllResources = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { category, location, search, isActive, page = '1', limit = '20', sort = '-createdAt' } = req.query;

    const filter: any = {};
    if (req.user?.universityCode) {
      filter.universityCode = req.user.universityCode.toUpperCase();
    } else if (req.query.universityCode) {
      filter.universityCode = String(req.query.universityCode).toUpperCase();
    } else {
      res.status(200).json(
        new ApiResponse(200, {
          resources: [],
          pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
        }, 'Resources fetched.')
      );
      return;
    }
    if (isActive !== 'all') filter.isActive = isActive === 'false' ? false : true;
    if (category) filter.category = category;
    if (location) filter.location = { $regex: location, $options: 'i' };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(100, parseInt(limit as string));
    const skip = (pageNum - 1) * limitNum;

    const [resources, total] = await Promise.all([
      Resource.find(filter).sort(sort as string).skip(skip).limit(limitNum),
      Resource.countDocuments(filter),
    ]);

    res.status(200).json(
      new ApiResponse(200, {
        resources,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      }, 'Resources fetched.')
    );
  } catch (error) {
    next(error);
  }
};

export const getResourceById = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      throw new ApiError(404, 'Resource not found.');
    }
    if (
      req.user?.universityCode &&
      resource.universityCode?.toUpperCase() !== req.user.universityCode.toUpperCase()
    ) {
      throw new ApiError(403, 'Access denied: resource belongs to a different university.');
    }
    res.status(200).json(new ApiResponse(200, resource, 'Resource fetched.'));
  } catch (error) {
    next(error);
  }
};

export const checkResourceAvailability = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { date, startTime, endTime, quantity = '1' } = req.query;
    if (!date || !startTime || !endTime) {
      throw new ApiError(400, 'date, startTime, and endTime are required query parameters.');
    }

    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      throw new ApiError(404, 'Resource not found.');
    }
    if (
      req.user?.universityCode &&
      resource.universityCode?.toUpperCase() !== req.user.universityCode.toUpperCase()
    ) {
      throw new ApiError(403, 'Access denied: resource belongs to a different university.');
    }

    const result = await checkAvailability(
      String(req.params.id),
      date as string,
      startTime as string,
      endTime as string,
      parseInt(quantity as string)
    );

    res.status(200).json(new ApiResponse(200, result, 'Availability checked.'));
  } catch (error) {
    next(error);
  }
};

export const updateResource = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const existing = await Resource.findById(req.params.id);
    if (!existing) throw new ApiError(404, 'Resource not found.');
    if (existing.universityCode?.toUpperCase() !== req.user!.universityCode.toUpperCase()) {
      throw new ApiError(403, 'Access denied: cannot modify resources from another university.');
    }

    const resource = await Resource.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!resource) throw new ApiError(404, 'Resource not found.');

    await ActivityLog.create({
      actorId: req.user!.id,
      actorName: req.user!.name,
      action: 'UPDATE',
      entityType: 'RESOURCE',
      entityId: resource._id.toString(),
      description: `Updated resource: ${resource.name}`,
    });

    res.status(200).json(new ApiResponse(200, resource, 'Resource updated.'));
  } catch (error) {
    next(error);
  }
};

export const deleteResource = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const existing = await Resource.findById(req.params.id);
    if (!existing) throw new ApiError(404, 'Resource not found.');
    if (existing.universityCode?.toUpperCase() !== req.user!.universityCode.toUpperCase()) {
      throw new ApiError(403, 'Access denied: cannot deactivate resources from another university.');
    }

    const resource = await Resource.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    if (!resource) throw new ApiError(404, 'Resource not found.');

    await ActivityLog.create({
      actorId: req.user!.id,
      actorName: req.user!.name,
      action: 'DELETE',
      entityType: 'RESOURCE',
      entityId: resource._id.toString(),
      description: `Deactivated resource: ${resource.name}`,
    });

    res.status(200).json(new ApiResponse(200, null, 'Resource deactivated successfully.'));
  } catch (error) {
    next(error);
  }
};
