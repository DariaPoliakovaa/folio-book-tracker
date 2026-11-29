import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Search, X } from 'lucide-react';
import { Button } from '../../../shared/ui';
import type { BookSortOption } from '../../../entities/book';

const searchSchema = z.object({
  query: z
    .string()
    .max(80, 'Search query must be 80 characters or fewer'),
});

type SearchFormValues = z.infer<typeof searchSchema>;

const SUBJECTS = [
  { value: 'all', label: 'All Subjects' },
  { value: 'design', label: 'Design' },
  { value: 'architecture', label: 'Architecture' },
  { value: 'fiction', label: 'Fiction' },
  { value: 'science', label: 'Science' },
  { value: 'philosophy', label: 'Philosophy' },
  { value: 'psychology', label: 'Psychology' },
  { value: 'history', label: 'History' },
];

const SORT_OPTIONS: Array<{ value: BookSortOption; label: string }> = [
  { value: 'relevance', label: 'Sort: Relevance' },
  { value: 'new', label: 'Sort: Newest First' },
  { value: 'old', label: 'Sort: Oldest First' },
  { value: 'rating', label: 'Sort: Highest Rated' },
];

interface BookSearchBarProps {
  query: string;
  subject: string;
  sort: BookSortOption;
  onSearchSubmit: (query: string) => void;
  onSubjectChange: (subject: string) => void;
  onSortChange: (sort: BookSortOption) => void;
}

export function BookSearchBar({
  query,
  subject,
  sort,
  onSearchSubmit,
  onSubjectChange,
  onSortChange,
}: BookSearchBarProps) {
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<SearchFormValues>({
    resolver: zodResolver(searchSchema),
    defaultValues: { query },
  });

  useEffect(() => {
    reset({ query });
  }, [query, reset]);

  const currentInput = useWatch({ control, name: 'query' });

  const onSubmit = (data: SearchFormValues) => {
    onSearchSubmit(data.query);
  };

  const handleClear = () => {
    reset({ query: '' });
    onSearchSubmit('');
  };

  return (
    <div className="space-y-4 rounded-xl border border-zinc-200 bg-white p-4">
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            placeholder="Search by title, author, or ISBN..."
            aria-label="Search books"
            className={`h-10 w-full rounded-lg border bg-zinc-50 pl-9 pr-9 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-900 focus:bg-white focus:outline-none ${
              errors.query ? 'border-red-400' : 'border-zinc-200'
            }`}
            {...register('query')}
          />
          {currentInput && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search query"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-400 hover:text-zinc-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <select
            aria-label="Sort books"
            value={sort}
            onChange={(e) => onSortChange(e.target.value as BookSortOption)}
            className="h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-700 focus:border-zinc-900 focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <Button type="submit">Search</Button>
        </div>
      </form>

      {errors.query && (
        <p className="text-xs text-red-600">{errors.query.message}</p>
      )}

      <div className="flex flex-wrap items-center gap-1.5 pt-1">
        {SUBJECTS.map((item) => {
          const active = subject === item.value;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onSubjectChange(item.value)}
              className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                active
                  ? 'border-zinc-900 bg-zinc-900 text-zinc-50'
                  : 'border-zinc-200 bg-zinc-50 text-zinc-600 hover:border-zinc-300 hover:text-zinc-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}