import { Outlet } from 'react-router-dom';
import { Header } from '../widgets/header/Header';
import { Toaster } from '../shared/ui';

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-zinc-50 text-zinc-900">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>
      <footer className="border-t border-zinc-200 py-6 text-center text-xs text-zinc-400">
        Folio — Minimalist Book Tracker · Powered by Open Library API
      </footer>
      <Toaster />
    </div>
  );
}