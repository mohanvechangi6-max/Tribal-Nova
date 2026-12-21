import { useTranslation } from "react-i18next";

export default function RouteLoading() {
  const { t } = useTranslation();

  return (
    <div className="grid min-h-48 w-full place-items-center" role="status" aria-live="polite">
      <span className="inline-flex items-center gap-3 text-sm font-semibold text-forest-800">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-forest-200 border-t-forest-700 motion-reduce:animate-none" />
        {t("auth.loading")}
      </span>
    </div>
  );
}

