import { useCallback } from 'react';
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { bookRepository } from '../api/bookRepository';
import type { BookSearchParams } from './types';

export const bookKeys = {
  all: ['books'] as const,
  lists: () => [...bookKeys.all, 'list'] as const,
  list: (params: BookSearchParams) => [...bookKeys.lists(), params] as const,
  details: () => [...bookKeys.all, 'detail'] as const,
  detail: (workId: string) => [...bookKeys.details(), workId] as const,
  author: (authorId: string) => [...bookKeys.all, 'author', authorId] as const,
  authorBooks: (authorName: string) => [...bookKeys.all, 'author-books', authorName] as const,
};

export function useBooksQuery(params: BookSearchParams) {
  return useQuery({
    queryKey: bookKeys.list(params),
    queryFn: ({ signal }) => bookRepository.searchBooks(params, signal),
    placeholderData: keepPreviousData,
  });
}

export function useBookDetailsQuery(workId: string | undefined) {
  return useQuery({
    queryKey: bookKeys.detail(workId ?? ''),
    queryFn: ({ signal }) => bookRepository.getBookDetails(workId!, signal),
    enabled: Boolean(workId),
  });
}

export function useAuthorDetailsQuery(authorId: string | undefined) {
  return useQuery({
    queryKey: bookKeys.author(authorId ?? ''),
    queryFn: ({ signal }) => bookRepository.getAuthorDetails(authorId!, signal),
    enabled: Boolean(authorId),
  });
}

export function useAuthorBooksQuery(authorName: string | undefined) {
  return useQuery({
    queryKey: bookKeys.authorBooks(authorName ?? ''),
    queryFn: ({ signal }) => bookRepository.getBooksByAuthor(authorName!, signal),
    enabled: Boolean(authorName),
  });
}

export function usePrefetchBookDetails() {
  const queryClient = useQueryClient();

  return useCallback(
    (workId: string) => {
      void queryClient.prefetchQuery({
        queryKey: bookKeys.detail(workId),
        queryFn: ({ signal }) => bookRepository.getBookDetails(workId, signal),
        staleTime: 1000 * 60 * 5,
      });
    },
    [queryClient]
  );
}