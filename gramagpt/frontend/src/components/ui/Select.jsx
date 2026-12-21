import { useId } from "react";

export default function Select({
  label,
  helperText,
  error,
  id,
  className = "",
  children,
  "aria-describedby": ariaDescribedBy,
  ...props
}) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const helperId = `${selectId}-helper`;
  const errorId = `${selectId}-error`;
  const describedBy = [ariaDescribedBy, helperText ? helperId : null, error ? errorId : null]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="grid gap-1.5">
      {label && (
        <label htmlFor={selectId} className="text-sm font-semibold text-slate-800">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={`field-control focus:border-forest-600 focus:ring-2 focus:ring-forest-100 ${className}`}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      >
        {children}
      </select>
      {helperText && !error && (
        <p id={helperId} className="text-sm text-slate-600">
          {helperText}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

