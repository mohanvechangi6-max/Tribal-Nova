import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import RouteLoading from "./RouteLoading";

export default function ProtectedRoute() {
  const { isAuthenticated, loading, sessionError } = useAuth();
  const location = useLocation();
  const { t } = useTranslation();

  if (loading) return <RouteLoading />;
  if (sessionError) {
    return (
      <section className="w-full rounded-3xl border border-red-200 bg-white p-6" role="alert">
        <p className="text-sm text-red-800">{t("auth.sessionError")}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 min-h-11 rounded-xl bg-forest-700 px-4 font-semibold text-white"
        >
          {t("auth.retry")}
        </button>
      </section>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

