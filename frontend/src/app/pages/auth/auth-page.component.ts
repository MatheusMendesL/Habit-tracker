import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-auth-page',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './auth-page.component.html',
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
