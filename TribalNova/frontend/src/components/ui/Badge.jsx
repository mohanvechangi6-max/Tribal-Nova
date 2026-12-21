const variants = {
  green: "bg-forest-100 text-forest-800",
  cream: "bg-earth-50 text-earth-700",
  blue: "bg-sky-100 text-sky-800",
  amber: "bg-amber-100 text-amber-900",
  red: "bg-red-100 text-red-800",
  gray: "bg-slate-100 text-slate-700",
};

export default function Badge({ variant = "green", className = "", children, ...props }) {
  return (
    <span
      className={`inline-flex min-h-7 items-center rounded-full px-3 py-1 text-xs font-semibold ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
}

