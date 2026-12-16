const VARIANT_CLASSES = {
  primary:
    'bg-primary text-white hover:bg-blue-700 focus-visible:ring-primary border-transparent',
  secondary:
    'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 focus-visible:ring-slate-400',
  danger:
    'bg-error text-white hover:bg-red-600 focus-visible:ring-error border-transparent',
  ghost:
    'bg-transparent text-primary hover:bg-primary-light focus-visible:ring-primary border-transparent',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
  lg: 'px-5 py-2.5 text-sm',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  className = '',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
