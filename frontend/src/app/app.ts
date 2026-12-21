import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { PwaService } from './core/services/pwa.service';
import { ThemeService } from './core/services/theme.service';
import { PwaBannerComponent } from './shared/ui/pwa-banner.component';
import { ToastOutletComponent } from './shared/ui/toast-outlet.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastOutletComponent, PwaBannerComponent],
  template: `<router-outlet /><app-toast-outlet /><app-pwa-banner />`,
})
export class App {
  // Instantiated here so theme and PWA listeners are active app-wide.
  protected readonly theme = inject(ThemeService);
  protected readonly pwa = inject(PwaService);
}
