import { TestBed } from '@angular/core/testing';
import { PwaService } from './pwa.service';

function installEvent(outcome: 'accepted' | 'dismissed') {
  const event = new Event('beforeinstallprompt', { cancelable: true }) as Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
  };
  event.prompt = vi.fn(() => Promise.resolve());
  event.userChoice = Promise.resolve({ outcome });
  return event;
}

describe('PwaService', () => {
  let service: PwaService;

  beforeEach(() => {
    window.__deferredInstall = undefined;
    service = TestBed.inject(PwaService);
  });

  it('cannot install until the browser offers it', async () => {
    expect(service.canInstall()).toBe(false);
    expect(await service.install()).toBe(false);
  });

  it('keeps the install prompt and shows it on demand', async () => {
    const event = installEvent('accepted');
    window.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(service.canInstall()).toBe(true);

    expect(await service.install()).toBe(true);
    expect(event.prompt).toHaveBeenCalled();
    expect(service.canInstall()).toBe(false);
    expect(service.installed()).toBe(true);
  });

  it('does not mark as installed when the user dismisses', async () => {
    window.dispatchEvent(installEvent('dismissed'));
    expect(await service.install()).toBe(false);
    expect(service.installed()).toBe(false);
  });

  it('tracks connectivity', () => {
    window.dispatchEvent(new Event('offline'));
    expect(service.online()).toBe(false);
    window.dispatchEvent(new Event('online'));
    expect(service.online()).toBe(true);
  });
});
