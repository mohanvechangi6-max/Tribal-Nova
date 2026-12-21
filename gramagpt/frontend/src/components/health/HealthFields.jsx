import { Star } from "lucide-react";
import { useId } from "react";
import { textareaClass } from "./healthUtils";

export function TextArea({ label, helperText, id, className = "", ...props }) {
  const generatedId = useId();
  const fieldId = id || generatedId;
  return (
    <div className="grid gap-1.5">
      {label && <label htmlFor={fieldId} className="text-sm font-semibold text-slate-800">{label}</label>}
      <textarea id={fieldId} className={`${textareaClass} ${className}`} aria-describedby={helperText ? `${fieldId}-helper` : undefined} {...props} />
      {helperText && <p id={`${fieldId}-helper`} className="text-sm text-slate-600">{helperText}</p>}
    </div>
  );
}

export function CheckboxGroup({ legend, options, value, onChange }) {
  const toggle = (optionValue) => {
    onChange(value.includes(optionValue) ? value.filter((entry) => entry !== optionValue) : [...value, optionValue]);
  };
  return (
    <fieldset className="grid gap-2">
      <legend className="mb-1 text-sm font-semibold text-slate-800">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label key={option.value} className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm font-medium ${value.includes(option.value) ? "border-forest-600 bg-forest-50 text-forest-900" : "border-slate-300 bg-white text-slate-700"}`}>
            <input type="checkbox" className="h-4 w-4 accent-forest-700" checked={value.includes(option.value)} onChange={() => toggle(option.value)} />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function StarRating({ label, value, onChange }) {
  return (
    <fieldset className="grid gap-1.5">
      <legend className="text-sm font-semibold text-slate-800">{label}</legend>
      <div className="flex gap-1" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} / 5`}
            onClick={() => onChange(star)}
            className="grid h-11 w-11 place-items-center rounded-xl hover:bg-amber-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            <Star size={26} className={star <= value ? "fill-amber-400 text-amber-500" : "text-slate-300"} aria-hidden="true" />
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function RatingBadge({ rating, noRatingLabel }) {
  if (!rating) return <span className="text-xs text-slate-500">{noRatingLabel}</span>;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900">
      <Star size={13} className="fill-amber-400 text-amber-500" aria-hidden="true" />
      {rating.rating} <span className="font-medium text-amber-800">({rating.count})</span>
    </span>
  );
}

export function InfoChips({ items, tone = "rose" }) {
  if (!Array.isArray(items) || items.length === 0) return null;
  const tones = {
    rose: "bg-rose-50 text-rose-800",
    sky: "bg-sky-50 text-sky-800",
    green: "bg-forest-50 text-forest-800",
  };
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item, index) => <li key={`${item}-${index}`} className={`rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}>{item}</li>)}
    </ul>
  );
}
