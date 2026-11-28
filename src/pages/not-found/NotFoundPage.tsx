import { Link } from 'react-router-dom';
import { Button } from '../../shared/ui';

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <span className="text-xs font-medium uppercase tracking-widest text-zinc-400">404</span>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900">Page not found</h1>
      <p className="mt-1 text-sm text-zinc-500">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link to="/" className="mt-6">
        <Button variant="secondary">Back to Explore</Button>
      </Link>
    </div>
  );
}