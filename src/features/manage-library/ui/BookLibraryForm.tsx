import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BookmarkCheck, Trash2 } from 'lucide-react';
import { Badge, Button, Input } from '../../../shared/ui';
import { useLibraryStore } from '../model/useLibraryStore';
import {
  useRemoveLibraryEntryMutation,
  useSaveLibraryEntryMutation,
} from '../model/useLibraryMutations';
import type { ReadingStatus } from '../model/types';

const libraryEntrySchema = z.object({
  status: z.enum(['want_to_read', 'reading', 'completed']),
  rating: z.union([z.number().min(1).max(5), z.nan()]).optional(),
  pagesRead: z
    .number({ message: 'Enter a valid number of pages' })
    .int('Must be a whole number')
    .min(0, 'Cannot be negative')
    .max(20000, 'Maximum 20,000 pages'),
  shelfId: z.string().optional(),
  notes: z
    .string()
    .max(600, 'Notes must be 600 characters or fewer'),
});

type LibraryFormValues = z.infer<typeof libraryEntrySchema>;

const STATUS_LABELS: Record<ReadingStatus, string> = {
  want_to_read: 'Want to Read',
  reading: 'Currently Reading',
  completed: 'Completed',
};

interface BookLibraryFormProps {
  workId: string;
  title: string;
  authors: string[];
  coverUrl?: string;
}

export function BookLibraryForm({ workId, title, authors, coverUrl }: BookLibraryFormProps) {
  const existingEntry = useLibraryStore((s) => s.entries[workId]);
  const shelves = useLibraryStore((s) => s.shelves);

  const saveMutation = useSaveLibraryEntryMutation();
  const removeMutation = useRemoveLibraryEntryMutation();

  const {
    register,
    handleSubmit,
    reset,
    control,
    setValue,
    formState: { errors },
  } = useForm<LibraryFormValues>({
    resolver: zodResolver(libraryEntrySchema),
    defaultValues: {
      status: existingEntry?.status ?? 'want_to_read',
      rating: existingEntry?.rating ?? Number.NaN,
      pagesRead: existingEntry?.pagesRead ?? 0,
      shelfId: existingEntry?.shelfId ?? '',
      notes: existingEntry?.notes ?? '',
    },
  });

  useEffect(() => {
    reset({
      status: existingEntry?.status ?? 'want_to_read',
      rating: existingEntry?.rating ?? Number.NaN,
      pagesRead: existingEntry?.pagesRead ?? 0,
      shelfId: existingEntry?.shelfId ?? '',
      notes: existingEntry?.notes ?? '',
    });
  }, [existingEntry, reset]);

  const selectedStatus = useWatch({ control, name: 'status' });
  const selectedRating = useWatch({ control, name: 'rating' });
  const notesValue = useWatch({ control, name: 'notes' }) ?? '';

  const onSubmit = (values: LibraryFormValues) => {
    const cleanRating =
      typeof values.rating === 'number' && !Number.isNaN(values.rating)
        ? values.rating
        : undefined;

    saveMutation.mutate({
      workId,
      title,
      authors,
      coverUrl,
      status: values.status,
      rating: cleanRating,
      pagesRead: values.pagesRead,
      shelfId: values.shelfId || undefined,
      notes: values.notes.trim(),
      updatedAt: new Date().toISOString(),
    });
  };

  const handleRemove = () => {
    removeMutation.mutate({ workId, title });
  };

  const isBusy = saveMutation.isPending || removeMutation.isPending;

  return (
    <section className="rounded-xl border border-zinc-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-100 pb-4">
        <div>
          <h2 className="text-sm font-semibold text-zinc-900">Reading Log & Shelf</h2>
          <p className="text-xs text-zinc-500">
            Track your progress, assign a custom shelf, or write personal margin notes.
          </p>
        </div>

        {existingEntry && (
          <Badge variant="dark" className="gap-1.5">
            <BookmarkCheck className="h-3.5 w-3.5" />
            In Your Library
          </Badge>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-5">
        <div className="space-y-2">
          <span className="block text-xs font-medium uppercase tracking-wider text-zinc-500">
            Reading Status
          </span>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {(Object.keys(STATUS_LABELS) as ReadingStatus[]).map((statusKey) => {
              const isSelected = selectedStatus === statusKey;
              return (
                <button
                  key={statusKey}
                  type="button"
                  onClick={() => setValue('status', statusKey, { shouldDirty: true })}
                  className={`cursor-pointer rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-zinc-900 bg-zinc-900 text-zinc-50'
                      : 'border-zinc-200 bg-zinc-50 text-zinc-700 hover:border-zinc-300 hover:bg-white'
                  }`}
                >
                  {STATUS_LABELS[statusKey]}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            id="pagesRead"
            type="number"
            min={0}
            label="Pages Read"
            error={errors.pagesRead?.message}
            {...register('pagesRead', { valueAsNumber: true })}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="shelfId"
              className="text-xs font-medium uppercase tracking-wider text-zinc-500"
            >
              Custom Shelf
            </label>
            <select
              id="shelfId"
              className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
              {...register('shelfId')}
            >
              <option value="">Unassigned</option>
              {shelves.map((shelf) => (
                <option key={shelf.id} value={shelf.id}>
                  {shelf.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
              Personal Rating
            </span>
            <div className="flex h-10 items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = typeof selectedRating === 'number' && selectedRating >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() =>
                      setValue('rating', selectedRating === star ? Number.NaN : star, {
                        shouldDirty: true,
                      })
                    }
                    className={`h-9 flex-1 cursor-pointer rounded-md border text-xs font-medium transition-colors ${
                      active
                        ? 'border-zinc-900 bg-zinc-900 text-zinc-50'
                        : 'border-zinc-200 bg-zinc-50 text-zinc-500 hover:border-zinc-300 hover:text-zinc-900'
                    }`}
                  >
                    {star}★
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="notes"
              className="text-xs font-medium uppercase tracking-wider text-zinc-500"
            >
              Personal Notes
            </label>
            <span className="text-[11px] text-zinc-400">{notesValue.length}/600</span>
          </div>
          <textarea
            id="notes"
            rows={3}
            placeholder="Key takeaways, favorite quotes, or why you want to read this..."
            className={`w-full rounded-lg border bg-white p-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none ${
              errors.notes ? 'border-red-400' : 'border-zinc-200'
            }`}
            {...register('notes')}
          />
          {errors.notes && <span className="text-xs text-red-600">{errors.notes.message}</span>}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <Button type="submit" isLoading={saveMutation.isPending} disabled={isBusy}>
            {existingEntry ? 'Update Library Entry' : 'Save to My Library'}
          </Button>

          {existingEntry && (
            <Button
              type="button"
              variant="danger"
              size="sm"
              isLoading={removeMutation.isPending}
              disabled={isBusy}
              onClick={handleRemove}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove from Library
            </Button>
          )}
        </div>
      </form>
    </section>
  );
}