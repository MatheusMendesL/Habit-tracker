import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';
import { LayoutComponent } from './components/layout/layout.component';
import { AuthPageComponent } from './pages/auth/auth-page.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { HabitsComponent } from './pages/habits/habits.component';
import { HistoryComponent } from './pages/history/history.component';
import { ProfileComponent } from './pages/profile/profile.component';
import { SocialComponent } from './pages/social/social.component';
import { PublicProfileComponent } from './pages/social/public-profile.component';

export const routes: Routes = [
  { path: 'login', component: AuthPageComponent, canActivate: [guestGuard] },
  { path: 'signup', component: AuthPageComponent, canActivate: [guestGuard] },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'habits', component: HabitsComponent },
      { path: 'history', component: HistoryComponent },
      { path: 'profile', component: ProfileComponent },
      { path: 'social/profile/:id', component: PublicProfileComponent },
      { path: 'social', component: SocialComponent },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
