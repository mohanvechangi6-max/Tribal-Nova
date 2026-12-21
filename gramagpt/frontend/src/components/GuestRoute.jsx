import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import RouteLoading from "./RouteLoading";

export default function GuestRoute() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <RouteLoading />;
  if (isAuthenticated) return <Navigate to="/dashboard" replace />;

  return <Outlet />;
}

