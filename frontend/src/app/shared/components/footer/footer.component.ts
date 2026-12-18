import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { LucideAngularModule } from 'lucide-angular';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterModule, LucideAngularModule],
  template: `
    <footer class="border-t border-slate-200 bg-white no-print">
      <div class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div class="grid gap-8 md:grid-cols-4">
          <div class="md:col-span-2">
            <div class="flex items-center gap-2.5">
              <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <lucide-icon name="sparkles" class="h-4 w-4"></lucide-icon>
              </div>
              <span class="text-lg font-bold text-slate-900">Eventify</span>
            </div>
            <p class="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
              Smart Event Management System built with Angular, Express, Node.js, and MongoDB.
              Discover curated conferences, hackathons, workshops, and cultural experiences across India.
            </p>
          </div>

          <div>
            <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-900">Platform</h4>
            <ul class="mt-4 space-y-2.5 text-sm text-slate-600">
              <li><a routerLink="/events" class="hover:text-indigo-600">Explore Events</a></li>
              <li><a routerLink="/about" class="hover:text-indigo-600">About Us</a></li>
              <li><a routerLink="/contact" class="hover:text-indigo-600">Contact</a></li>
              <li><a routerLink="/register" class="hover:text-indigo-600">Become an Organizer</a></li>
            </ul>
          </div>

          <div>
            <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-900">Contact</h4>
            <ul class="mt-4 space-y-2.5 text-sm text-slate-600">
              <li class="flex items-center gap-2">
                <lucide-icon name="mail" class="h-4 w-4 text-slate-400"></lucide-icon>
                <span>hello&#64;eventify.in</span>
              </li>
              <li class="flex items-center gap-2">
                <lucide-icon name="phone" class="h-4 w-4 text-slate-400"></lucide-icon>
                <span>+91 80 4123 9000</span>
              </li>
              <li class="flex items-center gap-2">
                <lucide-icon name="map-pin" class="h-4 w-4 text-slate-400"></lucide-icon>
                <span>Bengaluru, Karnataka</span>
              </li>
            </ul>
          </div>
        </div>

        <div class="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            &copy; 2026 Eventify &bull; Built by
            <span class="font-semibold text-slate-700">Rohit B Somaraddi</span> &amp;
            <span class="font-semibold text-slate-700">Preethem S</span>
            &bull; Project Chief:
            <span class="font-semibold text-indigo-600">P V Yogananda Raju</span>
          </p>
          <div class="flex items-center gap-4">
            <a routerLink="/about" class="hover:text-slate-700">Team &amp; Architecture</a>
            <a routerLink="/contact" class="hover:text-slate-700">Support</a>
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {}
