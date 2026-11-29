import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Pencil, Search, Star, Trash2 } from 'lucide-react';
import {
  useLibraryStore,
  useRemoveLibraryEntryMutation,
  useSaveLibraryEntryMutation,
  type LibraryEntry,
  type ReadingStatus,
} from '../../features/manage-library';
import { Badge, Button, EmptyState } from '../../shared/ui';

type FilterTab = 'all' | ReadingStatus;

const TABS: Array<{ value: FilterTab; label: string }> = [
  { value: 'all', label: 'All Books' },
  { value: 'want_to_read', label: 'Want to Read' },
  { value: 'reading', label: 'Reading' },
  { value: 'completed', label: 'Completed' },
];

export default function LibraryPage() {
  const entriesMap = useLibraryStore((s) => s.entries);
  const shelves = useLibraryStore((s) => s.shelves);
  const saveMutation = useSaveLibraryEntryMutation();
  const removeMutation = useRemoveLibraryEntryMutation();

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [filterQuery, setFilterQuery] = useState('');

  const allEntries = useMemo(
    () =>
      Object.values(entriesMap).sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      ),
    [entriesMap]
  );

  const counts = useMemo(() => {
    return {
      all: allEntries.length,
      want_to_read: allEntries.filter((e) => e.status === 'want_to_read').length,
      reading: allEntries.filter((e) => e.status === 'reading').length,
      completed: allEntries.filter((e) => e.status === 'completed').length,
    };
  }, [allEntries]);

  const filteredEntries = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    return allEntries.filter((entry) => {
      const matchesTab = activeTab === 'all' || entry.status === activeTab;
      const matchesQuery =
        !q ||
        entry.title.toLowerCase().includes(q) ||
        entry.authors.some((a) => a.toLowerCase().includes(q)) ||
        entry.notes.toLowerCase().includes(q);
      return matchesTab && matchesQuery;
    });
  }, [allEntries, activeTab, filterQuery]);

  const shelfLookup = useMemo(() => {
    const map = new Map<string, string>();
    for (const shelf of shelves) {
      map.set(shelf.id, shelf.name);
    }
    return map;
  }, [shelves]);

  const handleQuickStatusChange = (entry: LibraryEntry, nextStatus: ReadingStatus) => {
    if (entry.status === nextStatus) return;
    saveMutation.mutate({
      ...entry,
      status: nextStatus,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">My Library</h1>
          <p className="mt-1 text-sm text-zinc-500">
            Your persisted personal reading collection, ratings, and margin notes.
          </p>
        </div>

        <Link to="/">
          <Button variant="secondary" size="sm">
            + Browse Catalog
          </Button>
        </Link>
      </div>

      {allEntries.length === 0 ? (
        <EmptyState
          title="Your library is empty"
          description="Explore the catalog and save books to track your reading status, ratings, and notes."
          action={
            <Link to="/">
              <Button size="sm">Explore Catalog</Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="flex flex-col justify-between gap-3 rounded-xl border border-zinc-200 bg-white p-4 md:flex-row md:items-center">
            <div className="flex flex-wrap gap-1.5">
              {TABS.map((tab) => {
                const isActive = activeTab === tab.value;
                return (
                  <button
                    key={tab.value}
                    type="button"
                    onClick={() => setActiveTab(tab.value)}
                    className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      isActive
                        ? 'border-zinc-900 bg-zinc-900 text-zinc-50'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900'
                    }`}
                  >
                    {tab.label} ({counts[tab.value]})
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Filter saved books..."
                aria-label="Filter saved books"
                className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-8 pr-3 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {filteredEntries.length === 0 ? (
            <EmptyState
              title="No matching books in this view"
              description="Try switching status tabs or clearing your filter input."
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setActiveTab('all');
                    setFilterQuery('');
                  }}
                >
                  Show all saved books
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {filteredEntries.map((entry) => {
                const isRemovingThis =
                  removeMutation.isPending && removeMutation.variables?.workId === entry.workId;

                return (
                  <article
                    key={entry.workId}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-4">
                      <Link
                        to={`/books/${entry.workId}`}
                        className="h-24 w-16 shrink-0 overflow-hidden rounded-md border border-zinc-200 bg-zinc-100"
                      >
                        {entry.coverUrl ? (
                          <img
                            src={entry.coverUrl}
                            alt={entry.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-zinc-400">
                            <BookOpen className="h-5 w-5" />
                          </div>
                        )}
                      </Link>

                      <div className="space-y-1.5">
                        <Link
                          to={`/books/${entry.workId}`}
                          className="text-base font-semibold text-zinc-900 hover:underline"
                        >
                          {entry.title}
                        </Link>
                        <p className="text-xs text-zinc-500">{entry.authors.join(', ')}</p>

                        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                          {entry.rating && (
                            <Badge variant="default" className="gap-1">
                              <Star className="h-3 w-3 fill-zinc-700 text-zinc-700" />
                              {entry.rating}/5
                            </Badge>
                          )}
                          {entry.pagesRead > 0 && (
                            <Badge variant="subtle">{entry.pagesRead} pages read</Badge>
                          )}
                          {entry.shelfId && shelfLookup.get(entry.shelfId) && (
                            <Badge variant="subtle">{shelfLookup.get(entry.shelfId)}</Badge>
                          )}
                        </div>

                        {entry.notes && (
                          <p className="line-clamp-2 pt-1 text-xs italic text-zinc-600">
                            “{entry.notes}”
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                      <select
                        aria-label={`Change reading status for ${entry.title}`}
                        value={entry.status}
                        disabled={saveMutation.isPending}
                        onChange={(e) =>
                          handleQuickStatusChange(entry, e.target.value as ReadingStatus)
                        }
                        className="h-8 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 text-xs font-medium text-zinc-800 focus:border-zinc-900 focus:outline-none"
                      >
                        <option value="want_to_read">Want to Read</option>
                        <option value="reading">Reading</option>
                        <option value="completed">Completed</option>
                      </select>

                      <Link to={`/books/${entry.workId}`}>
                        <Button variant="secondary" size="sm" aria-label={`Edit ${entry.title}`}>
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                      </Link>

                      <Button
                        variant="danger"
                        size="sm"
                        aria-label={`Remove ${entry.title}`}
                        isLoading={isRemovingThis}
                        onClick={() =>
                          removeMutation.mutate({ workId: entry.workId, title: entry.title })
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}