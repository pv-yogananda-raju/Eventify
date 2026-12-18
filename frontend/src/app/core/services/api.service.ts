import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import {
  ApiResponse,
  Category,
  EventItem,
  FeedbackItem,
  NotificationItem,
  Registration,
  TicketItem,
  User,
} from '../models/eventify.models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly base = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Categories
  getCategories(includeInactive = false) {
    return this.http.get<ApiResponse<Category[]>>(`${this.base}/categories`, {
      params: includeInactive ? { includeInactive: 'true' } : {},
    });
  }

  createCategory(payload: Partial<Category>) {
    return this.http.post<ApiResponse<Category>>(`${this.base}/categories`, payload);
  }

  updateCategory(id: string, payload: Partial<Category>) {
    return this.http.put<ApiResponse<Category>>(`${this.base}/categories/${id}`, payload);
  }

  deleteCategory(id: string) {
    return this.http.delete<ApiResponse<{ deleted: boolean }>>(`${this.base}/categories/${id}`);
  }

  // Events
  getEvents(query: Record<string, string | number | boolean | undefined> = {}) {
    let params = new HttpParams();
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== '' && v !== null) {
        params = params.set(k, String(v));
      }
    });
    return this.http.get<
      ApiResponse<{
        events: EventItem[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
      }>
    >(`${this.base}/events`, { params });
  }

  getEventById(id: string) {
    return this.http.get<
      ApiResponse<{
        event: EventItem;
        ratings: { count: number; avgOverall: number; avgOrganization: number; avgVenue: number };
        feedbacks: FeedbackItem[];
      }>
    >(`${this.base}/events/${id}`);
  }

  getMyOrganizerEvents() {
    return this.http.get<ApiResponse<EventItem[]>>(`${this.base}/events/organizer/my-events`);
  }

  createEvent(payload: Record<string, unknown>) {
    return this.http.post<ApiResponse<EventItem>>(`${this.base}/events`, payload);
  }

  updateEvent(id: string, payload: Record<string, unknown>) {
    return this.http.put<ApiResponse<EventItem>>(`${this.base}/events/${id}`, payload);
  }

  deleteEvent(id: string) {
    return this.http.delete<ApiResponse<{ deleted: boolean }>>(`${this.base}/events/${id}`);
  }

  submitEvent(id: string) {
    return this.http.post<ApiResponse<EventItem>>(`${this.base}/events/${id}/submit`, {});
  }

  approveEvent(id: string) {
    return this.http.post<ApiResponse<EventItem>>(`${this.base}/events/${id}/approve`, {});
  }

  rejectEvent(id: string, reason: string) {
    return this.http.post<ApiResponse<EventItem>>(`${this.base}/events/${id}/reject`, { reason });
  }

  cancelEvent(id: string) {
    return this.http.post<ApiResponse<EventItem>>(`${this.base}/events/${id}/cancel`, {});
  }

  // Bookings & Tickets
  createBooking(payload: Record<string, unknown>) {
    return this.http.post<
      ApiResponse<{ registration: Registration; payment: unknown; tickets: TicketItem[] }>
    >(`${this.base}/bookings`, payload);
  }

  getMyRegistrations() {
    return this.http.get<ApiResponse<Registration[]>>(`${this.base}/bookings/my-registrations`);
  }

  getMyTickets() {
    return this.http.get<ApiResponse<TicketItem[]>>(`${this.base}/bookings/my-tickets`);
  }

  cancelBooking(id: string) {
    return this.http.post<ApiResponse<Registration>>(`${this.base}/bookings/${id}/cancel`, {});
  }

  getOrganizerRegistrations(eventId?: string) {
    return this.http.get<ApiResponse<Registration[]>>(`${this.base}/bookings/organizer/list`, {
      params: eventId ? { eventId } : {},
    });
  }

  // Attendance & QR Check-in
  checkInTicket(payload: { qrToken?: string; ticketCode?: string; eventId?: string }) {
    return this.http.post<
      ApiResponse<{
        message: string;
        ticket: {
          ticketCode: string;
          holderName: string;
          ticketTypeName: string;
          eventTitle: string;
          checkedInAt: string;
        };
      }>
    >(`${this.base}/attendance/check-in`, payload);
  }

  getEventAttendance(eventId: string) {
    return this.http.get<ApiResponse<any[]>>(`${this.base}/attendance/event/${eventId}`);
  }

  // Wishlist
  getWishlist() {
    return this.http.get<ApiResponse<Array<{ _id: string; event: EventItem }>>>(
      `${this.base}/wishlist`
    );
  }

  addToWishlist(eventId: string) {
    return this.http.post<ApiResponse<unknown>>(`${this.base}/wishlist`, { eventId });
  }

  removeFromWishlist(eventId: string) {
    return this.http.delete<ApiResponse<unknown>>(`${this.base}/wishlist/${eventId}`);
  }

  // Feedback
  submitFeedback(payload: {
    eventId: string;
    overallRating: number;
    organizationRating: number;
    venueRating: number;
    comments: string;
  }) {
    return this.http.post<ApiResponse<FeedbackItem>>(`${this.base}/feedback`, payload);
  }

  getMyFeedback() {
    return this.http.get<ApiResponse<FeedbackItem[]>>(`${this.base}/feedback/my`);
  }

  // Notifications
  getNotifications() {
    return this.http.get<ApiResponse<NotificationItem[]>>(`${this.base}/notifications`);
  }

  markNotificationRead(id: string) {
    return this.http.patch<ApiResponse<unknown>>(`${this.base}/notifications/${id}/read`, {});
  }

  markAllNotificationsRead() {
    return this.http.patch<ApiResponse<unknown>>(`${this.base}/notifications/read-all`, {});
  }

  // Admin
  getAdminUsers(query: Record<string, string> = {}) {
    return this.http.get<ApiResponse<User[]>>(`${this.base}/admin/users`, { params: query });
  }

  updateAdminUser(id: string, payload: Partial<User>) {
    return this.http.put<ApiResponse<User>>(`${this.base}/admin/users/${id}`, payload);
  }

  deleteAdminUser(id: string) {
    return this.http.delete<ApiResponse<unknown>>(`${this.base}/admin/users/${id}`);
  }

  getAdminEvents(status?: string) {
    return this.http.get<ApiResponse<EventItem[]>>(`${this.base}/admin/events`, {
      params: status ? { status } : {},
    });
  }

  getAdminRegistrations() {
    return this.http.get<ApiResponse<Registration[]>>(`${this.base}/admin/registrations`);
  }

  // Analytics & Export
  getAdminAnalytics() {
    return this.http.get<ApiResponse<any>>(`${this.base}/analytics/admin`);
  }

  getOrganizerAnalytics() {
    return this.http.get<ApiResponse<any>>(`${this.base}/analytics/organizer`);
  }

  getParticipantAnalytics() {
    return this.http.get<ApiResponse<any>>(`${this.base}/analytics/participant`);
  }

  exportParticipantsCsv(eventId?: string) {
    return this.http.get(`${this.base}/analytics/export/participants`, {
      params: eventId ? { eventId } : {},
      responseType: 'text',
    });
  }
}
