import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArticleItemComponent } from './article-item.component';
import { Article } from '../models/article.model';

const sampleArticle: Article = {
  id: '1',
  title: 'Sample',
  author: 'Alice',
  content: 'content',
  tags: [],
  status: 'draft',
  createdAt: new Date()
};

describe('ArticleItemComponent', () => {
  let component: ArticleItemComponent;
  let fixture: ComponentFixture<ArticleItemComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArticleItemComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ArticleItemComponent);
    fixture.componentRef.setInput('article', sampleArticle);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
