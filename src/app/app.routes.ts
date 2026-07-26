import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'articles' },
  {
    path: 'login',
    loadChildren: () => import('./auth/auth.routes').then((m) => m.AUTH_ROUTES)
  },
  {
    path: 'articles',
    canActivate: [authGuard],
    loadChildren: () => import('./article/article.routes').then((m) => m.ARTICLE_ROUTES)
  },
  { path: '**', redirectTo: 'login' }
];
