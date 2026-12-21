import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { SocialService } from '../../core/services/social.service';
import { AuthService } from '../../core/services/auth.service';
import { User } from '../../core/models/models';

@Component({
  selector: 'app-social',
  imports: [FormsModule, RouterLink],
  templateUrl: './social.component.html',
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
      .error-box {
        color: #c53d4a;
        background: #fff0f0;
        border-radius: 8px;
        padding: 12px;
        margin: 16px 0;
      }
      .loading {
        margin-top: 20px;
        color: #8993a5;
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
      .user-actions {
        display: grid;
        gap: 6px;
      }
      .profile-button {
        color: #635bff;
        font-size: 11px;
        font-weight: 700;
        text-align: center;
        text-decoration: none;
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
  readonly auth = inject(AuthService);
  query = '';
  readonly results = signal<User[]>([]);
  readonly searched = signal(false);
  readonly message = signal('');
  readonly error = signal('');
  readonly loading = signal(false);
  search(): void {
    const query = this.query.trim();
    this.error.set('');
    this.message.set('');
    this.searched.set(true);
    if (!query) {
      this.results.set([]);
      this.error.set('Digite um nome ou e-mail para pesquisar.');
      return;
    }
    this.loading.set(true);
    this.results.set([]);
    this.socialService.searchUsers(query).subscribe({
      next: ({ users }) => {
        this.results.set(users || []);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Não foi possível pesquisar usuários. Tente novamente.');
        this.loading.set(false);
      },
    });
  }
  follow(person: User): void {
    this.error.set('');
    this.socialService.follow(person.id).subscribe({
      next: () => this.message.set(`Agora você segue ${person.name}.`),
      error: () => this.error.set(`Não foi possível seguir ${person.name}.`),
    });
  }
}
