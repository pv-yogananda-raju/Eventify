import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, NavbarComponent],
  template: `
    <app-navbar></app-navbar>

    <main class="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div class="w-full max-w-md space-y-6">
        <div class="text-center">
          <h1 class="text-2xl font-extrabold tracking-tight text-slate-900">Create your Eventify account</h1>
          <p class="mt-1.5 text-sm text-slate-500">Join as a participant or register as an event organizer</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="ev-card space-y-4 p-6 sm:p-8">
          <div>
            <label class="text-xs font-semibold text-slate-700">Account Type</label>
            <div class="mt-1.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                (click)="form.patchValue({ role: 'participant' })"
                class="rounded-lg border py-2 text-xs font-semibold transition"
                [ngClass]="form.value.role === 'participant' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-600'"
              >
                Participant
              </button>
              <button
                type="button"
                (click)="form.patchValue({ role: 'organizer' })"
                class="rounded-lg border py-2 text-xs font-semibold transition"
                [ngClass]="form.value.role === 'organizer' ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-slate-200 text-slate-600'"
              >
                Event Organizer
              </button>
            </div>
          </div>

          <div>
            <label class="text-xs font-semibold text-slate-700">Full Name</label>
            <input type="text" formControlName="name" class="ev-input mt-1" placeholder="Rohit Verma" />
          </div>

          <div>
            <label class="text-xs font-semibold text-slate-700">Email Address</label>
            <input type="email" formControlName="email" class="ev-input mt-1" placeholder="rohit@student.in" />
          </div>

          @if (form.value.role === 'organizer') {
            <div>
              <label class="text-xs font-semibold text-slate-700">Organization / Club Name</label>
              <input type="text" formControlName="organizationName" class="ev-input mt-1" placeholder="TechPulse India" />
            </div>
          }

          <div>
            <label class="text-xs font-semibold text-slate-700">Phone Number (Optional)</label>
            <input type="text" formControlName="phone" class="ev-input mt-1" placeholder="+91 98765 43210" />
          </div>

          <div>
            <label class="text-xs font-semibold text-slate-700">Password (min 6 characters)</label>
            <input type="password" formControlName="password" class="ev-input mt-1" placeholder="••••••••" />
          </div>

          @if (errorMsg()) {
            <div class="rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
              {{ errorMsg() }}
            </div>
          }

          <button type="submit" [disabled]="form.invalid || loading()" class="ev-btn-primary w-full !py-2.5">
            {{ loading() ? 'Creating Account...' : 'Get Started' }}
          </button>

          <p class="text-center text-xs text-slate-500">
            Already have an account?
            <a routerLink="/login" class="font-semibold text-indigo-600 hover:text-indigo-700">Sign in</a>
          </p>
        </form>
      </div>
    </main>
  `,
})
export class RegisterComponent implements OnInit {
  form;
  loading = signal(false);
  errorMsg = signal('');

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private auth: AuthService,
    private toast: ToastService
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['participant' as 'participant' | 'organizer', Validators.required],
      phone: [''],
      organizationName: [''],
    });
  }

  ngOnInit() {
    const role = this.route.snapshot.queryParamMap.get('role');
    if (role === 'organizer') {
      this.form.patchValue({ role: 'organizer' });
    }
  }

  onSubmit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');
    const val = this.form.getRawValue();

    this.auth
      .register({
        name: val.name!,
        email: val.email!,
        password: val.password!,
        role: val.role!,
        phone: val.phone || undefined,
        organizationName: val.organizationName || undefined,
      })
      .subscribe({
        next: () => {
          this.toast.success('Account created successfully!');
          this.loading.set(false);
          this.auth.redirectToDashboard();
        },
        error: (err) => {
          this.errorMsg.set(err.error?.message || 'Registration failed.');
          this.loading.set(false);
        },
      });
  }
}
