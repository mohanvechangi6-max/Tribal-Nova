import { useTranslation } from "react-i18next";

export default function PlaceholderPage({ titleKey }) {
  const { t } = useTranslation();

  return (
    <section className="w-full" aria-labelledby="page-title">
      <h1 id="page-title" className="text-2xl font-bold tracking-tight text-forest-900 sm:text-3xl">
        {t(`pages.${titleKey}`)}
      </h1>
    </section>
  );
}

