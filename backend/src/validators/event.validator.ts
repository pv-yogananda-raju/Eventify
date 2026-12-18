import { z } from 'zod';

const ticketTypeInputSchema = z.object({
  name: z.string().trim().min(1, 'Ticket name is required').max(60),
  price: z.number().min(0, 'Ticket price cannot be negative'),
  totalQuantity: z.number().int().min(1, 'Ticket quantity must be at least 1'),
  description: z.string().trim().max(200).optional(),
});

export const createEventSchema = z
  .object({
    title: z.string().trim().min(3, 'Event title must be at least 3 characters').max(140),
    description: z.string().trim().min(10, 'Description must be at least 10 characters').max(5000),
    category: z.string().trim().min(1, 'Category is required'),
    organizerName: z.string().trim().min(2, 'Organizer name is required').max(120),
    bannerUrl: z.string().trim().min(1, 'Banner image URL is required'),
    eventDate: z.string().min(1, 'Event date is required'),
    startTime: z.string().trim().min(1, 'Start time is required'),
    endTime: z.string().trim().min(1, 'End time is required'),
    registrationCloseDate: z.string().min(1, 'Registration closing date is required'),
    venueName: z.string().trim().min(2, 'Venue name is required'),
    address: z.string().trim().min(3, 'Address is required'),
    city: z.string().trim().min(2, 'City is required'),
    mode: z.enum(['offline', 'online', 'hybrid']).default('offline'),
    onlineLink: z.string().trim().optional(),
    capacity: z.number().int().min(1, 'Capacity must be at least 1'),
    ticketTypes: z.array(ticketTypeInputSchema).min(1, 'At least one ticket category is required'),
    status: z.enum(['draft', 'pending_approval']).optional(),
  })
  .superRefine((data, ctx) => {
    const evDate = new Date(data.eventDate);
    const closeDate = new Date(data.registrationCloseDate);
    if (Number.isNaN(evDate.getTime())) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['eventDate'], message: 'Invalid event date' });
    }
    if (Number.isNaN(closeDate.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['registrationCloseDate'],
        message: 'Invalid registration closing date',
      });
    }
    if (!Number.isNaN(evDate.getTime()) && !Number.isNaN(closeDate.getTime()) && closeDate > evDate) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['registrationCloseDate'],
        message: 'Registration closing date cannot be after event date',
      });
    }
    if (data.startTime >= data.endTime) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endTime'],
        message: 'End time must be after start time',
      });
    }
    const totalTickets = data.ticketTypes.reduce((sum, t) => sum + t.totalQuantity, 0);
    if (totalTickets > data.capacity) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['ticketTypes'],
        message: `Total ticket quantity (${totalTickets}) cannot exceed event capacity (${data.capacity})`,
      });
    }
  });

export const updateEventSchema = createEventSchema.innerType().partial();

export const rejectEventSchema = z.object({
  reason: z.string().trim().min(5, 'Please provide a rejection reason (at least 5 characters)').max(500),
});
