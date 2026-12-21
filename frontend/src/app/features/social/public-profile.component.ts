import { Component, inject, OnInit, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { HabitService } from '../../core/services/habit.service';
import { RoutineService } from '../../core/services/routine.service';
import { UserService } from '../../core/services/user.service';
import { Habit, Routine, User } from '../../core/models/models';

@Component({
  selector: 'app-public-profile',
  imports: [DatePipe, RouterLink],
  templateUrl: './public-profile.component.html',
  styles: [
    `
      .page-header {
        display: flex;
        align-items: end;
        justify-content: space-between;
        margin-bottom: 24px;
      }
      .eyebrow {
        color: #635bff;
        font-size: 11px;
        letter-spacing: 1.5px;
        font-weight: 800;
      }
      h1 {
        margin: 10px 0 4px;
        color: #152238;
        font-size: 30px;
      }
      .muted,
      .item p,
      .item small,
      .empty,
      .state {
        color: #8993a5;
        font-size: 13px;
      }
      .profile-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
      }
      .panel {
        padding: 22px;
        border: 1px solid #e8ebf1;
        border-radius: 14px;
        background: #fff;
      }
      .panel h2 {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 0 12px;
        color: #152238;
        font-size: 16px;
      }
      .panel h2 span {
        padding: 4px 8px;
        border-radius: 20px;
        background: #f0efff;
        color: #635bff;
        font-size: 11px;
      }
      .item {
        display: grid;
        gap: 5px;
        padding: 14px 0;
        border-top: 1px solid #f0f2f6;
      }
      .item strong {
        color: #344054;
        font-size: 13px;
      }
      .item p {
        margin: 0;
      }
      .item small {
        font-size: 11px;
      }
      .empty,
      .state {
        padding: 28px 8px;
        text-align: center;
      }
      .error {
        margin-bottom: 14px;
        padding: 14px;
        border-radius: 8px;
        background: #fff0f0;
        color: #c53d4a;
      }
      .secondary-button,
      .back-link {
        color: #635bff;
        font-size: 12px;
        font-weight: 700;
        text-decoration: none;
      }
      .secondary-button {
        padding: 10px 14px;
        border-radius: 8px;
        background: #f0efff;
      }
      @media (max-width: 650px) {
        .profile-grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class PublicProfileComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly userService = inject(UserService);
  private readonly habitService = inject(HabitService);
  private readonly routineService = inject(RoutineService);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly user = signal<User | null>(null);
  readonly habits = signal<Habit[]>([]);
  readonly routines = signal<Routine[]>([]);

  ngOnInit(): void {
    const userId = this.route.snapshot.paramMap.get('id');
    if (!userId) {
      this.error.set('Perfil não encontrado.');
      this.loading.set(false);
      return;
    }

    forkJoin({
      user: this.userService.get(userId),
      habits: this.habitService.sharedByUser(userId),
      routines: this.routineService.sharedByUser(userId),
    }).subscribe({
      next: (data) => {
        this.user.set(data.user.user);
        this.habits.set(data.habits.habits || []);
        this.routines.set(data.routines.routines || []);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Não foi possível carregar este perfil.');
        this.loading.set(false);
      },
    });
  }
}
