import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/auth.guard';
import { LayoutComponent } from './layout.component';
import { AuthPageComponent } from './auth-page.component';
import { DashboardComponent } from './dashboard.component';
import { HabitsComponent } from './habits.component';
import { HistoryComponent } from './history.component';
import { ProfileComponent } from './profile.component';
import { SocialComponent } from './social.component';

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
      { path: 'social', component: SocialComponent },
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
