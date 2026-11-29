import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Star } from 'lucide-react';
import { Badge } from '../../../shared/ui';
import { usePrefetchBookDetails } from '../model/queries';
import type { Book } from '../model/types';

interface BookCardProps {
  book: Book;
  actionSlot?: ReactNode;
}

export function BookCard({ book, actionSlot }: BookCardProps) {
  const prefetchBook = usePrefetchBookDetails();

  return (
    <article
      onMouseEnter={() => prefetchBook(book.id)}
      onFocus={() => prefetchBook(book.id)}
      className="group flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-4 transition-colors hover:border-zinc-300"
    >
      <div>
        <Link to={`/books/${book.id}`} className="block">
          <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg border border-zinc-100 bg-zinc-100">
            {book.coverUrl ? (
              <img
                src={book.coverUrl}
                alt={`Cover of ${book.title}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-zinc-400">
                <BookOpen className="h-7 w-7 stroke-[1.5]" />
                <span className="line-clamp-3 text-xs font-medium text-zinc-500">
                  {book.title}
                </span>
              </div>
            )}
          </div>

          <h3 className="mt-3.5 line-clamp-2 text-sm font-semibold leading-snug text-zinc-900 group-hover:underline">
            {book.title}
          </h3>
        </Link>

        <p className="mt-1 line-clamp-1 text-xs text-zinc-500">
          {book.authors.join(', ')}
        </p>
      </div>

      <div className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {book.firstPublishYear && (
            <Badge variant="subtle">{book.firstPublishYear}</Badge>
          )}
          {book.ratingAverage && (
            <Badge variant="default" className="gap-1">
              <Star className="h-3 w-3 fill-zinc-700 text-zinc-700" />
              {book.ratingAverage}
            </Badge>
          )}
        </div>

        {actionSlot && <div className="pt-1">{actionSlot}</div>}
      </div>
    </article>
  );
}