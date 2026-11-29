export type ReadingStatus = 'want_to_read' | 'reading' | 'completed';

export interface LibraryEntry {
  workId: string;
  title: string;
  authors: string[];
  coverUrl?: string;
  status: ReadingStatus;
  rating?: number;
  pagesRead: number;
  notes: string;
  shelfId?: string;
  updatedAt: string;
}

export interface CustomShelf {
  id: string;
  name: string;
  description: string;
  createdAt: string;
}