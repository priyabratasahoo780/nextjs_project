import { z } from 'zod';

export const createBookingSchema = z.object({
  resourceId: z.string().min(1, 'Resource ID is required'),
  bookingDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD format'),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'Start time must be HH:MM format'),
  endTime: z.string().regex(/^\d{2}:\d{2}$/, 'End time must be HH:MM format'),
  requestedQuantity: z.number().int().min(1, 'Quantity must be at least 1'),
  purpose: z.string().min(5, 'Purpose must be at least 5 characters').max(500),
  notes: z.string().max(1000).optional(),
}).refine((data) => data.startTime < data.endTime, {
  message: 'End time must be after start time',
  path: ['endTime'],
}).refine((data) => {
  const today = new Date().toISOString().split('T')[0];
  return data.bookingDate >= today;
}, {
  message: 'Booking date cannot be in the past',
  path: ['bookingDate'],
});

export const approveBookingSchema = z.object({
  adminNotes: z.string().max(500).optional(),
});

export const rejectBookingSchema = z.object({
  rejectionReason: z.string().min(5, 'Rejection reason must be at least 5 characters').max(500),
});
