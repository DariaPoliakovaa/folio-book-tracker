import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useToastStore } from '../../../shared/ui';
import { useLibraryStore } from './useLibraryStore';
import type { LibraryEntry } from './types';

function simulateNetworkDelay(ms = 400): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function useSaveLibraryEntryMutation() {
  const upsertEntry = useLibraryStore((s) => s.upsertEntry);
  const showToast = useToastStore((s) => s.showToast);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (entry: LibraryEntry) => {
      await simulateNetworkDelay(450);
      upsertEntry(entry);
      return entry;
    },
    onSuccess: (saved) => {
      void queryClient.invalidateQueries({ queryKey: ['library'] });
      showToast(`Saved "${saved.title}" to your library`);
    },
    onError: () => {
      showToast('Failed to save changes. Please try again.');
    },
  });
}

export function useRemoveLibraryEntryMutation() {
  const removeEntry = useLibraryStore((s) => s.removeEntry);
  const showToast = useToastStore((s) => s.showToast);
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { workId: string; title: string }) => {
      await simulateNetworkDelay(350);
      removeEntry(params.workId);
      return params;
    },
    onSuccess: ({ title }) => {
      void queryClient.invalidateQueries({ queryKey: ['library'] });
      showToast(`Removed "${title}" from library`);
    },
  });
}