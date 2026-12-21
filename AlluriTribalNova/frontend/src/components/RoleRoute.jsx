import { useTranslation } from "react-i18next";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import RouteLoading from "./RouteLoading";

export default function RoleRoute({ allowedRoles }) {
  const { isAuthenticated, loading, user } = useAuth();
  const { t } = useTranslation();
  const location = useLocation();

  if (loading) return <RouteLoading />;
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!user.roles.some((role) => allowedRoles.includes(role))) {
    return (
      <section className="w-full rounded-3xl border border-red-200 bg-white p-6" role="alert">
        <h1 className="text-xl font-bold text-red-800">{t("auth.accessDenied")}</h1>
      </section>
    );
  }

  return <Outlet />;
}

