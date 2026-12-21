import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IconComponent } from './icon.component';

/** Modal shell: backdrop, card, title and close button. Content is projected. */
@Component({
  selector: 'app-dialog',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown.escape)': 'closed.emit()' },
  template: `
    <div class="backdrop" (click)="closed.emit()">
      <section
        class="dialog"
        role="dialog"
        aria-modal="true"
        [attr.aria-labelledby]="'dialog-title'"
        [class.dialog--danger]="tone() === 'danger'"
        (click)="$event.stopPropagation()"
      >
        <header class="dialog__header">
          @if (tone() === 'danger') {
            <span class="dialog__badge"><app-icon name="trash" [size]="18" /></span>
          }
          <div class="dialog__titles">
            <h2 id="dialog-title">{{ title() }}</h2>
            @if (subtitle()) {
              <p>{{ subtitle() }}</p>
            }
          </div>
          <button class="icon-btn" type="button" (click)="closed.emit()" aria-label="Fechar">
            <app-icon name="x" [size]="18" />
          </button>
        </header>
        <ng-content />
      </section>
    </div>
  `,
  styles: `
    .backdrop {
      position: fixed;
      inset: 0;
      z-index: 90;
      display: grid;
      place-items: center;
      padding: 20px;
      background: rgb(17 19 17 / 0.45);
      backdrop-filter: blur(6px);
      animation: fade 0.2s var(--ease) both;
    }
    .dialog {
      width: min(460px, 100%);
      padding: 24px;
      border: 1px solid var(--border);
      border-radius: var(--radius-xl);
      background: var(--surface);
      box-shadow: var(--shadow-lg);
      animation: pop 0.28s var(--ease) both;
    }
    .dialog__header {
      display: flex;
      align-items: flex-start;
      gap: 14px;
      margin-bottom: 20px;
    }
    .dialog__titles {
      flex: 1;
      display: grid;
      gap: 4px;
    }
    h2 {
      font-size: var(--fs-xl);
    }
    p {
      color: var(--text-2);
      font-size: var(--fs-sm);
    }
    .dialog__badge {
      display: grid;
      place-items: center;
      width: 40px;
      height: 40px;
      border-radius: var(--radius-md);
      background: var(--danger-soft);
      color: var(--danger);
      flex-shrink: 0;
    }
    @keyframes fade {
      from {
        opacity: 0;
      }
    }
    @keyframes pop {
      from {
        opacity: 0;
        transform: translateY(10px) scale(0.97);
      }
    }
  `,
})
export class DialogComponent {
  readonly title = input.required<string>();
  readonly subtitle = input('');
  readonly tone = input<'default' | 'danger'>('default');
  readonly closed = output<void>();
}
