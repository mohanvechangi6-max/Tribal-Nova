import { useEffect, useState } from "react";
import { useMotionValue, useMotionValueEvent, useSpring } from "framer-motion";
import { useTranslation } from "react-i18next";

export default function StatCard({
  label,
  value,
  icon: Icon,
  suffix = "",
  className = "",
}) {
  const hasValue =
    value !== null && value !== undefined && value !== "" && Number.isFinite(Number(value));
  const numericValue = hasValue ? Number(value) : 0;
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, { stiffness: 70, damping: 20 });
  const [displayValue, setDisplayValue] = useState(0);
  const { i18n } = useTranslation();

  useEffect(() => {
    motionValue.set(numericValue);
  }, [motionValue, numericValue]);

  useMotionValueEvent(springValue, "change", (latest) => {
    setDisplayValue(Math.round(latest));
  });

  return (
    <div className={`rounded-3xl border border-orange-200 bg-orange-50 p-5 shadow-card ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-semibold text-slate-600">{label}</p>
        {Icon && (
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-forest-50 text-forest-700">
            <Icon size={21} aria-hidden="true" />
          </span>
        )}
      </div>
      <p className="mt-4 text-3xl font-bold tabular-nums text-forest-900" aria-live="polite">
        {hasValue ? new Intl.NumberFormat(i18n.resolvedLanguage || "te").format(displayValue) : "—"}
        {hasValue ? suffix : ""}
      </p>
    </div>
  );
}

