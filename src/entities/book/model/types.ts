export type BookSortOption = 'relevance' | 'new' | 'old' | 'rating';

export interface BookSearchParams {
  query: string;
  subject: string;
  sort: BookSortOption;
  page: number;
  limit: number;
}

export interface Book {
  id: string;
  title: string;
  authors: string[];
  authorKey?: string;
  firstPublishYear?: number;
  coverUrl?: string;
  subjects: string[];
  ratingAverage?: number;
  editionCount: number;
}

export interface BookSearchResult {
  items: Book[];
  total: number;
  page: number;
  totalPages: number;
}

export interface BookDetails {
  id: string;
  title: string;
  description: string;
  coverUrl?: string;
  subjects: string[];
  firstPublishDate?: string;
  authorKey?: string;
}

export interface AuthorDetails {
  id: string;
  name: string;
  bio: string;
  birthDate?: string;
  deathDate?: string;
  photoUrl?: string;
  topSubjects: string[];
}