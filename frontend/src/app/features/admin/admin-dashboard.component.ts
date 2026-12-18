import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { ApiService } from '../../core/services/api.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ChartCardComponent } from '../../shared/components/chart-card/chart-card.component';
import { Category, EventItem, Registration, User } from '../../core/models/eventify.models';

@Component({
  selector: 'app-admin-dashboard',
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
          <span class="text-lg font-bold text-slate-900">Eventify Admin</span>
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

      <!-- Main Area -->
      <div class="flex flex-1 flex-col">
        <header class="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-6">
          <div class="flex items-center gap-3">
            <h1 class="text-lg font-bold capitalize text-slate-900">{{ activeTab() }}</h1>
          </div>
          <div class="flex items-center gap-3">
            <select [ngModel]="activeTab()" (ngModelChange)="setTab($event)" class="ev-input !w-auto !py-1.5 text-xs lg:hidden">
              @for (item of navItems; track item.id) {
                <option [value]="item.id">{{ item.label }}</option>
              }
            </select>
            <span class="text-xs font-medium text-slate-500">{{ auth.currentUser()?.name }}</span>
            <button (click)="auth.logout()" class="text-xs font-semibold text-rose-600 lg:hidden">Logout</button>
          </div>
        </header>

        <main class="flex-1 p-6">
          <!-- OVERVIEW -->
          @if (activeTab() === 'overview' && stats()) {
            <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <div class="ev-card p-4">
                <p class="text-xs font-medium text-slate-500">Total Users</p>
                <p class="mt-1 text-2xl font-extrabold text-slate-900">{{ stats().summary.totalUsers }}</p>
              </div>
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
                <p class="text-xs font-medium text-slate-500">Pending Approvals</p>
                <p class="mt-1 text-2xl font-extrabold text-amber-600">{{ stats().summary.pendingApprovals }}</p>
              </div>
              <div class="ev-card p-4">
                <p class="text-xs font-medium text-slate-500">Registrations</p>
                <p class="mt-1 text-2xl font-extrabold text-slate-900">{{ stats().summary.totalRegistrations }}</p>
              </div>
            </div>

            <div class="mt-6 grid gap-6 lg:grid-cols-2">
              <app-chart-card
                title="Events by Category"
                type="doughnut"
                [labels]="catLabels"
                [datasets]="catDatasets"
              ></app-chart-card>
              <app-chart-card
                title="Monthly Event Creation"
                type="bar"
                [labels]="monthLabels"
                [datasets]="monthEventDatasets"
              ></app-chart-card>
              <app-chart-card
                title="User Registration Trends"
                type="line"
                [labels]="userMonthLabels"
                [datasets]="userMonthDatasets"
              ></app-chart-card>
              <app-chart-card
                title="Monthly Ticket Registrations"
                type="bar"
                [labels]="regMonthLabels"
                [datasets]="regMonthDatasets"
              ></app-chart-card>
            </div>

            <div class="mt-6 grid gap-6 lg:grid-cols-2">
              <div class="ev-card p-5">
                <h3 class="text-sm font-bold text-slate-900">Recently Registered Users</h3>
                <div class="mt-3 divide-y divide-slate-100">
                  @for (u of stats().recentActivity.recentUsers; track u._id) {
                    <div class="flex items-center justify-between py-2.5 text-sm">
                      <div>
                        <p class="font-semibold text-slate-900">{{ u.name }}</p>
                        <p class="text-xs text-slate-500">{{ u.email }}</p>
                      </div>
                      <span class="ev-badge bg-slate-100 text-slate-700 capitalize">{{ u.role }}</span>
                    </div>
                  }
                </div>
              </div>

              <div class="ev-card p-5">
                <h3 class="text-sm font-bold text-slate-900">Recently Submitted Events</h3>
                <div class="mt-3 divide-y divide-slate-100">
                  @for (ev of stats().recentActivity.recentSubmittedEvents; track ev._id) {
                    <div class="flex items-center justify-between py-2.5 text-sm">
                      <div>
                        <p class="font-semibold text-slate-900">{{ ev.title }}</p>
                        <p class="text-xs text-slate-500">{{ ev.organizerName }} &bull; {{ ev.city }}</p>
                      </div>
                      <button (click)="setTab('approvals')" class="text-xs font-semibold text-indigo-600">Review &rarr;</button>
                    </div>
                  }
                  @if (stats().recentActivity.recentSubmittedEvents.length === 0) {
                    <p class="py-4 text-xs text-slate-500">No pending submissions.</p>
                  }
                </div>
              </div>
            </div>
          }

          <!-- USERS -->
          @if (activeTab() === 'users') {
            <div class="ev-card overflow-hidden">
              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead class="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th class="px-5 py-3.5">Name</th>
                      <th class="px-5 py-3.5">Email</th>
                      <th class="px-5 py-3.5">Role</th>
                      <th class="px-5 py-3.5">Status</th>
                      <th class="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    @for (u of users(); track u._id) {
                      <tr class="hover:bg-slate-50/70">
                        <td class="px-5 py-3.5 font-semibold text-slate-900">{{ u.name }}</td>
                        <td class="px-5 py-3.5 text-slate-600">{{ u.email }}</td>
                        <td class="px-5 py-3.5 capitalize">{{ u.role }}</td>
                        <td class="px-5 py-3.5">
                          <span class="ev-badge" [ngClass]="u.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'">
                            {{ u.status }}
                          </span>
                        </td>
                        <td class="px-5 py-3.5 text-right space-x-2">
                          <button (click)="toggleUserStatus(u)" class="text-xs font-semibold text-indigo-600 hover:underline">
                            {{ u.status === 'active' ? 'Suspend' : 'Activate' }}
                          </button>
                          <button (click)="deleteUser(u._id!)" class="text-xs font-semibold text-rose-600 hover:underline">
                            Delete
                          </button>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          }

          <!-- APPROVALS -->
          @if (activeTab() === 'approvals') {
            <div class="space-y-4">
              @for (ev of pendingEvents; track ev._id) {
                <div class="ev-card p-6">
                  <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                      <span class="ev-badge bg-amber-50 text-amber-700">Pending Approval</span>
                      <h3 class="mt-2 text-lg font-bold text-slate-900">{{ ev.title }}</h3>
                      <p class="mt-1 text-xs text-slate-500">
                        By {{ ev.organizerName }} &bull; {{ ev.city }} &bull; {{ ev.eventDate | date: 'mediumDate' }}
                      </p>
                      <p class="mt-2 text-sm text-slate-600">{{ ev.description }}</p>
                    </div>
                    <div class="flex shrink-0 flex-col gap-2 sm:items-end">
                      <button (click)="approveEvent(ev._id)" class="ev-btn-primary !bg-emerald-600 hover:!bg-emerald-700">
                        Approve &amp; Publish
                      </button>
                      <div class="flex items-center gap-2">
                        <input
                          type="text"
                          [(ngModel)]="rejectReasons[ev._id]"
                          placeholder="Rejection reason..."
                          class="ev-input !w-48 !py-1.5 !text-xs"
                        />
                        <button (click)="rejectEvent(ev._id)" class="ev-btn-secondary !py-1.5 !text-xs text-rose-600">
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              }
              @if (pendingEvents.length === 0) {
                <div class="ev-card p-10 text-center text-sm text-slate-500">
                  All submitted events have been reviewed.
                </div>
              }
            </div>
          }

          <!-- ALL EVENTS -->
          @if (activeTab() === 'events') {
            <div class="ev-card overflow-hidden">
              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead class="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th class="px-5 py-3.5">Event</th>
                      <th class="px-5 py-3.5">Organizer</th>
                      <th class="px-5 py-3.5">Date</th>
                      <th class="px-5 py-3.5">Status</th>
                      <th class="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    @for (ev of allEvents(); track ev._id) {
                      <tr class="hover:bg-slate-50/70">
                        <td class="px-5 py-3.5 font-semibold text-slate-900">{{ ev.title }}</td>
                        <td class="px-5 py-3.5 text-slate-600">{{ ev.organizerName }}</td>
                        <td class="px-5 py-3.5 text-slate-600">{{ ev.eventDate | date: 'MMM d, y' }}</td>
                        <td class="px-5 py-3.5">
                          <span class="ev-badge bg-slate-100 text-slate-700 capitalize">{{ ev.status.replace('_', ' ') }}</span>
                        </td>
                        <td class="px-5 py-3.5 text-right space-x-3">
                          <a [routerLink]="['/events', ev._id]" class="text-xs font-semibold text-indigo-600 hover:underline">View</a>
                          <button (click)="deleteEvent(ev._id)" class="text-xs font-semibold text-rose-600 hover:underline">Delete</button>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          }

          <!-- CATEGORIES -->
          @if (activeTab() === 'categories') {
            <div class="grid gap-6 lg:grid-cols-3">
              <form (ngSubmit)="createCategory()" class="ev-card space-y-4 p-5 h-fit">
                <h3 class="text-sm font-bold text-slate-900">Add New Category</h3>
                <div>
                  <label class="text-xs font-semibold text-slate-700">Name</label>
                  <input type="text" [(ngModel)]="newCat.name" name="catName" required class="ev-input mt-1" placeholder="e.g. Robotics" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-slate-700">Color Hex</label>
                  <input type="color" [(ngModel)]="newCat.color" name="catColor" class="mt-1 h-10 w-full cursor-pointer rounded-lg border border-slate-200" />
                </div>
                <div>
                  <label class="text-xs font-semibold text-slate-700">Description</label>
                  <input type="text" [(ngModel)]="newCat.description" name="catDesc" class="ev-input mt-1" placeholder="Short description" />
                </div>
                <button type="submit" class="ev-btn-primary w-full">Create Category</button>
              </form>

              <div class="ev-card overflow-hidden lg:col-span-2">
                <table class="w-full text-left text-sm">
                  <thead class="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th class="px-5 py-3.5">Category</th>
                      <th class="px-5 py-3.5">Slug</th>
                      <th class="px-5 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    @for (c of categories(); track c._id) {
                      <tr>
                        <td class="px-5 py-3.5 font-semibold text-slate-900">
                          <span class="mr-2 inline-block h-2.5 w-2.5 rounded-full" [style.background-color]="c.color"></span>
                          {{ c.name }}
                        </td>
                        <td class="px-5 py-3.5 text-slate-500">{{ c.slug }}</td>
                        <td class="px-5 py-3.5 text-right">
                          <button (click)="deleteCategory(c._id)" class="text-xs font-semibold text-rose-600 hover:underline">Delete</button>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          }

          <!-- REGISTRATIONS & REPORTS -->
          @if (activeTab() === 'registrations' || activeTab() === 'reports') {
            <div class="mb-4 flex items-center justify-between">
              <p class="text-sm text-slate-600">Showing latest {{ registrations().length }} platform registrations</p>
              <button (click)="downloadCsv()" class="ev-btn-primary">
                <lucide-icon name="download" class="h-4 w-4"></lucide-icon>
                <span>Export CSV Report</span>
              </button>
            </div>
            <div class="ev-card overflow-hidden">
              <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                  <thead class="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500">
                    <tr>
                      <th class="px-5 py-3.5">Ref</th>
                      <th class="px-5 py-3.5">Participant</th>
                      <th class="px-5 py-3.5">Event</th>
                      <th class="px-5 py-3.5">Ticket</th>
                      <th class="px-5 py-3.5">Amount</th>
                      <th class="px-5 py-3.5">Status</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-100">
                    @for (r of registrations(); track r._id) {
                      <tr>
                        <td class="px-5 py-3.5 font-mono text-xs font-semibold text-indigo-600">{{ r.bookingReference }}</td>
                        <td class="px-5 py-3.5">{{ r.attendeeName }}</td>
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

          <!-- SETTINGS -->
          @if (activeTab() === 'settings') {
            <div class="ev-card max-w-xl p-6">
              <h3 class="text-base font-bold text-slate-900">Platform Settings</h3>
              <p class="mt-2 text-sm text-slate-600">
                Administrator account: <strong>{{ auth.currentUser()?.email }}</strong>
              </p>
              <p class="mt-1 text-xs text-slate-500">
                All event approvals, JWT authentication, and atomic ticket reservations are active.
              </p>
            </div>
          }
        </main>
      </div>
    </div>
  `,
})
export class AdminDashboardComponent implements OnInit {
  activeTab = signal('overview');
  stats = signal<any>(null);
  users = signal<User[]>([]);
  allEvents = signal<EventItem[]>([]);
  categories = signal<Category[]>([]);
  registrations = signal<Registration[]>([]);

  rejectReasons: Record<string, string> = {};
  newCat = { name: '', color: '#4F46E5', description: '' };

  catLabels: string[] = [];
  catDatasets: any[] = [];
  monthLabels: string[] = [];
  monthEventDatasets: any[] = [];
  userMonthLabels: string[] = [];
  userMonthDatasets: any[] = [];
  regMonthLabels: string[] = [];
  regMonthDatasets: any[] = [];

  navItems = [
    { id: 'overview', label: 'Overview', icon: 'layout-dashboard' },
    { id: 'users', label: 'Users', icon: 'users' },
    { id: 'events', label: 'Events', icon: 'calendar' },
    { id: 'approvals', label: 'Event Approvals', icon: 'shield-check' },
    { id: 'categories', label: 'Categories', icon: 'filter' },
    { id: 'registrations', label: 'Registrations', icon: 'ticket' },
    { id: 'reports', label: 'Reports', icon: 'bar-chart-3' },
    { id: 'settings', label: 'Settings', icon: 'wrench' },
  ];

  constructor(
    private api: ApiService,
    public auth: AuthService,
    private toast: ToastService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe((p) => {
      const tab = p.get('tab');
      if (tab) this.activeTab.set(tab);
    });
    this.loadAll();
  }

  setTab(tab: string) {
    this.activeTab.set(tab);
    this.router.navigate(['/admin', tab]);
  }

  get pendingEvents() {
    return this.allEvents().filter((e) => e.status === 'pending_approval');
  }

  loadAll() {
    this.api.getAdminAnalytics().subscribe((res) => {
      this.stats.set(res.data);
      const cats = res.data.charts.eventsByCategory || [];
      this.catLabels = cats.map((c: any) => c._id);
      this.catDatasets = [
        { data: cats.map((c: any) => c.count), backgroundColor: cats.map((c: any) => c.color || '#4F46E5') },
      ];

      const mEv = res.data.charts.monthlyEvents || [];
      this.monthLabels = mEv.map((m: any) => `${m._id.month}/${m._id.year}`);
      this.monthEventDatasets = [{ label: 'Events', data: mEv.map((m: any) => m.count), backgroundColor: '#4F46E5' }];

      const mUsr = res.data.charts.monthlyUsers || [];
      this.userMonthLabels = mUsr.map((m: any) => `${m._id.month}/${m._id.year}`);
      this.userMonthDatasets = [
        { label: 'New Users', data: mUsr.map((m: any) => m.count), borderColor: '#10B981', tension: 0.3 },
      ];

      const mReg = res.data.charts.monthlyRegistrations || [];
      this.regMonthLabels = mReg.map((m: any) => `${m._id.month}/${m._id.year}`);
      this.regMonthDatasets = [
        { label: 'Registrations', data: mReg.map((m: any) => m.count), backgroundColor: '#6366F1' },
      ];
    });
    this.api.getAdminUsers().subscribe((res) => this.users.set(res.data));
    this.api.getAdminEvents().subscribe((res) => this.allEvents.set(res.data));
    this.api.getCategories(true).subscribe((res) => this.categories.set(res.data));
    this.api.getAdminRegistrations().subscribe((res) => this.registrations.set(res.data));
  }

  toggleUserStatus(u: User) {
    const nextStatus = u.status === 'active' ? 'suspended' : 'active';
    this.api.updateAdminUser(u._id!, { status: nextStatus }).subscribe(() => {
      this.toast.success(`User ${nextStatus}.`);
      this.loadAll();
    });
  }

  deleteUser(id: string) {
    this.api.deleteAdminUser(id).subscribe({
      next: () => {
        this.toast.success('User deleted.');
        this.loadAll();
      },
      error: (err) => this.toast.error(err.error?.message || 'Cannot delete user.'),
    });
  }

  approveEvent(id: string) {
    this.api.approveEvent(id).subscribe(() => {
      this.toast.success('Event approved & published!');
      this.loadAll();
    });
  }

  rejectEvent(id: string) {
    const reason = this.rejectReasons[id];
    if (!reason || reason.trim().length < 5) {
      this.toast.error('Please enter a rejection reason (min 5 characters).');
      return;
    }
    this.api.rejectEvent(id, reason).subscribe(() => {
      this.toast.info('Event rejected with feedback.');
      this.loadAll();
    });
  }

  deleteEvent(id: string) {
    this.api.deleteEvent(id).subscribe(() => {
      this.toast.success('Event deleted.');
      this.loadAll();
    });
  }

  createCategory() {
    if (!this.newCat.name.trim()) return;
    this.api.createCategory(this.newCat).subscribe({
      next: () => {
        this.toast.success('Category created.');
        this.newCat = { name: '', color: '#4F46E5', description: '' };
        this.loadAll();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to create category.'),
    });
  }

  deleteCategory(id: string) {
    this.api.deleteCategory(id).subscribe(() => {
      this.toast.success('Category removed.');
      this.loadAll();
    });
  }

  downloadCsv() {
    this.api.exportParticipantsCsv().subscribe((csv) => {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'eventify-all-registrations.csv';
      a.click();
      URL.revokeObjectURL(url);
    });
  }
}
