import { z } from 'zod';

const RESOURCE_CATEGORIES = [
  'Cameras',
  'Laptops',
  'Projectors',
  'Meeting Rooms',
  'Laboratory Equipment',
  'Sports Equipment',
] as const;

export const createResourceSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(200),
  description: z.string().trim().min(5, 'Description must be at least 5 characters'),
  category: z.string().trim().min(2, 'Category is required'),
  images: z.array(z.string()).optional().default([]),
  location: z.string().trim().min(2, 'Location is required'),
  totalQuantity: z.number().int().min(1, 'Total quantity must be at least 1'),
  maintenanceQuantity: z.number().int().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
  features: z.array(z.string()).optional().default([]),
  specifications: z.array(z.object({ key: z.string(), value: z.string() })).optional().default([]),
  usageInstructions: z.array(z.string()).optional().default([]),
  requiresApproval: z.boolean().optional().default(true),
  maxDurationHours: z.number().int().min(1).max(720).optional().default(24),
  contactEmail: z.string().trim().email().optional().or(z.literal('')),
});

export const updateResourceSchema = createResourceSchema.partial();
