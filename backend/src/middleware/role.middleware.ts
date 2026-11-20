import { Response, NextFunction } from 'express';
import { IAuthRequest } from './auth.middleware.js';
import { ApiError } from '../utils/ApiError.js';

export const requireAdmin = (
  req: IAuthRequest,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required.'));
  }
  if (req.user.role !== 'ADMIN') {
    return next(new ApiError(403, 'Admin access required.'));
  }
  next();
};

export const requireSelf = (paramName: string) => {
  return (req: IAuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }
    const paramId = req.params[paramName];
    if (req.user.role === 'ADMIN' || req.user.id === paramId) {
      return next();
    }
    next(new ApiError(403, 'Access denied.'));
  };
};
