import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of } from 'rxjs';
import { Stats, User } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { PwaService } from '../../core/services/pwa.service';
import { SocialService } from '../../core/services/social.service';
import { StatsService } from '../../core/services/stats.service';
import { ThemeService } from '../../core/services/theme.service';
import { UserService } from '../../core/services/user.service';
import { AvatarComponent } from '../../shared/ui/avatar.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { ToastService } from '../../shared/ui/toast.service';

@Component({
  selector: 'app-profile',
  imports: [ReactiveFormsModule, RouterLink, IconComponent, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.css',
})
export class ProfileComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly statsService = inject(StatsService);
  private readonly social = inject(SocialService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);
  readonly theme = inject(ThemeService);
  readonly pwa = inject(PwaService);

  readonly user = signal<User | null>(this.auth.user());
  readonly stats = signal<Stats | null>(null);
  readonly followers = signal(0);
  readonly following = signal(0);
  readonly saving = signal(false);

  readonly form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(80)]],
    email: ['', [Validators.required, Validators.email]],
  });

  ngOnInit(): void {
    const id = this.auth.user()?.id;
    if (!id) return;
    if (this.user()) this.form.patchValue(this.user()!);

    this.userService.get(id).subscribe({
      next: ({ user }) => {
        this.user.set(user);
        this.form.reset({ name: user.name, email: user.email });
      },
      error: () => this.toast.error('Não foi possível carregar seu perfil.'),
    });

    forkJoin({
      stats: this.statsService.get().pipe(
        map((r) => r.stats),
        catchError(() => of(null)),
      ),
      followers: this.social.followers(id).pipe(
        map((r) => (r.users || []).length),
        catchError(() => of(0)),
      ),
      following: this.social.following(id).pipe(
        map((r) => (r.users || []).length),
        catchError(() => of(0)),
      ),
    }).subscribe(({ stats, followers, following }) => {
      this.stats.set(stats);
      this.followers.set(followers);
      this.following.set(following);
    });
  }

  invalid(name: 'name' | 'email'): boolean {
    const control = this.form.controls[name];
    return control.invalid && control.touched;
  }

  save(): void {
    const id = this.auth.user()?.id;
    if (!id) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { name, email } = this.form.getRawValue();
    this.saving.set(true);
    this.userService.update(id, { name: name.trim(), email: email.trim() }).subscribe({
      next: ({ user }) => {
        this.saving.set(false);
        this.user.set(user);
        this.auth.updateUser(user);
        this.form.reset({ name: user.name, email: user.email });
        this.toast.success('Perfil atualizado.');
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('Não foi possível salvar as alterações.');
      },
    });
  }

  discard(): void {
    const user = this.user();
    if (user) this.form.reset({ name: user.name, email: user.email });
  }

  async install(): Promise<void> {
    if (await this.pwa.install()) this.toast.success('Habitflow instalado.');
  }

  logout(): void {
    this.auth.logout();
  }
}
