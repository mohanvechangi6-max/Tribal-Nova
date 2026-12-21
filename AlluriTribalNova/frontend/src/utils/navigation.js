import {
  BookMarked,
  Bot,
  GraduationCap,
  HandHeart,
  HeartPulse,
  House,
  Landmark,
  MapPinned,
  Mic,
  Bell,
  Settings,
  Wheat,
} from "lucide-react";

export const navigationAccentClasses = {
  blue: { icon: "text-blue-700", iconBg: "bg-blue-100", activeBg: "bg-blue-50", activeText: "text-blue-900", labelBg: "bg-blue-50", labelText: "text-blue-900", labelBorder: "border-blue-300" },
  violet: { icon: "text-violet-700", iconBg: "bg-violet-100", activeBg: "bg-violet-50", activeText: "text-violet-900", labelBg: "bg-violet-50", labelText: "text-violet-900", labelBorder: "border-violet-300" },
  indigo: { icon: "text-indigo-700", iconBg: "bg-indigo-100", activeBg: "bg-indigo-50", activeText: "text-indigo-900", labelBg: "bg-indigo-50", labelText: "text-indigo-900", labelBorder: "border-indigo-300" },
  amber: { icon: "text-amber-700", iconBg: "bg-amber-100", activeBg: "bg-amber-50", activeText: "text-amber-900", labelBg: "bg-amber-50", labelText: "text-amber-900", labelBorder: "border-amber-300" },
  cyan: { icon: "text-cyan-700", iconBg: "bg-cyan-100", activeBg: "bg-cyan-50", activeText: "text-cyan-900", labelBg: "bg-cyan-50", labelText: "text-cyan-900", labelBorder: "border-cyan-300" },
  emerald: { icon: "text-emerald-700", iconBg: "bg-emerald-100", activeBg: "bg-emerald-50", activeText: "text-emerald-900", labelBg: "bg-emerald-50", labelText: "text-emerald-900", labelBorder: "border-emerald-300" },
  rose: { icon: "text-rose-700", iconBg: "bg-rose-100", activeBg: "bg-rose-50", activeText: "text-rose-900", labelBg: "bg-rose-50", labelText: "text-rose-900", labelBorder: "border-rose-300" },
  orange: { icon: "text-orange-700", iconBg: "bg-orange-100", activeBg: "bg-orange-50", activeText: "text-orange-900", labelBg: "bg-orange-50", labelText: "text-orange-900", labelBorder: "border-orange-300" },
  slate: { icon: "text-slate-700", iconBg: "bg-slate-100", activeBg: "bg-slate-50", activeText: "text-slate-900", labelBg: "bg-slate-50", labelText: "text-slate-900", labelBorder: "border-slate-300" },
  teal: { icon: "text-teal-700", iconBg: "bg-teal-100", activeBg: "bg-teal-50", activeText: "text-teal-900", labelBg: "bg-teal-50", labelText: "text-teal-900", labelBorder: "border-teal-300" },
  yellow: { icon: "text-yellow-700", iconBg: "bg-yellow-100", activeBg: "bg-yellow-50", activeText: "text-yellow-900", labelBg: "bg-yellow-50", labelText: "text-yellow-900", labelBorder: "border-yellow-300" },
  purple: { icon: "text-purple-700", iconBg: "bg-purple-100", activeBg: "bg-purple-50", activeText: "text-purple-900", labelBg: "bg-purple-50", labelText: "text-purple-900", labelBorder: "border-purple-300" },
};

export const navigationItems = [
  { key: "dashboard", path: "/dashboard", icon: House, accent: "blue" },
  { key: "schemes", path: "/schemes", icon: HandHeart, accent: "amber" },
  { key: "educationHub", path: "/education", icon: GraduationCap, accent: "cyan" },
  { key: "agriculture", path: "/agriculture", icon: Wheat, accent: "emerald" },
  { key: "health", path: "/health", icon: HeartPulse, accent: "rose" },
  { key: "services", path: "/services", icon: Landmark, accent: "orange" },
  { key: "offlineLibrary", path: "/offline-library", icon: BookMarked, accent: "slate" },
  { key: "villageMap", path: "/village-map", icon: MapPinned, accent: "teal" },
  { key: "notifications", path: "/notifications", icon: Bell, accent: "yellow" },
  { key: "settings", path: "/settings", icon: Settings, accent: "purple" },
];

// Pages that still open from links (home, dashboard) but are not listed in the sidebar.
const unlistedNavigationItems = [
  { key: "assistant", path: "/assistant", icon: Bot, accent: "violet" },
  { key: "voiceAssistant", path: "/voice-assistant", icon: Mic, accent: "indigo" },
];

export const mobileNavigationKeys = [
  "dashboard",
  "agriculture",
  "schemes",
  "services",
  "notifications",
];

export const navigationByPath = (pathname) =>
  pathname.startsWith("/admin")
    ? { key: "admin", path: "/admin", icon: null }
    : [...navigationItems, ...unlistedNavigationItems].find((item) => pathname.startsWith(item.path)) || navigationItems[0];

