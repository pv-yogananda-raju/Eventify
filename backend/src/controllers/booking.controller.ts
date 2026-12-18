import { Request, Response } from 'express';
import * as bookingService from '../services/booking.service';
import { Event } from '../models/Event';
import { Registration } from '../models/Registration';
import { asyncHandler } from '../utils/asyncHandler';

export const createBooking = asyncHandler(async (req: Request, res: Response) => {
  const result = await bookingService.createBooking(req.user!.id, req.body);
  res.status(201).json({ success: true, data: result });
});

export const cancelBooking = asyncHandler(async (req: Request, res: Response) => {
  const registration = await bookingService.cancelBooking(String(req.params.id), req.user!.id);
  res.status(200).json({ success: true, data: registration });
});

export const getMyRegistrations = asyncHandler(async (req: Request, res: Response) => {
  const registrations = await bookingService.getParticipantRegistrations(req.user!.id);
  res.status(200).json({ success: true, data: registrations });
});

export const getMyTickets = asyncHandler(async (req: Request, res: Response) => {
  const tickets = await bookingService.getParticipantTickets(req.user!.id);
  res.status(200).json({ success: true, data: tickets });
});

export const getTicketById = asyncHandler(async (req: Request, res: Response) => {
  const ticket = await bookingService.getTicketDetails(
    String(req.params.id),
    req.user!.id,
    req.user!.role
  );
  res.status(200).json({ success: true, data: ticket });
});

export const getOrganizerRegistrations = asyncHandler(async (req: Request, res: Response) => {
  const events = await Event.find({ organizer: req.user!.id }).select('_id');
  const eventIds = events.map((e) => e._id);
  const filter: Record<string, unknown> = { event: { $in: eventIds } };
  if (req.query.eventId) {
    filter.event = req.query.eventId;
  }
  const registrations = await Registration.find(filter)
    .populate('event', 'title eventDate city')
    .populate('participant', 'name email phone')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, data: registrations });
});
