import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Routine, RoutineLog } from '../models/models';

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
  logs(id: string): Observable<{ logs: RoutineLog[] }> {
    return this.api.get(`/routine/${id}/logs`);
  }
}
