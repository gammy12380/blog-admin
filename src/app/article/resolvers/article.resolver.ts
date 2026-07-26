import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { Article } from '../models/article.model';
import { ArticleService } from '../services/article.service';

export const articleResolver: ResolveFn<Article | null> = (route): Observable<Article | null> => {
  const id = route.paramMap.get('id');

  if (!id) {
    return of(null);
  }

  return inject(ArticleService)
    .getById(id)
    .pipe(map((article) => article ?? null));
};
