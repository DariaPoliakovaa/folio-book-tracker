import { Link } from 'react-router-dom';
import { Bookmark, Check } from 'lucide-react';
import { BookCard, useBooksQuery, type Book } from '../../entities/book';
import { BookSearchBar, Pagination, useBookSearchParams } from '../../features/book-search';
import {
  useLibraryStore,
  useSaveLibraryEntryMutation,
  type ReadingStatus,
} from '../../features/manage-library';
import { Button, CardSkeleton, EmptyState, ErrorState } from '../../shared/ui';

const STATUS_BADGE_TEXT: Record<ReadingStatus, string> = {
  want_to_read: 'Want to Read',
  reading: 'Reading',
  completed: 'Completed',
};

export default function CatalogPage() {
  const { params, updateParams, resetParams } = useBookSearchParams();
  const { data, isLoading, isError, error, refetch, isFetching } = useBooksQuery(params);

  const entries = useLibraryStore((s) => s.entries);
  const saveMutation = useSaveLibraryEntryMutation();

  const handleQuickSave = (book: Book) => {
    saveMutation.mutate({
      workId: book.id,
      title: book.title,
      authors: book.authors,
      coverUrl: book.coverUrl,
      status: 'want_to_read',
      pagesRead: 0,
      notes: '',
      updatedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">Explore Books</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Search the Open Library catalog, inspect editions, and curate your personal reading list.
          </p>
        </div>

        {data && !isLoading && (
          <p className="text-xs text-zinc-500">
            {isFetching ? 'Updating results...' : `${data.total.toLocaleString()} editions found`}
          </p>
        )}
      </div>

      <BookSearchBar
        query={params.query}
        subject={params.subject}
        sort={params.sort}
        onSearchSubmit={(query) => updateParams({ query, page: 1 })}
        onSubjectChange={(subject) => updateParams({ subject, page: 1 })}
        onSortChange={(sort) => updateParams({ sort, page: 1 })}
      />

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <CardSkeleton key={idx} />
          ))}
        </div>
      ) : isError ? (
        <ErrorState
          title="Failed to load catalog"
          message={error instanceof Error ? error.message : 'Unable to reach Open Library API.'}
          onRetry={() => void refetch()}
        />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="No books matched your filters"
          description="Try broadening your search query, switching subjects, or resetting active filters."
          action={
            <Button variant="secondary" size="sm" onClick={resetParams}>
              Reset filters
            </Button>
          }
        />
      ) : (
        <>
          <div
            className={`grid grid-cols-1 gap-5 transition-opacity sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 ${
              isFetching ? 'opacity-65' : 'opacity-100'
            }`}
          >
            {data.items.map((book) => {
              const savedEntry = entries[book.id];
              const isSavingThis =
                saveMutation.isPending && saveMutation.variables?.workId === book.id;

              return (
                <BookCard
                  key={book.id}
                  book={book}
                  actionSlot={
                    savedEntry ? (
                      <Link to={`/books/${book.id}`} className="block">
                        <Button variant="secondary" size="sm" className="w-full justify-between">
                          <span className="inline-flex items-center gap-1.5">
                            <Check className="h-3.5 w-3.5" />
                            {STATUS_BADGE_TEXT[savedEntry.status]}
                          </span>
                          <span className="text-[11px] text-zinc-400">Edit</span>
                        </Button>
                      </Link>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        className="w-full"
                        isLoading={isSavingThis}
                        onClick={() => handleQuickSave(book)}
                      >
                        <Bookmark className="h-3.5 w-3.5" />
                        Save to Library
                      </Button>
                    )
                  }
                />
              );
            })}
          </div>

          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            disabled={isFetching}
            onPageChange={(page) => {
              updateParams({ page });
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </>
      )}
    </div>
  );
}