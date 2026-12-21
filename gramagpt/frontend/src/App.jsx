import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import GuestRoute from "./components/GuestRoute";
import OfflineCapableRoute from "./components/OfflineCapableRoute";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleRoute from "./components/RoleRoute";
import RouteLoading from "./components/RouteLoading";
import AuthLayout from "./layouts/AuthLayout";
import AppLayout from "./layouts/AppLayout";
import { APP_ROLES } from "./utils/roles";

const AgriculturePage = lazy(() => import("./pages/AgriculturePage"));
const AdminPage = lazy(() => import("./pages/AdminPage"));
const AiAssistantPage = lazy(() => import("./pages/AiAssistantPage"));
const CommunityPage = lazy(() => import("./pages/CommunityPage"));
const ComplaintsPage = lazy(() => import("./pages/ComplaintsPage"));
const ContentPage = lazy(() => import("./pages/ContentPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const EducationHubPage = lazy(() => import("./pages/EducationHubPage"));
const GovernmentServicesPage = lazy(() => import("./pages/GovernmentServicesPage"));
const EmergencyPage = lazy(() => import("./pages/EmergencyPage"));
const ForgotPasswordPage = lazy(() => import("./pages/ForgotPasswordPage"));
const HomePage = lazy(() => import("./pages/HomePage"));
const HealthPortalPage = lazy(() => import("./pages/HealthPortalPage"));
const LoginPage = lazy(() => import("./pages/LoginPage"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage"));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const OfflineLibraryPage = lazy(() => import("./pages/OfflineLibraryPage"));
const PlaceholderPage = lazy(() => import("./pages/PlaceholderPage"));
const MyProfilePage = lazy(() => import("./pages/MyProfilePage"));
const RegisterPage = lazy(() => import("./pages/RegisterPage"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage"));
const SchemesPage = lazy(() => import("./pages/SchemesPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));
const VillageMapPage = lazy(() => import("./pages/VillageMapPage"));

export default function App() {
  return (
    <Suspense fallback={<RouteLoading />}>
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route element={<AuthLayout />}>
        <Route element={<GuestRoute />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
        </Route>
      </Route>
      <Route element={<AppLayout />}>
        <Route element={<OfflineCapableRoute />}>
          <Route path="offline-library" element={<OfflineLibraryPage />} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>
        <Route element={<ProtectedRoute />}>
          <Route element={<RoleRoute allowedRoles={["Village Secretary", "Village Admin", "District Admin"]} />}>
            <Route path="admin" element={<AdminPage />} />
          </Route>
          <Route element={<RoleRoute allowedRoles={APP_ROLES} />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="village" element={<PlaceholderPage titleKey="village" />} />
            <Route path="services" element={<GovernmentServicesPage />} />
            <Route path="schemes" element={<SchemesPage />} />
            <Route path="agriculture" element={<AgriculturePage />} />
            <Route path="health" element={<HealthPortalPage />} />
            <Route path="education" element={<EducationHubPage />} />
            <Route path="assistant" element={<AiAssistantPage />} />
            <Route path="voice-assistant" element={<AiAssistantPage />} />
            <Route path="village-map" element={<VillageMapPage />} />
            <Route path="complaints" element={<ComplaintsPage />} />
            <Route path="announcements" element={<ContentPage resource="announcements" />} />
            <Route path="events" element={<ContentPage resource="events" />} />
            <Route path="projects" element={<ContentPage resource="projects" />} />
            <Route path="facilities" element={<ContentPage resource="facilities" />} />
            <Route path="community" element={<CommunityPage />} />
            <Route path="emergency" element={<EmergencyPage />} />
            <Route path="profile" element={<MyProfilePage />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
    </Suspense>
  );
}

