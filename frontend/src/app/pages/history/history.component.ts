import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import { HabitService } from '../../core/services/habit.service';
import { RoutineService } from '../../core/services/routine.service';
import { Habit, HabitLog, Routine, RoutineLog } from '../../core/models/models';

@Component({
  selector: 'app-history',
  imports: [DatePipe],
  template: `
    <div class="page-header">
      <div>
        <p class="eyebrow">PROGRESSO</p>
        <h1>Histórico</h1>
        <p class="muted">Veja as pequenas vitórias que você acumulou.</p>
      </div>
    </div>
    @if (loading()) {
      <div class="loading">Carregando histórico...</div>
    } @else {
      <div class="history-grid">
        <section class="panel">
          <h2>Conclusões de hábitos</h2>
          @for (item of habitEntries(); track item.id) {
            <div class="history-row">
              <span class="dot">✓</span>
              <div>
                <strong>{{ item.name }}</strong
                ><small>{{ item.date | date: 'dd/MM/yyyy, HH:mm' }}</small>
              </div>
            </div>
          } @empty {
            <div class="empty">Nenhuma conclusão registrada.</div>
          }
        </section>
        <section class="panel">
          <h2>Conclusões de rotinas</h2>
          @for (item of routineEntries(); track item.id) {
            <div class="history-row">
              <span class="dot routine">✓</span>
              <div>
                <strong>{{ item.name }}</strong
                ><small>{{ item.date | date: 'dd/MM/yyyy, HH:mm' }}</small>
              </div>
            </div>
          } @empty {
            <div class="empty">Nenhuma conclusão registrada.</div>
          }
        </section>
      </div>
    }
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
      .history-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
      }
      .panel {
        background: #fff;
        border: 1px solid #e8ebf1;
        border-radius: 14px;
        padding: 22px;
      }
      .panel h2 {
        color: #152238;
        font-size: 16px;
        margin: 0 0 15px;
      }
      .history-row {
        display: flex;
        gap: 13px;
        padding: 14px 0;
        border-top: 1px solid #f0f2f6;
      }
      .history-row div {
        display: grid;
        gap: 4px;
      }
      .history-row strong {
        font-size: 13px;
        color: #344054;
      }
      .history-row small {
        font-size: 11px;
        color: #99a1b0;
      }
      .dot {
        display: grid;
        place-items: center;
        width: 25px;
        height: 25px;
        border-radius: 50%;
        background: #e8f9ef;
        color: #29b574;
      }
      .routine {
        background: #efeeff;
        color: #635bff;
      }
      .empty,
      .loading {
        text-align: center;
        color: #9aa3b0;
        font-size: 13px;
        padding: 30px;
      }
      @media (max-width: 650px) {
        .history-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class HistoryComponent implements OnInit {
  private readonly habitService = inject(HabitService);
  private readonly routineService = inject(RoutineService);
  readonly loading = signal(true);
  readonly habitEntries = signal<{ id: string; name: string; date: string }[]>([]);
  readonly routineEntries = signal<{ id: string; name: string; date: string }[]>([]);
  ngOnInit(): void {
    forkJoin({ habits: this.habitService.list(), routines: this.routineService.list() }).subscribe({
      next: (data) => {
        const habitRequests = data.habits.habits.map((habit) => this.habitService.logs(habit.id));
        const routineRequests = data.routines.routines.map((routine) =>
          this.routineService.logs(routine.id),
        );
        forkJoin({
          habitLogs: habitRequests.length ? forkJoin(habitRequests) : [[]],
          routineLogs: routineRequests.length ? forkJoin(routineRequests) : [[]],
        }).subscribe((logs) => {
          this.habitEntries.set(
            this.flattenHabits(data.habits.habits, logs.habitLogs as { logs: HabitLog[] }[]),
          );
          this.routineEntries.set(
            this.flattenRoutines(
              data.routines.routines,
              logs.routineLogs as { logs: RoutineLog[] }[],
            ),
          );
          this.loading.set(false);
        });
      },
      error: () => this.loading.set(false),
    });
  }
  private flattenHabits(
    habits: Habit[],
    responses: { logs: HabitLog[] }[],
  ): { id: string; name: string; date: string }[] {
    return responses
      .flatMap((response, index) =>
        (response.logs || []).map((log) => ({
          id: `${habits[index].id}-${log.completed_at}`,
          name: habits[index].name,
          date: log.completed_at,
        })),
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }
  private flattenRoutines(
    routines: Routine[],
    responses: { logs: RoutineLog[] }[],
  ): { id: string; name: string; date: string }[] {
    return responses
      .flatMap((response, index) =>
        (response.logs || []).map((log) => ({
          id: `${routines[index].id}-${log.completed_at}`,
          name: routines[index].name,
          date: log.completed_at,
        })),
      )
      .sort((a, b) => b.date.localeCompare(a.date));
  }
}
