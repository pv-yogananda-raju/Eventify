import { Request, Response } from 'express';
import * as eventService from '../services/event.service';
import { asyncHandler } from '../utils/asyncHandler';

export const getPublicEvents = asyncHandler(async (req: Request, res: Response) => {
  const result = await eventService.listPublicEvents({
    search: req.query.search as string | undefined,
    category: req.query.category as string | undefined,
    city: req.query.city as string | undefined,
    dateFilter: req.query.dateFilter as
      | 'upcoming'
      | 'today'
      | 'this_week'
      | 'this_month'
      | 'past'
      | undefined,
    exactDate: req.query.exactDate as string | undefined,
    priceType: req.query.priceType as 'free' | 'paid' | undefined,
    featured: req.query.featured === 'true',
    sort: req.query.sort as 'newest' | 'upcoming' | 'price_asc' | 'price_desc' | undefined,
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 9,
  });
  res.status(200).json({ success: true, data: result });
});

export const getEvent = asyncHandler(async (req: Request, res: Response) => {
  const result = await eventService.getEventById(String(req.params.id));
  res.status(200).json({ success: true, data: result });
});

export const getMyEvents = asyncHandler(async (req: Request, res: Response) => {
  const events = await eventService.listOrganizerEvents(req.user!.id);
  res.status(200).json({ success: true, data: events });
});

export const createEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.createEvent(req.user!.id, req.body);
  res.status(201).json({ success: true, data: event });
});

export const updateEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.updateEvent(
    String(req.params.id),
    req.user!.id,
    req.user!.role,
    req.body
  );
  res.status(200).json({ success: true, data: event });
});

export const deleteEvent = asyncHandler(async (req: Request, res: Response) => {
  const result = await eventService.deleteEvent(String(req.params.id), req.user!.id, req.user!.role);
  res.status(200).json({ success: true, data: result });
});

export const submitEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.changeEventStatus(
    String(req.params.id),
    req.user!.id,
    req.user!.role,
    'submit'
  );
  res.status(200).json({ success: true, data: event });
});

export const approveEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.changeEventStatus(
    String(req.params.id),
    req.user!.id,
    req.user!.role,
    'approve'
  );
  res.status(200).json({ success: true, data: event });
});

export const rejectEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.changeEventStatus(
    String(req.params.id),
    req.user!.id,
    req.user!.role,
    'reject',
    req.body.reason
  );
  res.status(200).json({ success: true, data: event });
});

export const publishEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.changeEventStatus(
    String(req.params.id),
    req.user!.id,
    req.user!.role,
    'publish'
  );
  res.status(200).json({ success: true, data: event });
});

export const cancelEvent = asyncHandler(async (req: Request, res: Response) => {
  const event = await eventService.changeEventStatus(
    String(req.params.id),
    req.user!.id,
    req.user!.role,
    'cancel'
  );
  res.status(200).json({ success: true, data: event });
});
