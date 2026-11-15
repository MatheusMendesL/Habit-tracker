import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Habit, HabitLog } from '../models/models';

@Injectable({ providedIn: 'root' })
export class HabitService {
  private readonly api = inject(ApiService);

  list(): Observable<{ habits: Habit[] }> {
    return this.api.get('/habit/');
  }
  create(body: {
    name: string;
    description?: string;
    image_url?: string;
  }): Observable<{ habit: Habit }> {
    return this.api.post('/habit/', body);
  }
  update(id: string, body: Partial<Habit>): Observable<{ habit: Habit }> {
    return this.api.put(`/habit/${id}`, body);
  }
  remove(id: string): Observable<{ success: boolean }> {
    return this.api.delete(`/habit/${id}`);
  }
  complete(id: string, completedAt: string): Observable<{ success: boolean }> {
    return this.api.post(`/habit/${id}/complete`, { completed_at: completedAt });
  }
  logs(id: string): Observable<{ logs: HabitLog[] }> {
    return this.api.get(`/habit/${id}/logs`);
  }
}
