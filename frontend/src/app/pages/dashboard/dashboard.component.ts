import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { catchError, forkJoin, of } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { HabitService } from '../../core/services/habit.service';
import { RoutineService } from '../../core/services/routine.service';
import { StatsService } from '../../core/services/stats.service';
import { Habit, Routine, Stats } from '../../core/models/models';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DatePipe],
  template: `
    <div class="page-header">
      <div>
        <p class="eyebrow">VISÃO GERAL</p>
        <h1>Bom dia, {{ auth.user()?.name?.split(' ')?.[0] || 'você' }} <span>✦</span></h1>
        <p class="muted">Um passo de cada vez. Você está no caminho certo.</p>
      </div>
      <a class="primary-button compact" routerLink="/habits">+ Novo hábito</a>
    </div>
    @if (loading()) {
      <div class="loading">Carregando seu progresso...</div>
    } @else if (error()) {
      <div class="error-box">{{ error() }}</div>
    } @else {
      <div class="stats-grid">
        <div class="stat-card">
          <span class="stat-icon purple">◒</span>
          <div>
            <strong>{{ stats()?.completed_habits || 0 }}</strong
            ><small>hábitos concluídos</small>
          </div>
        </div>
        <div class="stat-card">
          <span class="stat-icon orange">♨</span>
          <div>
            <strong>{{ stats()?.current_habit_streak || 0 }} dias</strong
            ><small>streak atual</small>
          </div>
        </div>
        <div class="stat-card">
          <span class="stat-icon green">↗</span>
          <div>
            <strong>{{ stats()?.longest_habit_streak || 0 }} dias</strong
            ><small>melhor streak</small>
          </div>
        </div>
        <div class="stat-card">
          <span class="stat-icon blue">◷</span>
          <div>
            <strong>{{ stats()?.completed_routines || 0 }}</strong
            ><small>rotinas concluídas</small>
          </div>
        </div>
      </div>
      <div class="content-grid">
        <section class="panel">
          <div class="panel-heading">
            <div>
              <h2>Seus hábitos</h2>
              <p class="muted">Continue construindo consistência</p>
            </div>
            <a routerLink="/habits">Ver todos →</a>
          </div>
          @if (!habits().length) {
            <div class="empty">
              Você ainda não criou hábitos.<a routerLink="/habits">Criar primeiro hábito</a>
            </div>
          }
          @for (habit of habits().slice(0, 5); track habit.id) {
            <div class="list-row">
              <span class="check">✓</span>
              <div>
                <strong>{{ habit.name }}</strong
                ><small>{{ habit.description || 'Sem descrição' }}</small>
              </div>
              <span class="arrow">›</span>
            </div>
          }
        </section>
        <section class="panel">
          <div class="panel-heading">
            <div>
              <h2>Suas rotinas</h2>
              <p class="muted">Organize seus hábitos</p>
            </div>
            <a routerLink="/habits">Gerenciar →</a>
          </div>
          @if (!routines().length) {
            <div class="empty">Nenhuma rotina criada ainda.</div>
          }
          @for (routine of routines(); track routine.id) {
            <div class="list-row">
              <span class="routine-icon">▦</span>
              <div>
                <strong>{{ routine.name }}</strong
                ><small>Criada em {{ routine.created_at | date: 'dd/MM/yyyy' }}</small>
              </div>
            </div>
          }
        </section>
      </div>
    }
  `,
  styles: [
    `
      .page-header {
        display: flex;
        justify-content: space-between;
        align-items: end;
        margin-bottom: 32px;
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
      .page-header h1 span {
        color: #f5ae45;
      }
      .muted {
        color: #8993a5;
        font-size: 13px;
      }
      .primary-button {
        background: #635bff;
        color: #fff;
        text-decoration: none;
        border: 0;
        border-radius: 9px;
        padding: 13px 18px;
        font-weight: 700;
        cursor: pointer;
      }
      .compact {
        font-size: 13px;
      }
      .stats-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 16px;
        margin-bottom: 24px;
      }
      .stat-card {
        background: #fff;
        border: 1px solid #e8ebf1;
        border-radius: 14px;
        padding: 20px;
        display: flex;
        gap: 14px;
        align-items: center;
      }
      .stat-icon {
        display: grid;
        place-items: center;
        width: 42px;
        height: 42px;
        border-radius: 12px;
        font-size: 20px;
      }
      .purple {
        background: #efeeff;
        color: #635bff;
      }
      .orange {
        background: #fff2df;
        color: #eb9b31;
      }
      .green {
        background: #e5f8ee;
        color: #2bb673;
      }
      .blue {
        background: #e7f2ff;
        color: #3988e5;
      }
      .stat-card strong {
        display: block;
        color: #152238;
        font-size: 21px;
      }
      .stat-card small,
      .list-row small {
        color: #99a1b0;
        font-size: 11px;
      }
      .content-grid {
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
      .panel-heading {
        display: flex;
        justify-content: space-between;
        align-items: start;
        margin-bottom: 17px;
      }
      .panel h2 {
        color: #152238;
        font-size: 16px;
        margin: 0 0 5px;
      }
      .panel-heading a {
        color: #635bff;
        text-decoration: none;
        font-size: 12px;
        font-weight: 700;
      }
      .list-row {
        display: flex;
        align-items: center;
        gap: 13px;
        border-top: 1px solid #f0f2f6;
        padding: 14px 0;
      }
      .list-row > div {
        flex: 1;
      }
      .list-row strong {
        display: block;
        color: #344054;
        font-size: 13px;
      }
      .check {
        width: 26px;
        height: 26px;
        display: grid;
        place-items: center;
        border-radius: 50%;
        background: #e7f8ef;
        color: #29b574;
        font-weight: 800;
      }
      .routine-icon {
        color: #635bff;
        font-size: 22px;
      }
      .arrow {
        color: #aab1bf;
      }
      .empty {
        padding: 25px 0;
        color: #9aa3b0;
        font-size: 13px;
        text-align: center;
      }
      .empty a {
        display: block;
        color: #635bff;
        margin-top: 8px;
        font-weight: 700;
        text-decoration: none;
      }
      .loading {
        padding: 70px;
        text-align: center;
        color: #8b95a6;
      }
      .error-box {
        background: #fff0f0;
        color: #c53d4a;
        padding: 14px;
        border-radius: 8px;
      }
      @media (max-width: 900px) {
        .stats-grid {
          grid-template-columns: repeat(2, 1fr);
        }
      }
      @media (max-width: 650px) {
        .page-header {
          align-items: start;
          gap: 15px;
          flex-direction: column;
        }
        .content-grid {
          grid-template-columns: 1fr;
        }
        .stats-grid {
          gap: 10px;
        }
        .stat-card {
          padding: 14px;
        }
        .stat-card strong {
          font-size: 17px;
        }
      }
    `,
  ],
})
export class DashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly habitService = inject(HabitService);
  private readonly routineService = inject(RoutineService);
  private readonly statsService = inject(StatsService);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly habits = signal<Habit[]>([]);
  readonly routines = signal<Routine[]>([]);
  readonly stats = signal<Stats | null>(null);
  ngOnInit(): void {
    forkJoin({
      habits: this.habitService.list(),
      routines: this.routineService.list(),
      stats: this.statsService.get().pipe(catchError(() => of({ stats: null }))),
    }).subscribe({
      next: (data) => {
        this.habits.set(data.habits.habits || []);
        this.routines.set(data.routines.routines || []);
        this.stats.set(data.stats.stats);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Não foi possível carregar o dashboard.');
        this.loading.set(false);
      },
    });
  }
}
