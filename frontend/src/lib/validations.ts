import { z } from 'zod';

export interface ValidationError {
  field: string;
  message: string;
}

// ==========================================
// Zod Schemas for Authentication
// ==========================================

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters long'),
  selectedRole: z.enum(['USER', 'ADMIN']).default('USER'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(100, 'Full name cannot exceed 100 characters'),
    email: z
      .string()
      .trim()
      .min(1, 'Email address is required')
      .email('Please enter a valid email address'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters long')
      .max(128, 'Password cannot exceed 128 characters'),
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your password'),
    selectedRole: z.enum(['USER', 'ADMIN']).default('USER'),
    department: z.string().trim().optional(),
    studentOrEmployeeId: z.string().trim().optional(),
    universityName: z.string().trim().optional(),
    universityCode: z.string().trim().optional(),
    adminKey: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    // Confirm password matches
    if (data.password !== data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Passwords do not match',
        path: ['confirmPassword'],
      });
    }

    // Role-specific constraints
    if (data.selectedRole === 'ADMIN') {
      if (!data.universityName || data.universityName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'University / College Name is required for institutional administration',
          path: ['universityName'],
        });
      }
      if (!data.adminKey || data.adminKey.length < 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Admin Security Key is required for administrator account creation',
          path: ['adminKey'],
        });
      }
    }

    if (data.selectedRole === 'USER') {
      if (!data.universityCode || data.universityCode.length < 3) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Valid University Campus Code is required to access university resources',
          path: ['universityCode'],
        });
      }
    }
  });

export type RegisterInput = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'Email address is required')
    .email('Please enter a valid email address'),
  universityCode: z
    .string()
    .trim()
    .min(3, 'Registered University Campus Code is required'),
});

export const resetPasswordSchema = z
  .object({
    email: z
      .string()
      .trim()
      .min(1, 'Email address is required')
      .email('Please enter a valid email address'),
    otp: z
      .string()
      .trim()
      .regex(/^\d{6}$/, 'Verification code must be a 6-digit number'),
    newPassword: z
      .string()
      .min(6, 'New password must be at least 6 characters long')
      .max(128, 'Password cannot exceed 128 characters'),
    confirmPassword: z
      .string()
      .min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(6, 'New password must be at least 6 characters long')
      .max(128, 'Password cannot exceed 128 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

/**
 * Validates arbitrary data against a Zod schema and returns formatted errors
 */
export function validateWithZod<T>(
  schema: z.ZodSchema<T>,
  data: unknown
): { isValid: true; data: T; errors: Record<string, string> } | { isValid: false; data?: undefined; errors: Record<string, string> } {
  const result = schema.safeParse(data);
  if (result.success) {
    return { isValid: true, data: result.data, errors: {} };
  }

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0]?.toString() || '_form';
    if (!errors[field]) {
      errors[field] = issue.message;
    }
  }

  return { isValid: false, errors };
}

// ==========================================
// Existing Utility Functions
// ==========================================

export function validateEmail(email: string): boolean {
  const result = z.string().email().safeParse(email);
  return result.success;
}

export function validatePassword(password: string): { isValid: boolean; message?: string } {
  if (!password || password.length < 6) {
    return { isValid: false, message: 'Password must be at least 6 characters long' };
  }
  return { isValid: true };
}

export function validateBookingInput(data: {
  resourceId?: string;
  date?: string;
  timeSlot?: string;
  purpose?: string;
}): { isValid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!data.resourceId?.trim()) {
    errors.resourceId = 'Please select a resource';
  }
  if (!data.date?.trim()) {
    errors.date = 'Booking date is required';
  }
  if (!data.timeSlot?.trim()) {
    errors.timeSlot = 'Please select a valid time slot';
  }
  if (!data.purpose?.trim()) {
    errors.purpose = 'Purpose of booking is required';
  } else if (data.purpose.trim().length < 5) {
    errors.purpose = 'Purpose must be at least 5 characters';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateResourceInput(data: {
  name?: string;
  category?: string;
  location?: string;
  description?: string;
}): { isValid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};

  if (!data.name?.trim()) {
    errors.name = 'Resource name is required';
  }
  if (!data.category?.trim()) {
    errors.category = 'Category is required';
  }
  if (!data.location?.trim()) {
    errors.location = 'Location is required';
  }
  if (!data.description?.trim()) {
    errors.description = 'Description is required';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
