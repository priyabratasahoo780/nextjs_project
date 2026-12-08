import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.model.js';
import { University } from '../models/University.model.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { ApiError } from '../utils/ApiError.js';
import { IAuthRequest } from '../middleware/auth.middleware.js';

const DEMO_PROTECTED_EMAILS = ['admin@resourcehub.edu', 'alex.morgan@campus.edu'];

function hashResetOtp(otp: string): string {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

function generateToken(id: string, role: string): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new ApiError(500, 'Server configuration error: JWT_SECRET is not set.');
  }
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

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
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

      if (!universityName || universityName.trim().length < 2) {
        throw new ApiError(400, 'University / College Name is required to register as an Administrator.');
      }

      finalUniversityName = universityName.trim();

      // Generate or sanitize universityCode
      if (universityCode && universityCode.trim()) {
        finalUniversityCode = universityCode.toUpperCase().trim().replace(/[^A-Z0-9_-]/g, '');
      }
      if (!finalUniversityCode) {
        const words = finalUniversityName.trim().split(/\s+/);
        const firstWord = (words[0] || '').toUpperCase().replace(/[^A-Z0-9]/g, '') || 'CAMPUS';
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
      const matchedUni = await University.findOne({ code: inputCode });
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
      name: name.trim(),
      email: normalizedEmail,
      password,
      phone: phone?.trim() || undefined,
      department: department?.trim() || undefined,
      studentOrEmployeeId: studentOrEmployeeId?.trim() || undefined,
      role: role === 'ADMIN' ? 'ADMIN' : 'USER',
      universityCode: finalUniversityCode,
      universityName: finalUniversityName,
    });

    if (role === 'ADMIN') {
      try {
        await University.create({
          code: finalUniversityCode,
          name: finalUniversityName,
          adminId: user._id,
          adminName: user.name,
          adminEmail: user.email,
        });
      } catch (uniErr) {
        await User.findByIdAndDelete(user._id);
        throw uniErr;
      }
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
          phone: user.phone,
          profileImage: user.profileImage,
          universityCode: user.universityCode,
          universityName: user.universityName,
          accountStatus: user.accountStatus,
          createdAt: user.createdAt,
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
          profileImage: user.profileImage,
          universityCode: user.universityCode,
          universityName: user.universityName,
          accountStatus: user.accountStatus,
          createdAt: user.createdAt,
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
    const { name, profileImage, department, phone, studentOrEmployeeId } = req.body;
    const updateData: {
      name?: string;
      profileImage?: string;
      department?: string;
      phone?: string;
      studentOrEmployeeId?: string;
    } = {};

    if (name && typeof name === 'string' && name.trim()) {
      updateData.name = name.trim();
    }
    if (profileImage !== undefined) {
      updateData.profileImage = profileImage;
    }
    if (department !== undefined && typeof department === 'string') {
      updateData.department = department.trim();
    }
    if (phone !== undefined && typeof phone === 'string') {
      updateData.phone = phone.trim();
    }
    if (studentOrEmployeeId !== undefined && typeof studentOrEmployeeId === 'string') {
      updateData.studentOrEmployeeId = studentOrEmployeeId.trim();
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

export const forgotPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const normalizedEmail = req.body.email.toLowerCase().trim();
    const normalizedUniCode = req.body.universityCode.toUpperCase().trim();

    if (DEMO_PROTECTED_EMAILS.includes(normalizedEmail)) {
      throw new ApiError(
        403,
        'Shared demo account passwords cannot be reset. Use "Fill Demo" on the Sign In page.'
      );
    }

    const user = await User.findOne({
      email: normalizedEmail,
      universityCode: normalizedUniCode,
    });

    if (!user) {
      throw new ApiError(
        404,
        'No active account matches both that Email Address and University Campus Code.'
      );
    }

    if (user.accountStatus === 'SUSPENDED') {
      throw new ApiError(403, 'Your account has been suspended. Contact your campus administrator.');
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    user.resetPasswordToken = hashResetOtp(otp);
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000);
    user.resetPasswordAttempts = 0;
    await user.save({ validateBeforeSave: false });

    res.status(200).json(
      new ApiResponse(
        200,
        {
          email: user.email,
          universityName: user.universityName,
          verificationCode: otp,
          expiresInMinutes: 15,
        },
        'Identity verified. Use the 6-digit verification code to set a new password.'
      )
    );
  } catch (error) {
    next(error);
  }
};

export const resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const normalizedEmail = req.body.email.toLowerCase().trim();
    const otp = req.body.otp.trim();
    const { newPassword } = req.body;

    if (DEMO_PROTECTED_EMAILS.includes(normalizedEmail)) {
      throw new ApiError(403, 'Shared demo account passwords cannot be reset.');
    }

    const user = await User.findOne({ email: normalizedEmail }).select(
      '+password +resetPasswordToken +resetPasswordExpires +resetPasswordAttempts'
    );

    if (!user || !user.resetPasswordToken || !user.resetPasswordExpires) {
      throw new ApiError(400, 'No active password reset request found. Please verify your identity first.');
    }

    if (user.resetPasswordExpires.getTime() <= Date.now()) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      user.resetPasswordAttempts = 0;
      await user.save({ validateBeforeSave: false });
      throw new ApiError(400, 'Verification code has expired. Please request a new code.');
    }

    if ((user.resetPasswordAttempts || 0) >= 5) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      user.resetPasswordAttempts = 0;
      await user.save({ validateBeforeSave: false });
      throw new ApiError(429, 'Too many failed attempts. Please request a new verification code.');
    }

    const incomingHash = Buffer.from(hashResetOtp(otp), 'hex');
    const storedHash = Buffer.from(user.resetPasswordToken, 'hex');
    const isCodeValid =
      incomingHash.length === storedHash.length && crypto.timingSafeEqual(incomingHash, storedHash);

    if (!isCodeValid) {
      user.resetPasswordAttempts = (user.resetPasswordAttempts || 0) + 1;
      await user.save({ validateBeforeSave: false });
      throw new ApiError(400, 'Invalid verification code. Please check the 6-digit code and try again.');
    }

    user.password = newPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.resetPasswordAttempts = 0;
    await user.save();

    res.status(200).json(
      new ApiResponse(
        200,
        { email: user.email },
        'Password reset successfully. You can now sign in with your new password.'
      )
    );
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (req: IAuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user!.id).select('+password');

    if (!user) {
      throw new ApiError(404, 'User not found.');
    }

    if (DEMO_PROTECTED_EMAILS.includes(user.email.toLowerCase())) {
      throw new ApiError(403, 'Shared demo account passwords cannot be changed.');
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      throw new ApiError(400, 'Current password is incorrect.');
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json(
      new ApiResponse(200, null, 'Password updated successfully.')
    );
  } catch (error) {
    next(error);
  }
};
