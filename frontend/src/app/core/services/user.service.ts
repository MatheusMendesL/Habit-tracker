import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { User } from '../models/models';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly api = inject(ApiService);
  get(id: string): Observable<{ user: User }> {
    return this.api.get(`/user/GetUserByID/${id}`);
  }
  update(id: string, body: Partial<User>): Observable<{ user: User }> {
    return this.api.put(`/user/EditUser/${id}`, body);
  }
  search(name: string): Observable<{ users: User[] }> {
    return this.api.post('/user/SearchUsers', { name });
  }
}
