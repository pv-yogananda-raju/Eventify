import crypto from 'crypto';
import mongoose, { Types } from 'mongoose';
import { Event } from '../models/Event';
import { Registration } from '../models/Registration';
import { Ticket } from '../models/Ticket';
import { Payment, PaymentMethod } from '../models/Payment';
import { Notification } from '../models/Notification';
import { AppError } from '../utils/AppError';
import { generateQrDataUrl, signQrToken } from '../utils/qrToken';

export interface CreateBookingInput {
  eventId: string;
  ticketTypeId: string;
  quantity: number;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone?: string;
  paymentMethod: PaymentMethod;
}

function generateBookingRef(): string {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  const ts = Date.now().toString(36).toUpperCase().slice(-4);
  return `EVT-${ts}-${rand}`;
}

function generateTicketCode(): string {
  return `TKT-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
}

export async function createBooking(participantId: string, input: CreateBookingInput) {
  if (!mongoose.isValidObjectId(input.eventId) || !mongoose.isValidObjectId(input.ticketTypeId)) {
    throw new AppError('Invalid event or ticket type ID.', 400);
  }

  const event = await Event.findById(input.eventId);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }
  if (event.status === 'cancelled') {
    throw new AppError('Registration is closed because this event has been cancelled.', 400);
  }
  if (event.status !== 'published') {
    throw new AppError('This event is not currently open for registration.', 400);
  }
  if (new Date() > new Date(event.registrationCloseDate)) {
    throw new AppError('The registration deadline for this event has passed.', 400);
  }

  const ticketType = event.ticketTypes.find((t) => t._id.toString() === input.ticketTypeId);
  if (!ticketType) {
    throw new AppError('Selected ticket category does not exist.', 404);
  }

  const available = ticketType.totalQuantity - ticketType.soldQuantity;
  if (available < input.quantity) {
    throw new AppError(
      available <= 0
        ? 'This ticket category is sold out.'
        : `Only ${available} ticket(s) remaining in this category.`,
      409
    );
  }

  // Prevent duplicate active booking for the same event & ticket type within a short window or exact duplicate
  const existingConfirmed = await Registration.findOne({
    event: event._id,
    participant: new Types.ObjectId(participantId),
    ticketTypeId: ticketType._id,
    status: 'confirmed',
  });
  if (existingConfirmed) {
    throw new AppError(
      'You already have a confirmed booking for this ticket category. View it in My Registrations.',
      409
    );
  }

  // Atomic conditional increment to prevent overselling under concurrent requests
  const maxAllowedSold = ticketType.totalQuantity - input.quantity;
  const updatedEvent = await Event.findOneAndUpdate(
    {
      _id: event._id,
      status: 'published',
      ticketTypes: {
        $elemMatch: {
          _id: ticketType._id,
          soldQuantity: { $lte: maxAllowedSold },
        },
      },
    },
    { $inc: { 'ticketTypes.$.soldQuantity': input.quantity } },
    { new: true }
  );

  if (!updatedEvent) {
    throw new AppError('Not enough tickets available. Please try a smaller quantity.', 409);
  }

  const unitPrice = ticketType.price;
  const totalAmount = unitPrice * input.quantity;
  const bookingReference = generateBookingRef();
  const effectiveMethod: PaymentMethod = totalAmount === 0 ? 'free' : input.paymentMethod;

  const registration = await Registration.create({
    bookingReference,
    event: event._id,
    participant: new Types.ObjectId(participantId),
    ticketTypeId: ticketType._id,
    ticketTypeName: ticketType.name,
    quantity: input.quantity,
    unitPrice,
    totalAmount,
    attendeeName: input.attendeeName,
    attendeeEmail: input.attendeeEmail,
    attendeePhone: input.attendeePhone,
    status: 'confirmed',
  });

  const payment = await Payment.create({
    registration: registration._id,
    participant: new Types.ObjectId(participantId),
    event: event._id,
    amount: totalAmount,
    currency: 'INR',
    method: effectiveMethod,
    transactionId: `TXN-${crypto.randomBytes(5).toString('hex').toUpperCase()}`,
    status: 'completed',
    paidAt: new Date(),
  });

  const ticketDocs = [];
  for (let i = 0; i < input.quantity; i++) {
    const ticketCode = generateTicketCode();
    const qrToken = signQrToken({
      ticketCode,
      eventId: event._id.toString(),
      registrationId: registration._id.toString(),
    });
    ticketDocs.push({
      ticketCode,
      qrToken,
      registration: registration._id,
      event: event._id,
      participant: new Types.ObjectId(participantId),
      ticketTypeName: ticketType.name,
      holderName: input.attendeeName,
      status: 'valid',
    });
  }

  const tickets = await Ticket.insertMany(ticketDocs);

  await Notification.create({
    user: new Types.ObjectId(participantId),
    title: 'Booking Confirmed',
    message: `Your ${input.quantity}x ${ticketType.name} ticket(s) for "${event.title}" are confirmed. Ref: ${bookingReference}`,
    type: 'booking',
    link: '/participant/tickets',
  });

  return { registration, payment, tickets };
}

export async function cancelBooking(registrationId: string, participantId: string) {
  const registration = await Registration.findById(registrationId).populate('event');
  if (!registration) {
    throw new AppError('Registration not found.', 404);
  }
  if (registration.participant.toString() !== participantId) {
    throw new AppError('You do not have permission to cancel this registration.', 403);
  }
  if (registration.status === 'cancelled') {
    throw new AppError('This registration is already cancelled.', 400);
  }

  const eventDoc = await Event.findById(registration.event);
  if (eventDoc && new Date(eventDoc.eventDate) < new Date()) {
    throw new AppError('Cannot cancel registration after the event has started.', 400);
  }

  registration.status = 'cancelled';
  registration.cancelledAt = new Date();
  await registration.save();

  await Ticket.updateMany(
    { registration: registration._id, status: 'valid' },
    { $set: { status: 'cancelled' } }
  );

  await Event.updateOne(
    { _id: registration.event, 'ticketTypes._id': registration.ticketTypeId },
    { $inc: { 'ticketTypes.$.soldQuantity': -registration.quantity } }
  );

  await Payment.updateOne(
    { registration: registration._id, status: 'completed', amount: { $gt: 0 } },
    { $set: { status: 'refunded' } }
  );

  return registration;
}

export async function getParticipantRegistrations(participantId: string) {
  return Registration.find({ participant: participantId })
    .populate('event', 'title eventDate startTime endTime venueName city bannerUrl status mode')
    .sort({ createdAt: -1 });
}

export async function getParticipantTickets(participantId: string) {
  const tickets = await Ticket.find({ participant: participantId })
    .populate('event', 'title eventDate startTime endTime venueName address city bannerUrl mode status')
    .populate('registration', 'bookingReference totalAmount status')
    .sort({ createdAt: -1 });

  return Promise.all(
    tickets.map(async (t) => ({
      ...t.toObject(),
      qrDataUrl: await generateQrDataUrl(t.qrToken),
    }))
  );
}

export async function getTicketDetails(ticketId: string, userId: string, userRole: string) {
  const ticket = await Ticket.findById(ticketId)
    .populate('event', 'title eventDate startTime endTime venueName address city bannerUrl organizerName')
    .populate('registration', 'bookingReference totalAmount status quantity');

  if (!ticket) {
    throw new AppError('Ticket not found.', 404);
  }
  if (userRole === 'participant' && ticket.participant.toString() !== userId) {
    throw new AppError('You do not have access to this ticket.', 403);
  }

  return {
    ...ticket.toObject(),
    qrDataUrl: await generateQrDataUrl(ticket.qrToken),
  };
}
