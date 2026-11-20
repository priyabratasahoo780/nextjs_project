import { PAYMENT_STATUS } from '../utils/constants.js';

export const validatePaymentInput = (data) => {
  const errors = {};

  if (!data.clientId) {
    errors.clientId = 'Client ID is required';
  }

  if (!data.invoiceNumber || typeof data.invoiceNumber !== 'string') {
    errors.invoiceNumber = 'Invoice number is required';
  }

  if (data.amount === undefined || typeof data.amount !== 'number' || data.amount < 0) {
    errors.amount = 'Valid positive payment amount is required';
  }

  if (!data.dueDate) {
    errors.dueDate = 'Due date is required';
  }

  if (data.status && !Object.values(PAYMENT_STATUS).includes(data.status)) {
    errors.status = `Status must be one of: ${Object.values(PAYMENT_STATUS).join(', ')}`;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

