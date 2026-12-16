import { Search } from 'lucide-react';

export function PatientSearch({ value, onChange }) {
  return (
    <div className="relative w-full lg:max-w-xs">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        value={value}
        maxLength={80}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Search by name..."
        aria-label="Search patients by name"
        className="w-full rounded-xl border border-slate-200 bg-slate-50/80 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20"
      />
    </div>
  );
}
