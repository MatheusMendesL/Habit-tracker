import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { User } from '../models/models';

@Injectable({ providedIn: 'root' })
export class SocialService {
  private readonly api = inject(ApiService);
  searchUsers(query: string): Observable<{ users: User[] }> {
    const filter = query.includes('@') ? { email: query } : { name: query };
    return this.api.post('/user/SearchUsers', filter);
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
