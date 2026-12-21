import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/services/theme.service';
import { ToastOutletComponent } from './shared/ui/toast-outlet.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastOutletComponent],
  template: `<router-outlet /><app-toast-outlet />`,
})
export class App {
  // Instantiated here so the persisted theme is applied app-wide.
  protected readonly theme = inject(ThemeService);
}
