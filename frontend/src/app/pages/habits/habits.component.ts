import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HabitService } from '../../core/services/habit.service';
import { RoutineService } from '../../core/services/routine.service';
import { Habit, Routine } from '../../core/models/models';

@Component({
  selector: 'app-habits',
  imports: [ReactiveFormsModule, DatePipe],
  template: `
    <div class="page-header">
      <div>
        <p class="eyebrow">ORGANIZAÇÃO</p>
        <h1>Hábitos e rotinas</h1>
        <p class="muted">Pequenas ações repetidas criam grandes mudanças.</p>
      </div>
      <button class="primary-button" (click)="showHabitForm.set(!showHabitForm())">
        + Novo hábito
      </button>
    </div>
    @if (message()) {
      <div class="success-box">{{ message() }}</div>
    }
    @if (error()) {
      <div class="error-box">{{ error() }}</div>
    }
    @if (showHabitForm()) {
      <form class="create-form panel" [formGroup]="habitForm" (ngSubmit)="createHabit()">
        <h2>Novo hábito</h2>
        <div class="form-grid">
          <label>Nome<input formControlName="name" placeholder="Ex.: Ler 20 páginas" /></label
          ><label>Descrição<input formControlName="description" placeholder="Opcional" /></label>
        </div>
        <div class="form-actions">
          <button type="button" class="secondary-button" (click)="showHabitForm.set(false)">
            Cancelar</button
          ><button class="primary-button" [disabled]="habitForm.invalid">Criar hábito</button>
        </div>
      </form>
    }
    @if (showRoutineForm()) {
      <form
        class="create-form panel routine-form"
        [formGroup]="routineForm"
        (ngSubmit)="createRoutine()"
      >
        <h2>Nova rotina</h2>
        <p class="form-help">Agrupe seus hábitos em uma rotina para acompanhar sua evolução.</p>
        <label
          >Nome da rotina<input formControlName="name" placeholder="Ex.: Rotina da manhã"
        /></label>
        <div class="form-actions">
          <button type="button" class="secondary-button" (click)="showRoutineForm.set(false)">
            Cancelar
          </button>
          <button class="primary-button" [disabled]="routineForm.invalid">Criar rotina</button>
        </div>
      </form>
    }
    <div class="section-title">
      <h2>
        Hábitos <span>{{ habits().length }}</span>
      </h2>
    </div>
    <div class="cards-grid">
      @for (habit of habits(); track habit.id) {
        <article class="habit-card">
          <div class="card-top">
            <span class="habit-dot">✦</span
            ><button class="delete" (click)="deleteHabit(habit)">×</button>
          </div>
          <h3>{{ habit.name }}</h3>
          <p>{{ habit.description || 'Sem descrição' }}</p>
          <small>Criado em {{ habit.created_at | date: 'dd/MM/yyyy' }}</small
          ><button class="complete-button" (click)="completeHabit(habit)">
            ✓ Marcar como concluído hoje
          </button>
        </article>
      } @empty {
        <div class="empty panel">Nenhum hábito encontrado. Comece criando um acima.</div>
      }
    </div>
    <div class="section-title routine-title">
      <h2>
        Rotinas <span>{{ routines().length }}</span>
      </h2>
      <button class="secondary-button" (click)="showRoutineForm.set(!showRoutineForm())">
        + Criar rotina
      </button>
    </div>
    <div class="routine-list">
      @for (routine of routines(); track routine.id) {
        <div class="routine-row">
          <span class="routine-icon">▦</span><strong>{{ routine.name }}</strong
          ><small>{{ routine.created_at | date: 'dd/MM/yyyy' }}</small
          ><button class="delete" (click)="deleteRoutine(routine)">×</button>
        </div>
      } @empty {
        <div class="empty panel">Rotinas ajudam você a agrupar hábitos.</div>
      }
    </div>
  `,
  styles: [
    `
      .page-header {
        display: flex;
        justify-content: space-between;
        align-items: end;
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
      .primary-button,
      .secondary-button {
        border: 0;
        border-radius: 9px;
        padding: 12px 17px;
        font-weight: 700;
        cursor: pointer;
      }
      .primary-button {
        background: #635bff;
        color: #fff;
      }
      .secondary-button {
        background: #f0efff;
        color: #635bff;
      }
      .panel,
      .habit-card,
      .routine-row {
        background: #fff;
        border: 1px solid #e8ebf1;
        border-radius: 14px;
      }
      .create-form {
        margin-bottom: 25px;
        padding: 22px;
      }
      .create-form h2,
      .section-title h2 {
        color: #152238;
        font-size: 17px;
      }
      .form-help {
        color: #8993a5;
        font-size: 12px;
        margin: -5px 0 18px;
      }
      .routine-form {
        max-width: 620px;
      }
      .form-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 15px;
      }
      label {
        display: grid;
        gap: 7px;
        color: #455167;
        font-size: 12px;
        font-weight: 700;
      }
      input {
        padding: 12px;
        border: 1px solid #e1e5ec;
        border-radius: 8px;
        font: inherit;
        outline: none;
      }
      .form-actions {
        display: flex;
        justify-content: end;
        gap: 10px;
        margin-top: 18px;
      }
      .success-box {
        color: #168b57;
        background: #e8faf0;
        border-radius: 8px;
        padding: 12px;
        margin-bottom: 16px;
      }
      .error-box {
        color: #c53d4a;
        background: #fff0f0;
        border-radius: 8px;
        padding: 12px;
        margin-bottom: 16px;
      }
      .section-title {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin: 25px 0 12px;
      }
      .section-title span {
        font-size: 11px;
        color: #635bff;
        background: #f0efff;
        border-radius: 20px;
        padding: 4px 8px;
      }
      .cards-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
      }
      .habit-card {
        padding: 20px;
      }
      .card-top {
        display: flex;
        justify-content: space-between;
      }
      .habit-dot {
        display: grid;
        place-items: center;
        width: 33px;
        height: 33px;
        border-radius: 10px;
        background: #efeeff;
        color: #635bff;
      }
      .delete {
        border: 0;
        background: none;
        color: #b4bbc7;
        font-size: 20px;
        cursor: pointer;
      }
      .habit-card h3 {
        font-size: 15px;
        color: #27364c;
        margin: 18px 0 7px;
      }
      .habit-card p {
        color: #8993a5;
        font-size: 12px;
        min-height: 30px;
      }
      .habit-card small,
      .routine-row small {
        color: #a0a8b6;
        font-size: 11px;
      }
      .complete-button {
        width: 100%;
        margin-top: 18px;
        padding: 10px;
        border: 1px solid #dcdafc;
        border-radius: 8px;
        color: #635bff;
        background: #fafaff;
        cursor: pointer;
        font-weight: 700;
        font-size: 11px;
      }
      .routine-title {
        margin-top: 38px;
      }
      .routine-list {
        display: grid;
        gap: 8px;
      }
      .routine-row {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 15px;
      }
      .routine-row strong {
        color: #344054;
        flex: 1;
      }
      .routine-icon {
        color: #635bff;
        font-size: 21px;
      }
      .empty {
        padding: 30px;
        text-align: center;
        color: #9aa3b0;
        font-size: 13px;
      }
      @media (max-width: 800px) {
        .cards-grid {
          grid-template-columns: 1fr 1fr;
        }
      }
      @media (max-width: 560px) {
        .page-header {
          align-items: start;
          flex-direction: column;
        }
        .form-grid,
        .cards-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class HabitsComponent implements OnInit {
  private readonly habitService = inject(HabitService);
  private readonly routineService = inject(RoutineService);
  private readonly fb = inject(FormBuilder);
  readonly habits = signal<Habit[]>([]);
  readonly routines = signal<Routine[]>([]);
  readonly showHabitForm = signal(false);
  readonly showRoutineForm = signal(false);
  readonly message = signal('');
  readonly error = signal('');
  readonly habitForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: [''],
  });
  readonly routineForm = this.fb.nonNullable.group({
    name: ['', Validators.required],
  });
  ngOnInit(): void {
    this.load();
  }
  load(): void {
    this.habitService.list().subscribe({
      next: (r: { habits: any }) => this.habits.set(r.habits || []),
      error: () => this.error.set('Não foi possível carregar os hábitos.'),
    });
    this.routineService.list().subscribe({
      next: (r: { routines: any }) => this.routines.set(r.routines || []),
      error: () => this.error.set('Não foi possível carregar as rotinas.'),
    });
  }
  createHabit(): void {
    if (this.habitForm.invalid) return;
    this.habitService.create(this.habitForm.getRawValue()).subscribe({
      next: () => {
        this.message.set('Hábito criado com sucesso.');
        this.habitForm.reset();
        this.showHabitForm.set(false);
        this.load();
      },
      error: () => this.error.set('Não foi possível criar o hábito.'),
    });
  }
  completeHabit(habit: Habit): void {
    this.habitService.complete(habit.id, new Date().toISOString()).subscribe({
      next: () => this.message.set(`"${habit.name}" concluído hoje!`),
      error: () => this.error.set('Não foi possível registrar a conclusão.'),
    });
  }
  deleteHabit(habit: Habit): void {
    if (!confirm(`Excluir "${habit.name}"?`)) return;
    this.habitService.remove(habit.id).subscribe({
      next: () => this.load(),
      error: () => this.error.set('Não foi possível excluir o hábito.'),
    });
  }
  createRoutine(): void {
    if (this.routineForm.invalid) return;
    this.routineService.create(this.routineForm.getRawValue().name.trim()).subscribe({
      next: () => {
        this.message.set('Rotina criada com sucesso.');
        this.routineForm.reset();
        this.showRoutineForm.set(false);
        this.load();
      },
      error: () => this.error.set('Não foi possível criar a rotina.'),
    });
  }
  deleteRoutine(routine: Routine): void {
    if (!confirm(`Excluir "${routine.name}"?`)) return;
    this.routineService.remove(routine.id).subscribe({ next: () => this.load() });
  }
}
