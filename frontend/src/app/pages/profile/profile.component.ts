import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { UserService } from '../../core/services/user.service';
import { User } from '../../core/models/models';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule],
  template: `
    <div class="page-header">
      <div>
        <p class="eyebrow">CONTA</p>
        <h1>Meu perfil</h1>
        <p class="muted">Gerencie suas informações pessoais.</p>
      </div>
    </div>
    @if (message()) {
      <div class="success-box">{{ message() }}</div>
    }
    @if (error()) {
      <div class="error-box">{{ error() }}</div>
    }
    <section class="profile-card panel">
      <div class="profile-cover"></div>
      <div class="profile-info">
        <div class="big-avatar">{{ (user()?.name || 'U').charAt(0).toUpperCase() }}</div>
        <div>
          <h2>{{ user()?.name }}</h2>
          <p>{{ user()?.email }}</p>
        </div>
      </div>
      <form [formGroup]="form" (ngSubmit)="save()">
        <label>Nome<input formControlName="name" /></label
        ><label>E-mail<input formControlName="email" type="email" /></label
        ><button class="primary-button" [disabled]="form.invalid">Salvar alterações</button>
      </form>
    </section>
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
      }
      .profile-card {
        overflow: hidden;
        max-width: 700px;
      }
      .profile-cover {
        height: 115px;
        background: linear-gradient(120deg, #635bff, #9d8eff);
      }
      .profile-info {
        display: flex;
        align-items: center;
        gap: 18px;
        padding: 0 30px;
        margin-top: -30px;
      }
      .big-avatar {
        display: grid;
        place-items: center;
        width: 75px;
        height: 75px;
        border-radius: 50%;
        border: 5px solid #fff;
        background: #2e3b59;
        color: #fff;
        font-size: 28px;
        font-weight: 700;
      }
      .profile-info h2 {
        color: #152238;
        font-size: 20px;
        margin: 25px 0 4px;
      }
      .profile-info p {
        color: #8993a5;
        font-size: 12px;
      }
      .profile-card form {
        display: grid;
        gap: 17px;
        padding: 32px;
      }
      .profile-card label {
        display: grid;
        gap: 8px;
        color: #455167;
        font-size: 12px;
        font-weight: 700;
      }
      .profile-card input {
        padding: 12px;
        border: 1px solid #e1e5ec;
        border-radius: 8px;
        font: inherit;
      }
      .primary-button {
        background: #635bff;
        color: #fff;
        border: 0;
        border-radius: 8px;
        padding: 13px;
        font-weight: 700;
        cursor: pointer;
      }
      .success-box {
        color: #168b57;
        background: #e8faf0;
        border-radius: 8px;
        padding: 12px;
        margin-bottom: 16px;
      }
      .error-box {
        color: #c53d4a;
        background: #fff0f0;
        border-radius: 8px;
        padding: 12px;
        margin-bottom: 16px;
      }
    `,
  ],
})
export class ProfileComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly fb = inject(FormBuilder);
  readonly user = signal<User | null>(this.auth.user());
  readonly message = signal('');
  readonly error = signal('');
  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
  });
  ngOnInit(): void {
    const id = this.auth.user()?.id;
    if (!id) return;
    this.userService.get(id).subscribe({
      next: ({ user }) => {
        this.user.set(user);
        this.form.patchValue(user);
      },
      error: () => this.error.set('Não foi possível carregar o perfil.'),
    });
  }
  save(): void {
    const id = this.auth.user()?.id;
    if (!id || this.form.invalid) return;
    this.userService.update(id, this.form.getRawValue()).subscribe({
      next: ({ user }) => {
        this.user.set(user);
        localStorage.setItem('user', JSON.stringify(user));
        this.message.set('Perfil atualizado com sucesso.');
      },
      error: () => this.error.set('Não foi possível atualizar o perfil.'),
    });
  }
}
