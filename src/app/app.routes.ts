import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'welcome',
    loadComponent: () => import('./features/onboarding/onboarding.component').then(m => m.OnboardingComponent)
  },
  {
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'plan/new',
        loadComponent: () => import('./features/plan-form/plan-form.component').then(m => m.PlanFormComponent)
      },
      {
        path: 'plan/:id',
        loadComponent: () => import('./features/plan-detail/plan-detail.component').then(m => m.PlanDetailComponent)
      },
      {
        path: 'plan/:id/edit',
        loadComponent: () => import('./features/plan-form/plan-form.component').then(m => m.PlanFormComponent)
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings.component').then(m => m.SettingsComponent)
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
