import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-auth-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main class="auth-page">
      <div class="auth-card">
        <a class="auth-brand" routerLink="/login"
          ><span class="brand-mark">H</span> Habit<span>flow</span></a
        >
        <div class="auth-heading">
          <p class="eyebrow">{{ isSignup ? 'COMECE HOJE' : 'BEM-VINDO DE VOLTA' }}</p>
          <h1>{{ isSignup ? 'Construa sua melhor rotina.' : 'Sua consistência começa aqui.' }}</h1>
          <p class="muted">
            {{
              isSignup
                ? 'Crie sua conta e transforme pequenas ações em grandes resultados.'
                : 'Entre para acompanhar seu progresso e manter o ritmo.'
            }}
          </p>
        </div>
        @if (error()) {
          <div class="error-box">{{ error() }}</div>
        }
        <form [formGroup]="form" (ngSubmit)="submit()">
          @if (isSignup) {
            <label
              >Nome<input formControlName="name" placeholder="Como podemos te chamar?"
            /></label>
            <label>Telefone<input formControlName="tel" placeholder="(00) 00000-0000" /></label>
          }
          <label
            >E-mail<input type="email" formControlName="email" placeholder="voce@email.com"
          /></label>
          <label
            >Senha<input
              type="password"
              formControlName="password"
              placeholder="Mínimo de 6 caracteres"
          /></label>
          <button class="primary-button" [disabled]="form.invalid || loading()">
            {{ loading() ? 'Aguarde...' : isSignup ? 'Criar minha conta' : 'Entrar na conta' }}
          </button>
        </form>
        <p class="switch">
          {{ isSignup ? 'Já tem uma conta?' : 'Ainda não tem uma conta?' }}
          <a [routerLink]="isSignup ? '/login' : '/signup'">{{
            isSignup ? 'Entrar' : 'Criar conta'
          }}</a>
        </p>
      </div>
      <div class="auth-aside">
        <div class="quote">“A motivação faz você começar. O hábito faz você continuar.”</div>
        <div class="dots">● ● ●</div>
      </div>
    </main>
  `,
  styleUrl: './auth-page.component.scss',
})
export class AuthPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly isSignup = this.router.url.includes('signup');
  readonly loading = signal(false);
  readonly error = signal('');
  readonly form = this.fb.group({
    name: ['', this.isSignup ? Validators.required : []],
    tel: ['', this.isSignup ? Validators.required : []],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });
  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');
    const value = this.form.getRawValue();
    const request = this.isSignup
      ? this.auth.signup(value.name || '', value.email || '', value.tel || '', value.password || '')
      : this.auth.login(value.email || '', value.password || '');
    request.subscribe({
      next: () => void this.router.navigate(['/dashboard']),
      error: (error) => {
        this.loading.set(false);
        this.error.set(error.error?.error || 'Não foi possível concluir a operação.');
      },
    });
  }
}
