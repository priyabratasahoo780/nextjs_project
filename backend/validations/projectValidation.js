import { PROJECT_STATUS } from '../utils/constants.js';

export const validateProjectInput = (data) => {
  const errors = {};

  if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
    errors.title = 'Project title is required';
  }

  if (!data.clientId) {
    errors.clientId = 'Client ID is required';
  }

  if (data.status && !Object.values(PROJECT_STATUS).includes(data.status)) {
    errors.status = `Status must be one of: ${Object.values(PROJECT_STATUS).join(', ')}`;
  }

  if (data.budget !== undefined && (typeof data.budget !== 'number' || data.budget < 0)) {
    errors.budget = 'Budget must be a positive number';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

