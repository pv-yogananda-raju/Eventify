import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home.component').then((m) => m.HomeComponent),
  },
  {
    path: 'events',
    loadComponent: () =>
      import('./features/events/explore-events.component').then((m) => m.ExploreEventsComponent),
  },
  {
    path: 'events/:id',
    loadComponent: () =>
      import('./features/events/event-details.component').then((m) => m.EventDetailsComponent),
  },
  {
    path: 'about',
    loadComponent: () => import('./features/public/about.component').then((m) => m.AboutComponent),
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./features/public/contact.component').then((m) => m.ContactComponent),
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register.component').then((m) => m.RegisterComponent),
  },
  {
    path: 'admin',
    canActivate: [roleGuard('admin')],
    loadComponent: () =>
      import('./features/admin/admin-dashboard.component').then((m) => m.AdminDashboardComponent),
  },
  {
    path: 'admin/:tab',
    canActivate: [roleGuard('admin')],
    loadComponent: () =>
      import('./features/admin/admin-dashboard.component').then((m) => m.AdminDashboardComponent),
  },
  {
    path: 'organizer',
    canActivate: [roleGuard('organizer', 'admin')],
    loadComponent: () =>
      import('./features/organizer/organizer-dashboard.component').then(
        (m) => m.OrganizerDashboardComponent
      ),
  },
  {
    path: 'organizer/:tab',
    canActivate: [roleGuard('organizer', 'admin')],
    loadComponent: () =>
      import('./features/organizer/organizer-dashboard.component').then(
        (m) => m.OrganizerDashboardComponent
      ),
  },
  {
    path: 'participant',
    canActivate: [roleGuard('participant', 'organizer', 'admin')],
    loadComponent: () =>
      import('./features/participant/participant-dashboard.component').then(
        (m) => m.ParticipantDashboardComponent
      ),
  },
  {
    path: 'participant/:tab',
    canActivate: [roleGuard('participant', 'organizer', 'admin')],
    loadComponent: () =>
      import('./features/participant/participant-dashboard.component').then(
        (m) => m.ParticipantDashboardComponent
      ),
  },
  { path: '**', redirectTo: '' },
];
