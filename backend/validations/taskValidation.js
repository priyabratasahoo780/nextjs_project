import { TASK_STATUS, TASK_PRIORITY } from '../utils/constants.js';

export const validateTaskInput = (data) => {
  const errors = {};

  if (!data.title || typeof data.title !== 'string' || data.title.trim().length === 0) {
    errors.title = 'Task title is required';
  }

  if (!data.projectId) {
    errors.projectId = 'Project ID is required';
  }

  if (data.status && !Object.values(TASK_STATUS).includes(data.status)) {
    errors.status = `Status must be one of: ${Object.values(TASK_STATUS).join(', ')}`;
  }

  if (data.priority && !Object.values(TASK_PRIORITY).includes(data.priority)) {
    errors.priority = `Priority must be one of: ${Object.values(TASK_PRIORITY).join(', ')}`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

