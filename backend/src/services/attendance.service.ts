import { Types } from 'mongoose';
import { Attendance } from '../models/Attendance';
import { Event } from '../models/Event';
import { Registration } from '../models/Registration';
import { Ticket } from '../models/Ticket';
import { AppError } from '../utils/AppError';
import { verifyQrToken } from '../utils/qrToken';

export async function verifyAndCheckIn(
  staffUserId: string,
  staffRole: string,
  input: { qrToken?: string; ticketCode?: string; eventId?: string }
) {
  let ticketQuery: Record<string, unknown>;
  let method: 'qr_scan' | 'manual' = 'manual';

  if (input.qrToken) {
    const parsed = verifyQrToken(input.qrToken);
    if (!parsed) {
      throw new AppError('Invalid or tampered QR code signature.', 400);
    }
    ticketQuery = { ticketCode: parsed.ticketCode, qrToken: input.qrToken.trim() };
    method = 'qr_scan';
  } else if (input.ticketCode) {
    ticketQuery = { ticketCode: input.ticketCode.trim().toUpperCase() };
    method = 'manual';
  } else {
    throw new AppError('QR token or ticket code is required.', 400);
  }

  const ticket = await Ticket.findOne(ticketQuery)
    .populate('event', 'title eventDate venueName organizer')
    .populate('participant', 'name email phone');

  if (!ticket) {
    throw new AppError('Ticket not found in database.', 404);
  }

  const eventDoc = await Event.findById(ticket.event);
  if (!eventDoc) {
    throw new AppError('Associated event no longer exists.', 404);
  }

  if (input.eventId && eventDoc._id.toString() !== input.eventId) {
    throw new AppError('This ticket belongs to a different event.', 400);
  }

  if (staffRole !== 'admin' && eventDoc.organizer.toString() !== staffUserId) {
    throw new AppError('You are not authorized to check in attendees for this event.', 403);
  }

  const registration = await Registration.findById(ticket.registration);
  if (!registration || registration.status !== 'confirmed') {
    throw new AppError('Ticket registration is not confirmed or has been cancelled.', 400);
  }

  if (ticket.status === 'cancelled') {
    throw new AppError('This ticket has been cancelled.', 400);
  }

  const existingAttendance = await Attendance.findOne({ ticket: ticket._id });
  if (existingAttendance || ticket.status === 'used') {
    throw new AppError(
      `Duplicate check-in blocked: Ticket ${ticket.ticketCode} was already scanned.`,
      409
    );
  }

  // Atomically mark ticket used to avoid race conditions
  const updatedTicket = await Ticket.findOneAndUpdate(
    { _id: ticket._id, status: 'valid' },
    { $set: { status: 'used' } },
    { new: true }
  );

  if (!updatedTicket) {
    throw new AppError('Ticket was already used.', 409);
  }

  const attendance = await Attendance.create({
    event: eventDoc._id,
    ticket: ticket._id,
    participant: ticket.participant,
    checkedInBy: new Types.ObjectId(staffUserId),
    checkedInAt: new Date(),
    method,
  });

  return {
    message: 'Check-in successful! Attendee verified.',
    attendance,
    ticket: {
      ticketCode: ticket.ticketCode,
      holderName: ticket.holderName,
      ticketTypeName: ticket.ticketTypeName,
      eventTitle: eventDoc.title,
      checkedInAt: attendance.checkedInAt,
    },
  };
}

export async function getEventAttendanceList(
  eventId: string,
  staffUserId: string,
  staffRole: string
) {
  const event = await Event.findById(eventId);
  if (!event) throw new AppError('Event not found.', 404);
  if (staffRole !== 'admin' && event.organizer.toString() !== staffUserId) {
    throw new AppError('You do not have permission to view attendance for this event.', 403);
  }

  return Attendance.find({ event: eventId })
    .populate('participant', 'name email phone')
    .populate('ticket', 'ticketCode ticketTypeName holderName')
    .sort({ checkedInAt: -1 });
}
