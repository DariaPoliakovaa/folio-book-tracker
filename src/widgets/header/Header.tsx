import { NavLink } from 'react-router-dom';
import { BookMarked } from 'lucide-react';
import { useLibraryStore } from '../../features/manage-library';

export function Header() {
  const totalSaved = useLibraryStore((s) => Object.keys(s.entries).length);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 text-sm transition-colors ${
      isActive ? 'font-medium text-zinc-900' : 'text-zinc-500 hover:text-zinc-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-zinc-50/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <NavLink to="/" className="flex items-center gap-2 text-zinc-900">
          <BookMarked className="h-5 w-5 stroke-[1.75]" />
          <span className="text-base font-semibold tracking-tight">Folio</span>
        </NavLink>

        <nav aria-label="Main navigation" className="flex items-center gap-6">
          <NavLink to="/" end className={linkClass}>
            Explore
          </NavLink>
          <NavLink to="/library" className={linkClass}>
            <span>My Library</span>
            {totalSaved > 0 && (
              <span className="rounded-full bg-zinc-200/80 px-1.5 py-0.5 text-[11px] font-medium leading-none text-zinc-800">
                {totalSaved}
              </span>
            )}
          </NavLink>
          <NavLink to="/collections" className={linkClass}>
            Shelves
          </NavLink>
        </nav>
      </div>
    </header>
  );
}