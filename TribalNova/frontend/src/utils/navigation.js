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

// sidebarText is the light shade used for names on the dark green desktop sidebar.
export const navigationAccentClasses = {
  blue: { icon: "text-blue-700", iconBg: "bg-blue-100", activeBg: "bg-blue-50", activeText: "text-blue-900", labelBg: "bg-blue-50", labelText: "text-blue-900", labelBorder: "border-blue-300", sidebarText: "text-blue-200" },
  violet: { icon: "text-violet-700", iconBg: "bg-violet-100", activeBg: "bg-violet-50", activeText: "text-violet-900", labelBg: "bg-violet-50", labelText: "text-violet-900", labelBorder: "border-violet-300", sidebarText: "text-violet-200" },
  indigo: { icon: "text-indigo-700", iconBg: "bg-indigo-100", activeBg: "bg-indigo-50", activeText: "text-indigo-900", labelBg: "bg-indigo-50", labelText: "text-indigo-900", labelBorder: "border-indigo-300", sidebarText: "text-indigo-200" },
  amber: { icon: "text-amber-700", iconBg: "bg-amber-100", activeBg: "bg-amber-50", activeText: "text-amber-900", labelBg: "bg-amber-50", labelText: "text-amber-900", labelBorder: "border-amber-300", sidebarText: "text-amber-300" },
  cyan: { icon: "text-cyan-700", iconBg: "bg-cyan-100", activeBg: "bg-cyan-50", activeText: "text-cyan-900", labelBg: "bg-cyan-50", labelText: "text-cyan-900", labelBorder: "border-cyan-300", sidebarText: "text-cyan-200" },
  emerald: { icon: "text-emerald-700", iconBg: "bg-emerald-100", activeBg: "bg-emerald-50", activeText: "text-emerald-900", labelBg: "bg-emerald-50", labelText: "text-emerald-900", labelBorder: "border-emerald-300", sidebarText: "text-lime-300" },
  rose: { icon: "text-rose-700", iconBg: "bg-rose-100", activeBg: "bg-rose-50", activeText: "text-rose-900", labelBg: "bg-rose-50", labelText: "text-rose-900", labelBorder: "border-rose-300", sidebarText: "text-rose-200" },
  orange: { icon: "text-orange-700", iconBg: "bg-orange-100", activeBg: "bg-orange-50", activeText: "text-orange-900", labelBg: "bg-orange-50", labelText: "text-orange-900", labelBorder: "border-orange-300", sidebarText: "text-orange-200" },
  zinc: { icon: "text-zinc-700", iconBg: "bg-zinc-100", activeBg: "bg-zinc-50", activeText: "text-zinc-900", labelBg: "bg-zinc-50", labelText: "text-zinc-900", labelBorder: "border-zinc-300", sidebarText: "text-zinc-200" },
  teal: { icon: "text-teal-700", iconBg: "bg-teal-100", activeBg: "bg-teal-50", activeText: "text-teal-900", labelBg: "bg-teal-50", labelText: "text-teal-900", labelBorder: "border-teal-300", sidebarText: "text-teal-200" },
  yellow: { icon: "text-yellow-700", iconBg: "bg-yellow-100", activeBg: "bg-yellow-50", activeText: "text-yellow-900", labelBg: "bg-yellow-50", labelText: "text-yellow-900", labelBorder: "border-yellow-300", sidebarText: "text-yellow-300" },
  purple: { icon: "text-purple-700", iconBg: "bg-purple-100", activeBg: "bg-purple-50", activeText: "text-purple-900", labelBg: "bg-purple-50", labelText: "text-purple-900", labelBorder: "border-purple-300", sidebarText: "text-purple-200" },
};

export const navigationItems = [
  { key: "dashboard", path: "/dashboard", icon: House, accent: "blue" },
  { key: "schemes", path: "/schemes", icon: HandHeart, accent: "amber" },
  { key: "educationHub", path: "/education", icon: GraduationCap, accent: "cyan" },
  { key: "agriculture", path: "/agriculture", icon: Wheat, accent: "emerald" },
  { key: "health", path: "/health", icon: HeartPulse, accent: "rose" },
  { key: "services", path: "/services", icon: Landmark, accent: "orange" },
  { key: "offlineLibrary", path: "/offline-library", icon: BookMarked, accent: "purple" },
  { key: "villageMap", path: "/village-map", icon: MapPinned, accent: "teal" },
  { key: "notifications", path: "/notifications", icon: Bell, accent: "yellow" },
  { key: "settings", path: "/settings", icon: Settings, accent: "zinc" },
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

