import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CustomShelf, LibraryEntry } from './types';

interface LibraryState {
  entries: Record<string, LibraryEntry>;
  shelves: CustomShelf[];
  upsertEntry: (entry: LibraryEntry) => void;
  removeEntry: (workId: string) => void;
  addShelf: (shelf: Omit<CustomShelf, 'id' | 'createdAt'>) => CustomShelf;
  removeShelf: (shelfId: string) => void;
}

const DEFAULT_SHELVES: CustomShelf[] = [
  {
    id: 'shelf-essentials',
    name: 'Design & Architecture Classics',
    description: 'Foundational books on systems, typography, and spatial thinking.',
    createdAt: new Date('2026-01-10').toISOString(),
  },
];

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set) => ({
      entries: {},
      shelves: DEFAULT_SHELVES,

      upsertEntry: (entry) =>
        set((state) => ({
          entries: {
            ...state.entries,
            [entry.workId]: {
              ...entry,
              updatedAt: new Date().toISOString(),
            },
          },
        })),

      removeEntry: (workId) =>
        set((state) => {
          const next = { ...state.entries };
          delete next[workId];
          return { entries: next };
        }),

      addShelf: (input) => {
        const newShelf: CustomShelf = {
          id: `shelf-${crypto.randomUUID().slice(0, 8)}`,
          name: input.name.trim(),
          description: input.description.trim(),
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          shelves: [newShelf, ...state.shelves],
        }));
        return newShelf;
      },

      removeShelf: (shelfId) =>
        set((state) => {
          const updatedEntries: Record<string, LibraryEntry> = {};
          for (const [key, item] of Object.entries(state.entries)) {
            updatedEntries[key] =
              item.shelfId === shelfId ? { ...item, shelfId: undefined } : item;
          }
          return {
            shelves: state.shelves.filter((s) => s.id !== shelfId),
            entries: updatedEntries,
          };
        }),
    }),
    {
      name: 'folio-library-storage-v1',
    }
  )
);