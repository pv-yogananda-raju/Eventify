import { z } from 'zod';

export const createBookingSchema = z.object({
  eventId: z.string().trim().min(1, 'Event ID is required'),
  ticketTypeId: z.string().trim().min(1, 'Ticket category is required'),
  quantity: z.number().int().min(1, 'Minimum 1 ticket').max(10, 'Maximum 10 tickets per booking'),
  attendeeName: z.string().trim().min(2, 'Attendee name is required').max(100),
  attendeeEmail: z.string().trim().email('Valid attendee email is required').toLowerCase(),
  attendeePhone: z.string().trim().max(20).optional(),
  paymentMethod: z.enum(['simulated_card', 'simulated_upi', 'free']).default('simulated_upi'),
});

export const checkInSchema = z.object({
  qrToken: z.string().trim().optional(),
  ticketCode: z.string().trim().optional(),
  eventId: z.string().trim().optional(),
}).refine((data) => Boolean(data.qrToken || data.ticketCode), {
  message: 'Either qrToken or ticketCode is required for check-in',
});
