import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AVAILABLE_TAGS, Article, ArticleFormValue, ArticleStatus } from '../models/article.model';
import { ArticleService } from '../services/article.service';
import { AuthService } from '../../core/services/auth.service';
import { HasUnsavedChanges } from '../../core/guards/unsaved-changes.guard';

@Component({
  selector: 'app-article-form',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatRadioModule
  ],
  templateUrl: './article-form.component.html',
  styleUrl: './article-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ArticleFormComponent implements OnInit, HasUnsavedChanges {
  private readonly fb = inject(FormBuilder);
  private readonly articleService = inject(ArticleService);
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly availableTags = AVAILABLE_TAGS;
  readonly saving = signal(false);

  articleId: string | null = null;

  readonly form = this.fb.nonNullable.group({
    title: ['', Validators.required],
    content: ['', Validators.required],
    tags: this.fb.nonNullable.array(this.availableTags.map(() => false)),
    status: this.fb.nonNullable.control<ArticleStatus>('draft')
  });

  ngOnInit(): void {
    this.articleId = this.route.snapshot.paramMap.get('id');
    const resolvedArticle = this.route.snapshot.data['article'] as Article | null | undefined;

    if (this.articleId && !resolvedArticle) {
      this.snackBar.open('找不到這篇文章', '關閉', { duration: 3000 });
      this.router.navigate(['/articles']);
      return;
    }

    if (resolvedArticle) {
      this.form.patchValue({
        title: resolvedArticle.title,
        content: resolvedArticle.content,
        status: resolvedArticle.status
      });
      this.form.controls.tags.setValue(
        this.availableTags.map((tag) => resolvedArticle.tags.includes(tag))
      );
      this.form.markAsPristine();
    }
  }

  hasUnsavedChanges(): boolean {
    return this.form.dirty;
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    const value = this.buildFormValue();

    const request$ = this.articleId
      ? this.articleService.update(this.articleId, value)
      : this.articleService.create(value, this.authService.currentUser()?.email ?? 'unknown');

    request$.subscribe(() => {
      this.saving.set(false);
      this.form.markAsPristine();
      this.snackBar.open(this.articleId ? '文章已更新' : '文章已建立', '關閉', { duration: 3000 });
      this.router.navigate(['/articles']);
    });
  }

  cancel(): void {
    this.router.navigate(['/articles']);
  }

  private buildFormValue(): ArticleFormValue {
    const raw = this.form.getRawValue();
    const tags = this.availableTags.filter((_, index) => raw.tags[index]);
    return { title: raw.title, content: raw.content, tags, status: raw.status };
  }
}
