import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { delay, map, take } from 'rxjs/operators';
import { Article, ArticleFormValue } from '../models/article.model';

export interface ArticleQuery {
  search: string;
  pageIndex: number;
  pageSize: number;
}

export interface ArticlePage {
  items: Article[];
  total: number;
}

const SIMULATED_DELAY = 400;

function createSeedArticles(): Article[] {
  const seeds: Array<[string, string, string[], Article['status']]> = [
    ['Angular Standalone Components 入門', 'Alice', ['Angular', 'TypeScript'], 'published'],
    ['用 RxJS 做搜尋防抖', 'Bob', ['RxJS', 'Angular'], 'published'],
    ['Reactive Form 完整教學', 'Alice', ['Angular', '前端'], 'draft'],
    ['CanActivate Guard 實戰', 'Carol', ['Angular', '後端'], 'published'],
    ['TypeScript 泛型筆記', 'Bob', ['TypeScript'], 'draft'],
    ['我的週末爬山紀錄', 'Carol', ['生活'], 'published'],
    ['Angular Material 元件速查', 'Alice', ['Angular', '前端'], 'published'],
    ['OnPush 變更偵測原理', 'Bob', ['Angular', 'TypeScript'], 'draft'],
    ['Lazy Loading 模組拆分策略', 'Carol', ['Angular', '後端'], 'published'],
    ['RxJS Subject 家族比較', 'Alice', ['RxJS'], 'draft'],
    ['前端測試策略：Jasmine vs Jest', 'Bob', ['前端', 'TypeScript'], 'published'],
    ['咖啡沖煮筆記', 'Carol', ['生活'], 'draft']
  ];

  return seeds.map(([title, author, tags, status], index) => ({
    id: `${index + 1}`,
    title,
    author,
    content: `這是「${title}」的內文範例，用來展示文章管理系統的假資料。`,
    tags,
    status,
    createdAt: new Date(Date.now() - index * 86_400_000)
  }));
}

@Injectable({
  providedIn: 'root'
})
export class ArticleService {
  private readonly articles$ = new BehaviorSubject<Article[]>(createSeedArticles());

  list(query: ArticleQuery): Observable<ArticlePage> {
    return this.articles$.pipe(
      take(1),
      map((articles) => {
        const search = query.search.trim().toLowerCase();
        const filtered = search
          ? articles.filter((article) => article.title.toLowerCase().includes(search))
          : articles;

        const sorted = [...filtered].sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
        );

        const start = query.pageIndex * query.pageSize;
        const items = sorted.slice(start, start + query.pageSize);

        return { items, total: filtered.length };
      }),
      delay(SIMULATED_DELAY)
    );
  }

  getById(id: string): Observable<Article | undefined> {
    return this.articles$.pipe(
      take(1),
      map((articles) => articles.find((article) => article.id === id)),
      delay(SIMULATED_DELAY)
    );
  }

  create(value: ArticleFormValue, author: string): Observable<Article> {
    const article: Article = {
      ...value,
      id: crypto.randomUUID(),
      author,
      createdAt: new Date()
    };

    return this.articles$.pipe(
      take(1),
      delay(SIMULATED_DELAY),
      map((articles) => {
        this.articles$.next([article, ...articles]);
        return article;
      })
    );
  }

  update(id: string, value: ArticleFormValue): Observable<Article> {
    return this.articles$.pipe(
      take(1),
      delay(SIMULATED_DELAY),
      map((articles) => {
        let updated: Article | undefined;
        const next = articles.map((article) => {
          if (article.id !== id) {
            return article;
          }
          updated = { ...article, ...value };
          return updated;
        });

        if (!updated) {
          throw new Error(`Article ${id} not found`);
        }

        this.articles$.next(next);
        return updated;
      })
    );
  }

  delete(id: string): Observable<void> {
    return this.articles$.pipe(
      take(1),
      delay(SIMULATED_DELAY),
      map((articles) => {
        this.articles$.next(articles.filter((article) => article.id !== id));
      })
    );
  }
}
