import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.model.js';
import { ApiError } from '../utils/ApiError.js';

export interface IAuthRequest extends Request {
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
    universityCode: string;
    universityName: string;
  };
}

export const protect = async (
  req: IAuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Authentication required. Please log in.');
    }

    const token = authHeader.split(' ')[1];
    if (!token) {
      throw new ApiError(401, 'Invalid authorization token.');
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new ApiError(500, 'Server configuration error.');
    }

    const decoded = jwt.verify(token, secret) as { id: string; role: string };

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      throw new ApiError(401, 'User no longer exists.');
    }

    if (user.accountStatus === 'SUSPENDED') {
      throw new ApiError(403, 'Your account has been suspended. Contact admin.');
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      universityCode: user.universityCode || 'UNI-SWARNIM-2026',
      universityName: user.universityName || 'Swarnim Startup & Innovation University',
    };

    next();
  } catch (error) {
    next(error);
  }
};

export const optionalProtect = async (
  req: IAuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.split(' ')[1];
    if (!token) return next();

    const secret = process.env.JWT_SECRET;
    if (!secret) return next();

    const decoded = jwt.verify(token, secret) as { id: string; role: string };
    const user = await User.findById(decoded.id).select('-password');
    if (user && user.accountStatus !== 'SUSPENDED') {
      req.user = {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        universityCode: user.universityCode || 'UNI-SWARNIM-2026',
        universityName: user.universityName || 'Swarnim Startup & Innovation University',
      };
    }
    next();
  } catch {
    next();
  }
};
