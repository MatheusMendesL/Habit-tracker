import { DestroyRef, Injectable, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs';

/** Chrome/Edge/Android install prompt (not in lib.dom yet). */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

declare global {
  interface Window {
    /** Captured in index.html in case the event fires before Angular boots. */
    __deferredInstall?: BeforeInstallPromptEvent;
  }
}

const UPDATE_CHECK_MS = 30 * 60 * 1000;

/**
 * Progressive Web App state: install prompt, new versions from the service
 * worker, and connectivity.
 */
@Injectable({ providedIn: 'root' })
export class PwaService {
  private readonly updates = inject(SwUpdate, { optional: true });
  private readonly destroyRef = inject(DestroyRef);
  private deferred: BeforeInstallPromptEvent | null = window.__deferredInstall ?? null;

  readonly canInstall = signal(this.deferred !== null);
  readonly installed = signal(PwaService.isStandalone());
  readonly updateReady = signal(false);
  readonly online = signal(navigator.onLine);

  /** iOS Safari has no install prompt: users add it from the Share menu. */
  readonly isIos =
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  constructor() {
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      this.deferred = event as BeforeInstallPromptEvent;
      this.canInstall.set(true);
    });
    window.addEventListener('appinstalled', () => {
      this.deferred = null;
      this.canInstall.set(false);
      this.installed.set(true);
    });
    window.addEventListener('online', () => this.online.set(true));
    window.addEventListener('offline', () => this.online.set(false));

    if (this.updates?.isEnabled) {
      this.updates.versionUpdates
        .pipe(
          filter((event): event is VersionReadyEvent => event.type === 'VERSION_READY'),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe(() => this.updateReady.set(true));
      // A broken cache can't be recovered in place: reload from the network.
      this.updates.unrecoverable
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(() => location.reload());
      const timer = setInterval(() => void this.updates?.checkForUpdate(), UPDATE_CHECK_MS);
      this.destroyRef.onDestroy(() => clearInterval(timer));
    }
  }

  /** Shows the browser install dialog. Resolves true if the user accepted. */
  async install(): Promise<boolean> {
    const prompt = this.deferred;
    if (!prompt) return false;
    this.deferred = null;
    window.__deferredInstall = undefined;
    this.canInstall.set(false);
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === 'accepted') this.installed.set(true);
    return outcome === 'accepted';
  }

  async applyUpdate(): Promise<void> {
    if (this.updates?.isEnabled) await this.updates.activateUpdate();
    location.reload();
  }

  dismissUpdate(): void {
    this.updateReady.set(false);
  }

  private static isStandalone(): boolean {
    return (
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  }
}
