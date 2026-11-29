import { BookCard, useBooksQuery } from '../../entities/book';
import { BookSearchBar, Pagination, useBookSearchParams } from '../../features/book-search';
import { Button, CardSkeleton, EmptyState, ErrorState } from '../../shared/ui';

export default function CatalogPage() {
  const { params, updateParams, resetParams } = useBookSearchParams();
  const { data, isLoading, isError, error, refetch, isFetching } = useBooksQuery(params);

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
            {data.items.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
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