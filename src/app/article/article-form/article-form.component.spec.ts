import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';

import { ArticleFormComponent } from './article-form.component';
import { Article } from '../models/article.model';

describe('ArticleFormComponent (create mode)', () => {
  let component: ArticleFormComponent;
  let fixture: ComponentFixture<ArticleFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArticleFormComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({}), data: {} } }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ArticleFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should be in create mode when no id route param is present', () => {
    expect(component.articleId).toBeNull();
  });

  it('should be invalid when title and content are empty', () => {
    expect(component.form.invalid).toBeTrue();
  });

  it('should report no unsaved changes until the form becomes dirty', () => {
    expect(component.hasUnsavedChanges()).toBeFalse();

    // setValue() alone does not mark a control dirty - only markAsDirty() (normally
    // triggered by a real user interaction) does, so we simulate that explicitly here.
    component.form.controls.title.setValue('草稿標題');
    component.form.controls.title.markAsDirty();

    expect(component.hasUnsavedChanges()).toBeTrue();
  });
});

describe('ArticleFormComponent (edit mode)', () => {
  let component: ArticleFormComponent;
  let fixture: ComponentFixture<ArticleFormComponent>;

  const resolvedArticle: Article = {
    id: '1',
    title: '既有文章',
    author: 'Alice',
    content: '既有內容',
    tags: ['Angular'],
    status: 'published',
    createdAt: new Date()
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArticleFormComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: '1' }),
              data: { article: resolvedArticle }
            }
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ArticleFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should prefill the form from the resolved article', () => {
    expect(component.form.controls.title.value).toBe('既有文章');
    expect(component.form.controls.content.value).toBe('既有內容');
  });

  it('should mark the form as pristine after prefilling so navigating away does not warn', () => {
    expect(component.hasUnsavedChanges()).toBeFalse();
  });
});
