import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-progress-ring',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[style.--size.px]': 'size()' },
  template: `
    <svg [attr.viewBox]="'0 0 ' + size() + ' ' + size()" role="img" [attr.aria-label]="label()">
      <circle
        class="track"
        [attr.cx]="size() / 2"
        [attr.cy]="size() / 2"
        [attr.r]="radius()"
        [attr.stroke-width]="stroke()"
      />
      <circle
        class="bar"
        [attr.cx]="size() / 2"
        [attr.cy]="size() / 2"
        [attr.r]="radius()"
        [attr.stroke-width]="stroke()"
        [attr.stroke-dasharray]="circumference()"
        [attr.stroke-dashoffset]="offset()"
      />
    </svg>
    <div class="center"><ng-content /></div>
  `,
  styles: `
    :host {
      position: relative;
      display: inline-grid;
      place-items: center;
      width: var(--size);
      height: var(--size);
      flex-shrink: 0;
    }
    svg {
      position: absolute;
      inset: 0;
      transform: rotate(-90deg);
    }
    circle {
      fill: none;
    }
    .track {
      stroke: var(--surface-3);
    }
    .bar {
      stroke: var(--brand);
      stroke-linecap: round;
      transition: stroke-dashoffset 0.8s var(--ease);
    }
    .center {
      position: relative;
      display: grid;
      place-items: center;
      text-align: center;
    }
  `,
})
export class ProgressRingComponent {
  /** 0..1 */
  readonly value = input(0);
  readonly size = input(120);
  readonly stroke = input(10);
  readonly label = input('Progresso');

  readonly radius = computed(() => (this.size() - this.stroke()) / 2);
  readonly circumference = computed(() => 2 * Math.PI * this.radius());
  readonly offset = computed(
    () => this.circumference() * (1 - Math.min(1, Math.max(0, this.value()))),
  );
}
