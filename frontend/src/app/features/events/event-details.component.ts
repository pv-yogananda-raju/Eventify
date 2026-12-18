import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { EventItem, FeedbackItem, Registration, TicketItem } from '../../core/models/eventify.models';

@Component({
  selector: 'app-event-details',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, LucideAngularModule, NavbarComponent, FooterComponent],
  template: `
    <app-navbar></app-navbar>

    <main class="mx-auto min-h-[75vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      @if (loading()) {
        <div class="ev-card h-96 animate-pulse bg-slate-200/70"></div>
      } @else if (event()) {
        <div class="grid gap-8 lg:grid-cols-3">
          <!-- Left: Event Info -->
          <div class="space-y-6 lg:col-span-2">
            <div class="ev-card overflow-hidden">
              <div class="relative aspect-[16/8] bg-slate-100">
                <img [src]="event()!.bannerUrl" [alt]="event()!.title" class="h-full w-full object-cover" />
                <div class="absolute left-4 top-4 flex gap-2">
                  <span class="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-900 shadow">
                    {{ event()!.category?.name }}
                  </span>
                  <span class="rounded-full bg-indigo-600 px-3 py-1 text-xs font-semibold text-white shadow">
                    {{ event()!.mode | titlecase }}
                  </span>
                </div>
              </div>

              <div class="p-6 sm:p-8">
                <div class="flex flex-wrap items-start justify-between gap-4">
                  <h1 class="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                    {{ event()!.title }}
                  </h1>
                  @if (auth.isLoggedIn()) {
                    <button (click)="toggleWishlist()" class="ev-btn-secondary !py-2">
                      <lucide-icon name="heart" class="h-4 w-4 text-rose-500"></lucide-icon>
                      <span>{{ inWishlist() ? 'Saved' : 'Save' }}</span>
                    </button>
                  }
                </div>

                <div class="mt-5 grid gap-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 sm:grid-cols-2">
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <lucide-icon name="calendar" class="h-4 w-4 text-indigo-600"></lucide-icon>
                    <span>{{ event()!.eventDate | date: 'EEEE, MMMM d, y' }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <lucide-icon name="clock" class="h-4 w-4 text-indigo-600"></lucide-icon>
                    <span>{{ event()!.startTime }} - {{ event()!.endTime }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <lucide-icon name="map-pin" class="h-4 w-4 text-indigo-600"></lucide-icon>
                    <span>{{ event()!.venueName }}, {{ event()!.address }}, {{ event()!.city }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-sm text-slate-700">
                    <lucide-icon name="users" class="h-4 w-4 text-indigo-600"></lucide-icon>
                    <span>Organized by <strong>{{ event()!.organizerName }}</strong></span>
                  </div>
                </div>

                <div class="mt-6">
                  <h2 class="text-lg font-bold text-slate-900">About this Event</h2>
                  <p class="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                    {{ event()!.description }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Feedback Section -->
            <div class="ev-card p-6 sm:p-8">
              <div class="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 class="text-lg font-bold text-slate-900">Attendee Ratings &amp; Feedback</h2>
                  <p class="text-xs text-slate-500">{{ ratings().count }} verified reviews</p>
                </div>
                @if (ratings().count > 0) {
                  <div class="flex items-center gap-2 rounded-xl bg-amber-50 px-3.5 py-2 text-amber-800">
                    <lucide-icon name="star" class="h-4 w-4 fill-amber-500 text-amber-500"></lucide-icon>
                    <span class="text-sm font-bold">{{ ratings().avgOverall | number: '1.1-1' }} / 5.0</span>
                  </div>
                }
              </div>

              @if (feedbacks().length === 0) {
                <p class="mt-4 text-sm text-slate-500">No feedback submitted yet.</p>
              } @else {
                <div class="mt-5 space-y-4">
                  @for (fb of feedbacks(); track fb._id) {
                    <div class="rounded-xl border border-slate-100 bg-slate-50/60 p-4">
                      <div class="flex items-center justify-between">
                        <span class="text-sm font-semibold text-slate-900">{{ fb.participant.name }}</span>
                        <span class="text-xs font-semibold text-amber-600">{{ fb.overallRating }} / 5 ★</span>
                      </div>
                      <p class="mt-1.5 text-sm text-slate-600">{{ fb.comments }}</p>
                    </div>
                  }
                </div>
              }
            </div>
          </div>

          <!-- Right: Ticket Booking Card -->
          <div class="lg:col-span-1">
            <div class="ev-card sticky top-24 p-6">
              <h2 class="text-lg font-bold text-slate-900">Select Tickets</h2>
              <p class="mt-1 text-xs text-slate-500">
                Registration closes {{ event()!.registrationCloseDate | date: 'MMM d, y' }}
              </p>

              @if (bookingConfirmation()) {
                <div class="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
                  <lucide-icon name="check-circle-2" class="mx-auto h-10 w-10 text-emerald-600"></lucide-icon>
                  <h3 class="mt-2 text-base font-bold text-emerald-950">Booking Confirmed!</h3>
                  <p class="mt-1 text-xs text-emerald-800">
                    Reference: <strong>{{ bookingConfirmation()!.registration.bookingReference }}</strong>
                  </p>
                  <p class="mt-1 text-xs text-emerald-700">
                    {{ bookingConfirmation()!.tickets.length }} digital ticket(s) generated.
                  </p>
                  <a routerLink="/participant/tickets" class="ev-btn-primary mt-4 w-full">
                    <lucide-icon name="qr-code" class="h-4 w-4"></lucide-icon>
                    <span>View My QR Tickets</span>
                  </a>
                </div>
              } @else {
                <div class="mt-5 space-y-3">
                  @for (tt of event()!.ticketTypes; track tt._id) {
                    @let left = tt.totalQuantity - tt.soldQuantity;
                    <div
                      (click)="left > 0 && (selectedTicketId = tt._id)"
                      class="cursor-pointer rounded-xl border p-3.5 transition"
                      [ngClass]="{
                        'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-600/20': selectedTicketId === tt._id,
                        'border-slate-200 hover:border-slate-300': selectedTicketId !== tt._id,
                        'opacity-50 cursor-not-allowed': left <= 0
                      }"
                    >
                      <div class="flex items-center justify-between">
                        <span class="text-sm font-bold text-slate-900">{{ tt.name }}</span>
                        <span class="text-sm font-extrabold text-indigo-600">
                          {{ tt.price === 0 ? 'Free' : '₹' + tt.price }}
                        </span>
                      </div>
                      @if (tt.description) {
                        <p class="mt-1 text-xs text-slate-500">{{ tt.description }}</p>
                      }
                      <p class="mt-1.5 text-[11px] font-medium" [class.text-rose-600]="left <= 5" [class.text-slate-500]="left > 5">
                        {{ left > 0 ? left + ' remaining' : 'Sold Out' }}
                      </p>
                    </div>
                  }
                </div>

                @if (selectedTicket) {
                  <div class="mt-5 space-y-3 border-t border-slate-100 pt-5">
                    <div>
                      <label class="text-xs font-semibold text-slate-700">Quantity</label>
                      <input type="number" [(ngModel)]="quantity" min="1" [max]="maxSelectable" class="ev-input mt-1" />
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-slate-700">Attendee Name</label>
                      <input type="text" [(ngModel)]="attendeeName" class="ev-input mt-1" placeholder="Full Name" />
                    </div>
                    <div>
                      <label class="text-xs font-semibold text-slate-700">Attendee Email</label>
                      <input type="email" [(ngModel)]="attendeeEmail" class="ev-input mt-1" placeholder="Email Address" />
                    </div>
                    @if (selectedTicket.price > 0) {
                      <div>
                        <label class="text-xs font-semibold text-slate-700">Simulated Payment Method</label>
                        <select [(ngModel)]="paymentMethod" class="ev-input mt-1">
                          <option value="simulated_upi">Simulated UPI (Instant)</option>
                          <option value="simulated_card">Simulated Credit/Debit Card</option>
                        </select>
                      </div>
                    }

                    <div class="rounded-lg bg-slate-50 p-3 text-sm">
                      <div class="flex justify-between text-slate-600">
                        <span>{{ selectedTicket.name }} &times; {{ quantity }}</span>
                        <span>{{ selectedTicket.price === 0 ? 'Free' : '₹' + (selectedTicket.price * quantity) }}</span>
                      </div>
                      <div class="mt-2 flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                        <span>Total</span>
                        <span>{{ selectedTicket.price === 0 ? 'Free' : '₹' + (selectedTicket.price * quantity) }}</span>
                      </div>
                    </div>

                    <button
                      [disabled]="submitting() || event()!.status !== 'published'"
                      (click)="confirmBooking()"
                      class="ev-btn-primary w-full !py-3"
                    >
                      {{ submitting() ? 'Processing...' : event()!.status !== 'published' ? 'Registration Closed' : 'Register Now' }}
                    </button>
                  </div>
                }
              }
            </div>
          </div>
        </div>
      }
    </main>

    <app-footer></app-footer>
  `,
})
export class EventDetailsComponent implements OnInit {
  event = signal<EventItem | null>(null);
  ratings = signal({ count: 0, avgOverall: 0, avgOrganization: 0, avgVenue: 0 });
  feedbacks = signal<FeedbackItem[]>([]);
  loading = signal(true);
  submitting = signal(false);
  inWishlist = signal(false);
  bookingConfirmation = signal<{ registration: Registration; tickets: TicketItem[] } | null>(null);

  selectedTicketId = '';
  quantity = 1;
  attendeeName = '';
  attendeeEmail = '';
  paymentMethod: 'simulated_upi' | 'simulated_card' | 'free' = 'simulated_upi';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private api: ApiService,
    public auth: AuthService,
    private toast: ToastService
  ) {}

  ngOnInit() {
    const user = this.auth.currentUser();
    if (user) {
      this.attendeeName = user.name;
      this.attendeeEmail = user.email;
    }

    const id = this.route.snapshot.paramMap.get('id')!;
    this.api.getEventById(id).subscribe({
      next: (res) => {
        this.event.set(res.data.event);
        this.ratings.set(res.data.ratings);
        this.feedbacks.set(res.data.feedbacks);
        const firstAvail = res.data.event.ticketTypes.find((t) => t.totalQuantity - t.soldQuantity > 0);
        if (firstAvail) this.selectedTicketId = firstAvail._id;
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Event not found.');
        this.router.navigate(['/events']);
      },
    });
  }

  get selectedTicket() {
    return this.event()?.ticketTypes.find((t) => t._id === this.selectedTicketId);
  }

  get maxSelectable() {
    if (!this.selectedTicket) return 1;
    return Math.min(10, this.selectedTicket.totalQuantity - this.selectedTicket.soldQuantity);
  }

  toggleWishlist() {
    const ev = this.event();
    if (!ev) return;
    if (this.inWishlist()) {
      this.api.removeFromWishlist(ev._id).subscribe(() => {
        this.inWishlist.set(false);
        this.toast.info('Removed from wishlist');
      });
    } else {
      this.api.addToWishlist(ev._id).subscribe({
        next: () => {
          this.inWishlist.set(true);
          this.toast.success('Added to wishlist!');
        },
        error: (err) => this.toast.error(err.error?.message || 'Already in wishlist'),
      });
    }
  }

  confirmBooking() {
    if (!this.auth.isLoggedIn()) {
      this.toast.info('Please log in to register for this event.');
      this.router.navigate(['/login']);
      return;
    }
    const ev = this.event();
    if (!ev || !this.selectedTicket) return;

    this.submitting.set(true);
    this.api
      .createBooking({
        eventId: ev._id,
        ticketTypeId: this.selectedTicket._id,
        quantity: Number(this.quantity),
        attendeeName: this.attendeeName,
        attendeeEmail: this.attendeeEmail,
        paymentMethod: this.selectedTicket.price === 0 ? 'free' : this.paymentMethod,
      })
      .subscribe({
        next: (res) => {
          this.bookingConfirmation.set(res.data);
          this.toast.success('Registration confirmed! Digital ticket generated.');
          this.submitting.set(false);
        },
        error: (err) => {
          this.toast.error(err.error?.message || 'Booking failed.');
          this.submitting.set(false);
        },
      });
  }
}
