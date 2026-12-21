export default function Card({ className = "", children, ...props }) {
  return (
    <div
      className={`rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-6 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

