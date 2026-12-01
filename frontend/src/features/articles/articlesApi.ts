import { apiFetch } from '../../lib/api';
import type { ApiResponse } from '../../types/auth';

export type ArticleStatus =
  | 'DRAFT'
  | 'IN_REVIEW'
  | 'PUBLISHED'
  | 'NEEDS_REVISION';

export interface ArticleSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverUrl: string | null;
  tags: string[];
  isOfficial: boolean;
  publishedAt: string | null;
  author: {
    id: string;
    profile: {
      fullName: string;
      authorSlug: string | null;
      isPublicAuthor: boolean;
      avatarUrl: string | null;
    } | null;
  };
}

export interface ArticleDetail extends ArticleSummary {
  content: string;
  author: {
    id: string;
    profile: {
      fullName: string;
      authorSlug: string | null;
      isPublicAuthor: boolean;
      bio: string | null;
      avatarUrl: string | null;
    } | null;
  };
}

export interface MyArticle {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverUrl: string | null;
  tags: string[];
  status: ArticleStatus;
  reviewerNote: string | null;
  publishedAt: string | null;
  updatedAt: string;
}

export interface MyArticlesResponse {
  articles: MyArticle[];
  counts: {
    DRAFT: number;
    IN_REVIEW: number;
    PUBLISHED: number;
    NEEDS_REVISION: number;
  };
}

export const PRESET_ARTICLE_TAGS = [
  '#RefleksiHati',
  '#TadabburJumat',
  '#PengalamanBaik',
  '#MentalHealth',
  '#Kajian',
  '#Sisterhood',
];

export async function fetchPublicArticles(params: {
  source?: string;
  tag?: string;
  q?: string;
}): Promise<ArticleSummary[]> {
  const qs = new URLSearchParams();
  if (params.source && params.source !== 'all') qs.set('source', params.source);
  if (params.tag) qs.set('tag', params.tag);
  if (params.q) qs.set('q', params.q);
  const query = qs.toString();
  const res = await apiFetch<ApiResponse<{ articles: ArticleSummary[] }>>(
    `/articles${query ? `?${query}` : ''}`,
  );
  return res.data.articles;
}

export async function fetchArticleBySlug(slug: string): Promise<ArticleDetail> {
  const res = await apiFetch<ApiResponse<{ article: ArticleDetail }>>(
    `/articles/${slug}`,
  );
  return res.data.article;
}

export async function fetchMyArticles(): Promise<MyArticlesResponse> {
  const res = await apiFetch<ApiResponse<MyArticlesResponse>>('/articles/mine');
  return res.data;
}

export async function createArticleApi(payload: {
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  coverUrl?: string | null;
  tags: string[];
  status: 'DRAFT' | 'IN_REVIEW';
}) {
  return apiFetch<ApiResponse<{ article: MyArticle }>>('/articles', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateArticleApi(
  id: string,
  payload: Partial<{
    title: string;
    slug?: string;
    excerpt: string;
    content: string;
    coverUrl?: string | null;
    tags: string[];
    status: 'DRAFT' | 'IN_REVIEW';
  }>,
) {
  return apiFetch<ApiResponse<{ article: MyArticle }>>(`/articles/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function deleteArticleApi(id: string) {
  return apiFetch(`/articles/${id}`, { method: 'DELETE' });
}
