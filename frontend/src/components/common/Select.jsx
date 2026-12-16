import { forwardRef } from 'react';

export const Select = forwardRef(function Select(
  {
    label,
    options = [],
    placeholder = 'Select an option',
    error,
    required = false,
    id,
    className = '',
    ...props
  },
  ref
) {
  const selectId = id || props.name;
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          {label}
          {required && <span className="ml-0.5 text-error">*</span>}
        </label>
      )}
      <select
        ref={ref}
        id={selectId}
        className={`w-full rounded-xl border bg-slate-50/80 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 ${
          error
            ? 'border-error focus:border-error focus:ring-error/20'
            : 'border-slate-200 focus:border-primary focus:ring-primary/20'
        } disabled:bg-slate-100 disabled:text-slate-500 ${className}`}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {(label || error) && (
        <p className="mt-1 min-h-4 text-xs text-error">{error || ''}</p>
      )}
    </div>
  );
});
