import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { ShellComponent } from './layout/shell/shell.component';

const auth = () => import('./features/auth/auth-page.component').then((m) => m.AuthPageComponent);

export const routes: Routes = [
  { path: 'login', loadComponent: auth, canActivate: [guestGuard], title: 'Entrar · Habitflow' },
  {
    path: 'signup',
    loadComponent: auth,
    canActivate: [guestGuard],
    title: 'Criar conta · Habitflow',
  },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        title: 'Hoje · Habitflow',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'habits',
        title: 'Hábitos & rotinas · Habitflow',
        loadComponent: () =>
          import('./features/habits/habits.component').then((m) => m.HabitsComponent),
      },
      {
        path: 'history',
        title: 'Histórico · Habitflow',
        loadComponent: () =>
          import('./features/history/history.component').then((m) => m.HistoryComponent),
      },
      {
        path: 'profile',
        title: 'Meu perfil · Habitflow',
        loadComponent: () =>
          import('./features/profile/profile.component').then((m) => m.ProfileComponent),
      },
      {
        path: 'social/profile/:id',
        title: 'Perfil · Habitflow',
        loadComponent: () =>
          import('./features/social/public-profile.component').then(
            (m) => m.PublicProfileComponent,
          ),
      },
      {
        path: 'social',
        title: 'Comunidade · Habitflow',
        loadComponent: () =>
          import('./features/social/social.component').then((m) => m.SocialComponent),
      },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
