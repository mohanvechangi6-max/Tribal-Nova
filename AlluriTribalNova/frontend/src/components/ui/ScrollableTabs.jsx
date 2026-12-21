import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

// Horizontally scrolling tab strip with left/right arrows that appear only when needed.
// tabs: [{ key, icon, label, idle, active }] — idle/active are full Tailwind class strings.
export default function ScrollableTabs({ tabs, value, onChange, label, scrollLeftLabel, scrollRightLabel }) {
  const listRef = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    setEdges({
      left: list.scrollLeft > 4,
      right: list.scrollLeft + list.clientWidth < list.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;
    measure();
    // Tabs widen when the web font or language changes, so watch them as well as the strip.
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    [...list.children].forEach((child) => observer.observe(child));
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  // Keep the selected tab in view without moving the page vertically.
  useEffect(() => {
    const list = listRef.current;
    const active = list?.querySelector('[aria-selected="true"]');
    if (!list || !active) return;
    const start = active.offsetLeft - list.offsetLeft;
    const end = start + active.offsetWidth;
    const room = 72; // clears the arrow button and its fade
    if (start < list.scrollLeft + room) list.scrollTo({ left: Math.max(0, start - room), behavior: "smooth" });
    else if (end > list.scrollLeft + list.clientWidth - room) list.scrollTo({ left: end - list.clientWidth + room, behavior: "smooth" });
  }, [value]);

  const scrollBy = (direction) => {
    const list = listRef.current;
    list?.scrollBy({ left: direction * Math.max(200, list.clientWidth * 0.7), behavior: "smooth" });
  };

  const arrowClass = "absolute top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-slate-200 bg-white text-slate-700 shadow-card transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600";

  return (
    <div className="relative">
      {edges.left && (
        <>
          <div className="pointer-events-none absolute inset-y-0 left-0 z-[5] w-16 bg-gradient-to-r from-[#f2f7fc] to-transparent" aria-hidden="true" />
          <button type="button" onClick={() => scrollBy(-1)} className={`${arrowClass} left-0`} aria-label={scrollLeftLabel} title={scrollLeftLabel}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
        </>
      )}
      <div
        ref={listRef}
        onScroll={measure}
        role="tablist"
        aria-label={label}
        className="flex gap-2 overflow-x-auto scroll-smooth px-1 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {tabs.map(({ key, icon: Icon, label: tabLabel, idle, active }) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={value === key}
            onClick={() => onChange(key)}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition ${value === key ? active : idle}`}
          >
            <Icon size={17} aria-hidden="true" />{tabLabel}
          </button>
        ))}
      </div>
      {edges.right && (
        <>
          <div className="pointer-events-none absolute inset-y-0 right-0 z-[5] w-16 bg-gradient-to-l from-[#f2f7fc] to-transparent" aria-hidden="true" />
          <button type="button" onClick={() => scrollBy(1)} className={`${arrowClass} right-0`} aria-label={scrollRightLabel} title={scrollRightLabel}>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </>
      )}
    </div>
  );
}
