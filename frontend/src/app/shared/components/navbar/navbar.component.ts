import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  template: `
    <header class="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md no-print">
      <div class="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a routerLink="/" class="flex items-center gap-2.5">
          <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <lucide-icon name="sparkles" class="h-5 w-5"></lucide-icon>
          </div>
          <span class="text-xl font-bold tracking-tight text-slate-900">Eventify</span>
        </a>

        <nav class="hidden items-center gap-7 md:flex">
          <a routerLink="/" routerLinkActive="text-indigo-600 font-semibold" [routerLinkActiveOptions]="{ exact: true }" class="text-sm font-medium text-slate-600 transition hover:text-slate-900">Home</a>
          <a routerLink="/events" routerLinkActive="text-indigo-600 font-semibold" class="text-sm font-medium text-slate-600 transition hover:text-slate-900">Explore Events</a>
          <a routerLink="/about" routerLinkActive="text-indigo-600 font-semibold" class="text-sm font-medium text-slate-600 transition hover:text-slate-900">About</a>
          <a routerLink="/contact" routerLinkActive="text-indigo-600 font-semibold" class="text-sm font-medium text-slate-600 transition hover:text-slate-900">Contact</a>
        </nav>

        <div class="hidden items-center gap-3 md:flex">
          @if (auth.isLoggedIn()) {
            <button (click)="auth.redirectToDashboard()" class="ev-btn-secondary !py-2">
              <lucide-icon name="layout-dashboard" class="h-4 w-4 text-indigo-600"></lucide-icon>
              <span>Dashboard</span>
            </button>
            <button (click)="auth.logout()" class="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900">
              <lucide-icon name="log-out" class="h-4 w-4"></lucide-icon>
              <span>Logout</span>
            </button>
          } @else {
            <a routerLink="/login" class="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">Login</a>
            <a routerLink="/register" class="ev-btn-primary !py-2">Get Started</a>
          }
        </div>

        <button (click)="mobileOpen.set(!mobileOpen())" class="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden">
          <lucide-icon [name]="mobileOpen() ? 'x' : 'menu'" class="h-5 w-5"></lucide-icon>
        </button>
      </div>

      @if (mobileOpen()) {
        <div class="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div class="flex flex-col gap-3">
            <a routerLink="/" (click)="mobileOpen.set(false)" class="text-sm font-medium text-slate-700">Home</a>
            <a routerLink="/events" (click)="mobileOpen.set(false)" class="text-sm font-medium text-slate-700">Explore Events</a>
            <a routerLink="/about" (click)="mobileOpen.set(false)" class="text-sm font-medium text-slate-700">About</a>
            <a routerLink="/contact" (click)="mobileOpen.set(false)" class="text-sm font-medium text-slate-700">Contact</a>
            <hr class="border-slate-200" />
            @if (auth.isLoggedIn()) {
              <button (click)="auth.redirectToDashboard(); mobileOpen.set(false)" class="ev-btn-primary w-full">Dashboard</button>
              <button (click)="auth.logout(); mobileOpen.set(false)" class="ev-btn-secondary w-full">Logout</button>
            } @else {
              <a routerLink="/login" (click)="mobileOpen.set(false)" class="ev-btn-secondary w-full">Login</a>
              <a routerLink="/register" (click)="mobileOpen.set(false)" class="ev-btn-primary w-full">Get Started</a>
            }
          </div>
        </div>
      }
    </header>
  `,
})
export class NavbarComponent {
  mobileOpen = signal(false);
  constructor(public auth: AuthService) {}
}
