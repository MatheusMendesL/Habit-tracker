import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Habit, Routine, RoutineLog } from '../models/models';

@Injectable({ providedIn: 'root' })
export class RoutineService {
  private readonly api = inject(ApiService);

  list(): Observable<{ routines: Routine[] }> {
    return this.api.get('/routine/');
  }
  create(name: string): Observable<{ routine: Routine }> {
    return this.api.post('/routine/', { name });
  }
  update(id: string, name: string): Observable<{ routine: Routine }> {
    return this.api.put(`/routine/${id}`, { name });
  }
  remove(id: string): Observable<{ success: boolean }> {
    return this.api.delete(`/routine/${id}`);
  }
  complete(id: string, completedAt: string): Observable<{ success: boolean }> {
    return this.api.post(`/routine/${id}/complete`, { completed_at: completedAt });
  }
  logs(
    id: string,
    startDate: Date = new Date(0),
    endDate: Date = new Date(),
  ): Observable<{ logs: RoutineLog[] }> {
    const params = `start_date=${encodeURIComponent(startDate.toISOString())}&end_date=${encodeURIComponent(endDate.toISOString())}`;
    return this.api.get(`/routine/${id}/logs?${params}`);
  }
  habits(id: string): Observable<{ habits: Habit[] }> {
    return this.api.get(`/habit/routine/${id}`);
  }
  addHabit(id: string, habitId: string): Observable<{ success: boolean }> {
    return this.api.post(`/routine/${id}/habits`, { habit_id: habitId });
  }
  removeHabit(id: string, habitId: string): Observable<{ success: boolean }> {
    return this.api.delete(`/routine/${id}/habits/${habitId}`);
  }
  sharedByUser(id: string): Observable<{ routines: Routine[] }> {
    return this.api.get(`/routine/shared/user/${id}`);
  }
}
