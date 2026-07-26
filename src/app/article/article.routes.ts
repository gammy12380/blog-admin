import { Routes } from '@angular/router';
import { ArticleListComponent } from './article-list/article-list.component';
import { ArticleFormComponent } from './article-form/article-form.component';
import { articleResolver } from './resolvers/article.resolver';
import { unsavedChangesGuard } from '../core/guards/unsaved-changes.guard';

export const ARTICLE_ROUTES: Routes = [
  { path: '', component: ArticleListComponent },
  { path: 'new', component: ArticleFormComponent, canDeactivate: [unsavedChangesGuard] },
  {
    path: ':id/edit',
    component: ArticleFormComponent,
    resolve: { article: articleResolver },
    canDeactivate: [unsavedChangesGuard]
  }
];
