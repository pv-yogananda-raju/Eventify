export type UserRole = 'admin' | 'organizer' | 'participant';

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  organizationName?: string;
  bio?: string;
  status: 'active' | 'suspended';
  createdAt?: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  icon: string;
  color: string;
  isActive: boolean;
}

export interface TicketType {
  _id: string;
  name: string;
  price: number;
  totalQuantity: number;
  soldQuantity: number;
  description?: string;
}

export type EventStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'published'
  | 'rejected'
  | 'cancelled'
  | 'completed';

export interface EventItem {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: Category;
  organizer: User | string;
  organizerName: string;
  bannerUrl: string;
  eventDate: string;
  startTime: string;
  endTime: string;
  registrationCloseDate: string;
  venueName: string;
  address: string;
  city: string;
  mode: 'offline' | 'online' | 'hybrid';
  onlineLink?: string;
  capacity: number;
  ticketTypes: TicketType[];
  status: EventStatus;
  rejectionReason?: string;
  isFeatured: boolean;
  minPrice?: number;
  totalTickets?: number;
  soldTickets?: number;
  createdAt?: string;
}

export interface Registration {
  _id: string;
  bookingReference: string;
  event: EventItem;
  participant: User | string;
  ticketTypeId: string;
  ticketTypeName: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  attendeeName: string;
  attendeeEmail: string;
  attendeePhone?: string;
  status: 'confirmed' | 'cancelled' | 'payment_pending' | 'payment_failed';
  createdAt: string;
}

export interface TicketItem {
  _id: string;
  ticketCode: string;
  qrToken: string;
  qrDataUrl?: string;
  registration: Registration;
  event: EventItem;
  ticketTypeName: string;
  holderName: string;
  status: 'valid' | 'used' | 'cancelled';
  createdAt: string;
}

export interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: 'booking' | 'approval' | 'reminder' | 'system';
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface FeedbackItem {
  _id: string;
  event: string | EventItem;
  participant: { _id: string; name: string };
  overallRating: number;
  organizationRating: number;
  venueRating: number;
  comments: string;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
