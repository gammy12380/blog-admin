import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { ArticleListComponent } from './article-list.component';
import { ArticleService, ArticleQuery } from '../services/article.service';
import { Article } from '../models/article.model';

describe('ArticleListComponent', () => {
  let component: ArticleListComponent;
  let fixture: ComponentFixture<ArticleListComponent>;
  let articleService: jasmine.SpyObj<ArticleService>;

  const sampleArticle: Article = {
    id: '1',
    title: '範例文章',
    author: 'Alice',
    content: '內容',
    tags: [],
    status: 'draft',
    createdAt: new Date()
  };

  beforeEach(async () => {
    articleService = jasmine.createSpyObj<ArticleService>('ArticleService', ['list', 'delete']);
    articleService.list.and.returnValue(of({ items: [sampleArticle], total: 1 }));

    await TestBed.configureTestingModule({
      imports: [ArticleListComponent],
      providers: [provideRouter([]), { provide: ArticleService, useValue: articleService }]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ArticleListComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should load articles on init', fakeAsync(() => {
    fixture.detectChanges();
    tick();

    expect(component.articles()).toEqual([sampleArticle]);
    expect(component.loading()).toBeFalse();
    expect(component.error()).toBeFalse();
  }));

  it('should show an error state when the request fails, and clear it on retry', fakeAsync(() => {
    articleService.list.and.returnValue(throwError(() => new Error('network error')));
    fixture.detectChanges();
    tick();

    expect(component.error()).toBeTrue();
    expect(component.loading()).toBeFalse();

    articleService.list.and.returnValue(of({ items: [sampleArticle], total: 1 }));
    component.retry();
    fixture.detectChanges(); // flushes the signal effect that drives the fetch pipeline
    tick();

    expect(component.error()).toBeFalse();
    expect(component.articles()).toEqual([sampleArticle]);
  }));

  it('should step back to the previous page when the current page becomes empty', fakeAsync(() => {
    articleService.list.and.callFake((query: ArticleQuery) =>
      query.pageIndex === 2
        ? of({ items: [], total: 11 })
        : of({ items: [sampleArticle], total: 11 })
    );

    fixture.detectChanges();
    tick();

    component.onPageChange({ pageIndex: 2, pageSize: 5, length: 11 });
    fixture.detectChanges(); // flushes the signal effect that drives the fetch pipeline
    tick();

    expect(component.pageIndex()).toBe(1);
    expect(component.articles()).toEqual([sampleArticle]);
  }));
});
