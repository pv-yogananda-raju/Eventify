import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule } from 'lucide-angular';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 no-print">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg transition-all"
          [ngClass]="{
            'border-emerald-200 bg-emerald-50 text-emerald-900': toast.type === 'success',
            'border-rose-200 bg-rose-50 text-rose-900': toast.type === 'error',
            'border-indigo-200 bg-indigo-50 text-indigo-900': toast.type === 'info'
          }"
        >
          <lucide-icon
            [name]="toast.type === 'success' ? 'check-circle-2' : toast.type === 'error' ? 'x-circle' : 'bell'"
            class="h-4 w-4 shrink-0"
          ></lucide-icon>
          <span>{{ toast.text }}</span>
          <button (click)="toastService.dismiss(toast.id)" class="ml-2 opacity-60 hover:opacity-100">
            <lucide-icon name="x" class="h-3.5 w-3.5"></lucide-icon>
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastComponent {
  constructor(public toastService: ToastService) {}
}
