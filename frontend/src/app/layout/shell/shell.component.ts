import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ThemeService } from '../../core/services/theme.service';
import { AvatarComponent } from '../../shared/ui/avatar.component';
import { IconComponent, IconName } from '../../shared/ui/icon.component';
import { LogoComponent } from '../../shared/ui/logo.component';

interface NavItem {
  path: string;
  label: string;
  short: string;
  icon: IconName;
}

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    IconComponent,
    AvatarComponent,
    LogoComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.css',
})
export class ShellComponent {
  readonly auth = inject(AuthService);
  readonly theme = inject(ThemeService);

  readonly nav: NavItem[] = [
    { path: '/dashboard', label: 'Hoje', short: 'Hoje', icon: 'home' },
    { path: '/habits', label: 'Hábitos & rotinas', short: 'Hábitos', icon: 'layers' },
    { path: '/history', label: 'Histórico', short: 'Histórico', icon: 'history' },
    { path: '/social', label: 'Comunidade', short: 'Social', icon: 'users' },
    { path: '/profile', label: 'Meu perfil', short: 'Perfil', icon: 'user' },
  ];

  logout(): void {
    this.auth.logout();
  }
}
