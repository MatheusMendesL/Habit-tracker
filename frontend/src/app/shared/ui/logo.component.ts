import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="mark" [class.mark--inverse]="inverse()">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="3"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <path d="M6 12.5 10 16.5 18 7.5" />
      </svg>
    </span>
    @if (!compact()) {
      <span class="word">Habit<em>flow</em></span>
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 10px;
    }
    .mark {
      display: grid;
      place-items: center;
      width: 34px;
      height: 34px;
      border-radius: 11px;
      background: var(--brand);
      color: #fff;
      box-shadow:
        inset 0 -2px 0 rgb(0 0 0 / 0.15),
        0 4px 12px -4px var(--brand);
    }
    :host-context([data-theme='dark']) .mark {
      color: #0b1f15;
    }
    .mark svg {
      width: 18px;
      height: 18px;
    }
    .mark--inverse + .word {
      color: #f4f2ec;
    }
    .mark--inverse + .word em {
      color: #9fe0bd;
    }
    .mark--inverse {
      background: #f4f2ec;
      color: #215e43 !important;
      box-shadow: none;
    }
    .word {
      font-family: var(--font-display);
      font-size: 1.35rem;
      font-weight: 600;
      letter-spacing: -0.03em;
    }
    .word em {
      font-style: italic;
      font-weight: 500;
      color: var(--brand);
    }
  `,
})
export class LogoComponent {
  readonly compact = input(false);
  readonly inverse = input(false);
}
