export type ArticleStatus = 'draft' | 'published';

export interface Article {
  id: string;
  title: string;
  author: string;
  content: string;
  tags: string[];
  status: ArticleStatus;
  createdAt: Date;
}

export interface ArticleFormValue {
  title: string;
  content: string;
  tags: string[];
  status: ArticleStatus;
}

export const AVAILABLE_TAGS = ['Angular', 'TypeScript', 'RxJS', '前端', '後端', '生活'] as const;
