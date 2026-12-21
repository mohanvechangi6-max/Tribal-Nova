import {
  BookOpen,
  Bell,
  FileCheck2,
  GraduationCap,
  HeartPulse,
  Landmark,
  MessagesSquare,
  Siren,
  Sprout,
} from "lucide-react";

// Icon and colours for each alert type. `tile` colours the icon, `bar` the card's edge.
export const CATEGORY_STYLES = {
  government: { icon: Landmark, tile: "bg-forest-100 text-alert-primary", bar: "bg-alert-primary" },
  education: { icon: GraduationCap, tile: "bg-sky-100 text-sky-800", bar: "bg-sky-600" },
  agriculture: { icon: Sprout, tile: "bg-amber-100 text-amber-900", bar: "bg-alert-warning" },
  health: { icon: HeartPulse, tile: "bg-rose-100 text-rose-800", bar: "bg-rose-500" },
  emergency: { icon: Siren, tile: "bg-red-100 text-red-800", bar: "bg-alert-emergency" },
  application: { icon: FileCheck2, tile: "bg-violet-100 text-violet-800", bar: "bg-violet-500" },
  community: { icon: MessagesSquare, tile: "bg-teal-100 text-teal-800", bar: "bg-teal-500" },
  library: { icon: BookOpen, tile: "bg-emerald-100 text-emerald-800", bar: "bg-emerald-500" },
  general: { icon: Bell, tile: "bg-forest-100 text-forest-800", bar: "bg-forest-400" },
};
