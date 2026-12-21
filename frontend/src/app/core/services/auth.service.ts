import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { ApiService } from './api.service';
import { AuthPayload, User } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly userSubject = new BehaviorSubject<User | null>(this.readUser());
  readonly user$ = this.userSubject.asObservable();
  readonly user = signal<User | null>(this.userSubject.value);

  login(email: string, password: string): Observable<AuthPayload> {
    return this.api
      .post<AuthPayload>('/auth/login', { email, password })
      .pipe(tap((payload) => this.saveSession(payload)));
  }

  signup(name: string, email: string, tel: string, password: string): Observable<AuthPayload> {
    return this.api
      .post<AuthPayload>('/auth/signup', { name, email, tel, password })
      .pipe(tap((payload) => this.saveSession(payload)));
  }

  refresh(): Observable<{ accessToken: string }> {
    return this.api
      .post<{
        accessToken: string;
      }>('/auth/refresh', { refreshToken: localStorage.getItem('refreshToken') })
      .pipe(tap(({ accessToken }) => localStorage.setItem('accessToken', accessToken)));
  }

  logout(): void {
    const request = this.api.post<null>('/auth/logout', {});
    request.subscribe({ complete: () => this.clearSession(), error: () => this.clearSession() });
  }

  clearSession(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    this.userSubject.next(null);
    this.user.set(null);
    void this.router.navigate(['/login']);
  }

  updateUser(user: User): void {
    localStorage.setItem('user', JSON.stringify(user));
    this.userSubject.next(user);
    this.user.set(user);
  }

  accessToken(): string | null {
    return localStorage.getItem('accessToken');
  }

  isAuthenticated(): boolean {
    return Boolean(this.accessToken());
  }

  private saveSession(payload: AuthPayload): void {
    localStorage.setItem('accessToken', payload.accessToken);
    localStorage.setItem('refreshToken', payload.refreshToken);
    localStorage.setItem('user', JSON.stringify(payload.user));
    this.userSubject.next(payload.user);
    this.user.set(payload.user);
  }

  private readUser(): User | null {
    const value = localStorage.getItem('user');
    if (!value) return null;
    try {
      return JSON.parse(value) as User;
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  }
}
