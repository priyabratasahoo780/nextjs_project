export const validateClientInput = (data) => {
  const errors = {};

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length === 0) {
    errors.name = 'Client name is required';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.email || !emailRegex.test(data.email)) {
    errors.email = 'A valid client email is required';
  }

  if (data.status && !['active', 'inactive', 'lead'].includes(data.status)) {
    errors.status = 'Status must be active, inactive, or lead';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

