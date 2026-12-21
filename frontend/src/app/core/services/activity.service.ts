import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, switchMap } from 'rxjs';
import { Habit, Routine } from '../models/models';
import { HabitService } from './habit.service';
import { RoutineService } from './routine.service';
import { dayKey } from '../../shared/utils/date';

export interface CheckIn {
  id: string;
  kind: 'habit' | 'routine';
  refId: string;
  name: string;
  date: string;
}

export interface Activity {
  habits: Habit[];
  routines: Routine[];
  /** habit id → day keys with a completion */
  habitDays: Record<string, Set<string>>;
  /** routine id → day keys with a completion */
  routineDays: Record<string, Set<string>>;
  /** every completion, newest first */
  checkIns: CheckIn[];
}

/**
 * Loads habits, routines and their completion logs in one go, so pages can
 * show "done today", per-item streaks, heatmaps and the history timeline.
 */
@Injectable({ providedIn: 'root' })
export class ActivityService {
  private readonly habitService = inject(HabitService);
  private readonly routineService = inject(RoutineService);

  load(): Observable<Activity> {
    return forkJoin({
      habits: this.habitService.list().pipe(map((r) => r.habits || [])),
      routines: this.routineService.list().pipe(map((r) => r.routines || [])),
    }).pipe(
      switchMap(({ habits, routines }) => {
        const habitLogs = habits.map((habit) =>
          this.habitService.logs(habit.id).pipe(
            map((r) => r.logs || []),
            catchError(() => of([])),
          ),
        );
        const routineLogs = routines.map((routine) =>
          this.routineService.logs(routine.id).pipe(
            map((r) => r.logs || []),
            catchError(() => of([])),
          ),
        );
        return forkJoin({
          habitLogs: habitLogs.length ? forkJoin(habitLogs) : of([]),
          routineLogs: routineLogs.length ? forkJoin(routineLogs) : of([]),
        }).pipe(
          map(({ habitLogs, routineLogs }) => {
            const habitDays: Record<string, Set<string>> = {};
            const routineDays: Record<string, Set<string>> = {};
            const checkIns: CheckIn[] = [];

            habits.forEach((habit, i) => {
              habitDays[habit.id] = new Set();
              for (const log of habitLogs[i] ?? []) {
                habitDays[habit.id].add(dayKey(log.completed_at));
                checkIns.push({
                  id: `h-${habit.id}-${log.completed_at}`,
                  kind: 'habit',
                  refId: habit.id,
                  name: habit.name,
                  date: log.completed_at,
                });
              }
            });

            routines.forEach((routine, i) => {
              routineDays[routine.id] = new Set();
              for (const log of routineLogs[i] ?? []) {
                routineDays[routine.id].add(dayKey(log.completed_at));
                checkIns.push({
                  id: `r-${routine.id}-${log.completed_at}`,
                  kind: 'routine',
                  refId: routine.id,
                  name: routine.name,
                  date: log.completed_at,
                });
              }
            });

            checkIns.sort((a, b) => b.date.localeCompare(a.date));
            return { habits, routines, habitDays, routineDays, checkIns };
          }),
        );
      }),
    );
  }

  /** day key → number of completions */
  static countByDay(checkIns: CheckIn[]): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const item of checkIns) {
      const key = dayKey(item.date);
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  }
}
