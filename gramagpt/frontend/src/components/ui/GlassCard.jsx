export default function GlassCard({ className = "", children, ...props }) {
  return (
    <div className={`glass-card p-5 sm:p-6 ${className}`} {...props}>
      {children}
    </div>
  );
}

