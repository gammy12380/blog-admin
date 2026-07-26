import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, convertToParamMap } from '@angular/router';
import { Observable, of } from 'rxjs';
import { articleResolver } from './article.resolver';
import { ArticleService } from '../services/article.service';
import { Article } from '../models/article.model';

describe('articleResolver', () => {
  let articleService: jasmine.SpyObj<ArticleService>;

  beforeEach(() => {
    articleService = jasmine.createSpyObj<ArticleService>('ArticleService', ['getById']);

    TestBed.configureTestingModule({
      providers: [{ provide: ArticleService, useValue: articleService }]
    });
  });

  function runResolver(paramMap: Record<string, string>): Observable<Article | null> {
    const route = { paramMap: convertToParamMap(paramMap) } as ActivatedRouteSnapshot;

    return TestBed.runInInjectionContext(() =>
      articleResolver(route, {} as RouterStateSnapshot)
    ) as Observable<Article | null>;
  }

  it('should resolve to null when there is no id route param', (done) => {
    runResolver({}).subscribe((value) => {
      expect(value).toBeNull();
      expect(articleService.getById).not.toHaveBeenCalled();
      done();
    });
  });

  it('should fetch the article by id', (done) => {
    const article = { id: '1' } as Article;
    articleService.getById.and.returnValue(of(article));

    runResolver({ id: '1' }).subscribe((value) => {
      expect(value).toBe(article);
      expect(articleService.getById).toHaveBeenCalledWith('1');
      done();
    });
  });

  it('should resolve to null when the article is not found', (done) => {
    articleService.getById.and.returnValue(of(undefined));

    runResolver({ id: 'missing' }).subscribe((value) => {
      expect(value).toBeNull();
      done();
    });
  });
});
