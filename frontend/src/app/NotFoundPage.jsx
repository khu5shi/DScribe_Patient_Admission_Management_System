import { Link } from 'react-router-dom';
import { ROUTES } from '../constants';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950">
        Page not found
      </h1>
      <p className="mt-1 text-sm text-muted">
        The page you are looking for does not exist.
      </p>
      <Link
        to={ROUTES.PATIENTS}
        className="mt-5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
      >
        Back to Patients
      </Link>
    </div>
  );
}
