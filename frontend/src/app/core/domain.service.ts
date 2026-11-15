import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Habit, HabitLog, Routine, RoutineLog, Stats, User } from './models';

@Injectable({ providedIn: 'root' })
export class DomainService {
  private readonly api = inject(ApiService);

  habits(): Observable<{ habits: Habit[] }> {
    return this.api.get('/habit/');
  }
  createHabit(body: {
    name: string;
    description?: string;
    image_url?: string;
  }): Observable<{ habit: Habit }> {
    return this.api.post('/habit/', body);
  }
  updateHabit(id: string, body: Partial<Habit>): Observable<{ habit: Habit }> {
    return this.api.put(`/habit/${id}`, body);
  }
  deleteHabit(id: string): Observable<{ success: boolean }> {
    return this.api.delete(`/habit/${id}`);
  }
  completeHabit(id: string, completedAt: string): Observable<{ success: boolean }> {
    return this.api.post(`/habit/${id}/complete`, { completed_at: completedAt });
  }
  undoHabit(id: string, completedAt: string): Observable<{ success: boolean }> {
    return this.api.delete(`/habit/${id}/complete`, { completed_at: completedAt });
  }
  habitLogs(id: string): Observable<{ logs: HabitLog[] }> {
    return this.api.get(`/habit/${id}/logs`);
  }

  routines(): Observable<{ routines: Routine[] }> {
    return this.api.get('/routine/');
  }
  createRoutine(name: string): Observable<{ routine: Routine }> {
    return this.api.post('/routine/', { name });
  }
  updateRoutine(id: string, name: string): Observable<{ routine: Routine }> {
    return this.api.put(`/routine/${id}`, { name });
  }
  deleteRoutine(id: string): Observable<{ success: boolean }> {
    return this.api.delete(`/routine/${id}`);
  }
  completeRoutine(id: string, completedAt: string): Observable<{ success: boolean }> {
    return this.api.post(`/routine/${id}/complete`, { completed_at: completedAt });
  }
  routineLogs(id: string): Observable<{ logs: RoutineLog[] }> {
    return this.api.get(`/routine/${id}/logs`);
  }

  stats(): Observable<{ stats: Stats }> {
    return this.api.get('/stats');
  }
  profile(id: string): Observable<{ user: User }> {
    return this.api.get(`/user/GetUserByID/${id}`);
  }
  updateProfile(id: string, body: Partial<User>): Observable<{ user: User }> {
    return this.api.put(`/user/EditUser/${id}`, body);
  }
  searchUsers(name: string): Observable<{ users: User[] }> {
    return this.api.post('/user/SearchUsers', { name });
  }
  followers(id: string): Observable<{ users: User[] }> {
    return this.api.get(`/social/ListFollowers/${id}`);
  }
  following(id: string): Observable<{ users: User[] }> {
    return this.api.get(`/social/ListFollowing/${id}`);
  }
  follow(id: string): Observable<{ success: boolean }> {
    return this.api.post('/social/StartFollowing', { followee_id: id });
  }
  unfollow(id: string): Observable<{ success: boolean }> {
    return this.api.post('/social/Unfollow', { followee_id: id });
  }
}
