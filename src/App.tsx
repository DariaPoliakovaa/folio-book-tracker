import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './app/queryClient';
import { Layout } from './app/Layout';

const CatalogPage = lazy(() => import('./pages/catalog/CatalogPage'));
const BookDetailsPage = lazy(() => import('./pages/book-details/BookDetailsPage'));
const LibraryPage = lazy(() => import('./pages/library/LibraryPage'));
const CollectionsPage = lazy(() => import('./pages/collections/CollectionsPage'));
const NotFoundPage = lazy(() => import('./pages/not-found/NotFoundPage'));

function PageFallback() {
  return (
    <div className="flex items-center justify-center py-20 text-sm text-zinc-400">
      Loading view...
    </div>
  );
}

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<CatalogPage />} />
              <Route path="/books/:workId" element={<BookDetailsPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/collections" element={<CollectionsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;