const variants = {
  primary: "bg-forest-700 text-white shadow-soft hover:bg-forest-800",
  secondary: "border border-forest-200 bg-white text-forest-800 hover:bg-forest-50",
  ghost: "bg-transparent text-slate-700 hover:bg-forest-50 hover:text-forest-800",
  danger: "bg-red-700 text-white hover:bg-red-800",
};

const sizes = {
  sm: "min-h-10 rounded-xl px-3 text-sm",
  md: "min-h-12 rounded-2xl px-5 text-base",
  lg: "min-h-14 rounded-2xl px-6 text-lg",
};

export default function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  isLoading = false,
  disabled = false,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2 focus-visible:ring-offset-cream-50 disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      {...props}
    >
      {children}
    </button>
  );
}

