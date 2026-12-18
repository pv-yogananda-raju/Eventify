import mongoose, { FilterQuery, Types } from 'mongoose';
import { Event, IEvent } from '../models/Event';
import { Category } from '../models/Category';
import { Notification } from '../models/Notification';
import { Feedback } from '../models/Feedback';
import { AppError } from '../utils/AppError';

function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60);
  const suffix = Math.random().toString(36).slice(2, 7);
  return `${base || 'event'}-${suffix}`;
}

export interface EventQueryParams {
  search?: string;
  category?: string;
  city?: string;
  dateFilter?: 'upcoming' | 'today' | 'this_week' | 'this_month' | 'past';
  exactDate?: string;
  priceType?: 'free' | 'paid';
  featured?: boolean;
  sort?: 'newest' | 'upcoming' | 'price_asc' | 'price_desc';
  page?: number;
  limit?: number;
}

export async function listPublicEvents(params: EventQueryParams) {
  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.limit) || 9));
  const skip = (page - 1) * limit;

  const filter: FilterQuery<IEvent> = {
    status: { $in: ['published', 'completed'] },
  };

  if (params.featured) {
    filter.isFeatured = true;
    filter.status = 'published';
  }

  if (params.category) {
    if (mongoose.isValidObjectId(params.category)) {
      filter.category = new Types.ObjectId(params.category);
    } else {
      const cat = await Category.findOne({ slug: params.category.toLowerCase() });
      if (cat) {
        filter.category = cat._id;
      } else {
        return { events: [], total: 0, page, limit, totalPages: 0 };
      }
    }
  }

  if (params.city) {
    filter.city = { $regex: params.city.trim(), $options: 'i' };
  }

  if (params.search && params.search.trim()) {
    const q = params.search.trim();
    const matchingCategories = await Category.find({
      name: { $regex: q, $options: 'i' },
    }).select('_id');
    const catIds = matchingCategories.map((c) => c._id);

    filter.$or = [
      { title: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
      { city: { $regex: q, $options: 'i' } },
      { venueName: { $regex: q, $options: 'i' } },
      ...(catIds.length > 0 ? [{ category: { $in: catIds } }] : []),
    ];
  }

  const now = new Date();
  if (params.exactDate) {
    const start = new Date(params.exactDate);
    const end = new Date(params.exactDate);
    end.setHours(23, 59, 59, 999);
    filter.eventDate = { $gte: start, $lte: end };
  } else if (params.dateFilter === 'upcoming') {
    filter.eventDate = { $gte: now };
    filter.status = 'published';
  } else if (params.dateFilter === 'past') {
    filter.eventDate = { $lt: now };
  } else if (params.dateFilter === 'today') {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);
    filter.eventDate = { $gte: start, $lte: end };
  } else if (params.dateFilter === 'this_week') {
    const end = new Date(now);
    end.setDate(end.getDate() + 7);
    filter.eventDate = { $gte: now, $lte: end };
  } else if (params.dateFilter === 'this_month') {
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    filter.eventDate = { $gte: now, $lte: end };
  }

  if (params.priceType === 'free') {
    filter['ticketTypes.price'] = 0;
  } else if (params.priceType === 'paid') {
    filter['ticketTypes'] = { $elemMatch: { price: { $gt: 0 } } };
  }

  // Build aggregation for accurate price sorting + pagination
  const sortStage: Record<string, 1 | -1> =
    params.sort === 'upcoming'
      ? { eventDate: 1 }
      : params.sort === 'price_asc'
        ? { minPrice: 1, eventDate: 1 }
        : params.sort === 'price_desc'
          ? { minPrice: -1, eventDate: 1 }
          : { createdAt: -1 };

  const [events, totalResult] = await Promise.all([
    Event.aggregate([
      { $match: filter },
      {
        $addFields: {
          minPrice: { $min: '$ticketTypes.price' },
          totalTickets: { $sum: '$ticketTypes.totalQuantity' },
          soldTickets: { $sum: '$ticketTypes.soldQuantity' },
        },
      },
      { $sort: sortStage },
      { $skip: skip },
      { $limit: limit },
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'category',
        },
      },
      { $unwind: { path: '$category', preserveNullAndEmptyArrays: true } },
    ]),
    Event.countDocuments(filter),
  ]);

  return {
    events,
    total: totalResult,
    page,
    limit,
    totalPages: Math.ceil(totalResult / limit),
  };
}

export async function getEventById(id: string) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid event ID.', 400);
  }
  const event = await Event.findById(id)
    .populate('category', 'name slug icon color')
    .populate('organizer', 'name email organizationName bio');

  if (!event) {
    throw new AppError('Event not found.', 404);
  }

  const feedbackStats = await Feedback.aggregate([
    { $match: { event: event._id } },
    {
      $group: {
        _id: '$event',
        count: { $sum: 1 },
        avgOverall: { $avg: '$overallRating' },
        avgOrganization: { $avg: '$organizationRating' },
        avgVenue: { $avg: '$venueRating' },
      },
    },
  ]);

  const feedbacks = await Feedback.find({ event: event._id })
    .populate('participant', 'name')
    .sort({ createdAt: -1 })
    .limit(10);

  return {
    event,
    ratings: feedbackStats[0] || {
      count: 0,
      avgOverall: 0,
      avgOrganization: 0,
      avgVenue: 0,
    },
    feedbacks,
  };
}

export async function createEvent(organizerId: string, data: Record<string, unknown>) {
  const category = await Category.findById(data.category);
  if (!category) {
    throw new AppError('Selected category does not exist.', 400);
  }

  const event = await Event.create({
    ...data,
    slug: slugify(String(data.title)),
    organizer: new Types.ObjectId(organizerId),
    status: data.status === 'pending_approval' ? 'pending_approval' : 'draft',
  });

  return event.populate('category', 'name slug icon color');
}

export async function updateEvent(
  eventId: string,
  userId: string,
  userRole: string,
  data: Record<string, unknown>
) {
  const event = await Event.findById(eventId);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }
  if (userRole !== 'admin' && event.organizer.toString() !== userId) {
    throw new AppError('You do not have permission to edit this event.', 403);
  }
  if (data.category) {
    const category = await Category.findById(data.category);
    if (!category) throw new AppError('Selected category does not exist.', 400);
  }

  Object.assign(event, data);
  await event.save();
  return event.populate('category', 'name slug icon color');
}

export async function deleteEvent(eventId: string, userId: string, userRole: string) {
  const event = await Event.findById(eventId);
  if (!event) {
    throw new AppError('Event not found.', 404);
  }
  if (userRole !== 'admin' && event.organizer.toString() !== userId) {
    throw new AppError('You do not have permission to delete this event.', 403);
  }
  if (userRole !== 'admin' && event.status !== 'draft') {
    throw new AppError('Only draft events can be deleted by organizers.', 400);
  }

  await Event.findByIdAndDelete(eventId);
  return { deleted: true };
}

export async function changeEventStatus(
  eventId: string,
  userId: string,
  userRole: string,
  action: 'submit' | 'approve' | 'reject' | 'publish' | 'cancel' | 'complete',
  reason?: string
) {
  const event = await Event.findById(eventId);
  if (!event) throw new AppError('Event not found.', 404);

  if (['approve', 'reject'].includes(action) && userRole !== 'admin') {
    throw new AppError('Only administrators can approve or reject events.', 403);
  }
  if (
    ['submit', 'publish', 'cancel', 'complete'].includes(action) &&
    userRole !== 'admin' &&
    event.organizer.toString() !== userId
  ) {
    throw new AppError('You do not own this event.', 403);
  }

  switch (action) {
    case 'submit':
      if (!['draft', 'rejected'].includes(event.status)) {
        throw new AppError('Only draft or rejected events can be submitted for approval.', 400);
      }
      event.status = 'pending_approval';
      event.rejectionReason = undefined;
      break;
    case 'approve':
      if (event.status !== 'pending_approval') {
        throw new AppError('Only pending events can be approved.', 400);
      }
      event.status = 'published';
      event.rejectionReason = undefined;
      await Notification.create({
        user: event.organizer,
        title: 'Event Approved & Published',
        message: `Your event "${event.title}" has been approved and is now live.`,
        type: 'approval',
        link: `/organizer/my-events`,
      });
      break;
    case 'reject':
      if (event.status !== 'pending_approval') {
        throw new AppError('Only pending events can be rejected.', 400);
      }
      event.status = 'rejected';
      event.rejectionReason = reason;
      await Notification.create({
        user: event.organizer,
        title: 'Event Needs Revision',
        message: `Your event "${event.title}" was rejected: ${reason}`,
        type: 'approval',
        link: `/organizer/my-events`,
      });
      break;
    case 'publish':
      if (!['approved', 'published'].includes(event.status)) {
        throw new AppError('Event must be approved by an administrator before publishing.', 400);
      }
      event.status = 'published';
      break;
    case 'cancel':
      event.status = 'cancelled';
      break;
    case 'complete':
      event.status = 'completed';
      break;
  }

  await event.save();
  return event;
}

export async function listOrganizerEvents(organizerId: string) {
  return Event.find({ organizer: organizerId })
    .populate('category', 'name slug color')
    .sort({ createdAt: -1 });
}
