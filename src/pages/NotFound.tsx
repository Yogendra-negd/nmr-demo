import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-navy-50 text-navy-400 dark:bg-navy-800">
        <Compass size={28} />
      </span>
      <h1 className="text-2xl font-bold text-navy-900 dark:text-white">Page not found</h1>
      <p className="mt-1 text-sm text-navy-500 dark:text-navy-300">
        The page you are looking for doesn't exist or has been moved.
      </p>
      <Link to="/dashboard" className="btn-primary mt-5">
        Go to Dashboard
      </Link>
    </div>
  );
}
