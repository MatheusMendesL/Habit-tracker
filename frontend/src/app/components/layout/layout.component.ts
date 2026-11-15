import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="app-shell">
      <aside class="sidebar">
        <a class="brand" routerLink="/dashboard"
          ><span class="brand-mark">H</span
          ><span>Habit<span class="brand-accent">flow</span></span></a
        >
        <nav>
          <a routerLink="/dashboard" routerLinkActive="active">⌂ <span>Dashboard</span></a>
          <a routerLink="/habits" routerLinkActive="active">✓ <span>Hábitos</span></a>
          <a routerLink="/history" routerLinkActive="active">◷ <span>Histórico</span></a>
          <a routerLink="/social" routerLinkActive="active">♧ <span>Comunidade</span></a>
          <a routerLink="/profile" routerLinkActive="active">◎ <span>Meu perfil</span></a>
        </nav>
        <div class="sidebar-footer">
          <small>Foco consistente.<br />Resultados reais.</small>
        </div>
      </aside>
      <main class="main-content">
        <header class="topbar">
          <div class="mobile-brand"><span class="brand-mark">H</span> Habitflow</div>
          <div class="top-actions">
            <span class="welcome">{{ auth.user()?.name || 'Olá' }}</span>
            <a class="avatar" routerLink="/profile">{{
              (auth.user()?.name || 'U').charAt(0).toUpperCase()
            }}</a>
            <button class="icon-button" (click)="logout()" aria-label="Sair">↪</button>
          </div>
        </header>
        <section class="page-content"><router-outlet /></section>
      </main>
    </div>
  `,
  styleUrl: './layout.component.scss',
})
export class LayoutComponent {
  readonly auth = inject(AuthService);
  logout(): void {
    this.auth.logout();
  }
}
