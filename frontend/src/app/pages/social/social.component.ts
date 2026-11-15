import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SocialService } from '../../core/services/social.service';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/models';

@Component({
  selector: 'app-social',
  imports: [FormsModule],
  template: `
    <div class="page-header">
      <div>
        <p class="eyebrow">COMUNIDADE</p>
        <h1>Conecte-se</h1>
        <p class="muted">Encontre pessoas e acompanhe jornadas em conjunto.</p>
      </div>
    </div>
    <section class="search panel">
      <h2>Encontrar usuários</h2>
      <div class="search-row">
        <input [(ngModel)]="query" placeholder="Buscar por nome" /><button
          class="primary-button"
          (click)="search()"
        >
          Buscar
        </button>
      </div>
    </section>
    @if (message()) {
      <div class="success-box">{{ message() }}</div>
    }
    <div class="user-grid">
      @for (person of results(); track person.id) {
        <article class="user-card">
          <div class="avatar">{{ person.name.charAt(0).toUpperCase() }}</div>
          <div>
            <strong>{{ person.name }}</strong
            ><small>{{ person.email }}</small>
          </div>
          <button class="follow-button" (click)="follow(person)">Seguir</button>
        </article>
      } @empty {
        @if (searched()) {
          <div class="empty">Nenhum usuário encontrado.</div>
        }
      }
    </div>
  `,
  styles: [
    `
      .page-header {
        margin-bottom: 28px;
      }
      .eyebrow {
        color: #635bff;
        font-size: 11px;
        letter-spacing: 1.5px;
        font-weight: 800;
      }
      .page-header h1 {
        font-size: 30px;
        color: #152238;
        margin: 10px 0;
      }
      .muted {
        color: #8993a5;
        font-size: 13px;
      }
      .panel {
        background: #fff;
        border: 1px solid #e8ebf1;
        border-radius: 14px;
        padding: 22px;
      }
      .search {
        max-width: 700px;
      }
      .search h2 {
        color: #152238;
        font-size: 16px;
        margin: 0 0 15px;
      }
      .search-row {
        display: flex;
        gap: 10px;
      }
      .search input {
        flex: 1;
        padding: 12px;
        border: 1px solid #e1e5ec;
        border-radius: 8px;
        font: inherit;
      }
      .primary-button,
      .follow-button {
        border: 0;
        border-radius: 8px;
        padding: 12px 17px;
        background: #635bff;
        color: #fff;
        font-weight: 700;
        cursor: pointer;
      }
      .success-box {
        color: #168b57;
        background: #e8faf0;
        border-radius: 8px;
        padding: 12px;
        margin: 16px 0;
      }
      .user-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 14px;
        margin-top: 22px;
      }
      .user-card {
        display: flex;
        align-items: center;
        gap: 12px;
        background: #fff;
        border: 1px solid #e8ebf1;
        border-radius: 12px;
        padding: 16px;
      }
      .avatar {
        display: grid;
        place-items: center;
        width: 38px;
        height: 38px;
        border-radius: 50%;
        background: #efeeff;
        color: #635bff;
        font-weight: 700;
      }
      .user-card div:nth-child(2) {
        flex: 1;
      }
      .user-card strong,
      .user-card small {
        display: block;
      }
      .user-card strong {
        color: #344054;
        font-size: 13px;
      }
      .user-card small {
        color: #99a1b0;
        font-size: 10px;
        margin-top: 3px;
      }
      .follow-button {
        font-size: 11px;
        padding: 8px 10px;
      }
      .empty {
        color: #99a1b0;
        padding: 25px;
      }
      @media (max-width: 850px) {
        .user-grid {
          grid-template-columns: 1fr 1fr;
        }
      }
      @media (max-width: 560px) {
        .user-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class SocialComponent {
  private readonly socialService = inject(SocialService);
  private readonly auth = inject(AuthService);
  query = '';
  readonly results = signal<User[]>([]);
  readonly searched = signal(false);
  readonly message = signal('');
  search(): void {
    if (!this.query.trim()) return;
    this.socialService.searchUsers(this.query.trim()).subscribe({
      next: ({ users }) => {
        this.results.set((users || []).filter((user) => user.id !== this.auth.user()?.id));
        this.searched.set(true);
      },
    });
  }
  follow(person: User): void {
    this.socialService
      .follow(person.id)
      .subscribe({ next: () => this.message.set(`Agora você segue ${person.name}.`) });
  }
}
