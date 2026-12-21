import { House, PanelLeftClose, PanelLeftOpen, ShieldCheck, Sprout } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../utils/roles";
import { navigationAccentClasses, navigationItems } from "../utils/navigation";

export default function Sidebar({ collapsed, onToggle }) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const canAdmin = user?.roles?.some((role) => [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN].includes(role));

  return (
    <aside
      className={`sticky top-0 hidden h-screen shrink-0 flex-col border-r border-emerald-950/30 bg-gradient-to-b from-[#064b3c] via-[#075847] to-[#08714c] text-white transition-[width] duration-200 md:flex ${
        collapsed ? "w-[5.25rem]" : "w-64"
      }`}
    >
      <div className={`flex min-h-[5.25rem] items-center border-b border-white/10 ${collapsed ? "justify-center px-2" : "justify-between px-4"}`}>
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/10 text-lime-300 ring-1 ring-white/10">
            <span className="relative grid place-items-center">
              <House size={24} strokeWidth={2.3} aria-hidden="true" />
              <Sprout size={13} className="absolute -right-2 -top-2" aria-hidden="true" />
            </span>
          </span>
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate font-extrabold text-white">Tribal<span className="text-amber-300">Nova</span></span>
              <span className="block truncate text-xs text-emerald-100">Alluri District</span>
            </span>
          )}
        </div>
        {!collapsed && (
          <button
            type="button"
            onClick={onToggle}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white/70 hover:bg-white/10 hover:text-white"
            aria-label={t("collapseSidebar")}
            title={t("collapseSidebar")}
          >
            <PanelLeftClose size={20} aria-hidden="true" />
          </button>
        )}
      </div>

      {collapsed && (
        <button
          type="button"
          onClick={onToggle}
          className="mx-auto mt-3 grid h-10 w-10 place-items-center rounded-xl text-white/70 hover:bg-white/10 hover:text-white"
          aria-label={t("expandSidebar")}
          title={t("expandSidebar")}
        >
          <PanelLeftOpen size={20} aria-hidden="true" />
        </button>
      )}

      <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-4" aria-label={t("openNavigation")}>
        {navigationItems.map(({ key, path, icon: Icon, accent }) => {
          const label = t(`nav.${key}`);
          const accentClasses = navigationAccentClasses[accent];
          return (
            <NavLink
              key={path}
              to={path}
              end={path === "/"}
              aria-label={label}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 ${
                  collapsed ? "justify-center" : ""
                } ${
                  isActive
                    ? "bg-gradient-to-r from-lime-500 to-emerald-500 text-white shadow-lg shadow-emerald-950/20"
                    : "text-white/90 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${collapsed ? accentClasses.iconBg : "bg-white/10"} ${collapsed ? accentClasses.icon : "text-white"}`}>
                <Icon size={18} aria-hidden="true" />
              </span>
              {!collapsed && (
                <span className="truncate px-1 py-1 text-white/95">
                  {label}
                </span>
              )}
            </NavLink>
          );
        })}
        {canAdmin && (
          <NavLink
            to="/admin"
            aria-label={t("nav.admin")}
            title={collapsed ? t("nav.admin") : undefined}
            className={({ isActive }) => {
              return `flex min-h-11 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime-300 ${collapsed ? "justify-center" : ""} ${isActive ? "bg-gradient-to-r from-lime-500 to-emerald-500 text-white shadow-lg shadow-emerald-950/20" : "text-white/90 hover:bg-white/10 hover:text-white"}`;
            }}
          >
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10 text-white">
              <ShieldCheck size={18} aria-hidden="true" />
            </span>
            {!collapsed && (
              <span className="truncate px-1 py-1 text-white/95">
                {t("nav.admin")}
              </span>
            )}
          </NavLink>
        )}
      </nav>
      {!collapsed && (
        <div className="mx-3 mb-3 rounded-2xl border border-white/10 bg-emerald-950/25 p-3 text-xs text-emerald-50">
          <p className="flex items-center gap-1.5 font-bold"><Sprout size={14} aria-hidden="true" />{t("dashboardPage.sidebarFooter")}</p>
          <p className="mt-1 text-emerald-100/80">{t("dashboardPage.sidebarTagline")}</p>
        </div>
      )}
    </aside>
  );
}

