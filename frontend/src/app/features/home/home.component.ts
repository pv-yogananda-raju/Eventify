import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { EventCardComponent } from '../../shared/components/event-card/event-card.component';
import { ApiService } from '../../core/services/api.service';
import { Category, EventItem } from '../../core/models/eventify.models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    LucideAngularModule,
    NavbarComponent,
    FooterComponent,
    EventCardComponent,
  ],
  template: `
    <app-navbar></app-navbar>

    <!-- Hero Section -->
    <section class="relative overflow-hidden border-b border-slate-200/70 bg-white">
      <div class="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div class="mx-auto max-w-3xl text-center">
          <span class="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
            <lucide-icon name="sparkles" class="h-3.5 w-3.5"></lucide-icon>
            Smart Event Management &amp; Digital Ticketing
          </span>
          <h1 class="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Discover Events. Make Connections. Create Experiences.
          </h1>
          <p class="mt-6 text-lg leading-relaxed text-slate-600">
            Eventify brings together tech conferences, hackathons, workshops, and cultural festivals across India—with instant digital tickets, QR code check-in, and real-time analytics.
          </p>
          <div class="mt-9 flex flex-wrap items-center justify-center gap-4">
            <a routerLink="/events" class="ev-btn-primary !px-6 !py-3 !text-base">
              <span>Explore Events</span>
              <lucide-icon name="arrow-right" class="h-4 w-4"></lucide-icon>
            </a>
            <a routerLink="/register" [queryParams]="{ role: 'organizer' }" class="ev-btn-secondary !px-6 !py-3 !text-base">
              Organize an Event
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- Popular Categories -->
    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="flex items-end justify-between">
        <div>
          <h2 class="text-2xl font-bold tracking-tight text-slate-900">Popular Categories</h2>
          <p class="mt-1 text-sm text-slate-500">Browse events tailored to your interests</p>
        </div>
        <a routerLink="/events" class="text-sm font-semibold text-indigo-600 hover:text-indigo-700">View all &rarr;</a>
      </div>

      <div class="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-8">
        @for (cat of categories(); track cat._id) {
          <a
            [routerLink]="['/events']"
            [queryParams]="{ category: cat._id }"
            class="ev-card ev-card-hover flex flex-col items-center justify-center p-4 text-center"
          >
            <div
              class="flex h-11 w-11 items-center justify-center rounded-xl text-white shadow-sm"
              [style.background-color]="cat.color || '#4F46E5'"
            >
              <lucide-icon [name]="toKebabIcon(cat.icon)" class="h-5 w-5"></lucide-icon>
            </div>
            <span class="mt-3 text-xs font-semibold text-slate-800">{{ cat.name }}</span>
          </a>
        }
      </div>
    </section>

    <!-- Featured Events -->
    <section class="border-y border-slate-200/70 bg-slate-50/70 py-14">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="flex items-end justify-between">
          <div>
            <h2 class="text-2xl font-bold tracking-tight text-slate-900">Featured Events</h2>
            <p class="mt-1 text-sm text-slate-500">Handpicked flagship experiences happening soon</p>
          </div>
          <a routerLink="/events" class="text-sm font-semibold text-indigo-600 hover:text-indigo-700">Explore more &rarr;</a>
        </div>

        @if (loading()) {
          <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            @for (i of [1, 2, 3]; track i) {
              <div class="ev-card h-80 animate-pulse bg-slate-200/70"></div>
            }
          </div>
        } @else {
          <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            @for (ev of featuredEvents(); track ev._id) {
              <app-event-card [event]="ev"></app-event-card>
            }
          </div>
        }
      </div>
    </section>

    <!-- Upcoming Events -->
    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="flex items-end justify-between">
        <div>
          <h2 class="text-2xl font-bold tracking-tight text-slate-900">Upcoming Events</h2>
          <p class="mt-1 text-sm text-slate-500">Live from our MongoDB catalog—reserve your seat today</p>
        </div>
        <a routerLink="/events" [queryParams]="{ sort: 'upcoming' }" class="text-sm font-semibold text-indigo-600 hover:text-indigo-700">See schedule &rarr;</a>
      </div>

      <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        @for (ev of upcomingEvents(); track ev._id) {
          <app-event-card [event]="ev"></app-event-card>
        }
      </div>
    </section>

    <!-- How It Works -->
    <section class="border-t border-slate-200/70 bg-white py-16">
      <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div class="mx-auto max-w-2xl text-center">
          <h2 class="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">How Eventify Works</h2>
          <p class="mt-2 text-sm text-slate-500">From discovery to QR check-in in three effortless steps</p>
        </div>

        <div class="mt-12 grid gap-8 md:grid-cols-3">
          <div class="ev-card p-6">
            <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 font-bold">1</div>
            <h3 class="mt-4 text-base font-bold text-slate-900">Discover an Event</h3>
            <p class="mt-2 text-sm leading-relaxed text-slate-600">
              Search and filter verified conferences, workshops, hackathons, and cultural fests by city, category, or date.
            </p>
          </div>
          <div class="ev-card p-6">
            <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 font-bold">2</div>
            <h3 class="mt-4 text-base font-bold text-slate-900">Register for the Event</h3>
            <p class="mt-2 text-sm leading-relaxed text-slate-600">
              Choose your ticket tier, confirm your booking with atomic seat reservation, and receive your unique digital QR ticket.
            </p>
          </div>
          <div class="ev-card p-6">
            <div class="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 font-bold">3</div>
            <h3 class="mt-4 text-base font-bold text-slate-900">Attend and Enjoy</h3>
            <p class="mt-2 text-sm leading-relaxed text-slate-600">
              Present your QR pass at the venue for instant organizer verification and share event feedback afterward.
            </p>
          </div>
        </div>
      </div>
    </section>

    <app-footer></app-footer>
  `,
})
export class HomeComponent implements OnInit {
  categories = signal<Category[]>([]);
  featuredEvents = signal<EventItem[]>([]);
  upcomingEvents = signal<EventItem[]>([]);
  loading = signal(true);

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.api.getCategories().subscribe((res) => this.categories.set(res.data));
    this.api.getEvents({ featured: true, limit: 3 }).subscribe((res) => {
      this.featuredEvents.set(res.data.events);
      this.loading.set(false);
    });
    this.api.getEvents({ dateFilter: 'upcoming', sort: 'upcoming', limit: 6 }).subscribe((res) => {
      this.upcomingEvents.set(res.data.events);
    });
  }

  toKebabIcon(iconName: string): string {
    if (!iconName) return 'sparkles';
    return iconName
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .toLowerCase();
  }
}
