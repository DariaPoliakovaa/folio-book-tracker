import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Calendar, Hash } from 'lucide-react';
import { AuthorSection, useAuthorDetailsQuery, useBookDetailsQuery } from '../../entities/book';
import { BookLibraryForm } from '../../features/manage-library';
import { Badge, Button, ErrorState } from '../../shared/ui';

function BookDetailsSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-8 w-28 rounded-lg bg-zinc-200" />
      <div className="grid grid-cols-1 gap-8 rounded-xl border border-zinc-200 bg-white p-6 md:grid-cols-[240px_1fr]">
        <div className="aspect-[2/3] w-full rounded-lg bg-zinc-200" />
        <div className="space-y-4">
          <div className="h-7 w-2/3 rounded bg-zinc-200" />
          <div className="h-4 w-1/3 rounded bg-zinc-200" />
          <div className="space-y-2 pt-2">
            <div className="h-3.5 w-full rounded bg-zinc-200" />
            <div className="h-3.5 w-full rounded bg-zinc-200" />
            <div className="h-3.5 w-5/6 rounded bg-zinc-200" />
            <div className="h-3.5 w-3/4 rounded bg-zinc-200" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function BookDetailsPage() {
  const { workId } = useParams<{ workId: string }>();
  const navigate = useNavigate();
  const { data: book, isLoading, isError, error, refetch } = useBookDetailsQuery(workId);
  const { data: author } = useAuthorDetailsQuery(book?.authorKey);

  if (isLoading) {
    return <BookDetailsSkeleton />;
  }

  if (isError || !book) {
    return (
      <div className="space-y-4">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <ErrorState
          title="Unable to load book details"
          message={
            error instanceof Error
              ? error.message
              : 'The requested work could not be found or Open Library is temporarily unavailable.'
          }
          onRetry={() => void refetch()}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
          Back to Catalog
        </Button>

        <Link
          to="/library"
          className="text-xs font-medium text-zinc-500 transition-colors hover:text-zinc-900"
        >
          Open My Library →
        </Link>
      </div>

      <article className="grid grid-cols-1 gap-8 rounded-xl border border-zinc-200 bg-white p-6 sm:p-8 md:grid-cols-[240px_1fr]">
        <div className="mx-auto w-full max-w-[240px]">
          <div className="aspect-[2/3] w-full overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100">
            {book.coverUrl ? (
              <img
                src={book.coverUrl}
                alt={`Cover of ${book.title}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center text-zinc-400">
                <BookOpen className="h-9 w-9 stroke-[1.5]" />
                <span className="text-xs font-medium text-zinc-500">No cover available</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <span className="inline-flex items-center gap-1 font-mono">
                  <Hash className="h-3 w-3" />
                  {book.id}
                </span>
                {book.firstPublishDate && (
                  <span className="inline-flex items-center gap-1">
                    · <Calendar className="h-3 w-3" /> First published {book.firstPublishDate}
                  </span>
                )}
              </div>

              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900 sm:text-3xl">
                {book.title}
              </h1>
            </div>

            <div className="space-y-2">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Synopsis
              </h2>
              <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-700">
                {book.description}
              </p>
            </div>

            {book.subjects.length > 0 && (
              <div className="space-y-2 pt-2">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Subjects & Themes
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  {book.subjects.map((subject) => (
                    <Link key={subject} to={`/?q=${encodeURIComponent(subject)}`}>
                      <Badge
                        variant="subtle"
                        className="transition-colors hover:border-zinc-400 hover:text-zinc-900"
                      >
                        {subject}
                      </Badge>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </article>

      <BookLibraryForm
        workId={book.id}
        title={book.title}
        authors={author ? [author.name] : ['Unknown Author']}
        coverUrl={book.coverUrl}
      />

      <AuthorSection authorKey={book.authorKey} currentWorkId={book.id} />
    </div>
  );
}