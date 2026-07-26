import { TestBed, fakeAsync, tick } from '@angular/core/testing';

import { ArticleService, ArticlePage } from './article.service';
import { Article, ArticleFormValue } from '../models/article.model';

describe('ArticleService', () => {
  let service: ArticleService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ArticleService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should filter seed articles by title search (case-insensitive)', fakeAsync(() => {
    let result: ArticlePage | undefined;
    service.list({ search: 'angular', pageIndex: 0, pageSize: 100 }).subscribe((page) => (result = page));
    tick(500);

    expect(result!.total).toBeGreaterThan(0);
    expect(result!.items.every((article) => article.title.toLowerCase().includes('angular'))).toBeTrue();
  }));

  it('should paginate results according to pageIndex/pageSize', fakeAsync(() => {
    let firstPage: ArticlePage | undefined;
    let secondPage: ArticlePage | undefined;

    service.list({ search: '', pageIndex: 0, pageSize: 5 }).subscribe((page) => (firstPage = page));
    tick(500);
    service.list({ search: '', pageIndex: 1, pageSize: 5 }).subscribe((page) => (secondPage = page));
    tick(500);

    expect(firstPage!.items.length).toBe(5);
    expect(secondPage!.items.length).toBe(5);
    expect(firstPage!.items[0].id).not.toBe(secondPage!.items[0].id);
  }));

  it('should create an article and then find it by id', fakeAsync(() => {
    const value: ArticleFormValue = { title: 'New Post', content: 'content', tags: [], status: 'draft' };
    let created: Article | undefined;
    service.create(value, 'tester@example.com').subscribe((article) => (created = article));
    tick(500);

    let found: Article | undefined;
    service.getById(created!.id).subscribe((article) => (found = article));
    tick(500);

    expect(found?.title).toBe('New Post');
    expect(found?.author).toBe('tester@example.com');
  }));

  it('should remove an article on delete', fakeAsync(() => {
    const value: ArticleFormValue = { title: 'Temp Post', content: 'content', tags: [], status: 'draft' };
    let created: Article | undefined;
    service.create(value, 'tester@example.com').subscribe((article) => (created = article));
    tick(500);

    service.delete(created!.id).subscribe();
    tick(500);

    let found: Article | undefined;
    service.getById(created!.id).subscribe((article) => (found = article));
    tick(500);

    expect(found).toBeUndefined();
  }));
});
