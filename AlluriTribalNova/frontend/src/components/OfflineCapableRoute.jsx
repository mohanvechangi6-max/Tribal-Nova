import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import RouteLoading from "./RouteLoading";

// For pages that work from data saved on the device (the Offline Library, saved notifications).
// Signed-in users get the page as usual. When the session cannot be checked because the
// server is unreachable (no network), the page still opens instead of showing a session error.
export default function OfflineCapableRoute() {
  const { isAuthenticated, loading, sessionError } = useAuth();
  const location = useLocation();

  if (loading) return <RouteLoading />;
  if (isAuthenticated || sessionError) return <Outlet />;
  return <Navigate to="/login" replace state={{ from: location }} />;
}
