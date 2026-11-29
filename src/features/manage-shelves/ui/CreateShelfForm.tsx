import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FolderPlus } from 'lucide-react';
import { Button, Input, useToastStore } from '../../../shared/ui';
import { useLibraryStore } from '../../manage-library';

const createShelfSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Shelf name must be at least 2 characters')
    .max(40, 'Shelf name must be 40 characters or fewer'),
  description: z
    .string()
    .trim()
    .max(160, 'Description must be 160 characters or fewer'),
});

type CreateShelfValues = z.infer<typeof createShelfSchema>;

export function CreateShelfForm() {
  const addShelf = useLibraryStore((s) => s.addShelf);
  const existingShelves = useLibraryStore((s) => s.shelves);
  const showToast = useToastStore((s) => s.showToast);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateShelfValues>({
    resolver: zodResolver(createShelfSchema),
    defaultValues: {
      name: '',
      description: '',
    },
  });

  const onSubmit = (values: CreateShelfValues) => {
    const isDuplicate = existingShelves.some(
      (s) => s.name.toLowerCase() === values.name.toLowerCase()
    );

    if (isDuplicate) {
      setError('name', { message: 'A shelf with this name already exists' });
      return;
    }

    const created = addShelf({
      name: values.name,
      description: values.description,
    });

    showToast(`Created shelf "${created.name}"`);
    reset();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6"
    >
      <div>
        <h2 className="text-sm font-semibold text-zinc-900">Create Custom Shelf</h2>
        <p className="mt-0.5 text-xs text-zinc-500">
          Group books from your library into curated reading lists or study topics.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          id="shelf-name"
          label="Shelf Name"
          placeholder="e.g., Weekend Essays, Systems Design"
          error={errors.name?.message}
          {...register('name')}
        />

        <Input
          id="shelf-description"
          label="Short Description (Optional)"
          placeholder="What connects the books on this shelf?"
          error={errors.description?.message}
          {...register('description')}
        />
      </div>

      <div className="pt-1">
        <Button type="submit" size="sm" isLoading={isSubmitting}>
          <FolderPlus className="h-3.5 w-3.5" />
          Create Shelf
        </Button>
      </div>
    </form>
  );
}