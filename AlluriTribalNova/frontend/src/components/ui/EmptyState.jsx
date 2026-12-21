import { Inbox } from "lucide-react";

export default function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className = "",
}) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-12 text-center ${className}`}>
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-forest-50 text-forest-700">
        <Icon size={26} aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-bold text-forest-900">{title}</h2>
      {description && (
        <p className="mt-2 max-w-md text-sm leading-6 text-slate-600">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

