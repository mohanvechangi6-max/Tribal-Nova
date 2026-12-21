import { useId } from "react";

export default function Input({
  label,
  helperText,
  error,
  id,
  className = "",
  icon: Icon,
  hideLabel = false,
  placeholder,
  "aria-describedby": ariaDescribedBy,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const helperId = `${inputId}-helper`;
  const errorId = `${inputId}-error`;
  const describedBy = [ariaDescribedBy, helperText ? helperId : null, error ? errorId : null]
    .filter(Boolean)
    .join(" ") || undefined;

  return (
    <div className="grid gap-1.5">
      {label && (
        <label htmlFor={inputId} className={hideLabel ? "sr-only" : "text-sm font-semibold text-slate-800"}>
          {label}
        </label>
      )}
      <div className={Icon ? "relative" : "contents"}>
        {Icon && (
          <span className="pointer-events-none absolute inset-y-0 left-0 grid w-14 place-items-center rounded-l-2xl border-r border-slate-200 text-forest-800" aria-hidden="true">
            <Icon size={21} />
          </span>
        )}
        <input
          id={inputId}
          placeholder={placeholder ?? (hideLabel ? label : undefined)}
          className={`field-control focus:border-forest-600 focus:ring-2 focus:ring-forest-100 ${Icon ? "pl-[4.5rem]" : ""} ${className}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...props}
        />
      </div>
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

