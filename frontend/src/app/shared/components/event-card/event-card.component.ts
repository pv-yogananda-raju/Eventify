import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { EventItem } from '../../../core/models/eventify.models';

@Component({
  selector: 'app-event-card',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <article class="ev-card ev-card-hover flex h-full flex-col overflow-hidden">
      <div class="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <img
          [src]="event.bannerUrl"
          [alt]="event.title"
          class="h-full w-full object-cover transition duration-300 hover:scale-105"
          loading="lazy"
        />
        <div class="absolute left-3 top-3 flex items-center gap-2">
          <span
            class="rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-800 shadow-sm backdrop-blur"
          >
            {{ event.category?.name || 'Event' }}
          </span>
          @if (event.mode === 'online' || event.mode === 'hybrid') {
            <span class="rounded-full bg-indigo-600/90 px-2.5 py-1 text-xs font-medium text-white">
              {{ event.mode | titlecase }}
            </span>
          }
        </div>
        <div class="absolute right-3 top-3">
          <span class="rounded-full bg-slate-900/80 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
            {{ minPrice === 0 ? 'Free' : '₹' + minPrice }}
          </span>
        </div>
      </div>

      <div class="flex flex-1 flex-col p-5">
        <div class="flex items-center gap-2 text-xs font-medium text-indigo-600">
          <lucide-icon name="calendar" class="h-3.5 w-3.5"></lucide-icon>
          <span>{{ event.eventDate | date: 'EEE, MMM d, y' }}</span>
          <span class="text-slate-300">&bull;</span>
          <span>{{ event.startTime }}</span>
        </div>

        <h3 class="mt-2 line-clamp-2 text-base font-bold text-slate-900">
          {{ event.title }}
        </h3>

        <div class="mt-2.5 flex items-center gap-1.5 text-xs text-slate-500">
          <lucide-icon name="map-pin" class="h-3.5 w-3.5 shrink-0 text-slate-400"></lucide-icon>
          <span class="truncate">{{ event.venueName }}, {{ event.city }}</span>
        </div>

        <div class="mt-auto flex items-center justify-between border-t border-slate-100 pt-4 mt-4">
          <div class="flex items-center gap-1.5 text-xs text-slate-500">
            <lucide-icon name="ticket" class="h-3.5 w-3.5 text-slate-400"></lucide-icon>
            <span>{{ availableSeats }} seats left</span>
          </div>
          <a
            [routerLink]="['/events', event._id]"
            class="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700"
          >
            <span>View Details</span>
            <lucide-icon name="arrow-right" class="h-3.5 w-3.5"></lucide-icon>
          </a>
        </div>
      </div>
    </article>
  `,
})
export class EventCardComponent {
  @Input({ required: true }) event!: EventItem;

  get minPrice(): number {
    if (this.event.minPrice !== undefined) return this.event.minPrice;
    if (!this.event.ticketTypes?.length) return 0;
    return Math.min(...this.event.ticketTypes.map((t) => t.price));
  }

  get availableSeats(): number {
    if (!this.event.ticketTypes?.length) return this.event.capacity;
    const total = this.event.ticketTypes.reduce((s, t) => s + t.totalQuantity, 0);
    const sold = this.event.ticketTypes.reduce((s, t) => s + t.soldQuantity, 0);
    return Math.max(0, total - sold);
  }
}
