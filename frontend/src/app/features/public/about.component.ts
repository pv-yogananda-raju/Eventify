import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RouterModule, LucideAngularModule, NavbarComponent, FooterComponent],
  template: `
    <app-navbar></app-navbar>
    <main class="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="text-center">
        <span class="ev-badge bg-indigo-50 text-indigo-700">Academic Engineering Project</span>
        <h1 class="mt-4 text-4xl font-extrabold tracking-tight text-slate-900">About Eventify</h1>
        <p class="mx-auto mt-4 max-w-2xl text-base text-slate-600">
          Eventify is a full-stack Smart Event Management System engineered to streamline event discovery, atomic ticket booking, cryptographic QR attendance verification, and real-time analytics.
        </p>
      </div>

      <div class="mt-12 grid gap-6 md:grid-cols-3">
        <div class="ev-card p-6">
          <lucide-icon name="shield-check" class="h-7 w-7 text-indigo-600"></lucide-icon>
          <h3 class="mt-4 text-base font-bold text-slate-900">Role-Based Access</h3>
          <p class="mt-2 text-sm text-slate-600">Dedicated workflows and guarded routes for Administrators, Event Organizers, and Participants.</p>
        </div>
        <div class="ev-card p-6">
          <lucide-icon name="qr-code" class="h-7 w-7 text-indigo-600"></lucide-icon>
          <h3 class="mt-4 text-base font-bold text-slate-900">Tamper-Proof QR Tickets</h3>
          <p class="mt-2 text-sm text-slate-600">HMAC-SHA256 signed QR tokens verified against MongoDB to prevent forgery and duplicate check-ins.</p>
        </div>
        <div class="ev-card p-6">
          <lucide-icon name="bar-chart-3" class="h-7 w-7 text-indigo-600"></lucide-icon>
          <h3 class="mt-4 text-base font-bold text-slate-900">Live MongoDB Analytics</h3>
          <p class="mt-2 text-sm text-slate-600">Real-time aggregation pipelines powering interactive Chart.js dashboards and CSV exports.</p>
        </div>
      </div>

      <!-- Project Team & Credits -->
      <section class="mt-16 border-t border-slate-200/80 pt-14">
        <div class="text-center">
          <span class="ev-badge bg-indigo-50 text-indigo-700">Project Credits</span>
          <h2 class="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Meet the Team Behind Eventify
          </h2>
          <p class="mx-auto mt-2 max-w-xl text-sm text-slate-500">
            5th Semester Computer Science &amp; Engineering — Academic Project
          </p>
        </div>

        <!-- Student Developers -->
        <div class="mt-10 grid gap-6 sm:grid-cols-2">
          <div class="ev-card ev-card-hover flex items-center gap-4 p-6">
            <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-lg font-bold text-white shadow-sm">
              RS
            </div>
            <div>
              <span class="ev-badge bg-indigo-50 text-indigo-700">Project Developer</span>
              <h3 class="mt-1.5 text-lg font-bold text-slate-900">Rohit B Somaraddi</h3>
              <p class="text-xs text-slate-500">Full-Stack Engineering &bull; Frontend &amp; API Integration</p>
            </div>
          </div>

          <div class="ev-card ev-card-hover flex items-center gap-4 p-6">
            <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-lg font-bold text-white shadow-sm">
              PS
            </div>
            <div>
              <span class="ev-badge bg-violet-50 text-violet-700">Project Developer</span>
              <h3 class="mt-1.5 text-lg font-bold text-slate-900">Preethem S</h3>
              <p class="text-xs text-slate-500">Full-Stack Engineering &bull; Database &amp; System Architecture</p>
            </div>
          </div>
        </div>

        <!-- Project Chief (After Student Names) -->
        <div class="mt-6">
          <div class="relative overflow-hidden rounded-xl border border-indigo-900/40 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 text-white shadow-md sm:p-7">
            <div class="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
              <div class="flex items-center gap-4">
                <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/30 bg-indigo-500/20 text-lg font-extrabold text-indigo-200">
                  YR
                </div>
                <div>
                  <span class="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/15 px-3 py-0.5 text-xs font-semibold text-amber-300">
                    <lucide-icon name="shield-check" class="h-3.5 w-3.5"></lucide-icon>
                    Project Chief
                  </span>
                  <h3 class="mt-1.5 text-xl font-extrabold tracking-tight text-white">P V Yogananda Raju</h3>
                  <p class="text-xs text-slate-300">Chief Architect &amp; Project Lead</p>
                </div>
              </div>
              <div class="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-medium text-indigo-200">
                Eventify Academic Edition
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
    <app-footer></app-footer>
  `,
})
export class AboutComponent {}
