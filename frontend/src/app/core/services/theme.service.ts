import { Injectable, effect, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

/** Browser/OS chrome color per theme (status bar, installed app title bar). */
const CHROME_COLOR: Record<Theme, string> = { light: '#f4f2ec', dark: '#111311' };

@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly theme = signal<Theme>(
    document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light',
  );

  constructor() {
    effect(() => {
      const theme = this.theme();
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem('theme', theme);
      document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
        meta.removeAttribute('media');
        meta.setAttribute('content', CHROME_COLOR[theme]);
      });
    });
  }

  toggle(): void {
    this.theme.update((theme) => (theme === 'dark' ? 'light' : 'dark'));
  }
}
