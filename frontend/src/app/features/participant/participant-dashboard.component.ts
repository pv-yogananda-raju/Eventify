import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { EventCardComponent } from '../../shared/components/event-card/event-card.component';
import { EventItem, NotificationItem, Registration, TicketItem } from '../../core/models/eventify.models';

@Component({
  selector: 'app-participant-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LucideAngularModule, EventCardComponent],
  template: `
    <div class="flex min-h-screen bg-slate-50">
      <!-- Sidebar -->
      <aside class="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex no-print">
        <div class="flex h-16 items-center gap-2.5 border-b border-slate-200 px-6">
          <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <lucide-icon name="sparkles" class="h-4 w-4"></lucide-icon>
          </div>
          <span class="text-lg font-bold text-slate-900">Eventify</span>
        </div>

        <nav class="flex-1 space-y-1 p-4">
          @for (item of navItems; track item.id) {
            <button
              (click)="setTab(item.id)"
              class="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition"
              [ngClass]="activeTab() === item.id ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'"
            >
              <lucide-icon [name]="item.icon" class="h-4 w-4"></lucide-icon>
              <span>{{ item.label }}</span>
            </button>
          }
          <a routerLink="/events" class="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50">
            <lucide-icon name="search" class="h-4 w-4"></lucide-icon>
            <span>Explore Events</span>
          </a>
        </nav>

        <div class="border-t border-slate-200 p-4">
          <button (click)="auth.logout()" class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50">
            <lucide-icon name="log-out" class="h-4 w-4"></lucide-icon>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div class="flex flex-1 flex-col">
        <header class="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6 no-print">
          <h1 class="text-lg font-bold capitalize text-slate-900">{{ activeTab() }}</h1>
          <div class="flex items-center gap-3">
            <select [ngModel]="activeTab()" (ngModelChange)="setTab($event)" class="ev-input !w-auto !py-1.5 text-xs lg:hidden">
              @for (item of navItems; track item.id) {
                <option [value]="item.id">{{ item.label }}</option>
              }
            </select>
            <span class="text-xs font-medium text-slate-600">{{ auth.currentUser()?.name }}</span>
          </div>
        </header>

        <main class="flex-1 p-6">
          <!-- OVERVIEW -->
          @if (activeTab() === 'overview' && stats()) {
            <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 no-print">
              <div class="ev-card p-5">
                <p class="text-xs font-medium text-slate-500">Total Registrations</p>
                <p class="mt-1 text-2xl font-extrabold text-slate-900">{{ stats().summary.totalRegistrations }}</p>
              </div>
              <div class="ev-card p-5">
                <p class="text-xs font-medium text-slate-500">Upcoming Events</p>
                <p class="mt-1 text-2xl font-extrabold text-indigo-600">{{ stats().summary.upcomingEvents }}</p>
              </div>
              <div class="ev-card p-5">
                <p class="text-xs font-medium text-slate-500">Completed Events</p>
                <p class="mt-1 text-2xl font-extrabold text-emerald-600">{{ stats().summary.completedEvents }}</p>
              </div>
              <div class="ev-card p-5">
                <p class="text-xs font-medium text-slate-500">Saved Events</p>
                <p class="mt-1 text-2xl font-extrabold text-rose-600">{{ stats().summary.savedEvents }}</p>
              </div>
            </div>

            <div class="ev-card mt-6 p-6 no-print">
              <h3 class="text-base font-bold text-slate-900">Recent Bookings</h3>
              <div class="mt-4 divide-y divide-slate-100">
                @for (b of stats().recentBookings; track b._id) {
                  <div class="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                    <div>
                      <p class="font-semibold text-slate-900">{{ b.event?.title }}</p>
                      <p class="text-xs text-slate-500">
                        Ref: {{ b.bookingReference }} &bull; {{ b.ticketTypeName }} &times; {{ b.quantity }}
                      </p>
                    </div>
                    <span class="ev-badge bg-indigo-50 text-indigo-700 capitalize">{{ b.status }}</span>
                  </div>
                }
                @if (stats().recentBookings.length === 0) {
                  <p class="py-4 text-sm text-slate-500">No bookings yet. Explore upcoming events!</p>
                }
              </div>
            </div>
          }

          <!-- MY REGISTRATIONS -->
          @if (activeTab() === 'registrations') {
            <div class="ev-card overflow-hidden no-print">
              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead class="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th class="px-5 py-3.5">Event</th>
                      <th class="px-5 py-3.5">Date</th>
                      <th class="px-5 py-3.5">Booking Ref</th>
                      <th class="px-5 py-3.5">Ticket</th>
                      <th class="px-5 py-3.5">Status</th>
                      <th class="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    @for (r of registrations(); track r._id) {
                      <tr>
                        <td class="px-5 py-3.5 font-semibold text-slate-900">{{ r.event?.title }}</td>
                        <td class="px-5 py-3.5 text-slate-600">{{ r.event?.eventDate | date: 'MMM d, y' }}</td>
                        <td class="px-5 py-3.5 font-mono text-xs text-indigo-600">{{ r.bookingReference }}</td>
                        <td class="px-5 py-3.5">{{ r.ticketTypeName }} &times; {{ r.quantity }}</td>
                        <td class="px-5 py-3.5">
                          <span class="ev-badge" [ngClass]="r.status === 'confirmed' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'">
                            {{ r.status }}
                          </span>
                        </td>
                        <td class="px-5 py-3.5 text-right space-x-3">
                          <button (click)="setTab('tickets')" class="text-xs font-semibold text-indigo-600 hover:underline">View Ticket</button>
                          @if (r.status === 'confirmed') {
                            <button (click)="cancelRegistration(r._id)" class="text-xs font-semibold text-rose-600 hover:underline">Cancel</button>
                          }
                          @if (r.status === 'confirmed' && r.event?.status === 'completed') {
                            <button (click)="openFeedback(r.event._id)" class="text-xs font-semibold text-amber-600 hover:underline">Feedback</button>
                          }
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Feedback Modal -->
            @if (feedbackEventId()) {
              <div class="ev-card mt-6 max-w-lg p-6">
                <h3 class="text-base font-bold text-slate-900">Submit Event Feedback</h3>
                <div class="mt-4 grid grid-cols-3 gap-3">
                  <div>
                    <label class="text-xs font-semibold text-slate-700">Overall (1-5)</label>
                    <input type="number" [(ngModel)]="fbForm.overallRating" min="1" max="5" class="ev-input mt-1" />
                  </div>
                  <div>
                    <label class="text-xs font-semibold text-slate-700">Organization</label>
                    <input type="number" [(ngModel)]="fbForm.organizationRating" min="1" max="5" class="ev-input mt-1" />
                  </div>
                  <div>
                    <label class="text-xs font-semibold text-slate-700">Venue</label>
                    <input type="number" [(ngModel)]="fbForm.venueRating" min="1" max="5" class="ev-input mt-1" />
                  </div>
                </div>
                <div class="mt-3">
                  <label class="text-xs font-semibold text-slate-700">Comments</label>
                  <textarea [(ngModel)]="fbForm.comments" rows="3" class="ev-input mt-1" placeholder="Share your experience..."></textarea>
                </div>
                <div class="mt-4 flex gap-2">
                  <button (click)="submitFeedback()" class="ev-btn-primary">Submit Feedback</button>
                  <button (click)="feedbackEventId.set(null)" class="ev-btn-secondary">Close</button>
                </div>
              </div>
            }
          }

          <!-- MY TICKETS -->
          @if (activeTab() === 'tickets') {
            <div class="grid gap-6 md:grid-cols-2">
              @for (t of tickets(); track t._id) {
                <div class="ev-card overflow-hidden">
                  <div class="flex flex-col sm:flex-row">
                    <div class="flex-1 p-5">
                      <div class="flex items-center justify-between">
                        <span class="ev-badge bg-indigo-50 text-indigo-700">{{ t.ticketTypeName }}</span>
                        <span class="ev-badge" [ngClass]="t.status === 'valid' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'">
                          {{ t.status | uppercase }}
                        </span>
                      </div>
                      <h3 class="mt-3 text-base font-bold text-slate-900">{{ t.event?.title }}</h3>
                      <p class="mt-1 text-xs text-slate-500">
                        {{ t.event?.eventDate | date: 'EEE, MMM d, y' }} &bull; {{ t.event?.startTime }}
                      </p>
                      <p class="mt-1 text-xs text-slate-500">{{ t.event?.venueName }}, {{ t.event?.city }}</p>

                      <div class="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs">
                        <p><span class="text-slate-400">Attendee:</span> <strong>{{ t.holderName }}</strong></p>
                        <p><span class="text-slate-400">Ticket ID:</span> <strong class="font-mono">{{ t.ticketCode }}</strong></p>
                        <p><span class="text-slate-400">Booking Ref:</span> <strong class="font-mono">{{ t.registration?.bookingReference }}</strong></p>
                      </div>

                      <div class="mt-4 flex gap-2 no-print">
                        <button (click)="printTicket()" class="ev-btn-secondary !py-1.5 !text-xs">
                          <lucide-icon name="download" class="h-3.5 w-3.5"></lucide-icon>
                          <span>Download / Print</span>
                        </button>
                      </div>
                    </div>

                    @if (t.qrDataUrl) {
                      <div class="flex flex-col items-center justify-center border-t border-slate-100 bg-slate-50 p-5 sm:border-l sm:border-t-0">
                        <img [src]="t.qrDataUrl" [alt]="t.ticketCode" class="h-36 w-36 rounded-lg border border-slate-200 bg-white p-1" />
                        <span class="mt-2 font-mono text-[10px] text-slate-500">{{ t.ticketCode }}</span>
                      </div>
                    }
                  </div>
                </div>
              }
              @if (tickets().length === 0) {
                <div class="ev-card col-span-2 p-10 text-center text-sm text-slate-500">
                  You don't have any digital tickets yet.
                </div>
              }
            </div>
          }

          <!-- WISHLIST -->
          @if (activeTab() === 'wishlist') {
            <div class="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              @for (item of wishlist(); track item._id) {
                @if (item.event) {
                  <div class="space-y-2">
                    <app-event-card [event]="item.event"></app-event-card>
                    <button (click)="removeWishlist(item.event._id)" class="ev-btn-secondary w-full !py-1.5 !text-xs text-rose-600">
                      Remove from Wishlist
                    </button>
                  </div>
                }
              }
              @if (wishlist().length === 0) {
                <div class="ev-card col-span-3 p-10 text-center text-sm text-slate-500">
                  Your wishlist is empty. Save events you're interested in!
                </div>
              }
            </div>
          }

          <!-- NOTIFICATIONS -->
          @if (activeTab() === 'notifications') {
            <div class="ev-card p-5">
              <div class="mb-4 flex items-center justify-between">
                <h3 class="text-sm font-bold text-slate-900">Notifications</h3>
                <button (click)="markAllRead()" class="text-xs font-semibold text-indigo-600">Mark all read</button>
              </div>
              <div class="divide-y divide-slate-100">
                @for (n of notifications(); track n._id) {
                  <div class="flex items-start justify-between py-3">
                    <div>
                      <p class="text-sm font-semibold text-slate-900">{{ n.title }}</p>
                      <p class="text-xs text-slate-600">{{ n.message }}</p>
                      <p class="mt-1 text-[11px] text-slate-400">{{ n.createdAt | date: 'medium' }}</p>
                    </div>
                    @if (!n.isRead) {
                      <span class="h-2 w-2 rounded-full bg-indigo-600"></span>
                    }
                  </div>
                }
              </div>
            </div>
          }

          <!-- PROFILE -->
          @if (activeTab() === 'profile') {
            <form (ngSubmit)="saveProfile()" class="ev-card max-w-lg space-y-4 p-6">
              <h3 class="text-base font-bold text-slate-900">Profile Settings</h3>
              <div>
                <label class="text-xs font-semibold text-slate-700">Full Name</label>
                <input type="text" [(ngModel)]="profile.name" name="name" class="ev-input mt-1" />
              </div>
              <div>
                <label class="text-xs font-semibold text-slate-700">Phone</label>
                <input type="text" [(ngModel)]="profile.phone" name="phone" class="ev-input mt-1" />
              </div>
              <button type="submit" class="ev-btn-primary">Save Changes</button>
            </form>
          }
        </main>
      </div>
    </div>
  `,
})
export class ParticipantDashboardComponent implements OnInit {
  activeTab = signal('overview');
  stats = signal<any>(null);
  registrations = signal<Registration[]>([]);
  tickets = signal<TicketItem[]>([]);
  wishlist = signal<Array<{ _id: string; event: EventItem }>>([]);
  notifications = signal<NotificationItem[]>([]);
  feedbackEventId = signal<string | null>(null);

  fbForm = { overallRating: 5, organizationRating: 5, venueRating: 5, comments: '' };
  profile = { name: '', phone: '' };

  navItems = [
    { id: 'overview', label: 'Overview', icon: 'layout-dashboard' },
    { id: 'registrations', label: 'My Registrations', icon: 'ticket' },
    { id: 'tickets', label: 'My Tickets', icon: 'qr-code' },
    { id: 'wishlist', label: 'Wishlist', icon: 'heart' },
    { id: 'notifications', label: 'Notifications', icon: 'bell' },
    { id: 'profile', label: 'Profile', icon: 'user' },
  ];

  constructor(
    private api: ApiService,
    public auth: AuthService,
    private toast: ToastService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    const u = this.auth.currentUser();
    if (u) this.profile = { name: u.name, phone: u.phone || '' };

    this.route.paramMap.subscribe((p) => {
      const tab = p.get('tab');
      if (tab) this.activeTab.set(tab);
    });
    this.loadAll();
  }

  setTab(tab: string) {
    this.activeTab.set(tab);
    this.router.navigate(['/participant', tab]);
  }

  loadAll() {
    this.api.getParticipantAnalytics().subscribe((res) => this.stats.set(res.data));
    this.api.getMyRegistrations().subscribe((res) => this.registrations.set(res.data));
    this.api.getMyTickets().subscribe((res) => this.tickets.set(res.data));
    this.api.getWishlist().subscribe((res) => this.wishlist.set(res.data));
    this.api.getNotifications().subscribe((res) => this.notifications.set(res.data));
  }

  cancelRegistration(id: string) {
    this.api.cancelBooking(id).subscribe({
      next: () => {
        this.toast.success('Registration cancelled.');
        this.loadAll();
      },
      error: (err) => this.toast.error(err.error?.message || 'Cannot cancel.'),
    });
  }

  removeWishlist(eventId: string) {
    this.api.removeFromWishlist(eventId).subscribe(() => {
      this.toast.info('Removed from wishlist.');
      this.loadAll();
    });
  }

  openFeedback(eventId: string) {
    this.feedbackEventId.set(eventId);
  }

  submitFeedback() {
    const evId = this.feedbackEventId();
    if (!evId) return;
    this.api.submitFeedback({ eventId: evId, ...this.fbForm }).subscribe({
      next: () => {
        this.toast.success('Thank you for your feedback!');
        this.feedbackEventId.set(null);
        this.fbForm.comments = '';
      },
      error: (err) => this.toast.error(err.error?.message || 'Feedback failed.'),
    });
  }

  markAllRead() {
    this.api.markAllNotificationsRead().subscribe(() => this.loadAll());
  }

  saveProfile() {
    this.auth.updateProfile(this.profile).subscribe(() => this.toast.success('Profile updated!'));
  }

  printTicket() {
    window.print();
  }
}
