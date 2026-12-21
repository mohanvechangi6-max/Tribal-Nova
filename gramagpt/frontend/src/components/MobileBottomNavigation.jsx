import { ShieldCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLES } from "../utils/roles";
import { mobileNavigationKeys, navigationAccentClasses, navigationItems } from "../utils/navigation";

export default function MobileBottomNavigation() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const canAdmin = user?.roles?.some((role) => [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN].includes(role));
  const items = mobileNavigationKeys.map((key) => navigationItems.find((item) => item.key === key));

  return (
    <nav
      className={`fixed inset-x-0 bottom-0 z-40 grid ${canAdmin ? "grid-cols-6" : "grid-cols-5"} border-t border-forest-100 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] pt-1 shadow-[0_-8px_24px_rgba(16,61,39,0.08)] backdrop-blur-xl md:hidden`}
      aria-label={t("mobileNavigation")}
    >
      {items.map(({ key, path, icon: Icon, accent }) => {
        const label = t(`nav.${key}`);
        const accentClasses = navigationAccentClasses[accent];
        return (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            aria-label={label}
            title={label}
            className={({ isActive }) =>
            `flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-semibold leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-forest-600 ${
              isActive ? `${accentClasses.activeText} ${accentClasses.activeBg}` : "text-slate-600 hover:bg-forest-50"
            }`
            }
          >
            {({ isActive }) => (
              <>
                <span className={`grid h-8 w-8 place-items-center rounded-full ${accentClasses.iconBg} ${accentClasses.icon}`}>
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className={`max-w-full truncate rounded-md border px-1 py-0.5 ${accentClasses.labelBorder} ${accentClasses.labelBg} ${accentClasses.labelText}`}>
                  {label}
                </span>
              </>
            )}
          </NavLink>
        );
      })}
      {canAdmin && (
        <NavLink
          to="/admin"
          aria-label={t("nav.admin")}
          title={t("nav.admin")}
          className={({ isActive }) => `flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-xl px-1 text-[10px] font-semibold leading-tight ${isActive ? "bg-rose-50 text-rose-900" : "text-slate-600 hover:bg-forest-50"}`}
        >
          <span className="grid h-8 w-8 place-items-center rounded-full bg-rose-100 text-rose-700">
            <ShieldCheck size={18} aria-hidden="true" />
          </span>
          <span className="max-w-full truncate rounded-md border border-rose-300 bg-rose-50 px-1 py-0.5 text-rose-900">
            {t("nav.admin")}
          </span>
        </NavLink>
      )}
    </nav>
  );
}

