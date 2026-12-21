import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of, switchMap, tap } from 'rxjs';
import { Habit, Routine, User } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { HabitService } from '../../core/services/habit.service';
import { RoutineService } from '../../core/services/routine.service';
import { SocialService } from '../../core/services/social.service';
import { UserService } from '../../core/services/user.service';
import { AvatarComponent } from '../../shared/ui/avatar.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { ToastService } from '../../shared/ui/toast.service';

@Component({
  selector: 'app-public-profile',
  imports: [RouterLink, IconComponent, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './public-profile.component.html',
  styleUrl: './public-profile.component.css',
})
export class PublicProfileComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly auth = inject(AuthService);
  private readonly userService = inject(UserService);
  private readonly habitService = inject(HabitService);
  private readonly routineService = inject(RoutineService);
  private readonly social = inject(SocialService);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly loading = signal(true);
  readonly error = signal('');
  readonly user = signal<User | null>(null);
  readonly habits = signal<Habit[]>([]);
  readonly routines = signal<Routine[]>([]);
  readonly followers = signal<User[]>([]);
  readonly following = signal<User[]>([]);
  readonly busy = signal(false);

  readonly me = computed(() => this.auth.user()?.id ?? '');
  readonly isMe = computed(() => this.user()?.id === this.me());
  readonly iFollow = computed(() => this.followers().some((u) => u.id === this.me()));
  readonly followsMe = computed(() => this.following().some((u) => u.id === this.me()));

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        map((params) => params.get('id') ?? ''),
        tap(() => {
          this.loading.set(true);
          this.error.set('');
        }),
        switchMap((id) =>
          forkJoin({
            user: this.userService.get(id).pipe(map((r) => r.user)),
            habits: this.habitService.sharedByUser(id).pipe(
              map((r) => r.habits || []),
              catchError(() => of([] as Habit[])),
            ),
            routines: this.routineService.sharedByUser(id).pipe(
              map((r) => r.routines || []),
              catchError(() => of([] as Routine[])),
            ),
            followers: this.social.followers(id).pipe(
              map((r) => r.users || []),
              catchError(() => of([] as User[])),
            ),
            following: this.social.following(id).pipe(
              map((r) => r.users || []),
              catchError(() => of([] as User[])),
            ),
          }).pipe(catchError(() => of(null))),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((data) => {
        this.loading.set(false);
        if (!data) {
          this.error.set('Não foi possível carregar este perfil.');
          return;
        }
        this.user.set(data.user);
        this.habits.set(data.habits);
        this.routines.set(data.routines);
        this.followers.set(data.followers);
        this.following.set(data.following);
      });
  }

  toggleFollow(): void {
    const user = this.user();
    const me = this.auth.user();
    if (!user || !me || this.busy()) return;
    const following = this.iFollow();
    this.busy.set(true);
    (following ? this.social.unfollow(user.id) : this.social.follow(user.id)).subscribe({
      next: () => {
        this.busy.set(false);
        this.followers.update((list) =>
          following ? list.filter((u) => u.id !== me.id) : [...list, me],
        );
        if (following) this.toast.info(`Você deixou de seguir ${user.name}.`);
        else this.toast.success(`Agora você segue ${user.name}.`);
      },
      error: () => {
        this.busy.set(false);
        this.toast.error('Não foi possível atualizar. Tente novamente.');
      },
    });
  }
}
