import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { PwaService } from '../../core/services/pwa.service';
import { IconComponent } from './icon.component';

/** Offline notice and "new version" prompt, shown above everything else. */
@Component({
  selector: 'app-pwa-banner',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!pwa.online()) {
      <div class="banner banner--offline" role="status">
        <app-icon name="wifi-off" [size]="16" />
        <span>Você está offline. Os check-ins voltam a funcionar quando a conexão voltar.</span>
      </div>
    } @else if (pwa.updateReady()) {
      <div class="banner banner--update" role="status">
        <app-icon name="sparkles" [size]="16" />
        <span>Nova versão do Habitflow disponível.</span>
        <button class="banner__action" type="button" (click)="pwa.applyUpdate()">Atualizar</button>
        <button
          class="banner__close"
          type="button"
          (click)="pwa.dismissUpdate()"
          aria-label="Depois"
        >
          <app-icon name="x" [size]="14" />
        </button>
      </div>
    }
  `,
  styles: `
    .banner {
      position: fixed;
      z-index: 95;
      top: calc(12px + env(safe-area-inset-top));
      left: 50%;
      display: flex;
      align-items: center;
      gap: 10px;
      max-width: calc(100vw - 24px);
      padding: 8px 10px 8px 14px;
      border-radius: var(--radius-full);
      box-shadow: var(--shadow-lg);
      font-size: var(--fs-sm);
      font-weight: 600;
      transform: translateX(-50%);
      animation: drop 0.35s var(--ease) both;
    }
    .banner--offline {
      padding-right: 16px;
      background: var(--text);
      color: var(--surface);
    }
    .banner--update {
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
    }
    .banner--update app-icon {
      color: var(--brand);
    }
    .banner__action {
      height: 30px;
      padding: 0 14px;
      border: 0;
      border-radius: var(--radius-full);
      background: var(--brand);
      color: #fff;
      font-size: var(--fs-xs);
      font-weight: 700;
    }
    :host-context([data-theme='dark']) .banner__action {
      color: #0b1f15;
    }
    .banner__close {
      display: grid;
      place-items: center;
      width: 26px;
      height: 26px;
      border: 0;
      border-radius: 50%;
      background: transparent;
      color: var(--text-3);
    }
    .banner__close:hover {
      background: var(--surface-3);
    }
    @keyframes drop {
      from {
        opacity: 0;
        transform: translate(-50%, -12px);
      }
    }
  `,
})
export class PwaBannerComponent {
  readonly pwa = inject(PwaService);
}
