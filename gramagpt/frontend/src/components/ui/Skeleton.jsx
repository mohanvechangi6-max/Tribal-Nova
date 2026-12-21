export default function Skeleton({ className = "", ...props }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-forest-100 motion-reduce:animate-none ${className}`}
      {...props}
    />
  );
}

