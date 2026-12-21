import { BookOpen, GraduationCap, HeartPulse, Landmark, MapPinned, Sprout } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import GradualReveal, { revealLength } from "./GradualReveal";

// Light tiles, each in its own colour.
const TILES = [
  { key: "tileAgriculture", to: "/agriculture", icon: Sprout, card: "bg-emerald-50/95 border-emerald-200 text-emerald-800", badge: "from-emerald-400 to-green-600" },
  { key: "tileEducation", to: "/education", icon: GraduationCap, card: "bg-sky-50/95 border-sky-200 text-sky-800", badge: "from-sky-400 to-blue-600" },
  { key: "tileHealth", to: "/health", icon: HeartPulse, card: "bg-rose-50/95 border-rose-200 text-rose-800", badge: "from-rose-400 to-red-600" },
  { key: "tileSchemes", to: "/schemes", icon: Landmark, card: "bg-amber-50/95 border-amber-200 text-amber-800", badge: "from-amber-400 to-orange-500" },
  { key: "tileMap", to: "/village-map", icon: MapPinned, card: "bg-fuchsia-50/95 border-fuchsia-200 text-fuchsia-800", badge: "from-fuchsia-400 to-purple-600" },
  { key: "tileLibrary", to: "/offline-library", icon: BookOpen, card: "bg-teal-50/95 border-teal-200 text-teal-800", badge: "from-teal-400 to-cyan-600" },
];

// The tiles appear one after another.
const tileList = { hidden: {}, show: { transition: { delayChildren: 0.8, staggerChildren: 0.3 } } };
const tileItem = {
  hidden: { opacity: 0, y: 28, scale: 0.85 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: "spring", stiffness: 220, damping: 18 } },
};

// Home banner: the Alluri Seetharama Raju artwork with the title, badge and service tiles
// laid over it on large screens, and stacked under it on phones.
export default function AlluriBanner({ reduceMotion }) {
  const { t } = useTranslation();

  // The banner lines appear one after another, each starting shortly after the one above it.
  const lines = [
    {
      text: "Alluri Seetharama Raju",
      stagger: 0.22,
      className: "text-3xl font-black leading-tight tracking-tight text-white sm:text-5xl lg:text-[4.3vw] lg:text-[#0b4d2c] lg:drop-shadow-[0_2px_0_rgba(255,255,255,0.6)]",
    },
    {
      text: "TribalNova",
      stagger: 0.22,
      className: "mt-1 text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-[3.2vw] lg:text-[#0b4d2c] lg:drop-shadow-[0_2px_0_rgba(255,255,255,0.7)]",
      accent: { from: 6, className: "text-yellow-300 lg:text-orange-500" },
    },
    {
      text: t("homePage.bannerTagline"),
      className: "mt-2 text-sm font-semibold italic text-emerald-100 sm:text-base lg:text-[1.35vw] lg:text-[#123b2b]",
    },
    {
      text: t("homePage.heroTitle"),
      className: "mt-1 text-base font-bold text-lime-200 sm:text-lg lg:text-[1.45vw] lg:text-[#0d5c35]",
    },
    {
      text: t("homePage.bannerReveal"),
      className: "mx-auto mt-3 max-w-md text-sm font-medium leading-relaxed text-emerald-50/90 sm:text-base lg:mt-[1vw] lg:max-w-[36vw] lg:text-[1.05vw] lg:text-[#123b2b] lg:drop-shadow-[0_1px_0_rgba(255,255,255,0.7)]",
    },
  ];
  let startAt = 0.3;
  const timedLines = lines.map((line) => {
    const delay = startAt;
    startAt += revealLength(line.text, line.stagger) + 0.35;
    return { ...line, delay };
  });

  return (
    <section id="home" className="relative isolate overflow-hidden bg-[#0b3d2a] lg:aspect-[1672/1005]">
      <picture>
        <source media="(max-width: 1023px)" srcSet="/images/home/alluri-hero-small.webp?v=6" />
        <img
          src="/images/home/alluri-hero.webp?v=6"
          alt={t("homePage.bannerPhotoAlt")}
          width="1672"
          height="1005"
          fetchpriority="high"
          className="block aspect-[5/4] w-full object-cover object-left sm:aspect-[16/9] lg:absolute lg:inset-0 lg:-z-10 lg:h-full lg:aspect-auto lg:object-center"
        />
      </picture>
      {/* Phones: fades the picture into the green panel below it. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 aspect-[5/4] bg-gradient-to-b from-transparent from-55% to-[#0b3d2a] sm:aspect-[16/9] lg:hidden" aria-hidden="true" />

      <div className="relative -mt-10 px-4 pb-6 text-center lg:static lg:mt-0 lg:p-0">
        {/* Title and tagline */}
        <div className="lg:absolute lg:left-[24%] lg:right-[21%] lg:top-[3%]">
          <h1 className="sr-only">Alluri Seetharama Raju – TribalNova</h1>
          <p className="sr-only">{t("homePage.bannerTagline")} {t("homePage.heroTitle")}</p>
          <div aria-hidden="true">
            {timedLines.slice(0, 4).map((line) => (
              <GradualReveal key={line.text} {...line} as="span" reduceMotion={Boolean(reduceMotion)} />
            ))}
          </div>
          <GradualReveal {...timedLines[4]} reduceMotion={Boolean(reduceMotion)} />
        </div>

        {/* Service tiles */}
        <motion.nav
          className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-2 sm:max-w-xl lg:absolute lg:bottom-[8%] lg:left-[51%] lg:mt-0 lg:w-[31vw] lg:max-w-none lg:-translate-x-1/2 lg:gap-[0.7vw]"
          aria-label={t("homePage.servicesTitle", { defaultValue: "Services" })}
          variants={tileList}
          initial={reduceMotion ? false : "hidden"}
          animate="show"
        >
          {TILES.map(({ key, to, icon: Icon, card, badge }) => (
            <motion.div key={key} variants={tileItem}>
              <Link
                to={to}
                className={`group flex h-full flex-col items-center justify-center gap-1 rounded-xl border ${card} px-1.5 py-2 text-center shadow-md shadow-black/10 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/80 lg:rounded-[0.8vw] lg:px-[0.4vw] lg:py-[0.6vw]`}
              >
                <span className={`grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br ${badge} text-white shadow-sm transition duration-300 group-hover:scale-110 lg:h-[2.2vw] lg:w-[2.2vw]`}>
                  <Icon className="h-4 w-4 lg:h-[1.2vw] lg:w-[1.2vw]" aria-hidden="true" />
                </span>
                <span className="text-[11px] font-bold leading-tight sm:text-xs lg:text-[0.85vw]">{t(`homePage.${key}`)}</span>
              </Link>
            </motion.div>
          ))}
        </motion.nav>

        {/* Bottom strip */}
        <div className="mt-6 rounded-3xl bg-gradient-to-r from-[#0a4a2c] via-[#0d5c35] to-[#0a4a2c] px-4 py-3 shadow-inner lg:absolute lg:bottom-0 lg:left-[19%] lg:right-0 lg:mt-0 lg:rounded-none lg:rounded-tl-[4vw] lg:py-[1.3vw]">
          <p className="flex items-center justify-center gap-3 text-sm font-semibold text-white lg:text-[1.35vw]">
            <span className="hidden h-px w-[3vw] bg-white/70 sm:block" aria-hidden="true" />
            <span><span className="font-extrabold text-yellow-300">Alluri Seetharama Raju</span> – {t("homePage.bannerStrip")}</span>
            <span className="hidden h-px w-[3vw] bg-white/70 sm:block" aria-hidden="true" />
          </p>
        </div>
      </div>
    </section>
  );
}
