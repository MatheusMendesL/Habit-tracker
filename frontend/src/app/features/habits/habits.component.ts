import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { catchError, forkJoin, map, Observable, of } from 'rxjs';
import { Habit, Routine } from '../../core/models/models';
import { Activity, ActivityService } from '../../core/services/activity.service';
import { HabitService } from '../../core/services/habit.service';
import { RoutineService } from '../../core/services/routine.service';
import { DialogComponent } from '../../shared/ui/dialog.component';
import { IconComponent } from '../../shared/ui/icon.component';
import { ToastService } from '../../shared/ui/toast.service';
import { currentStreak, dayKey, lastNDays, todayKey } from '../../shared/utils/date';

type Tab = 'habits' | 'routines';

type Editor = { kind: 'habit'; habit?: Habit } | { kind: 'routine'; routine?: Routine };

interface PendingDelete {
  kind: 'habit' | 'routine';
  id: string;
  name: string;
}

const TINTS = ['brand', 'ember', 'sky', 'plum'] as const;

@Component({
  selector: 'app-habits',
  imports: [ReactiveFormsModule, IconComponent, DialogComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './habits.component.html',
  styleUrl: './habits.component.css',
})
export class HabitsComponent implements OnInit {
  private readonly activityService = inject(ActivityService);
  private readonly habitService = inject(HabitService);
  private readonly routineService = inject(RoutineService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly tab = signal<Tab>('habits');
  readonly loading = signal(true);
  readonly error = signal('');
  readonly activity = signal<Activity | null>(null);
  readonly routineHabits = signal<Record<string, Habit[]>>({});
  readonly busy = signal<Set<string>>(new Set());

  readonly editor = signal<Editor | null>(null);
  readonly saving = signal(false);
  readonly pendingDelete = signal<PendingDelete | null>(null);
  readonly deleting = signal(false);

  readonly habitForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(80)]],
    description: ['', Validators.maxLength(160)],
  });
  readonly routineForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(60)]],
  });

  private readonly strip = lastNDays(14).map(dayKey);

  readonly habits = computed(() => {
    const activity = this.activity();
    if (!activity) return [];
    const today = todayKey();
    return activity.habits.map((habit, index) => {
      const days = activity.habitDays[habit.id] ?? new Set<string>();
      return {
        habit,
        tint: TINTS[index % TINTS.length],
        done: days.has(today),
        streak: currentStreak(days),
        total: days.size,
        strip: this.strip.map((key) => ({ key, on: days.has(key) })),
      };
    });
  });

  readonly routines = computed(() => {
    const activity = this.activity();
    if (!activity) return [];
    const today = todayKey();
    const all = activity.habits;
    return activity.routines.map((routine) => {
      const days = activity.routineDays[routine.id] ?? new Set<string>();
      const members = this.routineHabits()[routine.id] ?? [];
      const memberIds = new Set(members.map((h) => h.id));
      return {
        routine,
        members,
        available: all.filter((h) => !memberIds.has(h.id)),
        done: days.has(today),
        streak: currentStreak(days),
        total: days.size,
      };
    });
  });

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.tab.set(params.get('tab') === 'routines' ? 'routines' : 'habits');
      const intent = params.get('new');
      if (intent === 'habit') this.openHabit();
      if (intent === 'routine') this.openRoutine();
    });
    this.load();
  }

  load(): void {
    this.error.set('');
    this.activityService.load().subscribe({
      next: (activity) => {
        this.activity.set(activity);
        this.loading.set(false);
        this.loadRoutineHabits(activity.routines);
      },
      error: () => {
        this.error.set('Não foi possível carregar seus hábitos.');
        this.loading.set(false);
      },
    });
  }

  setTab(tab: Tab): void {
    void this.router.navigate([], { queryParams: { tab: tab === 'habits' ? null : tab } });
  }

  // ---------- Editor ----------

  openHabit(habit?: Habit): void {
    this.habitForm.reset({ name: habit?.name ?? '', description: habit?.description ?? '' });
    this.editor.set({ kind: 'habit', habit });
  }

  openRoutine(routine?: Routine): void {
    this.routineForm.reset({ name: routine?.name ?? '' });
    this.editor.set({ kind: 'routine', routine });
  }

  closeEditor(): void {
    if (this.saving()) return;
    this.editor.set(null);
    if (this.route.snapshot.queryParamMap.has('new')) {
      void this.router.navigate([], { queryParams: { new: null }, queryParamsHandling: 'merge' });
    }
  }

  saveHabit(): void {
    const editor = this.editor();
    if (editor?.kind !== 'habit') return;
    if (this.habitForm.invalid) {
      this.habitForm.markAllAsTouched();
      return;
    }
    const value = {
      name: this.habitForm.getRawValue().name.trim(),
      description: this.habitForm.getRawValue().description.trim(),
    };
    const request = editor.habit
      ? this.habitService.update(editor.habit.id, value)
      : this.habitService.create(value);
    this.persist(request, editor.habit ? 'Hábito atualizado.' : `"${value.name}" criado. Bora!`);
  }

  saveRoutine(): void {
    const editor = this.editor();
    if (editor?.kind !== 'routine') return;
    if (this.routineForm.invalid) {
      this.routineForm.markAllAsTouched();
      return;
    }
    const name = this.routineForm.getRawValue().name.trim();
    const request = editor.routine
      ? this.routineService.update(editor.routine.id, name)
      : this.routineService.create(name);
    this.persist(request, editor.routine ? 'Rotina renomeada.' : `Rotina "${name}" criada.`);
  }

  private persist(request: Observable<unknown>, success: string): void {
    this.saving.set(true);
    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeEditor();
        this.toast.success(success);
        this.load();
      },
      error: () => {
        this.saving.set(false);
        this.toast.error('Não foi possível salvar. Tente novamente.');
      },
    });
  }

  // ---------- Actions ----------

  completeHabit(habit: Habit): void {
    this.run(habit.id, this.habitService.complete(habit.id, new Date().toISOString()), () => {
      this.markToday('habitDays', habit.id);
      this.toast.success(`"${habit.name}" concluído hoje.`);
    });
  }

  completeRoutine(routine: Routine): void {
    this.run(routine.id, this.routineService.complete(routine.id, new Date().toISOString()), () => {
      this.markToday('routineDays', routine.id);
      this.toast.success(`Rotina "${routine.name}" concluída.`);
    });
  }

  addToRoutine(routine: Routine, event: Event): void {
    const select = event.target as HTMLSelectElement;
    const habitId = select.value;
    select.value = '';
    if (!habitId) return;
    this.run(routine.id, this.routineService.addHabit(routine.id, habitId), () => {
      this.loadRoutineHabits([routine]);
    });
  }

  removeFromRoutine(routine: Routine, habit: Habit): void {
    this.run(
      `${routine.id}:${habit.id}`,
      this.routineService.removeHabit(routine.id, habit.id),
      () => {
        this.routineHabits.update((map) => ({
          ...map,
          [routine.id]: (map[routine.id] ?? []).filter((h) => h.id !== habit.id),
        }));
      },
    );
  }

  askDelete(kind: 'habit' | 'routine', item: Habit | Routine): void {
    this.pendingDelete.set({ kind, id: item.id, name: item.name });
  }

  cancelDelete(): void {
    if (!this.deleting()) this.pendingDelete.set(null);
  }

  confirmDelete(): void {
    const pending = this.pendingDelete();
    if (!pending || this.deleting()) return;
    this.deleting.set(true);
    const request =
      pending.kind === 'habit'
        ? this.habitService.remove(pending.id)
        : this.routineService.remove(pending.id);
    request.subscribe({
      next: () => {
        this.deleting.set(false);
        this.pendingDelete.set(null);
        this.toast.success(pending.kind === 'habit' ? 'Hábito excluído.' : 'Rotina excluída.');
        this.load();
      },
      error: () => {
        this.deleting.set(false);
        this.toast.error('Não foi possível excluir.');
      },
    });
  }

  isBusy(id: string): boolean {
    return this.busy().has(id);
  }

  private run(id: string, request: Observable<unknown>, onSuccess: () => void): void {
    if (this.isBusy(id)) return;
    this.setBusy(id, true);
    request.subscribe({
      next: () => {
        this.setBusy(id, false);
        onSuccess();
      },
      error: () => {
        this.setBusy(id, false);
        this.toast.error('Algo deu errado. Tente novamente.');
      },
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

  private markToday(bucket: 'habitDays' | 'routineDays', id: string): void {
    this.activity.update((activity) => {
      if (!activity) return activity;
      const days = new Set(activity[bucket][id] ?? []);
      days.add(todayKey());
      return { ...activity, [bucket]: { ...activity[bucket], [id]: days } };
    });
  }

  private loadRoutineHabits(routines: Routine[]): void {
    if (!routines.length) return;
    forkJoin(
      routines.map((routine) =>
        this.routineService.habits(routine.id).pipe(
          map((r) => [routine.id, r.habits || []] as const),
          catchError(() => of([routine.id, [] as Habit[]] as const)),
        ),
      ),
    ).subscribe((entries) =>
      this.routineHabits.update((current) => ({ ...current, ...Object.fromEntries(entries) })),
    );
  }
}
