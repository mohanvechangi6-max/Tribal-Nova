import { ArrowLeft } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <section className="mx-auto grid min-h-[60vh] max-w-7xl place-items-center px-4 py-12 text-center">
      <div>
        <p className="text-8xl font-bold text-forest-100">404</p>
        <h1 className="mt-2 text-2xl font-bold text-forest-900">{t("notFound")}</h1>
        <Link to="/" className="primary-button mt-6">
          <ArrowLeft size={18} />
          {t("nav.dashboard")}
        </Link>
      </div>
    </section>
  );
}

