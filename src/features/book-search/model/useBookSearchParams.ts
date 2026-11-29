import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { BookSearchParams, BookSortOption } from '../../../entities/book';

const VALID_SORTS: BookSortOption[] = ['relevance', 'new', 'old', 'rating'];
const DEFAULT_LIMIT = 12;

export function useBookSearchParams() {
  const [searchParams, setSearchParams] = useSearchParams();

  const params: BookSearchParams = useMemo(() => {
    const query = searchParams.get('q') ?? '';
    const subject = searchParams.get('subject') ?? 'all';
    const rawSort = searchParams.get('sort') as BookSortOption | null;
    const sort: BookSortOption = rawSort && VALID_SORTS.includes(rawSort) ? rawSort : 'relevance';
    const rawPage = Number(searchParams.get('page'));
    const page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

    return {
      query,
      subject,
      sort,
      page,
      limit: DEFAULT_LIMIT,
    };
  }, [searchParams]);

  const updateParams = useCallback(
    (patch: Partial<Omit<BookSearchParams, 'limit'>>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);

          if (patch.query !== undefined) {
            const trimmed = patch.query.trim();
            if (trimmed) next.set('q', trimmed);
            else next.delete('q');
          }

          if (patch.subject !== undefined) {
            if (patch.subject && patch.subject !== 'all') next.set('subject', patch.subject);
            else next.delete('subject');
          }

          if (patch.sort !== undefined) {
            if (patch.sort !== 'relevance') next.set('sort', patch.sort);
            else next.delete('sort');
          }

          if (patch.page !== undefined) {
            if (patch.page > 1) next.set('page', String(patch.page));
            else next.delete('page');
          }

          return next;
        },
        { replace: false }
      );
    },
    [setSearchParams]
  );

  const resetParams = useCallback(() => {
    setSearchParams({});
  }, [setSearchParams]);

  return { params, updateParams, resetParams };
}