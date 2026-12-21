import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of } from 'rxjs';
import { Habit, Routine, Stats } from '../../core/models/models';
import { Activity, ActivityService } from '../../core/services/activity.service';
import { AuthService } from '../../core/services/auth.service';
import { HabitService } from '../../core/services/habit.service';
import { RoutineService } from '../../core/services/routine.service';
import { StatsService } from '../../core/services/stats.service';
import { HeatmapComponent } from '../../shared/ui/heatmap.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { ProgressRingComponent } from '../../shared/ui/progress-ring.component';
import { ToastService } from '../../shared/ui/toast.service';
import {
  currentStreak,
  dayKey,
  greeting,
  lastNDays,
  longDate,
  todayKey,
} from '../../shared/utils/date';

const weekday = new Intl.DateTimeFormat('pt-BR', { weekday: 'narrow' });

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, IconComponent, ProgressRingComponent, HeatmapComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly activityService = inject(ActivityService);
  private readonly habitService = inject(HabitService);
  private readonly routineService = inject(RoutineService);
  private readonly statsService = inject(StatsService);
  private readonly toast = inject(ToastService);

  readonly loading = signal(true);
  readonly error = signal('');
  readonly activity = signal<Activity | null>(null);
  readonly stats = signal<Stats | null>(null);
  readonly routineSizes = signal<Record<string, number>>({});
  readonly busy = signal<Set<string>>(new Set());

  readonly today = longDate();
  readonly hello = greeting();
  readonly firstName = computed(() => this.auth.user()?.name?.split(' ')[0] || 'você');

  readonly habits = computed(() => {
    const activity = this.activity();
    if (!activity) return [];
    const today = todayKey();
    return activity.habits.map((habit) => {
      const days = activity.habitDays[habit.id] ?? new Set<string>();
      return { habit, done: days.has(today), streak: currentStreak(days) };
    });
  });

  readonly routines = computed(() => {
    const activity = this.activity();
    if (!activity) return [];
    const today = todayKey();
    return activity.routines.map((routine) => {
      const days = activity.routineDays[routine.id] ?? new Set<string>();
      return {
        routine,
        done: days.has(today),
        streak: currentStreak(days),
        size: this.routineSizes()[routine.id] ?? 0,
      };
    });
  });

  readonly doneCount = computed(() => this.habits().filter((h) => h.done).length);
  readonly progress = computed(() =>
    this.habits().length ? this.doneCount() / this.habits().length : 0,
  );

  readonly heat = computed(() => {
    const activity = this.activity();
    return activity ? ActivityService.countByDay(activity.checkIns) : {};
  });

  /** Last 7 days, share of habits completed on each. */
  readonly week = computed(() => {
    const activity = this.activity();
    const total = activity?.habits.length ?? 0;
    return lastNDays(7).map((date) => {
      const key = dayKey(date);
      const done = activity
        ? activity.habits.filter((h) => activity.habitDays[h.id]?.has(key)).length
        : 0;
      return {
        key,
        label: weekday.format(date).toUpperCase(),
        ratio: total ? done / total : 0,
        title: `${done} de ${total} hábitos`,
        today: key === todayKey(),
      };
    });
  });

  /** Quick reads on the last 30 days. */
  readonly insights = computed(() => {
    const activity = this.activity();
    const heat = this.heat();
    const days = lastNDays(30).map(dayKey);
    const active = days.filter((key) => (heat[key] ?? 0) > 0).length;
    const habitCount = activity?.habits.length ?? 0;
    const habitCheckIns = days.reduce(
      (sum, key) =>
        sum + (activity?.habits.filter((h) => activity.habitDays[h.id]?.has(key)).length ?? 0),
      0,
    );
    const rate = habitCount ? Math.round((habitCheckIns / (habitCount * 30)) * 100) : 0;

    const byWeekday = Array(7).fill(0) as number[];
    for (const [key, count] of Object.entries(heat)) {
      const [y, m, d] = key.split('-').map(Number);
      byWeekday[new Date(y, m - 1, d).getDay()] += count;
    }
    const best = byWeekday.indexOf(Math.max(...byWeekday));
    const bestDay = Object.keys(heat).length
      ? new Intl.DateTimeFormat('pt-BR', { weekday: 'long' }).format(new Date(2024, 0, 7 + best))
      : '—';
    return { active, rate, bestDay };
  });

  readonly streak = computed(() => {
    const fromStats = this.stats()?.current_habit_streak ?? 0;
    const activity = this.activity();
    const local = activity ? currentStreak(Object.keys(this.heat())) : 0;
    return Math.max(fromStats, local);
  });

  readonly summary = computed(() => {
    const total = this.habits().length;
    const done = this.doneCount();
    if (!total) return 'Comece criando seu primeiro hábito — o resto vem com o tempo.';
    if (done === total) return 'Tudo feito hoje. Aproveite o resto do dia!';
    if (done === 0)
      return `Você tem ${total} ${total === 1 ? 'hábito' : 'hábitos'} para hoje. Bora começar?`;
    return `${done} de ${total} concluídos. Falta${total - done === 1 ? '' : 'm'} só ${total - done}.`;
  });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.error.set('');
    forkJoin({
      activity: this.activityService.load(),
      stats: this.statsService.get().pipe(
        map((r) => r.stats),
        catchError(() => of(null)),
      ),
    }).subscribe({
      next: ({ activity, stats }) => {
        this.activity.set(activity);
        this.stats.set(stats);
        this.loading.set(false);
        this.loadRoutineSizes(activity.routines);
      },
      error: () => {
        this.error.set('Não foi possível carregar seu painel.');
        this.loading.set(false);
      },
    });
  }

  completeHabit(habit: Habit): void {
    if (this.isBusy(habit.id)) return;
    this.setBusy(habit.id, true);
    this.habitService.complete(habit.id, new Date().toISOString()).subscribe({
      next: () => {
        this.markDone('habit', habit.id, habit.name);
        this.setBusy(habit.id, false);
        this.refreshStats();
        const remaining = this.habits().length - this.doneCount();
        this.toast.success(
          remaining === 0 ? 'Dia completo! Todos os hábitos feitos.' : `"${habit.name}" concluído.`,
        );
      },
      error: () => {
        this.setBusy(habit.id, false);
        this.toast.error('Não foi possível registrar a conclusão.');
      },
    });
  }

  completeRoutine(routine: Routine): void {
    if (this.isBusy(routine.id)) return;
    this.setBusy(routine.id, true);
    this.routineService.complete(routine.id, new Date().toISOString()).subscribe({
      next: () => {
        this.markDone('routine', routine.id, routine.name);
        this.setBusy(routine.id, false);
        this.refreshStats();
        this.toast.success(`Rotina "${routine.name}" concluída.`);
      },
      error: () => {
        this.setBusy(routine.id, false);
        this.toast.error('Não foi possível concluir a rotina.');
      },
    });
  }

  isBusy(id: string): boolean {
    return this.busy().has(id);
  }

  private markDone(kind: 'habit' | 'routine', id: string, name: string): void {
    const now = new Date().toISOString();
    const key = todayKey();
    this.activity.update((activity) => {
      if (!activity) return activity;
      const bucket = kind === 'habit' ? activity.habitDays : activity.routineDays;
      const days = new Set(bucket[id] ?? []);
      days.add(key);
      return {
        ...activity,
        [kind === 'habit' ? 'habitDays' : 'routineDays']: { ...bucket, [id]: days },
        checkIns: [
          { id: `${kind}-${id}-${now}`, kind, refId: id, name, date: now },
          ...activity.checkIns,
        ],
      };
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

  private refreshStats(): void {
    this.statsService
      .get()
      .subscribe({ next: ({ stats }) => this.stats.set(stats), error: () => {} });
  }

  private loadRoutineSizes(routines: Routine[]): void {
    if (!routines.length) return;
    forkJoin(
      routines.map((routine) =>
        this.routineService.habits(routine.id).pipe(
          map((r) => [routine.id, (r.habits || []).length] as const),
          catchError(() => of([routine.id, 0] as const)),
        ),
      ),
    ).subscribe((entries) => this.routineSizes.set(Object.fromEntries(entries)));
  }
}
