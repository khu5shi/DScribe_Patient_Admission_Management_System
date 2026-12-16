import { AiFillDingtalkCircle } from 'react-icons/ai';

export function Logo({ variant = 'light', compact = false }) {
  const isLightText = variant === 'light';

  return (
    <div className="flex items-center gap-2.5">
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl shadow-sm ${
          isLightText
            ? 'bg-gradient-to-br from-blue-500 to-blue-700 text-white ring-1 ring-white/20'
            : 'bg-primary-light text-primary ring-1 ring-blue-200'
        }`}
      >
        <AiFillDingtalkCircle className="h-6 w-6" aria-hidden="true" />
      </div>
      {!compact && (
        <div className="leading-tight">
          <span
            className={`block text-lg font-bold tracking-tight ${
              isLightText ? 'text-white' : 'text-slate-900'
            }`}
          >
            DScribe
          </span>
          <span
            className={`block text-[10px] font-medium uppercase tracking-wider ${
              isLightText ? 'text-blue-300' : 'text-muted'
            }`}
          >
            Patient Care
          </span>
        </div>
      )}
    </div>
  );
}
