import { Link } from 'react-router-dom';
import { User, BookOpen } from 'lucide-react';
import { useAuthorBooksQuery, useAuthorDetailsQuery } from '../model/queries';
import { ErrorState } from '../../../shared/ui';

interface AuthorSectionProps {
  authorKey?: string;
  currentWorkId: string;
}

export function AuthorSection({ authorKey, currentWorkId }: AuthorSectionProps) {
  const {
    data: author,
    isLoading: isAuthorLoading,
    isError: isAuthorError,
    refetch: refetchAuthor,
  } = useAuthorDetailsQuery(authorKey);

  const {
    data: moreBooks,
    isLoading: isMoreBooksLoading,
  } = useAuthorBooksQuery(author?.name);

  if (!authorKey) {
    return (
      <section className="rounded-xl border border-zinc-200 bg-white p-6">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
          About the Author
        </h2>
        <p className="mt-2 text-sm text-zinc-500">
          Author metadata is not linked for this edition in Open Library.
        </p>
      </section>
    );
  }

  if (isAuthorLoading) {
    return (
      <section className="rounded-xl border border-zinc-200 bg-white p-6 animate-pulse">
        <div className="h-4 w-32 rounded bg-zinc-200" />
        <div className="mt-4 flex items-start gap-4">
          <div className="h-14 w-14 shrink-0 rounded-full bg-zinc-200" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-48 rounded bg-zinc-200" />
            <div className="h-3 w-full rounded bg-zinc-200" />
            <div className="h-3 w-4/5 rounded bg-zinc-200" />
          </div>
        </div>
      </section>
    );
  }

  if (isAuthorError || !author) {
    return (
      <ErrorState
        title="Unable to load author profile"
        message="Author details could not be retrieved from Open Library."
        onRetry={() => void refetchAuthor()}
      />
    );
  }

  const relatedWorks = (moreBooks ?? []).filter((b) => b.id !== currentWorkId).slice(0, 3);

  return (
    <section className="space-y-6 rounded-xl border border-zinc-200 bg-white p-6">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          About the Author
        </h2>

        <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-start">
          {author.photoUrl ? (
            <img
              src={author.photoUrl}
              alt={author.name}
              className="h-16 w-16 shrink-0 rounded-full border border-zinc-200 object-cover grayscale"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-zinc-100 text-zinc-500">
              <User className="h-6 w-6 stroke-[1.5]" />
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-baseline gap-2">
              <h3 className="text-base font-semibold text-zinc-900">{author.name}</h3>
              {(author.birthDate || author.deathDate) && (
                <span className="text-xs text-zinc-400">
                  ({author.birthDate ?? '?'} – {author.deathDate ?? 'present'})
                </span>
              )}
            </div>
            <p className="line-clamp-4 text-sm leading-relaxed text-zinc-600">{author.bio}</p>
          </div>
        </div>
      </div>

      {!isMoreBooksLoading && relatedWorks.length > 0 && (
        <div className="border-t border-zinc-100 pt-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            More by {author.name}
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {relatedWorks.map((item) => (
              <Link
                key={item.id}
                to={`/books/${item.id}`}
                className="group flex items-center gap-3 rounded-lg border border-zinc-200 bg-zinc-50/70 p-2.5 transition-colors hover:border-zinc-300 hover:bg-white"
              >
                {item.coverUrl ? (
                  <img
                    src={item.coverUrl}
                    alt={item.title}
                    className="h-12 w-8 shrink-0 rounded object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-8 shrink-0 items-center justify-center rounded bg-zinc-200/70 text-zinc-400">
                    <BookOpen className="h-3.5 w-3.5" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="truncate text-xs font-medium text-zinc-900 group-hover:underline">
                    {item.title}
                  </p>
                  {item.firstPublishYear && (
                    <p className="text-[11px] text-zinc-400">{item.firstPublishYear}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}