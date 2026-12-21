import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { HabitService } from '../../core/services/habit.service';
import { RoutineService } from '../../core/services/routine.service';
import { Habit, Routine } from '../../core/models/models';

type PendingDelete = {
  type: 'habit' | 'routine';
  id: string;
  name: string;
};

@Component({
  selector: 'app-habits',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './habits.component.html',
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
        display: grid;
        gap: 14px;
        padding: 15px;
      }
      .routine-heading {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .routine-heading strong {
        color: #344054;
        flex: 1;
      }
      .routine-icon {
        color: #635bff;
        font-size: 21px;
      }
      .routine-habits {
        display: grid;
        gap: 8px;
        padding-left: 35px;
      }
      .routine-habits > strong {
        color: #455167;
        font-size: 12px;
      }
      .routine-habit {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        color: #667085;
        font-size: 12px;
      }
      .remove-habit {
        border: 0;
        background: none;
        color: #c53d4a;
        cursor: pointer;
        font-size: 11px;
      }
      .dialog-backdrop {
        position: fixed;
        inset: 0;
        z-index: 1000;
        display: grid;
        place-items: center;
        padding: 24px;
        background: rgb(18 25 43 / 55%);
      }
      .confirm-dialog {
        width: min(100%, 430px);
        padding: 26px;
        border: 1px solid #e8ebf1;
        border-radius: 18px;
        background: #fff;
      }
      .dialog-icon {
        display: grid;
        width: 44px;
        height: 44px;
        place-items: center;
        border-radius: 14px;
        background: #fff0ef;
        color: #d92d20;
        font-size: 22px;
        font-weight: 800;
      }
      .confirm-dialog h2 {
        margin: 18px 0 8px;
        color: #152238;
        font-size: 20px;
      }
      .confirm-dialog p {
        margin: 0;
        color: #667085;
        font-size: 14px;
        line-height: 1.6;
      }
      .confirm-dialog .dialog-error {
        margin-top: 12px;
        color: #c53d4a;
      }
      .dialog-actions {
        display: flex;
        justify-content: end;
        gap: 10px;
        margin-top: 24px;
      }
      .danger-button {
        border: 0;
        border-radius: 9px;
        padding: 12px 17px;
        background: #d92d20;
        color: #fff;
        font-weight: 700;
        cursor: pointer;
      }
      .dialog-actions button:disabled {
        cursor: wait;
        opacity: 0.65;
      }
      .add-habit-control {
        max-width: 320px;
        margin-top: 6px;
      }
      select {
        padding: 10px;
        border: 1px solid #e1e5ec;
        border-radius: 8px;
        font: inherit;
        color: #455167;
        background: #fff;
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
  readonly routineHabits = signal<Record<string, Habit[]>>({});
  readonly showHabitForm = signal(false);
  readonly showRoutineForm = signal(false);
  readonly message = signal('');
  readonly error = signal('');
  readonly pendingDelete = signal<PendingDelete | null>(null);
  readonly deleting = signal(false);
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
    this.error.set('');
    this.habitService.list().subscribe({
      next: (r) => this.habits.set(r.habits || []),
      error: () => this.error.set('Não foi possível carregar os hábitos.'),
    });
    this.routineService.list().subscribe({
      next: (r) => {
        const routines = r.routines || [];
        this.routines.set(routines);
        this.loadRoutineHabits(routines);
      },
      error: () => this.error.set('Não foi possível carregar as rotinas.'),
    });
  }
  private loadRoutineHabits(routines: Routine[]): void {
    routines.forEach((routine) => {
      this.routineService.habits(routine.id).subscribe({
        next: ({ habits }) =>
          this.routineHabits.update((current) => ({ ...current, [routine.id]: habits || [] })),
        error: () =>
          this.error.set(`Não foi possível carregar os hábitos da rotina "${routine.name}".`),
      });
    });
  }
  availableHabits(routineId: string): Habit[] {
    const assigned = new Set((this.routineHabits()[routineId] || []).map((habit) => habit.id));
    return this.habits().filter((habit) => !assigned.has(habit.id));
  }
  addHabitToRoutine(routineId: string, event: Event): void {
    const select = event.target as HTMLSelectElement;
    const habitId = select.value;
    if (!habitId) return;
    this.error.set('');
    this.routineService.addHabit(routineId, habitId).subscribe({
      next: () => {
        select.value = '';
        this.message.set('Hábito adicionado à rotina.');
        const routine = this.routines().find((item) => item.id === routineId);
        if (routine) this.loadRoutineHabits([routine]);
      },
      error: () => this.error.set('Não foi possível adicionar o hábito à rotina.'),
    });
  }
  removeHabitFromRoutine(routineId: string, habit: Habit): void {
    this.error.set('');
    this.routineService.removeHabit(routineId, habit.id).subscribe({
      next: () => {
        this.message.set('Hábito removido da rotina.');
        const routine = this.routines().find((item) => item.id === routineId);
        if (routine) this.loadRoutineHabits([routine]);
      },
      error: () => this.error.set('Não foi possível remover o hábito da rotina.'),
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
    this.error.set('');
    this.pendingDelete.set({ type: 'habit', id: habit.id, name: habit.name });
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
    this.error.set('');
    this.pendingDelete.set({ type: 'routine', id: routine.id, name: routine.name });
  }
  cancelDelete(): void {
    if (this.deleting()) return;
    this.pendingDelete.set(null);
  }
  confirmDelete(): void {
    const pending = this.pendingDelete();
    if (!pending || this.deleting()) return;

    this.deleting.set(true);
    this.error.set('');
    const request =
      pending.type === 'habit'
        ? this.habitService.remove(pending.id)
        : this.routineService.remove(pending.id);
    request.subscribe({
      next: () => {
        this.pendingDelete.set(null);
        this.deleting.set(false);
        this.message.set(
          pending.type === 'habit'
            ? 'Hábito excluído com sucesso.'
            : 'Rotina excluída com sucesso.',
        );
        this.load();
      },
      error: () => {
        this.deleting.set(false);
        this.error.set(
          `Não foi possível excluir ${pending.type === 'habit' ? 'o hábito' : 'a rotina'}.`,
        );
      },
    });
  }
}
