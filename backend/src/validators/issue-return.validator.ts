import { z } from 'zod';

export const createIssueSchema = z.object({
  bookingId: z.string().min(1, 'Booking ID is required'),
  issuedQuantity: z.number().int().min(1, 'Issued quantity must be at least 1'),
  expectedReturnDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Expected return date must be YYYY-MM-DD'),
  issueNotes: z.string().max(1000).optional(),
});

export const createReturnSchema = z.object({
  issueId: z.string().min(1, 'Issue ID is required'),
  returnedQuantity: z.number().int().min(1, 'Returned quantity must be at least 1'),
  condition: z.enum(['EXCELLENT', 'GOOD', 'DAMAGED', 'MISSING'], {
    errorMap: () => ({ message: 'Condition must be EXCELLENT, GOOD, DAMAGED, or MISSING' }),
  }),
  damageDescription: z.string().max(1000).optional(),
  missingDescription: z.string().max(1000).optional(),
  notes: z.string().max(1000).optional(),
});
