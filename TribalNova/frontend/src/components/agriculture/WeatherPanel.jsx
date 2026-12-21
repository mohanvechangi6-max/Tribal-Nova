import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  CloudRain,
  CloudSun,
  Droplets,
  ExternalLink,
  Info,
  LocateFixed,
  Thermometer,
  Wind,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Select from "../ui/Select";
import Skeleton from "../ui/Skeleton";
import { SEASON_CALENDAR } from "../../data/agricultureHub";
import { agricultureService } from "../../services/agricultureService";
import { BulletList, ListenButton, SectionTitle } from "./AgriShared";

const PLACE_KEY = "gramagpt-farm-place";
const CACHE_KEY = "gramagpt-farm-forecast";
const PLACES = ["paderu", "araku", "chintapalli", "rampachodavaram", "maredumilli"];
const PLACE_NAMES = { paderu: "Paderu", araku: "Araku Valley", chintapalli: "Chintapalli", rampachodavaram: "Rampachodavaram", maredumilli: "Maredumilli" };

export const weatherCodeKeys = {
  0: "clear", 1: "mainlyClear", 2: "partlyCloudy", 3: "overcast", 45: "fog", 48: "fog",
  51: "drizzle", 53: "drizzle", 55: "drizzle", 56: "drizzle", 57: "drizzle",
  61: "rain", 63: "rain", 65: "rain", 66: "rain", 67: "rain",
  71: "snow", 73: "snow", 75: "snow", 77: "snow", 80: "showers", 81: "showers", 82: "showers",
  85: "snow", 86: "snow", 95: "thunderstorm", 96: "thunderstorm", 99: "thunderstorm",
};

function readJson(key) {
  try {
    return JSON.parse(window.localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}

// Loads the farm forecast for a chosen town or the device location, and keeps the
// last successful result so the page still shows weather when the internet is down.
export function useFarmForecast() {
  const [selection, setSelection] = useState(() => {
    const saved = readJson(PLACE_KEY);
    if (saved?.type === "device" && Number.isFinite(saved.latitude)) return saved;
    return { type: "preset", place: PLACES.includes(saved?.place) ? saved.place : "paderu" };
  });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(false);
    const params = selection.type === "device"
      ? { latitude: selection.latitude, longitude: selection.longitude }
      : { place: selection.place };
    agricultureService.forecast(params).then((result) => {
      if (!active) return;
      setData(result);
      setSavedAt(null);
      window.localStorage.setItem(CACHE_KEY, JSON.stringify({ savedAt: new Date().toISOString(), selection, data: result }));
    }).catch(() => {
      if (!active) return;
      const cached = readJson(CACHE_KEY);
      if (cached?.data) {
        setData(cached.data);
        setSavedAt(cached.savedAt);
      } else {
        setData(null);
        setError(true);
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [selection]);

  const choosePlace = useCallback((place) => {
    const next = { type: "preset", place };
    window.localStorage.setItem(PLACE_KEY, JSON.stringify(next));
    setLocationError(false);
    setSelection(next);
  }, []);

  const useDeviceLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError(true);
      return;
    }
    setLocating(true);
    setLocationError(false);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const next = {
          type: "device",
          latitude: Math.round(position.coords.latitude * 1000) / 1000,
          longitude: Math.round(position.coords.longitude * 1000) / 1000,
        };
        window.localStorage.setItem(PLACE_KEY, JSON.stringify(next));
        setLocating(false);
        setSelection(next);
      },
      () => {
        setLocating(false);
        setLocationError(true);
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 30 * 60 * 1000 },
    );
  }, []);

  return { data, loading, error, savedAt, selection, choosePlace, useDeviceLocation, locating, locationError };
}

export function placeLabel(forecast, t) {
  const place = forecast.data?.place;
  if (!place) return "";
  if (place.source === "device") return t("agriHub.weather.myLocation");
  return place.name || PLACE_NAMES[place.key] || "";
}

const alertStyles = {
  danger: { icon: AlertTriangle, box: "border-red-200 bg-red-50 text-red-950", iconClass: "text-red-700" },
  warning: { icon: AlertTriangle, box: "border-amber-200 bg-amber-50 text-amber-950", iconClass: "text-amber-700" },
  info: { icon: Info, box: "border-sky-200 bg-sky-50 text-sky-950", iconClass: "text-sky-700" },
  good: { icon: CheckCircle2, box: "border-emerald-200 bg-emerald-50 text-emerald-950", iconClass: "text-emerald-700" },
};

export function FarmAlerts({ alerts, locale }) {
  const { t } = useTranslation();
  const dayFormat = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" });
  if (!alerts?.length) {
    return <p className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900">{t("agriHub.weather.noAlerts")}</p>;
  }
  return (
    <ul className="space-y-2">
      {alerts.map((alert) => {
        const style = alertStyles[alert.level] || alertStyles.info;
        const Icon = style.icon;
        const values = { value: alert.value ?? "", date: alert.date ? dayFormat.format(new Date(`${alert.date}T00:00:00`)) : "" };
        return (
          <li key={alert.code} className={`flex gap-3 rounded-2xl border p-3 ${style.box}`}>
            <Icon size={20} className={`mt-0.5 shrink-0 ${style.iconClass}`} aria-hidden="true" />
            <div>
              <p className="text-sm font-bold">{t(`agriHub.weather.alerts.${alert.code}.title`, values)}</p>
              <p className="mt-0.5 text-sm leading-6">{t(`agriHub.weather.alerts.${alert.code}.body`, values)}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl bg-sky-50 p-3">
      <p className="flex items-center gap-1.5 text-xs font-medium text-slate-600"><Icon size={14} aria-hidden="true" />{label}</p>
      <p className="mt-1 text-lg font-bold text-forest-900">{value}</p>
    </div>
  );
}

export default function WeatherPanel({ forecast, speech, locale }) {
  const { t } = useTranslation();
  const month = new Date().getMonth() + 1;
  const { data, loading, error, savedAt, selection } = forecast;
  const current = data?.forecast?.current;
  const days = data?.forecast?.daily || [];
  const dayFormat = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" });
  const timeFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });
  const condition = (code) => t(`agriculturePage.weatherCodes.${weatherCodeKeys[code] || "unknown"}`);
  const alertsText = (data?.alerts || [])
    .map((alert) => t(`agriHub.weather.alerts.${alert.code}.body`, { value: alert.value ?? "", date: alert.date || "" }))
    .join(" ");

  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle icon={CloudSun} sub={t("agriHub.weather.sub")}>{t("agriHub.weather.title")}</SectionTitle>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="sm:w-64">
            <Select
              label={t("agriHub.weather.place")}
              value={selection.type === "device" ? "device" : selection.place}
              onChange={(event) => {
                if (event.target.value === "device") forecast.useDeviceLocation();
                else forecast.choosePlace(event.target.value);
              }}
            >
              {PLACES.map((place) => <option key={place} value={place}>{PLACE_NAMES[place]}</option>)}
              {selection.type === "device" && <option value="device">{t("agriHub.weather.myLocation")}</option>}
            </Select>
          </div>
          <Button variant="secondary" onClick={forecast.useDeviceLocation} isLoading={forecast.locating}>
            <LocateFixed size={17} aria-hidden="true" />
            {forecast.locating ? t("agriHub.weather.locating") : t("agriHub.weather.useMyLocation")}
          </Button>
        </div>
        {forecast.locationError && <p className="mt-3 text-sm text-amber-900" role="status">{t("agriHub.weather.locationDenied")}</p>}
        {savedAt && (
          <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-900" role="status">
            {t("agriHub.weather.offlineData", { date: timeFormat.format(new Date(savedAt)) })}
          </p>
        )}

        {loading ? (
          <Skeleton className="mt-5 h-28 rounded-2xl" />
        ) : error || !current ? (
          <p className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900" role="status">{t("agriHub.weather.error")}</p>
        ) : (
          <>
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <h3 className="text-lg font-bold text-forest-900">{placeLabel(forecast, t)} · {t("agriHub.weather.now")}</h3>
              <Badge variant="blue">{condition(current.weatherCode)}</Badge>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <Stat icon={Thermometer} label={t("agriHub.weather.temperature")} value={`${Math.round(current.temperatureCelsius)} °C`} />
              <Stat icon={Droplets} label={t("agriHub.weather.humidity")} value={current.relativeHumidity === null ? "—" : `${current.relativeHumidity}%`} />
              <Stat icon={Wind} label={t("agriHub.weather.wind")} value={current.windSpeedKmh === null ? "—" : `${Math.round(current.windSpeedKmh)} km/h`} />
              <Stat icon={CloudRain} label={t("agriHub.weather.rainNow")} value={current.precipitationMillimeters === null ? "—" : `${current.precipitationMillimeters} mm`} />
            </div>
            {data.place?.source === "preset" && <p className="mt-3 text-xs leading-5 text-slate-500">{t("agriHub.weather.approximate")}</p>}
            {current.observedAt && <p className="mt-1 text-xs text-slate-500">{t("agriHub.weather.lastUpdated")}: {timeFormat.format(new Date(current.observedAt))}</p>}
          </>
        )}
      </Card>

      {!loading && days.length > 0 && (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Card>
            <SectionTitle icon={CloudRain}>{t("agriHub.weather.forecastTitle")}</SectionTitle>
            <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
              <table className="w-full min-w-[34rem] text-left text-sm">
                <thead className="bg-sky-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th scope="col" className="px-3 py-2">{t("agriHub.weather.day")}</th>
                    <th scope="col" className="px-3 py-2">{t("agriHub.weather.condition")}</th>
                    <th scope="col" className="px-3 py-2">{t("agriHub.weather.rain")}</th>
                    <th scope="col" className="px-3 py-2">{t("agriHub.weather.rainChance")}</th>
                    <th scope="col" className="px-3 py-2">{t("agriHub.weather.maxMin")}</th>
                    <th scope="col" className="px-3 py-2">{t("agriHub.weather.wind")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {days.map((day) => (
                    <tr key={day.date} className={day.rainMillimeters >= 50 ? "bg-red-50/60" : ""}>
                      <th scope="row" className="whitespace-nowrap px-3 py-2.5 font-semibold text-slate-900">{dayFormat.format(new Date(`${day.date}T00:00:00`))}</th>
                      <td className="px-3 py-2.5">{condition(day.weatherCode)}</td>
                      <td className="px-3 py-2.5 font-semibold text-sky-800">{day.rainMillimeters ?? "—"} mm</td>
                      <td className="px-3 py-2.5">{day.rainChancePercent === null ? "—" : `${day.rainChancePercent}%`}</td>
                      <td className="whitespace-nowrap px-3 py-2.5">{day.maxCelsius === null ? "—" : Math.round(day.maxCelsius)}° / {day.minCelsius === null ? "—" : Math.round(day.minCelsius)}°</td>
                      <td className="px-3 py-2.5">{day.maxWindKmh === null ? "—" : `${Math.round(day.maxWindKmh)} km/h`}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 underline">
              {t("agriHub.weather.source")} <ExternalLink size={14} aria-hidden="true" />
            </a>
          </Card>
          <Card>
            <SectionTitle
              icon={AlertTriangle}
              action={alertsText && <ListenButton speech={speech} id="weather-alerts" text={alertsText} />}
            >
              {t("agriHub.weather.alertsTitle")}
            </SectionTitle>
            <div className="mt-4"><FarmAlerts alerts={data.alerts} locale={locale} /></div>
          </Card>
        </div>
      )}

      <Card>
        <SectionTitle
          icon={CalendarDays}
          action={<ListenButton speech={speech} id="month-work" text={SEASON_CALENDAR[month].join(" ")} />}
        >
          {t("agriHub.weather.monthTitle")} · {new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date())}
        </SectionTitle>
        <BulletList className="mt-4" items={SEASON_CALENDAR[month]} />
      </Card>
    </div>
  );
}
