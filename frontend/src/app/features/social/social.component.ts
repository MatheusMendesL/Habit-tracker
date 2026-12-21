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
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  forkJoin,
  map,
  of,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { User } from '../../core/models/models';
import { AuthService } from '../../core/services/auth.service';
import { SocialService } from '../../core/services/social.service';
import { AvatarComponent } from '../../shared/ui/avatar.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { ToastService } from '../../shared/ui/toast.service';

type Tab = 'discover' | 'following' | 'followers';

@Component({
  selector: 'app-social',
  imports: [FormsModule, RouterLink, IconComponent, AvatarComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './social.component.html',
  styleUrl: './social.component.css',
})
export class SocialComponent implements OnInit {
  private readonly social = inject(SocialService);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly queries = new Subject<string>();

  readonly me = computed(() => this.auth.user()?.id ?? '');
  readonly tab = signal<Tab>('discover');
  readonly query = signal('');
  readonly results = signal<User[]>([]);
  readonly searching = signal(false);
  readonly searched = signal(false);
  readonly following = signal<User[]>([]);
  readonly followers = signal<User[]>([]);
  readonly listsLoading = signal(true);
  readonly busy = signal<Set<string>>(new Set());

  readonly followingIds = computed(() => new Set(this.following().map((u) => u.id)));

  readonly visibleResults = computed(() => this.results().filter((u) => u.id !== this.me()));

  readonly list = computed(() => {
    switch (this.tab()) {
      case 'following':
        return this.following();
      case 'followers':
        return this.followers();
      default:
        return this.visibleResults();
    }
  });

  ngOnInit(): void {
    this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      const tab = params.get('tab');
      this.tab.set(tab === 'following' || tab === 'followers' ? tab : 'discover');
    });

    this.queries
      .pipe(
        map((q) => q.trim()),
        debounceTime(300),
        distinctUntilChanged(),
        tap((q) => {
          this.searching.set(q.length >= 2);
          if (q.length < 2) {
            this.results.set([]);
            this.searched.set(false);
          }
        }),
        switchMap((q) =>
          q.length < 2
            ? of(null)
            : this.social.searchUsers(q).pipe(
                map((r) => r.users || []),
                catchError(() => {
                  this.toast.error('Não foi possível pesquisar agora.');
                  return of([] as User[]);
                }),
              ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((users) => {
        if (users === null) return;
        this.results.set(users);
        this.searched.set(true);
        this.searching.set(false);
      });

    this.loadLists();
  }

  setTab(tab: Tab): void {
    void this.router.navigate([], { queryParams: { tab: tab === 'discover' ? null : tab } });
  }

  onQuery(value: string): void {
    this.query.set(value);
    this.queries.next(value);
  }

  isFollowing(user: User): boolean {
    return this.followingIds().has(user.id);
  }

  isBusy(id: string): boolean {
    return this.busy().has(id);
  }

  toggleFollow(user: User): void {
    if (this.isBusy(user.id)) return;
    const following = this.isFollowing(user);
    this.setBusy(user.id, true);
    const request = following ? this.social.unfollow(user.id) : this.social.follow(user.id);
    request.subscribe({
      next: () => {
        this.setBusy(user.id, false);
        if (following) {
          this.following.update((list) => list.filter((u) => u.id !== user.id));
          this.toast.info(`Você deixou de seguir ${user.name}.`);
        } else {
          this.following.update((list) => [...list, user]);
          this.toast.success(`Agora você segue ${user.name}.`);
        }
      },
      error: () => {
        this.setBusy(user.id, false);
        this.toast.error('Não foi possível atualizar. Tente novamente.');
      },
    });
  }

  private loadLists(): void {
    const id = this.me();
    if (!id) return;
    forkJoin({
      following: this.social.following(id).pipe(
        map((r) => r.users || []),
        catchError(() => of([] as User[])),
      ),
      followers: this.social.followers(id).pipe(
        map((r) => r.users || []),
        catchError(() => of([] as User[])),
      ),
    }).subscribe(({ following, followers }) => {
      this.following.set(following);
      this.followers.set(followers);
      this.listsLoading.set(false);
    });
  }

  private setBusy(id: string, value: boolean): void {
    this.busy.update((set) => {
      const next = new Set(set);
      if (value) next.add(id);
      else next.delete(id);
      return next;
    });
  }
}
