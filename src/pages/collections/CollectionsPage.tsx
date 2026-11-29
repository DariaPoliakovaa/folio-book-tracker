import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Layers, Trash2 } from 'lucide-react';
import { useLibraryStore } from '../../features/manage-library';
import { CreateShelfForm } from '../../features/manage-shelves';
import { Badge, Button, EmptyState, useToastStore } from '../../shared/ui';

export default function CollectionsPage() {
  const entriesMap = useLibraryStore((s) => s.entries);
  const shelves = useLibraryStore((s) => s.shelves);
  const removeShelf = useLibraryStore((s) => s.removeShelf);
  const showToast = useToastStore((s) => s.showToast);

  const entries = useMemo(() => Object.values(entriesMap), [entriesMap]);

  const stats = useMemo(() => {
    const totalBooks = entries.length;
    const completedBooks = entries.filter((e) => e.status === 'completed').length;
    const totalPages = entries.reduce((sum, e) => sum + (e.pagesRead || 0), 0);
    const ratedEntries = entries.filter((e) => typeof e.rating === 'number');
    const avgRating =
      ratedEntries.length > 0
        ? (
            ratedEntries.reduce((sum, e) => sum + (e.rating ?? 0), 0) / ratedEntries.length
          ).toFixed(1)
        : '—';

    return { totalBooks, completedBooks, totalPages, avgRating };
  }, [entries]);

  const handleDeleteShelf = (id: string, name: string) => {
    removeShelf(id);
    showToast(`Deleted shelf "${name}"`);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Reading Shelves & Overview
        </h1>
        <p className="mt-1 text-sm text-zinc-500">
          Organize your saved titles into thematic shelves and review your reading metrics.
        </p>
      </div>

      <section aria-label="Reading statistics" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Saved Books</p>
          <p className="mt-1.5 text-2xl font-semibold text-zinc-900">{stats.totalBooks}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Completed</p>
          <p className="mt-1.5 text-2xl font-semibold text-zinc-900">{stats.completedBooks}</p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Pages Logged</p>
          <p className="mt-1.5 text-2xl font-semibold text-zinc-900">
            {stats.totalPages.toLocaleString()}
          </p>
        </div>
        <div className="rounded-xl border border-zinc-200 bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">Avg. Rating</p>
          <p className="mt-1.5 text-2xl font-semibold text-zinc-900">{stats.avgRating}</p>
        </div>
      </section>

      <CreateShelfForm />

      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Your Shelves ({shelves.length})
        </h2>

        {shelves.length === 0 ? (
          <EmptyState
            title="No custom shelves yet"
            description="Create a shelf above and assign books to it from any book's detail page."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {shelves.map((shelf) => {
              const shelfBooks = entries.filter((e) => e.shelfId === shelf.id);

              return (
                <article
                  key={shelf.id}
                  className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Layers className="h-4 w-4 text-zinc-500" />
                        <h3 className="text-base font-semibold text-zinc-900">{shelf.name}</h3>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`Delete shelf ${shelf.name}`}
                        onClick={() => handleDeleteShelf(shelf.id, shelf.name)}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-zinc-400 hover:text-red-600" />
                      </Button>
                    </div>

                    {shelf.description && (
                      <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                        {shelf.description}
                      </p>
                    )}

                    <div className="mt-4">
                      {shelfBooks.length === 0 ? (
                        <p className="text-xs italic text-zinc-400">
                          No books assigned to this shelf yet.
                        </p>
                      ) : (
                        <ul className="space-y-1.5 border-t border-zinc-100 pt-3">
                          {shelfBooks.map((book) => (
                            <li key={book.workId} className="flex items-center justify-between gap-2">
                              <Link
                                to={`/books/${book.workId}`}
                                className="truncate text-xs font-medium text-zinc-800 hover:underline"
                              >
                                {book.title}
                              </Link>
                              <Badge variant="subtle" className="shrink-0 text-[11px]">
                                {book.status.replaceAll('_', ' ')}
                              </Badge>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}