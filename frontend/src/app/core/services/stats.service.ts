import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { Stats } from '../models/models';

@Injectable({ providedIn: 'root' })
export class StatsService {
  private readonly api = inject(ApiService);
  get(): Observable<{ stats: Stats }> {
    return this.api.get('/stats');
  }
}
