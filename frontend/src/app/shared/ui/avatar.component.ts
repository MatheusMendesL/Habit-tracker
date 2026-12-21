import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const PALETTE = [
  ['#2e7a58', '#e2efe7'],
  ['#e0782f', '#fbe9da'],
  ['#3d6cc9', '#e3eafa'],
  ['#8a4fb8', '#f0e6f8'],
  ['#b5476b', '#f8e4ea'],
  ['#2b8a8a', '#dff2f1'],
];

@Component({
  selector: 'app-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[style.--size.px]': 'size()',
    '[style.--fg]': 'colors()[0]',
    '[style.--bg]': 'colors()[1]',
    '[attr.aria-label]': 'name()',
    role: 'img',
  },
  template: `{{ initials() }}`,
  styles: `
    :host {
      display: inline-grid;
      place-items: center;
      flex-shrink: 0;
      width: var(--size);
      height: var(--size);
      border-radius: 50%;
      background: var(--bg);
      color: var(--fg);
      font-size: calc(var(--size) * 0.38);
      font-weight: 750;
      letter-spacing: -0.02em;
      user-select: none;
    }
    :host-context([data-theme='dark']) {
      background: color-mix(in srgb, var(--fg) 22%, transparent);
      color: color-mix(in srgb, var(--fg) 55%, white);
    }
  `,
})
export class AvatarComponent {
  readonly name = input('');
  readonly size = input(40);

  readonly initials = computed(() => {
    const parts = this.name().trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    const first = parts[0][0] ?? '';
    const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? '') : '';
    return (first + last).toUpperCase();
  });

  readonly colors = computed(() => {
    let hash = 0;
    for (const char of this.name()) hash = (hash * 31 + char.charCodeAt(0)) | 0;
    return PALETTE[Math.abs(hash) % PALETTE.length];
  });
}
