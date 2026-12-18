import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { EventCardComponent } from '../../shared/components/event-card/event-card.component';
import { ApiService } from '../../core/services/api.service';
import { Category, EventItem } from '../../core/models/eventify.models';

@Component({
  selector: 'app-explore-events',
  standalone: true,
  imports: [CommonModule, FormsModule, LucideAngularModule, NavbarComponent, FooterComponent, EventCardComponent],
  template: `
    <app-navbar></app-navbar>

    <main class="mx-auto min-h-[75vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div class="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 class="text-3xl font-bold tracking-tight text-slate-900">Explore Events</h1>
          <p class="mt-1 text-sm text-slate-500">Find workshops, hackathons, summits, and live experiences</p>
        </div>
        <span class="text-sm font-medium text-slate-600">{{ total() }} events found</span>
      </div>

      <!-- Search & Filter Bar -->
      <div class="ev-card mt-6 p-5">
        <div class="grid gap-4 md:grid-cols-5">
          <div class="relative md:col-span-2">
            <lucide-icon name="search" class="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400"></lucide-icon>
            <input
              type="text"
              [(ngModel)]="search"
              (keyup.enter)="applyFilters()"
              placeholder="Search by event name, city, or category..."
              class="ev-input !pl-10"
            />
          </div>

          <select [(ngModel)]="category" class="ev-input">
            <option value="">All Categories</option>
            @for (cat of categories(); track cat._id) {
              <option [value]="cat._id">{{ cat.name }}</option>
            }
          </select>

          <select [(ngModel)]="dateFilter" class="ev-input">
            <option value="">Any Date</option>
            <option value="upcoming">Upcoming</option>
            <option value="today">Today</option>
            <option value="this_week">This Week</option>
            <option value="this_month">This Month</option>
            <option value="past">Past / Completed</option>
          </select>

          <select [(ngModel)]="priceType" class="ev-input">
            <option value="">All Prices</option>
            <option value="free">Free Events</option>
            <option value="paid">Paid Events</option>
          </select>
        </div>

        <div class="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <div class="flex items-center gap-2">
            <span class="text-xs font-medium text-slate-500">Sort by:</span>
            <select [(ngModel)]="sort" (change)="applyFilters()" class="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 outline-none">
              <option value="newest">Newest Events</option>
              <option value="upcoming">Upcoming Date</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>

          <div class="flex items-center gap-2.5">
            <button (click)="clearFilters()" class="ev-btn-secondary !py-2 !text-xs">Clear Filters</button>
            <button (click)="applyFilters()" class="ev-btn-primary !py-2 !text-xs">
              <lucide-icon name="filter" class="h-3.5 w-3.5"></lucide-icon>
              <span>Apply Filters</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Results Grid -->
      @if (loading()) {
        <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          @for (i of [1, 2, 3, 4, 5, 6]; track i) {
            <div class="ev-card h-80 animate-pulse bg-slate-200/70"></div>
          }
        </div>
      } @else if (events().length === 0) {
        <div class="ev-card mt-8 p-12 text-center">
          <lucide-icon name="search" class="mx-auto h-10 w-10 text-slate-300"></lucide-icon>
          <h3 class="mt-3 text-base font-semibold text-slate-900">No matching events found</h3>
          <p class="mt-1 text-sm text-slate-500">Try adjusting your search keywords or clearing filters.</p>
          <button (click)="clearFilters()" class="ev-btn-secondary mt-5">Reset Filters</button>
        </div>
      } @else {
        <div class="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          @for (ev of events(); track ev._id) {
            <app-event-card [event]="ev"></app-event-card>
          }
        </div>

        <!-- Pagination -->
        @if (totalPages() > 1) {
          <div class="mt-10 flex items-center justify-center gap-2">
            <button
              [disabled]="page() <= 1"
              (click)="goToPage(page() - 1)"
              class="ev-btn-secondary !px-3.5 !py-2 !text-xs"
            >
              Previous
            </button>
            <span class="px-3 text-sm font-medium text-slate-600">
              Page {{ page() }} of {{ totalPages() }}
            </span>
            <button
              [disabled]="page() >= totalPages()"
              (click)="goToPage(page() + 1)"
              class="ev-btn-secondary !px-3.5 !py-2 !text-xs"
            >
              Next
            </button>
          </div>
        }
      }
    </main>

    <app-footer></app-footer>
  `,
})
export class ExploreEventsComponent implements OnInit {
  categories = signal<Category[]>([]);
  events = signal<EventItem[]>([]);
  loading = signal(true);
  total = signal(0);
  page = signal(1);
  totalPages = signal(1);

  search = '';
  category = '';
  dateFilter = '';
  priceType = '';
  sort = 'newest';

  constructor(private api: ApiService, private route: ActivatedRoute) {}

  ngOnInit() {
    this.api.getCategories().subscribe((res) => this.categories.set(res.data));
    this.route.queryParams.subscribe((params) => {
      if (params['category']) this.category = params['category'];
      if (params['sort']) this.sort = params['sort'];
      this.fetchEvents();
    });
  }

  applyFilters() {
    this.page.set(1);
    this.fetchEvents();
  }

  clearFilters() {
    this.search = '';
    this.category = '';
    this.dateFilter = '';
    this.priceType = '';
    this.sort = 'newest';
    this.page.set(1);
    this.fetchEvents();
  }

  goToPage(p: number) {
    this.page.set(p);
    this.fetchEvents();
  }

  fetchEvents() {
    this.loading.set(true);
    this.api
      .getEvents({
        search: this.search,
        category: this.category,
        dateFilter: this.dateFilter,
        priceType: this.priceType,
        sort: this.sort,
        page: this.page(),
        limit: 9,
      })
      .subscribe({
        next: (res) => {
          this.events.set(res.data.events);
          this.total.set(res.data.total);
          this.totalPages.set(res.data.totalPages);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }
}
