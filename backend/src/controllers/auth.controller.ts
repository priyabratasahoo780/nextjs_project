import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.model.js';
import { University } from '../models/University.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { IAuthRequest } from '../middleware/auth.middleware.js';

function generateToken(id: string, role: string): string {
  const secret = process.env.JWT_SECRET!;
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id, role }, secret, { expiresIn } as jwt.SignOptions);
}

export const register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const {
      name,
      email,
      password,
      phone,
      department,
      studentOrEmployeeId,
      role = 'USER',
      adminKey,
      universityName,
      universityCode,
    } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists.');
    }

    let finalUniversityCode = '';
    let finalUniversityName = '';

    if (role === 'ADMIN') {
      const validAdminKey = process.env.ADMIN_REGISTRATION_KEY || 'RHB_ADMIN_2026';
      if (!adminKey || adminKey.trim() !== validAdminKey) {
        throw new ApiError(403, 'Invalid Admin Security Key. Please provide the authorized administrator key to register as Admin.');
      }

      finalUniversityName = universityName?.trim() || 'Swarnim Startup & Innovation University';

      // Generate or sanitize universityCode
      if (universityCode && universityCode.trim()) {
        finalUniversityCode = universityCode.toUpperCase().trim().replace(/[^A-Z0-9_-]/g, '');
      } else {
        const words = finalUniversityName.split(' ');
        const firstWord = words[0].toUpperCase().replace(/[^A-Z0-9]/g, '');
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        finalUniversityCode = `UNI-${firstWord}-${randomNum}`;
      }

      // Check if existing university already has this code, if so add random suffix
      const existingUni = await University.findOne({ code: finalUniversityCode });
      if (existingUni) {
        const randomNum = Math.floor(1000 + Math.random() * 9000);
        finalUniversityCode = `${finalUniversityCode}-${randomNum}`;
      }
    } else {
      // Role is USER (Student) - Must provide the University Code given by their Admin
      if (!universityCode || !universityCode.trim()) {
        throw new ApiError(400, 'University Code is required. Please enter the University ID provided by your college administrator.');
      }

      const inputCode = universityCode.toUpperCase().trim();
      let matchedUni = await University.findOne({ code: inputCode });
      if (!matchedUni) {
        const adminUser = await User.findOne({ role: 'ADMIN', universityCode: inputCode });
        if (adminUser) {
          finalUniversityCode = adminUser.universityCode;
          finalUniversityName = adminUser.universityName;
        } else {
          throw new ApiError(
            404,
            `Invalid University Code '${inputCode}'. No registered university was found with this ID. Please obtain the correct code from your college administrator.`
          );
        }
      } else {
        finalUniversityCode = matchedUni.code;
        finalUniversityName = matchedUni.name;
      }
    }

    const user = await User.create({
      name,
      email,
      password,
      phone,
      department,
      studentOrEmployeeId,
      role: role === 'ADMIN' ? 'ADMIN' : 'USER',
      universityCode: finalUniversityCode,
      universityName: finalUniversityName,
    });

    if (role === 'ADMIN') {
      await University.create({
        code: finalUniversityCode,
        name: finalUniversityName,
        adminId: user._id,
        adminName: user.name,
        adminEmail: user.email,
      });
    }

    const token = generateToken(user._id.toString(), user.role);

    res.status(201).json(
      new ApiResponse(201, {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          studentOrEmployeeId: user.studentOrEmployeeId,
          universityCode: user.universityCode,
          universityName: user.universityName,
          accountStatus: user.accountStatus,
        },
      }, `${user.role === 'ADMIN' ? 'Admin' : 'User'} account created successfully. Your University Campus ID is: ${finalUniversityCode}`)
    );
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { email, password, requiredRole } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    if (user.accountStatus === 'SUSPENDED') {
      throw new ApiError(403, 'Your account has been suspended. Contact admin.');
    }

    if (requiredRole && user.role !== requiredRole) {
      const portalName = requiredRole === 'ADMIN' ? 'Admin Portal' : 'User Portal';
      const actualRoleName = user.role === 'ADMIN' ? 'Administrator' : 'Student / User';
      throw new ApiError(
        403,
        `Role mismatch: This account is registered as ${actualRoleName}. Please log in via the ${user.role === 'ADMIN' ? 'Admin' : 'User'} tab.`
      );
    }

    const token = generateToken(user._id.toString(), user.role);

    res.status(200).json(
      new ApiResponse(200, {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          studentOrEmployeeId: user.studentOrEmployeeId,
          phone: user.phone,
          universityCode: user.universityCode,
          universityName: user.universityName,
          accountStatus: user.accountStatus,
        },
      }, 'Login successful.')
    );
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await User.findById(req.user!.id);
    if (!user) {
      throw new ApiError(404, 'User not found.');
    }
    res.status(200).json(
      new ApiResponse(200, {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        studentOrEmployeeId: user.studentOrEmployeeId,
        universityCode: user.universityCode,
        universityName: user.universityName,
        phone: user.phone,
        profileImage: user.profileImage,
        accountStatus: user.accountStatus,
        createdAt: user.createdAt,
      }, 'User profile fetched.')
    );
  } catch (error) {
    next(error);
  }
};

export const updateMe = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, profileImage } = req.body;
    const updateData: { name?: string; profileImage?: string } = {};

    if (name && typeof name === 'string' && name.trim()) {
      updateData.name = name.trim();
    }
    if (profileImage !== undefined) {
      updateData.profileImage = profileImage;
    }

    const user = await User.findByIdAndUpdate(req.user!.id, updateData, { new: true });
    if (!user) {
      throw new ApiError(404, 'User not found.');
    }

    res.status(200).json(
      new ApiResponse(200, {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        studentOrEmployeeId: user.studentOrEmployeeId,
        universityCode: user.universityCode,
        universityName: user.universityName,
        phone: user.phone,
        profileImage: user.profileImage,
        accountStatus: user.accountStatus,
        createdAt: user.createdAt,
      }, 'Profile updated successfully.')
    );
  } catch (error) {
    next(error);
  }
};
