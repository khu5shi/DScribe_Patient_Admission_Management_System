import { forwardRef } from 'react';

export const Input = forwardRef(function Input(
  { label, hint = null, error, required = false, id, className = '', ...props },
  ref
) {
  const inputId = id || props.name;
  return (
    <div className="w-full">
      {label && (
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <label
            htmlFor={inputId}
            className="block text-sm font-medium text-slate-700"
          >
            {label}
            {required && <span className="ml-0.5 text-error">*</span>}
          </label>
          {hint && <span className="text-[11px] text-muted">{hint}</span>}
        </div>
      )}
      <input
        ref={ref}
        id={inputId}
        className={`w-full rounded-xl border bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
          error
            ? 'border-error focus:border-error focus:ring-error/20'
            : 'border-slate-200 focus:border-primary focus:ring-primary/20'
        } disabled:bg-slate-100 disabled:text-slate-500 ${className}`}
        {...props}
      />
      <p className="mt-1 min-h-4 text-xs text-error">{error || ''}</p>
    </div>
  );
});
