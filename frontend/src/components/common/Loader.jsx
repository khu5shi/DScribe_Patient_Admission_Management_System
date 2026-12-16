import { Loader2 } from 'lucide-react';

export function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-muted">
      <Loader2 className="h-7 w-7 animate-spin text-primary" />
      <p className="mt-2.5 text-sm">{label}</p>
    </div>
  );
}
