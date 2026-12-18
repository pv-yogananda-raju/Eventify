import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, LucideAngularModule, NavbarComponent],
  template: `
    <app-navbar></app-navbar>

    <main class="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div class="w-full max-w-md space-y-6">
        <div class="text-center">
          <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Welcome back to Eventify</h1>
          <p class="mt-1.5 text-sm text-slate-500">Sign in to manage events, tickets, and analytics</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="ev-card space-y-4 p-6 sm:p-8">
          <div>
            <label class="text-xs font-semibold text-slate-700">Email Address</label>
            <input type="email" formControlName="email" class="ev-input mt-1" placeholder="you@example.com" />
          </div>

          <div>
            <label class="text-xs font-semibold text-slate-700">Password</label>
            <input type="password" formControlName="password" class="ev-input mt-1" placeholder="••••••••" />
          </div>

          @if (errorMsg()) {
            <div class="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
              {{ errorMsg() }}
            </div>
          }

          <button type="submit" [disabled]="form.invalid || loading()" class="ev-btn-primary w-full !py-2.5">
            {{ loading() ? 'Signing in...' : 'Sign In' }}
          </button>

          <p class="text-center text-xs text-slate-500">
            Don't have an account?
            <a routerLink="/register" class="font-semibold text-indigo-600 hover:text-indigo-700">Create one</a>
          </p>
        </form>

        <!-- Academic Demo Quick-Fill -->
        <div class="ev-card p-4">
          <p class="text-xs font-semibold uppercase tracking-wider text-slate-500">Demo Accounts (1-Click Fill)</p>
          <div class="mt-3 grid grid-cols-3 gap-2">
            <button type="button" (click)="fillDemo('admin@eventify.in', 'Admin@123')" class="ev-btn-secondary !px-2 !py-1.5 !text-xs">
              Admin
            </button>
            <button type="button" (click)="fillDemo('aarav@techsummit.in', 'Organizer@123')" class="ev-btn-secondary !px-2 !py-1.5 !text-xs">
              Organizer
            </button>
            <button type="button" (click)="fillDemo('rohit@student.in', 'Participant@123')" class="ev-btn-secondary !px-2 !py-1.5 !text-xs">
              Participant
            </button>
          </div>
        </div>
      </div>
    </main>
  `,
})
export class LoginComponent {
  form;
  loading = signal(false);
  errorMsg = signal('');

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private toast: ToastService
  ) {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]],
    });
  }

  fillDemo(email: string, password: string) {
    this.form.patchValue({ email, password });
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');

    const { email, password } = this.form.getRawValue();
    this.auth.login({ email: email!, password: password! }).subscribe({
      next: (res) => {
        this.toast.success(`Welcome back, ${res.data.user.name}!`);
        this.loading.set(false);
        this.auth.redirectToDashboard();
      },
      error: (err) => {
        this.errorMsg.set(err.error?.message || 'Invalid credentials.');
        this.loading.set(false);
      },
    });
  }
}
