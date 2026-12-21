import {
  BookMarked,
  Building2,
  CloudOff,
  Crosshair,
  Download,
  GraduationCap,
  HeartPulse,
  Home,
  LocateFixed,
  Map as MapIcon,
  MapPin,
  MapPinPlus,
  Mic,
  MicOff,
  RefreshCw,
  Route,
  Search,
  Trash2,
  Wheat,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import MandalMap, { LAYER_COLORS } from "../components/map/MandalMap";
import PlaceDetails, { AddPlaceModal, formatKm, usePlaceLabel } from "../components/map/PlaceDetails";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Skeleton from "../components/ui/Skeleton";
import { useToast } from "../components/ui/ToastProvider";
import { mandalPhotoCaption, mandalPhotos } from "../data/mandalPhotos";
import { useSpeech } from "../hooks/useSpeech";
import { mapService } from "../services/mapService";
import {
  distanceKm,
  readOfflineMandal,
  readSavedMandals,
  removeOfflineMandal,
  saveMandals,
  savedMandalIndex,
  saveOfflineMandal,
} from "../utils/mapOffline";

const LAYERS = ["villages", "hospitals", "schools", "agriculture", "government"];
const LAYER_ICONS = { villages: Home, hospitals: HeartPulse, schools: GraduationCap, agriculture: Wheat, government: Building2 };
const FEATURE_ITEMS = [
  { key: "mandal", icon: MapIcon },
  { key: "hospitals", icon: HeartPulse },
  { key: "schools", icon: GraduationCap },
  { key: "agriculture", icon: Wheat },
  { key: "government", icon: Building2 },
  { key: "roads", icon: Route },
  { key: "offline", icon: BookMarked },
];
const PAGE_SIZE = 60;

function useOnline() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  return online;
}

/* ---------------- Search ---------------- */

function MapSearch({ mandals, onOpenMandal, onOpenPlace, online, dark = false }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "te";
  const speech = useSpeech(locale);
  const label = usePlaceLabel();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const localMandals = (text) => {
    const lower = text.trim().toLowerCase();
    if (lower.length < 2) return [];
    return mandals.filter((mandal) => mandal.name.toLowerCase().includes(lower) || mandal.telugu.includes(text.trim()));
  };

  const run = async (text) => {
    const value = text.trim();
    if (value.length < 2) {
      setResults(null);
      return;
    }
    const matches = localMandals(value);
    setResults({ query: value, mandals: matches, places: [], offline: !online });
    if (!online) return;
    setSearching(true);
    try {
      const data = await mapService.search(value);
      setResults({ query: value, mandals: matches, places: data.places, offline: data.osmUnavailable });
    } catch {
      setResults({ query: value, mandals: matches, places: [], offline: true });
    } finally {
      setSearching(false);
    }
  };

  const voice = () => {
    if (speech.listening) {
      speech.stopListening();
      return;
    }
    speech.listen({ onResult: (words) => { setQuery(words); void run(words); } });
  };

  const mandalName = (key) => {
    const mandal = mandals.find((item) => item.key === key);
    return mandal ? (locale === "te" ? mandal.telugu : mandal.name) : "";
  };

  return (
    <div className="relative">
      <form className="flex gap-2" role="search" onSubmit={(event) => { event.preventDefault(); void run(query); }}>
        <label htmlFor="village-search" className="sr-only">{t("villageExplorer.searchLabel")}</label>
        <div className="relative flex-1">
          <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <input
            id="village-search"
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              const matches = localMandals(event.target.value);
              setResults(event.target.value.trim().length >= 2 ? { query: event.target.value.trim(), mandals: matches, places: [], pending: true } : null);
            }}
            placeholder={speech.listening ? (speech.interim || t("villageExplorer.listening")) : t("villageExplorer.searchPlaceholder")}
            maxLength={80}
            className="min-h-12 w-full rounded-2xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>
        {speech.inputSupported && (
          <button
            type="button"
            onClick={voice}
            aria-label={speech.listening ? t("villageExplorer.stopVoice") : t("villageExplorer.voiceSearch")}
            title={speech.listening ? t("villageExplorer.stopVoice") : t("villageExplorer.voiceSearch")}
            className={`grid min-h-12 w-12 place-items-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${speech.listening ? "animate-pulse bg-red-600 text-white" : dark ? "bg-white/15 text-white hover:bg-white/25" : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
          >
            {speech.listening ? <MicOff size={20} aria-hidden="true" /> : <Mic size={20} aria-hidden="true" />}
          </button>
        )}
        <button type="submit" className="min-h-12 rounded-2xl bg-lime-300 px-4 text-sm font-bold text-lime-950 hover:bg-lime-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400">
          <Search size={18} className="sm:hidden" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">{t("villageExplorer.search")}</span>
        </button>
      </form>

      {results && (
        <div className="absolute left-0 right-0 top-full z-[1000] mt-2 max-h-96 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-3 text-slate-900 shadow-xl" aria-live="polite">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1 space-y-3">
              {results.mandals.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">{t("villageExplorer.searchMandals")}</p>
                  <div className="mt-1 flex flex-wrap gap-2">
                    {results.mandals.map((mandal) => (
                      <button key={mandal.key} type="button" onClick={() => { setResults(null); onOpenMandal(mandal.key); }} className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-100">
                        {locale === "te" ? mandal.telugu : mandal.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              {searching && <p className="text-sm text-slate-600" role="status">{t("villageExplorer.searching")}</p>}
              {results.places.length > 0 && (
                <div>
                  <p className="text-xs font-bold uppercase text-slate-500">{t("villageExplorer.searchPlaces")}</p>
                  <ul className="mt-1 divide-y divide-slate-100">
                    {results.places.map((place) => (
                      <li key={place.id}>
                        <button type="button" onClick={() => { setResults(null); onOpenPlace(place); }} className="flex w-full items-center gap-2 py-2 text-left hover:bg-slate-50">
                          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: LAYER_COLORS[place.layer] }} aria-hidden="true" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold">{label(place)}</span>
                            <span className="block text-xs text-slate-500">{t(`villageExplorer.kinds.${place.kind}`, { defaultValue: place.kind })} · {mandalName(place.mandalKey)}</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {!searching && !results.pending && results.mandals.length === 0 && results.places.length === 0 && (
                <p className="text-sm text-slate-600">{t("villageExplorer.noResults")}</p>
              )}
              {results.offline && !results.pending && <p className="text-xs text-amber-800">{t("villageExplorer.searchOffline")}</p>}
            </div>
            <button type="button" onClick={() => setResults(null)} className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label={t("villageExplorer.profile.close")}>
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- District overview ---------------- */

function MandalPhoto({ mandalKey, locale }) {
  const { t } = useTranslation();
  const photo = mandalPhotos[mandalKey];
  const [failed, setFailed] = useState(false);
  if (!photo || failed) {
    return <span className="block h-32 bg-gradient-to-br from-emerald-200 via-teal-100 to-sky-100" aria-hidden="true" />;
  }
  return (
    <span className="relative block h-32 overflow-hidden bg-slate-100">
      <img
        src={`/images/mandals/${mandalKey}.webp`}
        alt={mandalPhotoCaption(photo, locale)}
        width="640"
        height="400"
        loading="lazy"
        decoding="async"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none"
      />
      <span className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" aria-hidden="true" />
      {photo.representative && (
        <span className="absolute right-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white" title={mandalPhotoCaption(photo, locale)}>
          {t("villageExplorer.representativePhoto")}
        </span>
      )}
    </span>
  );
}

function MandalPhotoCredits({ mandals, locale }) {
  const { t } = useTranslation();
  const items = mandals.filter((mandal) => mandalPhotos[mandal.key]);
  if (!items.length) return null;
  return (
    <details className="text-xs text-slate-600">
      <summary className="inline-flex min-h-9 cursor-pointer items-center font-semibold text-slate-700 hover:text-emerald-800">{t("villageExplorer.photoCredits")}</summary>
      <p className="mt-1 max-w-3xl leading-5">{t("villageExplorer.representativeNote")}</p>
      <ul className="mt-2 grid gap-1 sm:grid-cols-2">
        {items.map((mandal) => {
          const photo = mandalPhotos[mandal.key];
          return (
            <li key={mandal.key}>
              <span className="font-semibold">{locale === "te" ? mandal.telugu : mandal.name}:</span>{" "}
              <a href={photo.source} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">{mandalPhotoCaption(photo, locale)}</a>
              {photo.representative && ` (${t("villageExplorer.representativePhoto")})`} — {photo.author}, {photo.license}
            </li>
          );
        })}
      </ul>
    </details>
  );
}

function Overview({ mandals, onOpenMandal, onOpenPlace, online }) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || "te";
  const saved = savedMandalIndex();
  const groups = useMemo(() => {
    const order = ["Alluri Sitharama Raju", "Polavaram"];
    const byDistrict = {};
    for (const mandal of mandals) (byDistrict[mandal.district || "Alluri Sitharama Raju"] ||= []).push(mandal);
    return Object.entries(byDistrict).sort(([a], [b]) => order.indexOf(a) - order.indexOf(b));
  }, [mandals]);

  return (
    <div className="space-y-8">
      <header className="rounded-3xl bg-gradient-to-br from-emerald-800 via-teal-700 to-cyan-700 p-5 text-white shadow-soft sm:p-7">
        <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wide">
          <MapPin size={14} aria-hidden="true" />{t("villageExplorer.district")}
        </p>
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{t("villageExplorer.title")} <span aria-hidden="true">🗺️</span></h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-emerald-50">{t("villageExplorer.subtitle")}</p>
        <div className="mt-5 max-w-2xl">
          <MapSearch mandals={mandals} onOpenMandal={onOpenMandal} onOpenPlace={onOpenPlace} online={online} dark />
        </div>
      </header>

      {groups.map(([district, items]) => (
        <section key={district} aria-labelledby={`district-${district}`}>
          <h2 id={`district-${district}`} className="text-xl font-bold text-forest-900">
            {t("villageExplorer.exploreByMandal")} · {t(`villageExplorer.districtGroups.${district}`, { defaultValue: district })}
          </h2>
          {district === "Polavaram" && <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-600">{t("villageExplorer.polavaramNote")}</p>}
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((mandal) => (
              <button
                key={mandal.key}
                type="button"
                onClick={() => onOpenMandal(mandal.key)}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                <MandalPhoto mandalKey={mandal.key} locale={locale} />
                <span className="flex items-start gap-3 p-4">
                  <span className="-mt-9 grid h-11 w-11 shrink-0 place-items-center rounded-xl border-4 border-white bg-emerald-100 text-emerald-800 shadow-sm" aria-hidden="true"><MapPin size={18} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-slate-900">{locale === "te" ? mandal.telugu : mandal.name}</span>
                    <span className="block text-xs text-slate-500">{locale === "te" ? mandal.name : mandal.telugu}</span>
                    {saved[mandal.key] && <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-sky-800"><Download size={12} aria-hidden="true" />{t("villageExplorer.savedOffline")}</span>}
                    <span className="mt-2 block text-sm font-semibold text-emerald-800 group-hover:underline">{t("villageExplorer.exploreVillages")}</span>
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>
      ))}

      <MandalPhotoCredits mandals={mandals} locale={locale} />

      <section aria-labelledby="map-features">
        <h2 id="map-features" className="text-xl font-bold text-forest-900">{t("villageExplorer.featuresTitle")}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {FEATURE_ITEMS.map(({ key, icon: Icon }) => (
            <div key={key} className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white" style={{ background: LAYER_COLORS[key] || "#0f766e" }} aria-hidden="true"><Icon size={19} /></span>
              <div>
                <p className="font-bold text-slate-900">{t(`villageExplorer.features.${key}.title`)}</p>
                <p className="text-sm leading-6 text-slate-600">{t(`villageExplorer.features.${key}.body`)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------------- Mandal explorer ---------------- */

const emptyGroup = { features: [], status: "idle" };

function Explorer({ mandal, mandals, canEdit, profileOptions, initialPlace, onBack, onOpenMandal, onOpenPlace, online }) {
  const { t, i18n } = useTranslation();
  const { notify } = useToast();
  const locale = i18n.resolvedLanguage || "te";
  const label = usePlaceLabel();
  const [villages, setVillages] = useState(emptyGroup);
  const [facilities, setFacilities] = useState(emptyGroup);
  const [usingSaved, setUsingSaved] = useState(false);
  const [savedAt, setSavedAt] = useState(() => readOfflineMandal(mandal.key)?.savedAt || "");
  const [active, setActive] = useState(() => new Set(LAYERS));
  const [selected, setSelected] = useState(initialPlace || null);
  const [myLocation, setMyLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [filterText, setFilterText] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [picking, setPicking] = useState(false);
  const [pickedPoint, setPickedPoint] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });

  useEffect(() => {
    let cancelled = false;
    const saved = readOfflineMandal(mandal.key);
    const useSaved = () => {
      if (!saved) return false;
      setVillages({ features: saved.villages || [], status: "ready" });
      setFacilities({ features: saved.facilities || [], status: "ready" });
      setUsingSaved(true);
      return true;
    };
    setUsingSaved(false);
    setSavedAt(saved?.savedAt || "");
    if (!online) {
      if (!useSaved()) {
        setVillages({ features: [], status: "offline" });
        setFacilities({ features: [], status: "offline" });
      }
      return undefined;
    }
    const load = async (group, setter) => {
      setter((current) => ({ ...current, status: "loading" }));
      try {
        const data = await mapService.places(mandal.key, group);
        if (!cancelled) setter({ ...data, status: "ready" });
        return data;
      } catch {
        if (!cancelled) setter({ features: saved?.[group] || [], status: saved ? "ready" : "error" });
        if (saved && !cancelled) setUsingSaved(true);
        return null;
      }
    };
    (async () => {
      await load("villages", setVillages);
      if (!cancelled) await load("facilities", setFacilities);
    })();
    return () => { cancelled = true; };
  }, [mandal.key, online, reloadKey]);

  useEffect(() => {
    setSelected(initialPlace || null);
  }, [initialPlace]);

  const allFeatures = useMemo(() => [...facilities.features, ...villages.features], [facilities.features, villages.features]);
  const counts = useMemo(() => {
    const result = Object.fromEntries(LAYERS.map((layer) => [layer, 0]));
    for (const feature of allFeatures) result[feature.layer] = (result[feature.layer] || 0) + 1;
    return result;
  }, [allFeatures]);

  const origin = myLocation || mandal.headquarters;
  const visibleFeatures = useMemo(() => {
    const text = filterText.trim().toLowerCase();
    return allFeatures
      .filter((feature) => active.has(feature.layer))
      .filter((feature) => !text || `${feature.name} ${feature.nameTe}`.toLowerCase().includes(text))
      .map((feature) => ({ feature, distance: distanceKm(origin.latitude, origin.longitude, feature.latitude, feature.longitude) }))
      .sort((a, b) => a.distance - b.distance);
  }, [allFeatures, active, filterText, origin.latitude, origin.longitude]);

  const mapFeatures = useMemo(() => {
    const list = visibleFeatures.map((item) => item.feature);
    if (selected && !list.some((feature) => feature.id === selected.id)) list.push(selected);
    return list;
  }, [visibleFeatures, selected]);

  const toggleLayer = (layer) => setActive((current) => {
    const next = new Set(current);
    if (next.has(layer)) next.delete(layer); else next.add(layer);
    return next;
  });

  const locate = (onFound) => {
    if (!navigator.geolocation) {
      notify(t("villageExplorer.locationError"), { type: "error" });
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const point = { latitude: position.coords.latitude, longitude: position.coords.longitude };
        setMyLocation(point);
        setLocating(false);
        onFound?.(point);
      },
      () => {
        setLocating(false);
        notify(t("villageExplorer.locationError"), { type: "error" });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    );
  };

  const saveOffline = () => {
    const at = saveOfflineMandal(mandal.key, {
      villages: villages.features,
      facilities: facilities.features,
      profiles: readOfflineMandal(mandal.key)?.profiles || {},
    });
    if (at) {
      setSavedAt(at);
      notify(t("villageExplorer.offlineSaved"), { type: "success" });
    }
  };

  const removeOffline = () => {
    removeOfflineMandal(mandal.key);
    setSavedAt("");
  };

  const startPicking = () => {
    setAddOpen(false);
    setSelected(null);
    setPicking(true);
  };

  const loading = villages.status === "loading" || facilities.status === "loading";
  const failed = villages.status === "error" && facilities.status !== "ready";
  const offlineMissing = villages.status === "offline";
  const groupInfo = villages.source ? villages : facilities;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <button type="button" onClick={onBack} className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-800 hover:underline">
            {t("villageExplorer.backToMandals")}
          </button>
          <h1 className="mt-1 text-3xl font-bold text-forest-900">{t("villageExplorer.mandalHeading", { mandal: locale === "te" ? mandal.telugu : mandal.name })}</h1>
          <p className="text-sm text-slate-600">
            {t(`villageExplorer.districtGroups.${mandal.district}`, { defaultValue: mandal.district })} · {t("villageExplorer.headquarters")}: {mandal.headquarters.name}
          </p>
        </div>
        <div className="w-full lg:w-[28rem]">
          <MapSearch mandals={mandals} onOpenMandal={onOpenMandal} onOpenPlace={onOpenPlace} online={online} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t("villageExplorer.filters")}>
        <span className="text-sm font-bold text-slate-700">{t("villageExplorer.filters")}:</span>
        {LAYERS.map((layer) => {
          const Icon = LAYER_ICONS[layer];
          const on = active.has(layer);
          return (
            <button
              key={layer}
              type="button"
              onClick={() => toggleLayer(layer)}
              aria-pressed={on}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 ${on ? "text-white shadow-sm" : "border-slate-200 bg-white text-slate-600"}`}
              style={on ? { background: LAYER_COLORS[layer], borderColor: LAYER_COLORS[layer] } : undefined}
            >
              <Icon size={15} aria-hidden="true" />
              {t(`villageExplorer.layers.${layer}`)}
              <span className={`rounded-full px-1.5 text-xs ${on ? "bg-white/25" : "bg-slate-100"}`}>{counts[layer]}</span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button size="sm" variant="secondary" onClick={() => locate()} isLoading={locating}>
          <LocateFixed size={15} aria-hidden="true" />{locating ? t("villageExplorer.locating") : t("villageExplorer.myLocation")}
        </Button>
        {savedAt ? (
          <>
            <Badge variant="blue"><Download size={13} aria-hidden="true" /> {t("villageExplorer.savedAt", { date: dateFormat.format(new Date(savedAt)) })}</Badge>
            {online && !loading && <Button size="sm" variant="secondary" onClick={saveOffline}><RefreshCw size={15} aria-hidden="true" />{t("villageExplorer.saveOffline")}</Button>}
            <Button size="sm" variant="ghost" onClick={removeOffline}><Trash2 size={15} aria-hidden="true" />{t("villageExplorer.removeOffline")}</Button>
          </>
        ) : (
          <Button size="sm" variant="secondary" onClick={saveOffline} disabled={loading || villages.features.length === 0}>
            <Download size={15} aria-hidden="true" />{t("villageExplorer.saveOffline")}
          </Button>
        )}
        {canEdit && online && (
          <Button size="sm" onClick={startPicking}><MapPinPlus size={15} aria-hidden="true" />{t("villageExplorer.addPlace.button")}</Button>
        )}
      </div>

      {(usingSaved || !online) && !offlineMissing && (
        <p className="flex items-center gap-2 rounded-2xl bg-sky-50 p-3 text-sm text-sky-900" role="status"><CloudOff size={16} aria-hidden="true" />{t("villageExplorer.offlineNotice")}</p>
      )}
      {offlineMissing && <p className="rounded-2xl bg-amber-50 p-3 text-sm text-amber-900" role="status">{t("villageExplorer.offlineUnavailable")}</p>}
      {loading && (
        <p className="animate-pulse rounded-2xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-900" role="status">
          {villages.status === "loading" ? t("villageExplorer.loadingVillages") : t("villageExplorer.loadingFacilities")}
        </p>
      )}
      {failed && (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-red-50 p-3 text-sm text-red-900" role="alert">
          {t("villageExplorer.loadError")}
          <Button size="sm" variant="secondary" onClick={() => setReloadKey((value) => value + 1)}>{t("villageExplorer.retry")}</Button>
        </div>
      )}
      {(villages.partial || facilities.partial) && !usingSaved && <p className="text-sm text-amber-800">{t("villageExplorer.partialData")}</p>}
      {groupInfo.stale && groupInfo.fetchedAt && <p className="text-sm text-amber-800">{t("villageExplorer.staleData", { date: dateFormat.format(new Date(groupInfo.fetchedAt)) })}</p>}

      {picking && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-pink-400 bg-pink-50 p-3 text-sm font-semibold text-pink-950" role="status">
          <Crosshair size={16} aria-hidden="true" />{t("villageExplorer.addPlace.picking")}
          <Button size="sm" variant="secondary" onClick={() => locate((point) => { setPickedPoint(point); setPicking(false); setAddOpen(true); })}>
            <LocateFixed size={15} aria-hidden="true" />{t("villageExplorer.addPlace.useMyLocation")}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setPicking(false)}>{t("villageExplorer.form.cancel")}</Button>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_24rem]">
        <Card className="overflow-hidden p-0 sm:p-0">
          <MandalMap
            mandal={mandal}
            features={mapFeatures}
            selected={selected}
            onSelect={(feature) => setSelected(feature)}
            myLocation={myLocation}
            picking={picking}
            onPick={(point) => { setPickedPoint(point); setPicking(false); setAddOpen(true); }}
            pickedPoint={addOpen || picking ? pickedPoint : null}
            labelFor={label}
            hqLabel={`${t("villageExplorer.headquarters")}: ${mandal.headquarters.name}`}
            youLabel={t("villageExplorer.youAreHere")}
            ariaLabel={t("villageExplorer.mandalHeading", { mandal: mandal.name })}
          />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-slate-100 px-4 py-2 text-xs text-slate-600">
            {LAYERS.map((layer) => (
              <span key={layer} className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: LAYER_COLORS[layer] }} aria-hidden="true" />{t(`villageExplorer.layers.${layer}`)}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border-2 border-emerald-800 bg-yellow-300" aria-hidden="true" />{t("villageExplorer.headquarters")}</span>
            <span className="ml-auto">{t("villageExplorer.attribution")}</span>
          </div>
        </Card>

        <Card className="max-h-[640px] overflow-y-auto">
          {selected ? (
            <PlaceDetails
              place={selected}
              mandal={mandal}
              facilities={facilities.features}
              myLocation={myLocation}
              canEdit={canEdit}
              profileOptions={profileOptions}
              offline={!online || usingSaved}
              onClose={() => setSelected(null)}
              onSelect={setSelected}
              onRemoved={(place) => {
                setFacilities((current) => ({ ...current, features: current.features.filter((item) => item.id !== place.id) }));
                setSelected(null);
              }}
            />
          ) : (
            <section aria-labelledby="place-list-title">
              <h2 id="place-list-title" className="text-lg font-bold text-forest-900">{t("villageExplorer.listTitle")}</h2>
              <input
                type="search"
                value={filterText}
                onChange={(event) => { setFilterText(event.target.value); setVisibleCount(PAGE_SIZE); }}
                placeholder={t("villageExplorer.filterList")}
                aria-label={t("villageExplorer.filterList")}
                className="mt-3 min-h-11 w-full rounded-xl border border-slate-200 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
              />
              {loading && visibleFeatures.length === 0 ? (
                <div className="mt-3 space-y-2">{[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-12 rounded-xl" />)}</div>
              ) : visibleFeatures.length === 0 ? (
                <p className="mt-3 text-sm text-slate-600">{t("villageExplorer.noPlaces")}</p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-100">
                  {visibleFeatures.slice(0, visibleCount).map(({ feature, distance }) => (
                    <li key={feature.id}>
                      <button type="button" onClick={() => setSelected(feature)} className="flex w-full items-center gap-2 py-2.5 text-left hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600">
                        <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: LAYER_COLORS[feature.layer], boxShadow: feature.source === "official" ? "0 0 0 2px #111827" : "none" }} aria-hidden="true" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-slate-900">{label(feature)}</span>
                          <span className="block text-xs text-slate-500">{t(`villageExplorer.kinds.${feature.kind}`, { defaultValue: feature.kind })}</span>
                        </span>
                        <span className="shrink-0 text-xs font-semibold text-slate-600">{formatKm(distance, locale)} km</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {visibleFeatures.length > visibleCount && (
                <Button size="sm" variant="ghost" className="mt-2" onClick={() => setVisibleCount((value) => value + PAGE_SIZE)}>
                  {t("villageExplorer.showMore", { count: visibleFeatures.length - visibleCount })}
                </Button>
              )}
              <p className="mt-3 text-xs text-slate-500">{t("villageExplorer.straightLine")}</p>
            </section>
          )}
        </Card>
      </div>

      <p className="text-xs leading-5 text-slate-500">{t("villageExplorer.disclaimer")}</p>

      <AddPlaceModal
        open={addOpen}
        onClose={() => { setAddOpen(false); setPickedPoint(null); }}
        mandal={mandal}
        point={pickedPoint}
        onPickAgain={startPicking}
        onSaved={(place) => {
          setFacilities((current) => ({ ...current, features: [place, ...current.features] }));
          setAddOpen(false);
          setPickedPoint(null);
          setActive((current) => new Set([...current, place.layer]));
          setSelected(place);
        }}
      />
    </div>
  );
}

/* ---------------- Page ---------------- */

export default function VillageMapPage() {
  const { t } = useTranslation();
  const online = useOnline();
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState(() => readSavedMandals());
  const [status, setStatus] = useState(data ? "ready" : "loading");
  const [pendingPlace, setPendingPlace] = useState(null);
  const mandalKey = searchParams.get("mandal") || "";

  const load = useCallback(async () => {
    try {
      const result = await mapService.mandals();
      setData(result);
      saveMandals(result);
      setStatus("ready");
    } catch {
      setStatus((current) => (readSavedMandals() ? "ready" : current === "ready" ? "ready" : "error"));
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  const mandals = data?.mandals || [];
  const mandal = mandals.find((item) => item.key === mandalKey) || null;

  const openMandal = (key) => {
    setPendingPlace(null);
    setSearchParams({ mandal: key });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openPlace = (place) => {
    setPendingPlace(place);
    setSearchParams({ mandal: place.mandalKey });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (status === "loading" && !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-52 rounded-3xl" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-28 rounded-2xl" />)}</div>
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="text-center">
        <p className="text-sm text-red-800" role="alert">{t("villageExplorer.loadError")}</p>
        <Button className="mt-3" onClick={() => { setStatus("loading"); void load(); }}>{t("villageExplorer.retry")}</Button>
      </Card>
    );
  }

  return (
    <div className="w-full">
      {mandal ? (
        <Explorer
          key={mandal.key}
          mandal={mandal}
          mandals={mandals}
          canEdit={data.canEdit}
          profileOptions={data.profileOptions}
          initialPlace={pendingPlace && pendingPlace.mandalKey === mandal.key ? pendingPlace : null}
          onBack={() => { setPendingPlace(null); setSearchParams({}); }}
          onOpenMandal={openMandal}
          onOpenPlace={openPlace}
          online={online}
        />
      ) : (
        <Overview mandals={mandals} onOpenMandal={openMandal} onOpenPlace={openPlace} online={online} />
      )}
    </div>
  );
}
