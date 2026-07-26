import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { EMPTY } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs/operators';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Article } from '../models/article.model';
import { ArticleService } from '../services/article.service';
import { ArticleItemComponent } from '../article-item/article-item.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-article-list',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatPaginatorModule,
    MatProgressSpinnerModule,
    ArticleItemComponent
  ],
  templateUrl: './article-list.component.html',
  styleUrl: './article-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ArticleListComponent {
  private readonly articleService = inject(ArticleService);
  private readonly dialog = inject(MatDialog);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);

  readonly pageSizeOptions = [5, 10, 20];

  readonly pageIndex = signal(0);
  readonly pageSize = signal(5);
  private readonly refreshTick = signal(0);

  readonly searchControl = new FormControl('', { nonNullable: true });
  private readonly search = toSignal(
    this.searchControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      tap(() => this.pageIndex.set(0))
    ),
    { initialValue: '' }
  );

  readonly articles = signal<Article[]>([]);
  readonly total = signal(0);
  readonly loading = signal(false);
  readonly error = signal(false);

  private readonly query = computed(() => ({
    search: this.search(),
    pageIndex: this.pageIndex(),
    pageSize: this.pageSize(),
    tick: this.refreshTick()
  }));

  constructor() {
    // A single reactive pipeline (rather than calling loadArticles() imperatively from
    // four different places) so switchMap can cancel a stale in-flight request whenever
    // search/pagination/refresh changes faster than the simulated network delay.
    toObservable(this.query)
      .pipe(
        switchMap(({ search, pageIndex, pageSize }) => {
          this.loading.set(true);
          this.error.set(false);

          return this.articleService.list({ search, pageIndex, pageSize }).pipe(
            catchError(() => {
              this.loading.set(false);
              this.error.set(true);
              return EMPTY;
            })
          );
        }),
        takeUntilDestroyed()
      )
      .subscribe((page) => {
        this.loading.set(false);

        if (page.items.length === 0 && page.total > 0 && this.pageIndex() > 0) {
          this.pageIndex.update((index) => index - 1);
          return;
        }

        this.articles.set(page.items);
        this.total.set(page.total);
      });
  }

  onCreate(): void {
    this.router.navigate(['/articles', 'new']);
  }

  onEdit(id: string): void {
    this.router.navigate(['/articles', id, 'edit']);
  }

  onDelete(id: string): void {
    const article = this.articles().find((item) => item.id === id);

    this.dialog
      .open(ConfirmDialogComponent, {
        data: {
          title: '刪除文章',
          message: `確定要刪除「${article?.title}」嗎？此操作無法復原。`
        }
      })
      .afterClosed()
      .subscribe((confirmed) => {
        if (!confirmed) {
          return;
        }

        this.articleService.delete(id).subscribe(() => {
          this.snackBar.open('文章已刪除', '關閉', { duration: 3000 });
          this.refreshTick.update((tick) => tick + 1);
        });
      });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex.set(event.pageIndex);
    this.pageSize.set(event.pageSize);
  }

  retry(): void {
    this.refreshTick.update((tick) => tick + 1);
  }
}
