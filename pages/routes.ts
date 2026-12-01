import { Routes } from '@angular/router';

export const accountRoutes: Routes = [
    { path: '', pathMatch: 'full', redirectTo: 'profile' },
    { path: 'profile', loadComponent: () => import('./profile/index.component').then(m => m.IndexComponent) },
    { path: 'password', loadComponent: () => import('./password/index.component').then(m => m.IndexComponent) },
    { path: 'sessions', loadComponent: () => import('./sessions/index.component').then(m => m.IndexComponent) },
];
