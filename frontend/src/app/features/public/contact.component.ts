import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { NavbarComponent } from '../../shared/components/navbar/navbar.component';
import { FooterComponent } from '../../shared/components/footer/footer.component';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [FormsModule, LucideAngularModule, NavbarComponent, FooterComponent],
  template: `
    <app-navbar></app-navbar>
    <main class="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div class="grid gap-10 md:grid-cols-2">
        <div>
          <h1 class="text-3xl font-extrabold tracking-tight text-slate-900">Contact Us</h1>
          <p class="mt-3 text-sm leading-relaxed text-slate-600">
            Have questions about organizing an event, academic evaluation, or platform support? Reach out to the Eventify team.
          </p>
          <div class="mt-8 space-y-4 text-sm text-slate-700">
            <div class="flex items-center gap-3">
              <lucide-icon name="mail" class="h-5 w-5 text-indigo-600"></lucide-icon>
              <span>hello&#64;eventify.in</span>
            </div>
            <div class="flex items-center gap-3">
              <lucide-icon name="phone" class="h-5 w-5 text-indigo-600"></lucide-icon>
              <span>+91 80 4123 9000</span>
            </div>
            <div class="flex items-center gap-3">
              <lucide-icon name="map-pin" class="h-5 w-5 text-indigo-600"></lucide-icon>
              <span>Department of CSE, Bengaluru, Karnataka</span>
            </div>
          </div>
        </div>

        <form (ngSubmit)="submit()" class="ev-card space-y-4 p-6">
          <div>
            <label class="text-xs font-semibold text-slate-700">Your Name</label>
            <input type="text" [(ngModel)]="name" name="name" required class="ev-input mt-1" placeholder="Rohit Verma" />
          </div>
          <div>
            <label class="text-xs font-semibold text-slate-700">Email Address</label>
            <input type="email" [(ngModel)]="email" name="email" required class="ev-input mt-1" placeholder="you@example.com" />
          </div>
          <div>
            <label class="text-xs font-semibold text-slate-700">Message</label>
            <textarea [(ngModel)]="message" name="message" rows="4" required class="ev-input mt-1" placeholder="How can we help?"></textarea>
          </div>
          <button type="submit" class="ev-btn-primary w-full">Send Message</button>
          @if (sent()) {
            <p class="text-center text-xs font-medium text-emerald-600">Thank you! Your message has been received.</p>
          }
        </form>
      </div>
    </main>
    <app-footer></app-footer>
  `,
})
export class ContactComponent {
  name = '';
  email = '';
  message = '';
  sent = signal(false);

  constructor(private toast: ToastService) {}

  submit() {
    if (!this.name || !this.email || !this.message) return;
    this.sent.set(true);
    this.toast.success('Message sent! We will get back to you shortly.');
    this.name = '';
    this.email = '';
    this.message = '';
  }
}
