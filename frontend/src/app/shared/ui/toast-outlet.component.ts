import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { IconComponent } from './icon.component';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toast-outlet',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toasts" role="status" aria-live="polite">
      @for (toast of toasts.toasts(); track toast.id) {
        <div class="toast" [class]="'toast toast--' + toast.kind">
          <span class="toast__icon">
            <app-icon
              [name]="
                toast.kind === 'error' ? 'alert' : toast.kind === 'success' ? 'check' : 'sparkles'
              "
              [size]="16"
              [stroke]="2.5"
            />
          </span>
          <span class="toast__message">{{ toast.message }}</span>
          <button class="toast__close" (click)="toasts.dismiss(toast.id)" aria-label="Fechar">
            <app-icon name="x" [size]="14" />
          </button>
        </div>
      }
    </div>
  `,
  styles: `
    .toasts {
      position: fixed;
      z-index: 100;
      right: 24px;
      bottom: 24px;
      display: grid;
      gap: 10px;
      width: min(380px, calc(100vw - 32px));
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 12px 12px 14px;
      border: 1px solid var(--border);
      border-radius: var(--radius-md);
      background: var(--surface);
      color: var(--text);
      box-shadow: var(--shadow-lg);
      font-size: var(--fs-sm);
      font-weight: 600;
      animation: toast-in 0.35s var(--ease) both;
    }
    .toast__icon {
      display: grid;
      place-items: center;
      width: 28px;
      height: 28px;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .toast--success .toast__icon {
      background: var(--brand-soft);
      color: var(--brand);
    }
    .toast--error .toast__icon {
      background: var(--danger-soft);
      color: var(--danger);
    }
    .toast--info .toast__icon {
      background: var(--sky-soft);
      color: var(--sky);
    }
    .toast__message {
      flex: 1;
    }
    .toast__close {
      display: grid;
      place-items: center;
      width: 26px;
      height: 26px;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: var(--text-3);
    }
    .toast__close:hover {
      background: var(--surface-3);
      color: var(--text);
    }
    @keyframes toast-in {
      from {
        opacity: 0;
        transform: translateY(12px) scale(0.97);
      }
    }
    @media (max-width: 760px) {
      .toasts {
        right: 16px;
        bottom: calc(88px + env(safe-area-inset-bottom));
      }
    }
  `,
})
export class ToastOutletComponent {
  readonly toasts = inject(ToastService);
}
