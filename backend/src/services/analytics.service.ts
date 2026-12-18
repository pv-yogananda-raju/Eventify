import { Types } from 'mongoose';
import { Attendance } from '../models/Attendance';
import { Event } from '../models/Event';
import { Registration } from '../models/Registration';
import { Ticket } from '../models/Ticket';
import { User } from '../models/User';
import { Wishlist } from '../models/Wishlist';

export async function getAdminDashboardStats() {
  const now = new Date();

  const [
    totalUsers,
    totalEvents,
    publishedEvents,
    upcomingEvents,
    completedEvents,
    pendingApprovals,
    totalRegistrations,
    eventsByCategory,
    monthlyEvents,
    monthlyUsers,
    monthlyRegistrations,
    recentUsers,
    recentSubmittedEvents,
    recentApprovedEvents,
  ] = await Promise.all([
    User.countDocuments(),
    Event.countDocuments(),
    Event.countDocuments({ status: 'published' }),
    Event.countDocuments({ status: 'published', eventDate: { $gte: now } }),
    Event.countDocuments({ $or: [{ status: 'completed' }, { status: 'published', eventDate: { $lt: now } }] }),
    Event.countDocuments({ status: 'pending_approval' }),
    Registration.countDocuments({ status: 'confirmed' }),
    Event.aggregate([
      { $lookup: { from: 'categories', localField: 'category', foreignField: '_id', as: 'cat' } },
      { $unwind: '$cat' },
      { $group: { _id: '$cat.name', count: { $sum: 1 }, color: { $first: '$cat.color' } } },
      { $sort: { count: -1 } },
    ]),
    Event.aggregate([
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
    User.aggregate([
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
    Registration.aggregate([
      { $match: { status: 'confirmed' } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
          revenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 12 },
    ]),
    User.find().select('name email role status createdAt').sort({ createdAt: -1 }).limit(5),
    Event.find({ status: 'pending_approval' })
      .populate('category', 'name')
      .select('title organizerName city eventDate status createdAt')
      .sort({ createdAt: -1 })
      .limit(5),
    Event.find({ status: 'published' })
      .populate('category', 'name')
      .select('title organizerName city eventDate status updatedAt')
      .sort({ updatedAt: -1 })
      .limit(5),
  ]);

  return {
    summary: {
      totalUsers,
      totalEvents,
      publishedEvents,
      upcomingEvents,
      completedEvents,
      pendingApprovals,
      totalRegistrations,
    },
    charts: {
      eventsByCategory,
      monthlyEvents,
      monthlyUsers,
      monthlyRegistrations,
    },
    recentActivity: {
      recentUsers,
      recentSubmittedEvents,
      recentApprovedEvents,
    },
  };
}

export async function getOrganizerDashboardStats(organizerId: string) {
  const orgObjId = new Types.ObjectId(organizerId);
  const now = new Date();

  const events = await Event.find({ organizer: orgObjId }).populate('category', 'name color');
  const eventIds = events.map((e) => e._id);

  const totalEvents = events.length;
  const publishedEvents = events.filter((e) => e.status === 'published').length;
  const upcomingEvents = events.filter((e) => e.status === 'published' && e.eventDate >= now).length;
  const completedEvents = events.filter(
    (e) => e.status === 'completed' || (e.status === 'published' && e.eventDate < now)
  ).length;

  let totalCapacity = 0;
  let soldTickets = 0;
  for (const ev of events) {
    for (const t of ev.ticketTypes) {
      totalCapacity += t.totalQuantity;
      soldTickets += t.soldQuantity;
    }
  }
  const remainingTickets = Math.max(0, totalCapacity - soldTickets);

  const [
    confirmedBookings,
    cancelledBookings,
    totalValidTickets,
    checkedInCount,
    recentRegistrations,
    registrationsOverTime,
    ticketCategoryBreakdown,
  ] = await Promise.all([
    Registration.countDocuments({ event: { $in: eventIds }, status: 'confirmed' }),
    Registration.countDocuments({ event: { $in: eventIds }, status: 'cancelled' }),
    Ticket.countDocuments({ event: { $in: eventIds }, status: { $ne: 'cancelled' } }),
    Attendance.countDocuments({ event: { $in: eventIds } }),
    Registration.find({ event: { $in: eventIds } })
      .populate('event', 'title eventDate')
      .sort({ createdAt: -1 })
      .limit(8),
    Registration.aggregate([
      { $match: { event: { $in: eventIds }, status: 'confirmed' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: '$quantity' },
          revenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 14 },
    ]),
    Registration.aggregate([
      { $match: { event: { $in: eventIds }, status: 'confirmed' } },
      {
        $group: {
          _id: '$ticketTypeName',
          count: { $sum: '$quantity' },
          revenue: { $sum: '$totalAmount' },
        },
      },
      { $sort: { count: -1 } },
    ]),
  ]);

  const attendancePercentage =
    totalValidTickets > 0 ? Math.round((checkedInCount / totalValidTickets) * 100) : 0;

  const eventPerformance = await Promise.all(
    events.slice(0, 10).map(async (ev) => {
      const evSold = ev.ticketTypes.reduce((s, t) => s + t.soldQuantity, 0);
      const evTotal = ev.ticketTypes.reduce((s, t) => s + t.totalQuantity, 0);
      const evCheckedIn = await Attendance.countDocuments({ event: ev._id });
      return {
        id: ev._id,
        title: ev.title,
        status: ev.status,
        eventDate: ev.eventDate,
        soldTickets: evSold,
        totalTickets: evTotal,
        checkedIn: evCheckedIn,
      };
    })
  );

  const statusDistribution = events.reduce<Record<string, number>>((acc, ev) => {
    acc[ev.status] = (acc[ev.status] || 0) + 1;
    return acc;
  }, {});

  return {
    summary: {
      totalEvents,
      publishedEvents,
      upcomingEvents,
      completedEvents,
      totalRegistrations: confirmedBookings,
      confirmedBookings,
      cancelledBookings,
      totalTicketsAvailable: totalCapacity,
      remainingTickets,
      soldTickets,
      checkedInCount,
      attendancePercentage,
    },
    charts: {
      registrationsOverTime,
      ticketCategoryBreakdown,
      statusDistribution,
    },
    eventPerformance,
    recentRegistrations,
  };
}

export async function getParticipantDashboardStats(participantId: string) {
  const partObjId = new Types.ObjectId(participantId);
  const now = new Date();

  const [registrations, savedEvents] = await Promise.all([
    Registration.find({ participant: partObjId })
      .populate('event', 'title eventDate startTime venueName city bannerUrl status')
      .sort({ createdAt: -1 }),
    Wishlist.countDocuments({ participant: partObjId }),
  ]);

  const confirmed = registrations.filter((r) => r.status === 'confirmed');
  const upcomingEvents = confirmed.filter((r) => {
    const ev = r.event as unknown as { eventDate?: Date; status?: string } | null;
    return ev?.eventDate && new Date(ev.eventDate) >= now && ev.status === 'published';
  }).length;
  const completedEvents = confirmed.filter((r) => {
    const ev = r.event as unknown as { eventDate?: Date; status?: string } | null;
    return ev?.eventDate && (new Date(ev.eventDate) < now || ev.status === 'completed');
  }).length;

  return {
    summary: {
      totalRegistrations: confirmed.length,
      upcomingEvents,
      completedEvents,
      savedEvents,
    },
    recentBookings: registrations.slice(0, 5),
  };
}

function escapeCsv(val: unknown): string {
  const str = String(val ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function exportParticipantsCsv(
  userId: string,
  userRole: string,
  eventId?: string
): Promise<string> {
  const eventFilter: Record<string, unknown> = {};
  if (userRole !== 'admin') {
    eventFilter.organizer = new Types.ObjectId(userId);
  }
  if (eventId) {
    eventFilter._id = new Types.ObjectId(eventId);
  }

  const events = await Event.find(eventFilter).select('_id title');
  const eventIds = events.map((e) => e._id);

  const registrations = await Registration.find({ event: { $in: eventIds } })
    .populate('event', 'title eventDate city')
    .sort({ createdAt: -1 });

  const header = [
    'Booking Reference',
    'Event Title',
    'Attendee Name',
    'Attendee Email',
    'Attendee Phone',
    'Ticket Category',
    'Quantity',
    'Total Amount (INR)',
    'Status',
    'Booked At',
  ].join(',');

  const rows = registrations.map((r) => {
    const ev = r.event as unknown as { title?: string } | null;
    return [
      escapeCsv(r.bookingReference),
      escapeCsv(ev?.title || ''),
      escapeCsv(r.attendeeName),
      escapeCsv(r.attendeeEmail),
      escapeCsv(r.attendeePhone || ''),
      escapeCsv(r.ticketTypeName),
      escapeCsv(r.quantity),
      escapeCsv(r.totalAmount),
      escapeCsv(r.status),
      escapeCsv(r.createdAt.toISOString()),
    ].join(',');
  });

  return [header, ...rows].join('\n');
}
