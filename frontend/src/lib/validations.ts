export interface ValidationError {
  field: string;
  message: string;
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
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

