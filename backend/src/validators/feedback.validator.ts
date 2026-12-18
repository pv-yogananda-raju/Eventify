import { z } from 'zod';

export const createFeedbackSchema = z.object({
  eventId: z.string().trim().min(1, 'Event ID is required'),
  overallRating: z.number().int().min(1).max(5),
  organizationRating: z.number().int().min(1).max(5),
  venueRating: z.number().int().min(1).max(5),
  comments: z.string().trim().min(5, 'Please share a brief comment (min 5 chars)').max(1000),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2, 'Category name is required').max(60),
  description: z.string().trim().max(300).optional(),
  icon: z.string().trim().max(40).default('Sparkles'),
  color: z.string().trim().max(20).default('#4F46E5'),
  isActive: z.boolean().default(true),
});
