import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Article } from '../models/article.model';

@Component({
  selector: 'app-article-item',
  imports: [DatePipe, MatButtonModule, MatIconModule],
  templateUrl: './article-item.component.html',
  styleUrl: './article-item.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ArticleItemComponent {
  readonly article = input.required<Article>();
  readonly edit = output<string>();
  readonly delete = output<string>();
}
