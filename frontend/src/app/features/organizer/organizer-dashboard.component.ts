import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ChartCardComponent } from '../../shared/components/chart-card/chart-card.component';
import { Category, EventItem, Registration } from '../../core/models/eventify.models';

@Component({
  selector: 'app-organizer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LucideAngularModule, ChartCardComponent],
  template: `
    <div class="flex min-h-screen bg-slate-50">
      <!-- Sidebar -->
      <aside class="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div class="flex h-16 items-center gap-2.5 border-b border-slate-200 px-6">
          <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <lucide-icon name="sparkles" class="h-4 w-4"></lucide-icon>
          </div>
          <span class="text-lg font-bold text-slate-900">Organizer Hub</span>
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
        </nav>

        <div class="border-t border-slate-200 p-4">
          <a routerLink="/" class="mb-2 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-50">
            <lucide-icon name="globe" class="h-4 w-4"></lucide-icon>
            <span>Public Website</span>
          </a>
          <button (click)="auth.logout()" class="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50">
            <lucide-icon name="log-out" class="h-4 w-4"></lucide-icon>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <div class="flex flex-1 flex-col">
        <header class="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <h1 class="text-lg font-bold capitalize text-slate-900">{{ activeTab().replace('-', ' ') }}</h1>
          <div class="flex items-center gap-3">
            <select [ngModel]="activeTab()" (ngModelChange)="setTab($event)" class="ev-input !w-auto !py-1.5 text-xs lg:hidden">
              @for (item of navItems; track item.id) {
                <option [value]="item.id">{{ item.label }}</option>
              }
            </select>
            <button (click)="startCreateEvent()" class="ev-btn-primary !py-1.5 !text-xs">
              <lucide-icon name="plus" class="h-3.5 w-3.5"></lucide-icon>
              <span>New Event</span>
            </button>
          </div>
        </header>

        <main class="flex-1 p-6">
          <!-- OVERVIEW -->
          @if (activeTab() === 'overview' && stats()) {
            <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <div class="ev-card p-4">
                <p class="text-xs font-medium text-slate-500">Total Events</p>
                <p class="mt-1 text-2xl font-extrabold text-slate-900">{{ stats().summary.totalEvents }}</p>
              </div>
              <div class="ev-card p-4">
                <p class="text-xs font-medium text-slate-500">Published</p>
                <p class="mt-1 text-2xl font-extrabold text-indigo-600">{{ stats().summary.publishedEvents }}</p>
              </div>
              <div class="ev-card p-4">
                <p class="text-xs font-medium text-slate-500">Upcoming</p>
                <p class="mt-1 text-2xl font-extrabold text-emerald-600">{{ stats().summary.upcomingEvents }}</p>
              </div>
              <div class="ev-card p-4">
                <p class="text-xs font-medium text-slate-500">Registrations</p>
                <p class="mt-1 text-2xl font-extrabold text-slate-900">{{ stats().summary.totalRegistrations }}</p>
              </div>
              <div class="ev-card p-4">
                <p class="text-xs font-medium text-slate-500">Remaining Tickets</p>
                <p class="mt-1 text-2xl font-extrabold text-amber-600">{{ stats().summary.remainingTickets }}</p>
              </div>
            </div>

            <div class="mt-6 grid gap-6 lg:grid-cols-2">
              <app-chart-card
                title="Registrations Over Time"
                type="line"
                [labels]="regTimeLabels"
                [datasets]="regTimeDatasets"
              ></app-chart-card>
              <app-chart-card
                title="Ticket Category Breakdown"
                type="doughnut"
                [labels]="tierLabels"
                [datasets]="tierDatasets"
              ></app-chart-card>
            </div>

            <div class="ev-card mt-6 p-5">
              <h3 class="text-sm font-bold text-slate-900">Recent Registrations</h3>
              <div class="mt-3 divide-y divide-slate-100">
                @for (r of stats().recentRegistrations; track r._id) {
                  <div class="flex items-center justify-between py-2.5 text-sm">
                    <div>
                      <p class="font-semibold text-slate-900">{{ r.attendeeName }}</p>
                      <p class="text-xs text-slate-500">{{ r.event?.title }} &bull; {{ r.ticketTypeName }} &times; {{ r.quantity }}</p>
                    </div>
                    <span class="font-mono text-xs font-semibold text-indigo-600">{{ r.bookingReference }}</span>
                  </div>
                }
              </div>
            </div>
          }

          <!-- MY EVENTS -->
          @if (activeTab() === 'my-events') {
            <div class="ev-card overflow-hidden">
              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead class="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th class="px-5 py-3.5">Event Name</th>
                      <th class="px-5 py-3.5">Date</th>
                      <th class="px-5 py-3.5">Category</th>
                      <th class="px-5 py-3.5">Capacity</th>
                      <th class="px-5 py-3.5">Status</th>
                      <th class="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    @for (ev of myEvents(); track ev._id) {
                      <tr>
                        <td class="px-5 py-3.5 font-semibold text-slate-900">
                          {{ ev.title }}
                          @if (ev.rejectionReason) {
                            <p class="mt-0.5 text-xs font-normal text-rose-600">Rejected: {{ ev.rejectionReason }}</p>
                          }
                        </td>
                        <td class="px-5 py-3.5 text-slate-600">{{ ev.eventDate | date: 'MMM d, y' }}</td>
                        <td class="px-5 py-3.5">{{ ev.category?.name }}</td>
                        <td class="px-5 py-3.5">{{ getSold(ev) }} / {{ ev.capacity }}</td>
                        <td class="px-5 py-3.5">
                          <span class="ev-badge bg-slate-100 text-slate-700 capitalize">{{ ev.status.replace('_', ' ') }}</span>
                        </td>
                        <td class="px-5 py-3.5 text-right space-x-2">
                          <a [routerLink]="['/events', ev._id]" class="text-xs font-semibold text-indigo-600 hover:underline">View</a>
                          <button (click)="editEvent(ev)" class="text-xs font-semibold text-slate-700 hover:underline">Edit</button>
                          @if (ev.status === 'draft' || ev.status === 'rejected') {
                            <button (click)="submitForApproval(ev._id)" class="text-xs font-semibold text-emerald-600 hover:underline">Submit</button>
                          }
                          @if (ev.status === 'draft') {
                            <button (click)="deleteDraft(ev._id)" class="text-xs font-semibold text-rose-600 hover:underline">Delete</button>
                          }
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          }

          <!-- CREATE / EDIT EVENT -->
          @if (activeTab() === 'create-event') {
            <form (ngSubmit)="saveEvent('draft')" class="mx-auto max-w-4xl space-y-6">
              <div class="ev-card p-6 space-y-4">
                <h2 class="text-base font-bold text-slate-900">1. Basic Information</h2>
                <div class="grid gap-4 sm:grid-cols-2">
                  <div class="sm:col-span-2">
                    <label class="text-xs font-semibold text-slate-700">Event Name</label>
                    <input type="text" [(ngModel)]="eventForm.title" name="title" required class="ev-input mt-1" placeholder="e.g. Bengaluru Cloud Native Day" />
                  </div>
                  <div>
                    <label class="text-xs font-semibold text-slate-700">Category</label>
                    <select [(ngModel)]="eventForm.category" name="category" required class="ev-input mt-1">
                      @for (c of categories(); track c._id) {
                        <option [value]="c._id">{{ c.name }}</option>
                      }
                    </select>
                  </div>
                  <div>
                    <label class="text-xs font-semibold text-slate-700">Organizer Name</label>
                    <input type="text" [(ngModel)]="eventForm.organizerName" name="organizerName" required class="ev-input mt-1" />
                  </div>
                  <div class="sm:col-span-2">
                    <label class="text-xs font-semibold text-slate-700">Banner Image URL</label>
                    <input type="url" [(ngModel)]="eventForm.bannerUrl" name="bannerUrl" required class="ev-input mt-1" />
                  </div>
                  <div class="sm:col-span-2">
                    <label class="text-xs font-semibold text-slate-700">Description</label>
                    <textarea [(ngModel)]="eventForm.description" name="description" rows="4" required class="ev-input mt-1"></textarea>
                  </div>
                </div>
              </div>

              <div class="ev-card p-6 space-y-4">
                <h2 class="text-base font-bold text-slate-900">2. Date &amp; Time</h2>
                <div class="grid gap-4 sm:grid-cols-4">
                  <div>
                    <label class="text-xs font-semibold text-slate-700">Event Date</label>
                    <input type="date" [(ngModel)]="eventForm.eventDate" name="eventDate" required class="ev-input mt-1" />
                  </div>
                  <div>
                    <label class="text-xs font-semibold text-slate-700">Start Time</label>
                    <input type="time" [(ngModel)]="eventForm.startTime" name="startTime" required class="ev-input mt-1" />
                  </div>
                  <div>
                    <label class="text-xs font-semibold text-slate-700">End Time</label>
                    <input type="time" [(ngModel)]="eventForm.endTime" name="endTime" required class="ev-input mt-1" />
                  </div>
                  <div>
                    <label class="text-xs font-semibold text-slate-700">Reg. Close Date</label>
                    <input type="date" [(ngModel)]="eventForm.registrationCloseDate" name="registrationCloseDate" required class="ev-input mt-1" />
                  </div>
                </div>
              </div>

              <div class="ev-card p-6 space-y-4">
                <h2 class="text-base font-bold text-slate-900">3. Location &amp; Capacity</h2>
                <div class="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label class="text-xs font-semibold text-slate-700">Mode</label>
                    <select [(ngModel)]="eventForm.mode" name="mode" class="ev-input mt-1">
                      <option value="offline">Offline</option>
                      <option value="online">Online</option>
                      <option value="hybrid">Hybrid</option>
                    </select>
                  </div>
                  <div>
                    <label class="text-xs font-semibold text-slate-700">Venue Name</label>
                    <input type="text" [(ngModel)]="eventForm.venueName" name="venueName" required class="ev-input mt-1" />
                  </div>
                  <div>
                    <label class="text-xs font-semibold text-slate-700">City</label>
                    <input type="text" [(ngModel)]="eventForm.city" name="city" required class="ev-input mt-1" />
                  </div>
                  <div class="sm:col-span-2">
                    <label class="text-xs font-semibold text-slate-700">Address</label>
                    <input type="text" [(ngModel)]="eventForm.address" name="address" required class="ev-input mt-1" />
                  </div>
                  <div>
                    <label class="text-xs font-semibold text-slate-700">Max Capacity</label>
                    <input type="number" [(ngModel)]="eventForm.capacity" name="capacity" min="1" required class="ev-input mt-1" />
                  </div>
                </div>
              </div>

              <div class="ev-card p-6 space-y-4">
                <div class="flex items-center justify-between">
                  <h2 class="text-base font-bold text-slate-900">4. Ticket Categories</h2>
                  <button type="button" (click)="addTicketTier()" class="ev-btn-secondary !py-1.5 !text-xs">
                    + Add Ticket Tier
                  </button>
                </div>

                @for (tt of eventForm.ticketTypes; track $index) {
                  <div class="grid gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-4">
                    <div>
                      <label class="text-xs font-semibold text-slate-700">Ticket Name</label>
                      <input type="text" [(ngModel)]="tt.name" [name]="'ttName' + $index" class="ev-input mt-1" placeholder="General / VIP / Free" />
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-slate-700">Price (₹)</label>
                      <input type="number" [(ngModel)]="tt.price" [name]="'ttPrice' + $index" min="0" class="ev-input mt-1" />
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-slate-700">Quantity</label>
                      <input type="number" [(ngModel)]="tt.totalQuantity" [name]="'ttQty' + $index" min="1" class="ev-input mt-1" />
                    </div>
                    <div class="flex items-end gap-2">
                      <div class="flex-1">
                        <label class="text-xs font-semibold text-slate-700">Description</label>
                        <input type="text" [(ngModel)]="tt.description" [name]="'ttDesc' + $index" class="ev-input mt-1" />
                      </div>
                      @if (eventForm.ticketTypes.length > 1) {
                        <button type="button" (click)="removeTicketTier($index)" class="rounded-lg p-2.5 text-rose-600 hover:bg-rose-50">
                          <lucide-icon name="trash-2" class="h-4 w-4"></lucide-icon>
                        </button>
                      }
                    </div>
                  </div>
                }
              </div>

              <div class="flex flex-wrap justify-end gap-3">
                <button type="submit" class="ev-btn-secondary">Save as Draft</button>
                <button type="button" (click)="saveEvent('pending_approval')" class="ev-btn-primary">
                  Submit for Admin Approval
                </button>
              </div>
            </form>
          }

          <!-- REGISTRATIONS & ATTENDEES -->
          @if (activeTab() === 'registrations' || activeTab() === 'attendees') {
            <div class="mb-4 flex items-center justify-between">
              <p class="text-sm text-slate-600">{{ registrations().length }} total bookings across your events</p>
              <button (click)="downloadCsv()" class="ev-btn-primary">
                <lucide-icon name="download" class="h-4 w-4"></lucide-icon>
                <span>Download Participant List (CSV)</span>
              </button>
            </div>
            <div class="ev-card overflow-hidden">
              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead class="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th class="px-5 py-3.5">Booking Ref</th>
                      <th class="px-5 py-3.5">Attendee</th>
                      <th class="px-5 py-3.5">Event</th>
                      <th class="px-5 py-3.5">Tier &amp; Qty</th>
                      <th class="px-5 py-3.5">Amount</th>
                      <th class="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    @for (r of registrations(); track r._id) {
                      <tr>
                        <td class="px-5 py-3.5 font-mono text-xs font-semibold text-indigo-600">{{ r.bookingReference }}</td>
                        <td class="px-5 py-3.5">
                          <p class="font-semibold text-slate-900">{{ r.attendeeName }}</p>
                          <p class="text-xs text-slate-500">{{ r.attendeeEmail }}</p>
                        </td>
                        <td class="px-5 py-3.5">{{ r.event?.title }}</td>
                        <td class="px-5 py-3.5">{{ r.ticketTypeName }} &times; {{ r.quantity }}</td>
                        <td class="px-5 py-3.5 font-semibold">{{ r.totalAmount === 0 ? 'Free' : '₹' + r.totalAmount }}</td>
                        <td class="px-5 py-3.5 capitalize">{{ r.status }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          }

          <!-- QR CHECK-IN -->
          @if (activeTab() === 'check-in') {
            <div class="grid gap-6 lg:grid-cols-2">
              <div class="ev-card p-6 space-y-4">
                <div class="flex items-center gap-3">
                  <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <lucide-icon name="qr-code" class="h-5 w-5"></lucide-icon>
                  </div>
                  <div>
                    <h2 class="text-base font-bold text-slate-900">QR Ticket Verification &amp; Check-In</h2>
                    <p class="text-xs text-slate-500">Verify signed QR tokens or Ticket IDs against MongoDB</p>
                  </div>
                </div>

                <div>
                  <label class="text-xs font-semibold text-slate-700">Select Event (Optional Filter)</label>
                  <select [(ngModel)]="checkInEventId" (change)="loadAttendance()" class="ev-input mt-1">
                    <option value="">Any of my events</option>
                    @for (ev of myEvents(); track ev._id) {
                      <option [value]="ev._id">{{ ev.title }}</option>
                    }
                  </select>
                </div>

                <div>
                  <label class="text-xs font-semibold text-slate-700">Scanned QR Token</label>
                  <input type="text" [(ngModel)]="qrTokenInput" class="ev-input mt-1 font-mono text-xs" placeholder="Paste scanned QR payload..." />
                </div>

                <div class="text-center text-xs font-semibold uppercase text-slate-400">OR</div>

                <div>
                  <label class="text-xs font-semibold text-slate-700">Manual Ticket Code</label>
                  <input type="text" [(ngModel)]="ticketCodeInput" class="ev-input mt-1 font-mono uppercase" placeholder="e.g. TKT-A1B2C3D4" />
                </div>

                <button (click)="performCheckIn()" class="ev-btn-primary w-full !py-3">
                  Verify &amp; Mark Attendance
                </button>

                @if (checkInResult()) {
                  <div
                    class="rounded-xl border p-4 text-sm"
                    [ngClass]="checkInResult()!.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'"
                  >
                    <p class="font-bold">{{ checkInResult()!.message }}</p>
                    @if (checkInResult()!.ticket) {
                      <p class="mt-1 text-xs">
                        {{ checkInResult()!.ticket.holderName }} &bull; {{ checkInResult()!.ticket.ticketTypeName }} ({{ checkInResult()!.ticket.ticketCode }})
                      </p>
                    }
                  </div>
                }
              </div>

              <div class="ev-card p-6">
                <h3 class="text-base font-bold text-slate-900">Checked-In Attendees</h3>
                @if (!checkInEventId) {
                  <p class="mt-3 text-sm text-slate-500">Select an event on the left to view its live attendance log.</p>
                } @else {
                  <div class="mt-4 divide-y divide-slate-100">
                    @for (a of attendanceList(); track a._id) {
                      <div class="flex items-center justify-between py-2.5 text-sm">
                        <div>
                          <p class="font-semibold text-slate-900">{{ a.ticket?.holderName || a.participant?.name }}</p>
                          <p class="font-mono text-xs text-slate-500">{{ a.ticket?.ticketCode }}</p>
                        </div>
                        <span class="ev-badge bg-emerald-50 text-emerald-700">{{ a.checkedInAt | date: 'shortTime' }}</span>
                      </div>
                    }
                    @if (attendanceList().length === 0) {
                      <p class="py-4 text-xs text-slate-500">No attendees checked in yet.</p>
                    }
                  </div>
                }
              </div>
            </div>
          }

          <!-- ANALYTICS -->
          @if (activeTab() === 'analytics' && stats()) {
            <div class="grid gap-4 sm:grid-cols-4">
              <div class="ev-card p-4">
                <p class="text-xs text-slate-500">Confirmed Bookings</p>
                <p class="mt-1 text-2xl font-extrabold text-emerald-600">{{ stats().summary.confirmedBookings }}</p>
              </div>
              <div class="ev-card p-4">
                <p class="text-xs text-slate-500">Cancelled Bookings</p>
                <p class="mt-1 text-2xl font-extrabold text-rose-600">{{ stats().summary.cancelledBookings }}</p>
              </div>
              <div class="ev-card p-4">
                <p class="text-xs text-slate-500">Checked-In</p>
                <p class="mt-1 text-2xl font-extrabold text-indigo-600">{{ stats().summary.checkedInCount }}</p>
              </div>
              <div class="ev-card p-4">
                <p class="text-xs text-slate-500">Attendance Rate</p>
                <p class="mt-1 text-2xl font-extrabold text-slate-900">{{ stats().summary.attendancePercentage }}%</p>
              </div>
            </div>

            <div class="mt-6 grid gap-6 lg:grid-cols-2">
              <app-chart-card title="Registrations Over Time" type="line" [labels]="regTimeLabels" [datasets]="regTimeDatasets"></app-chart-card>
              <app-chart-card title="Ticket Tiers Sold" type="bar" [labels]="tierLabels" [datasets]="tierDatasets"></app-chart-card>
            </div>
          }

          <!-- PROFILE -->
          @if (activeTab() === 'profile') {
            <form (ngSubmit)="saveProfile()" class="ev-card max-w-lg space-y-4 p-6">
              <h3 class="text-base font-bold text-slate-900">Organizer Profile</h3>
              <div>
                <label class="text-xs font-semibold text-slate-700">Name</label>
                <input type="text" [(ngModel)]="profile.name" name="name" class="ev-input mt-1" />
              </div>
              <div>
                <label class="text-xs font-semibold text-slate-700">Organization Name</label>
                <input type="text" [(ngModel)]="profile.organizationName" name="orgName" class="ev-input mt-1" />
              </div>
              <div>
                <label class="text-xs font-semibold text-slate-700">Bio</label>
                <textarea [(ngModel)]="profile.bio" name="bio" rows="3" class="ev-input mt-1"></textarea>
              </div>
              <button type="submit" class="ev-btn-primary">Update Profile</button>
            </form>
          }
        </main>
      </div>
    </div>
  `,
})
export class OrganizerDashboardComponent implements OnInit {
  activeTab = signal('overview');
  stats = signal<any>(null);
  myEvents = signal<EventItem[]>([]);
  categories = signal<Category[]>([]);
  registrations = signal<Registration[]>([]);
  attendanceList = signal<any[]>([]);

  editingEventId: string | null = null;
  eventForm: any = this.emptyEventForm();

  checkInEventId = '';
  qrTokenInput = '';
  ticketCodeInput = '';
  checkInResult = signal<{ ok: boolean; message: string; ticket?: any } | null>(null);

  profile = { name: '', organizationName: '', bio: '' };

  regTimeLabels: string[] = [];
  regTimeDatasets: any[] = [];
  tierLabels: string[] = [];
  tierDatasets: any[] = [];

  navItems = [
    { id: 'overview', label: 'Overview', icon: 'layout-dashboard' },
    { id: 'my-events', label: 'My Events', icon: 'calendar' },
    { id: 'create-event', label: 'Create Event', icon: 'plus' },
    { id: 'registrations', label: 'Registrations', icon: 'ticket' },
    { id: 'attendees', label: 'Attendees', icon: 'users' },
    { id: 'check-in', label: 'QR Check-In', icon: 'qr-code' },
    { id: 'analytics', label: 'Analytics', icon: 'bar-chart-3' },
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
    if (u) {
      this.profile = { name: u.name, organizationName: u.organizationName || '', bio: u.bio || '' };
      this.eventForm.organizerName = u.organizationName || u.name;
    }

    this.route.paramMap.subscribe((p) => {
      const tab = p.get('tab');
      if (tab) this.activeTab.set(tab);
    });
    this.loadAll();
  }

  emptyEventForm() {
    return {
      title: '',
      description: '',
      category: '',
      organizerName: this.auth.currentUser()?.organizationName || this.auth.currentUser()?.name || '',
      bannerUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80',
      eventDate: '',
      startTime: '09:30',
      endTime: '17:30',
      registrationCloseDate: '',
      venueName: '',
      address: '',
      city: 'Bengaluru',
      mode: 'offline',
      capacity: 100,
      ticketTypes: [{ name: 'General', price: 0, totalQuantity: 100, description: 'Standard admission' }],
    };
  }

  setTab(tab: string) {
    this.activeTab.set(tab);
    this.router.navigate(['/organizer', tab]);
  }

  loadAll() {
    this.api.getCategories().subscribe((res) => {
      this.categories.set(res.data);
      if (!this.eventForm.category && res.data.length > 0) {
        this.eventForm.category = res.data[0]._id;
      }
    });
    this.api.getMyOrganizerEvents().subscribe((res) => this.myEvents.set(res.data));
    this.api.getOrganizerRegistrations().subscribe((res) => this.registrations.set(res.data));
    this.api.getOrganizerAnalytics().subscribe((res) => {
      this.stats.set(res.data);
      const time = res.data.charts.registrationsOverTime || [];
      this.regTimeLabels = time.map((t: any) => t._id);
      this.regTimeDatasets = [{ label: 'Tickets', data: time.map((t: any) => t.count), borderColor: '#4F46E5', tension: 0.3 }];

      const tiers = res.data.charts.ticketCategoryBreakdown || [];
      this.tierLabels = tiers.map((t: any) => t._id);
      this.tierDatasets = [{ label: 'Sold', data: tiers.map((t: any) => t.count), backgroundColor: ['#4F46E5', '#10B981', '#F59E0B', '#EC4899'] }];
    });
  }

  getSold(ev: EventItem): number {
    return ev.ticketTypes.reduce((s, t) => s + t.soldQuantity, 0);
  }

  startCreateEvent() {
    this.editingEventId = null;
    this.eventForm = this.emptyEventForm();
    if (this.categories().length > 0) this.eventForm.category = this.categories()[0]._id;
    this.setTab('create-event');
  }

  editEvent(ev: EventItem) {
    this.editingEventId = ev._id;
    this.eventForm = {
      title: ev.title,
      description: ev.description,
      category: ev.category?._id || ev.category,
      organizerName: ev.organizerName,
      bannerUrl: ev.bannerUrl,
      eventDate: ev.eventDate.slice(0, 10),
      startTime: ev.startTime,
      endTime: ev.endTime,
      registrationCloseDate: ev.registrationCloseDate.slice(0, 10),
      venueName: ev.venueName,
      address: ev.address,
      city: ev.city,
      mode: ev.mode,
      capacity: ev.capacity,
      ticketTypes: ev.ticketTypes.map((t) => ({
        name: t.name,
        price: t.price,
        totalQuantity: t.totalQuantity,
        description: t.description || '',
      })),
    };
    this.setTab('create-event');
  }

  addTicketTier() {
    this.eventForm.ticketTypes.push({ name: 'VIP', price: 999, totalQuantity: 20, description: '' });
  }

  removeTicketTier(idx: number) {
    this.eventForm.ticketTypes.splice(idx, 1);
  }

  saveEvent(status: 'draft' | 'pending_approval') {
    const payload = { ...this.eventForm, capacity: Number(this.eventForm.capacity), status };
    const req$ = this.editingEventId
      ? this.api.updateEvent(this.editingEventId, payload)
      : this.api.createEvent(payload);

    req$.subscribe({
      next: () => {
        this.toast.success(
          status === 'pending_approval' ? 'Event submitted for admin approval!' : 'Event saved as draft.'
        );
        this.editingEventId = null;
        this.loadAll();
        this.setTab('my-events');
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to save event.'),
    });
  }

  submitForApproval(id: string) {
    this.api.submitEvent(id).subscribe({
      next: () => {
        this.toast.success('Event submitted for approval!');
        this.loadAll();
      },
      error: (err) => this.toast.error(err.error?.message || 'Submission failed.'),
    });
  }

  deleteDraft(id: string) {
    this.api.deleteEvent(id).subscribe({
      next: () => {
        this.toast.success('Draft deleted.');
        this.loadAll();
      },
      error: (err) => this.toast.error(err.error?.message || 'Cannot delete event.'),
    });
  }

  performCheckIn() {
    this.checkInResult.set(null);
    this.api
      .checkInTicket({
        qrToken: this.qrTokenInput || undefined,
        ticketCode: this.ticketCodeInput || undefined,
        eventId: this.checkInEventId || undefined,
      })
      .subscribe({
        next: (res) => {
          this.checkInResult.set({ ok: true, message: res.data.message, ticket: res.data.ticket });
          this.toast.success('Attendee checked in!');
          this.qrTokenInput = '';
          this.ticketCodeInput = '';
          this.loadAttendance();
        },
        error: (err) => {
          const msg = err.error?.message || 'Invalid ticket.';
          this.checkInResult.set({ ok: false, message: msg });
          this.toast.error(msg);
        },
      });
  }

  loadAttendance() {
    if (!this.checkInEventId) {
      this.attendanceList.set([]);
      return;
    }
    this.api.getEventAttendance(this.checkInEventId).subscribe((res) => this.attendanceList.set(res.data));
  }

  downloadCsv() {
    this.api.exportParticipantsCsv().subscribe((csv) => {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'organizer-participants.csv';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  saveProfile() {
    this.auth.updateProfile(this.profile).subscribe(() => this.toast.success('Profile updated!'));
  }
}
