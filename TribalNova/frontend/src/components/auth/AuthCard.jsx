import { Leaf, ShieldCheck, Sprout } from "lucide-react";
import { useTranslation } from "react-i18next";
import { HillsLogo } from "../../layouts/AuthLayout";

function CornerLeaves({ side }) {
  const flip = side === "right" ? "-scale-x-100" : "";
  return (
    <span className={`pointer-events-none absolute top-0 ${side === "right" ? "right-0" : "left-0"} ${flip}`} aria-hidden="true">
      <Leaf size={40} className="absolute left-1 top-1 -rotate-45 fill-emerald-500 text-emerald-700" />
      <Leaf size={30} className="absolute left-9 top-0 -rotate-12 fill-green-600 text-green-800" />
      <Leaf size={28} className="absolute left-0 top-9 -rotate-[80deg] fill-lime-500 text-green-700" />
    </span>
  );
}

/** Cream auth card: logo, tagline ribbon, title row, form, privacy note. */
export default function AuthCard({ icon: Icon, title, description, children, className = "max-w-lg" }) {
  const { t } = useTranslation();
  return (
    <section className={`relative w-full overflow-hidden rounded-[2rem] border-2 border-white/80 bg-[#fffdf6] px-5 pb-6 pt-7 shadow-2xl sm:px-9 sm:pb-7 ${className}`}>
      <span className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-emerald-500 via-amber-400 to-orange-500" aria-hidden="true" />
      <CornerLeaves side="left" />
      <CornerLeaves side="right" />

      <div className="relative flex flex-col items-center text-center">
        <div className="flex items-center gap-2">
          <HillsLogo className="h-12 w-16" />
          <p className="text-2xl font-extrabold tracking-tight text-forest-900 sm:text-3xl">
            Alluri <span className="text-orange-500">TribalNova</span>
          </p>
        </div>
        <p className="relative mt-3 px-6">
          <span className="absolute inset-y-1 -left-1 w-6 -skew-x-12 rounded-l-md bg-forest-800" aria-hidden="true" />
          <span className="absolute inset-y-1 -right-1 w-6 skew-x-12 rounded-r-md bg-forest-800" aria-hidden="true" />
          <span className="relative block rounded-xl bg-gradient-to-r from-forest-700 via-emerald-600 to-forest-700 px-5 py-2 text-sm font-bold text-white shadow-md sm:text-base">
            {t("tagline")}
          </span>
        </p>
        <div className="mt-4 flex w-full items-center gap-3 text-forest-700" aria-hidden="true">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-forest-300" />
          <Sprout size={20} />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-forest-300" />
        </div>
        <h1 className="mt-3 flex items-center gap-2.5 text-2xl font-extrabold text-forest-900 sm:text-[1.7rem]">
          <Icon size={30} className="shrink-0 text-emerald-600" aria-hidden="true" />
          {title}
        </h1>
        {description && <p className="mt-1 text-sm text-slate-700">{description}</p>}
      </div>

      <div className="relative mt-5">{children}</div>

      <p className="relative mt-5 flex items-center justify-center gap-2 text-xs text-slate-500">
        <ShieldCheck size={15} className="text-forest-600" aria-hidden="true" />
        {t("auth.secureNote")}
      </p>
    </section>
  );
}

/** Wide green gradient submit button used on auth forms. */
export const authButtonClass =
  "w-full rounded-full bg-gradient-to-r from-emerald-500 via-green-600 to-forest-700 text-lg shadow-lg shadow-emerald-900/20 hover:from-emerald-600 hover:to-forest-800";
