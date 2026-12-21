import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { IconComponent } from '../../shared/ui/icon.component';
import { LogoComponent } from '../../shared/ui/logo.component';

@Component({
  selector: 'app-auth-page',
  imports: [ReactiveFormsModule, RouterLink, IconComponent, LogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './auth-page.component.html',
  styleUrl: './auth-page.component.css',
})
export class AuthPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly isSignup = this.router.url.includes('signup');
  readonly loading = signal(false);
  readonly error = signal('');
  readonly showPassword = signal(false);

  /** Decorative heatmap for the brand panel. */
  readonly preview = Array.from({ length: 7 * 14 }, (_, i) => {
    const wave = Math.sin(i * 0.37) + Math.cos(i * 0.11);
    return i > 7 * 14 - 4
      ? 0
      : Math.max(0, Math.min(4, Math.round(wave + 2.2 + (i % 5 === 0 ? -2 : 0))));
  });

  readonly form = this.fb.nonNullable.group({
    name: ['', this.isSignup ? Validators.required : []],
    tel: ['', this.isSignup ? [Validators.required, Validators.minLength(8)] : []],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  invalid(name: 'name' | 'tel' | 'email' | 'password'): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set('');
    const { name, email, tel, password } = this.form.getRawValue();
    const request = this.isSignup
      ? this.auth.signup(name.trim(), email.trim(), tel.trim(), password)
      : this.auth.login(email.trim(), password);

    request.subscribe({
      next: () => void this.router.navigate(['/dashboard']),
      error: (error) => {
        this.loading.set(false);
        this.error.set(
          error.error?.error ||
            (this.isSignup
              ? 'Não foi possível criar sua conta. Tente novamente.'
              : 'E-mail ou senha incorretos.'),
        );
      },
    });
  }
}
