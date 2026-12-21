import { Droplets, ExternalLink, Navigation, PencilLine, Phone, Signal, Trash2, Wheat, X, Zap, Landmark, Route, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Modal from "../ui/Modal";
import Select from "../ui/Select";
import Skeleton from "../ui/Skeleton";
import { useToast } from "../ui/ToastProvider";
import { mapService } from "../../services/mapService";
import { getApiErrorMessage } from "../../utils/apiError";
import { directionsLinks, distanceKm, readOfflineMandal, saveOfflineProfile } from "../../utils/mapOffline";
import { LAYER_COLORS } from "./MandalMap";

const FACILITY_LAYERS = ["hospitals", "schools", "agriculture", "government"];
const isOsmPlace = (id) => /^(node|way|relation)\/\d+$/.test(id);
const sourceVariant = { osm: "gray", official: "green", registered: "blue" };

export function usePlaceLabel() {
  const { t, i18n } = useTranslation();
  const telugu = (i18n.resolvedLanguage || "te") === "te";
  return (place) => {
    const kind = t(`villageExplorer.kinds.${place.kind}`, { defaultValue: place.kind || "" });
    const name = telugu && place.nameTe ? place.nameTe : place.name;
    return name || t("villageExplorer.unnamed", { kind: kind.toLowerCase() });
  };
}

export const formatKm = (km, locale) => new Intl.NumberFormat(locale, { maximumFractionDigits: km < 10 ? 1 : 0 }).format(km);

function DirectionsLinks({ place, origin }) {
  const { t } = useTranslation();
  const links = directionsLinks(place, origin);
  const cls = "inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600";
  return (
    <div>
      <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900"><Navigation size={15} aria-hidden="true" />{t("villageExplorer.directions")}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <a href={links.osm} target="_blank" rel="noopener noreferrer" className={cls}>{t("villageExplorer.directionsOsm")}<ExternalLink size={13} aria-hidden="true" /></a>
        <a href={links.google} target="_blank" rel="noopener noreferrer" className={cls}>{t("villageExplorer.directionsGoogle")}<ExternalLink size={13} aria-hidden="true" /></a>
      </div>
    </div>
  );
}

function ProfileRow({ icon: Icon, label, value }) {
  const { t } = useTranslation();
  return (
    <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-2.5">
      <Icon size={16} className="mt-0.5 shrink-0 text-slate-600" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-xs font-semibold text-slate-500">{label}</p>
        <p className={`text-sm font-semibold ${value ? "text-slate-900" : "text-slate-400"}`}>{value || t("villageExplorer.profile.notVerified")}</p>
      </div>
    </div>
  );
}

function VillageProfileForm({ open, onClose, place, mandal, profile, options, onSaved }) {
  const { t } = useTranslation();
  const { notify } = useToast();
  const label = usePlaceLabel();
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm({
      population: profile?.population ?? "",
      households: profile?.households ?? "",
      populationSource: profile?.populationSource || "",
      drinkingWater: profile?.drinkingWater || "",
      electricity: profile?.electricity || "",
      roadConnectivity: profile?.roadConnectivity || "",
      mobileNetwork: profile?.mobileNetwork || "",
      notes: profile?.notes || "",
    });
  }, [open, profile]);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const toNumber = (value) => (String(value).trim() === "" ? null : Number(value));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const saved = await mapService.saveVillageProfile(place.id, {
        ...form,
        name: place.name || label(place),
        mandalKey: mandal.key,
        population: toNumber(form.population),
        households: toNumber(form.households),
        populationSource: form.populationSource.trim(),
        notes: form.notes.trim(),
      });
      notify(t("villageExplorer.form.saved"), { type: "success" });
      onSaved(saved);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("villageExplorer.form.error")));
    } finally {
      setSaving(false);
    }
  };

  const optionSelect = (field, labelKey) => (
    <Select label={t(labelKey)} value={form[field] || ""} onChange={update(field)}>
      <option value="">{t("villageExplorer.form.notKnown")}</option>
      {(options?.[field] || []).map((value) => <option key={value} value={value}>{t(`villageExplorer.options.${field}.${value}`)}</option>)}
    </Select>
  );

  return (
    <Modal open={open} onClose={onClose} title={t("villageExplorer.profile.edit")} description={label(place)}>
      <form className="grid gap-3 sm:grid-cols-2" onSubmit={save} noValidate>
        {error && <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 sm:col-span-2" role="alert">{error}</p>}
        <Input label={t("villageExplorer.form.population")} inputMode="numeric" value={form.population ?? ""} onChange={update("population")} maxLength={7} />
        <Input label={t("villageExplorer.form.households")} inputMode="numeric" value={form.households ?? ""} onChange={update("households")} maxLength={6} />
        <div className="sm:col-span-2">
          <Input label={t("villageExplorer.form.populationSource")} placeholder={t("villageExplorer.form.populationSourcePlaceholder")} value={form.populationSource || ""} onChange={update("populationSource")} maxLength={160} />
        </div>
        {optionSelect("roadConnectivity", "villageExplorer.profile.roads")}
        {optionSelect("drinkingWater", "villageExplorer.profile.water")}
        {optionSelect("electricity", "villageExplorer.profile.electricity")}
        {optionSelect("mobileNetwork", "villageExplorer.profile.mobile")}
        <div className="grid gap-1.5 sm:col-span-2">
          <label htmlFor="village-notes" className="text-sm font-semibold text-slate-800">{t("villageExplorer.form.notes")}</label>
          <textarea id="village-notes" rows={3} maxLength={1000} value={form.notes || ""} onChange={update("notes")} className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/20" />
        </div>
        <p className="text-xs leading-5 text-slate-500 sm:col-span-2">{t("villageExplorer.profile.officialsOnly")}</p>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button variant="secondary" onClick={onClose}>{t("villageExplorer.form.cancel")}</Button>
          <Button type="submit" isLoading={saving}>{t("villageExplorer.form.save")}</Button>
        </div>
      </form>
    </Modal>
  );
}

export default function PlaceDetails({ place, mandal, facilities, myLocation, canEdit, profileOptions, offline, onClose, onSelect, onRemoved }) {
  const { t, i18n } = useTranslation();
  const { notify } = useToast();
  const locale = i18n.resolvedLanguage || "te";
  const label = usePlaceLabel();
  const [profile, setProfile] = useState(null);
  const [profileState, setProfileState] = useState("idle");
  const [editing, setEditing] = useState(false);
  const isVillage = place.layer === "villages";
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  const kind = t(`villageExplorer.kinds.${place.kind}`, { defaultValue: place.kind || "" });
  const km = (target) => formatKm(distanceKm(place.latitude, place.longitude, target.latitude, target.longitude), locale);

  useEffect(() => {
    setProfile(null);
    if (!isVillage || !isOsmPlace(place.id)) {
      setProfileState("idle");
      return undefined;
    }
    const saved = readOfflineMandal(mandal.key)?.profiles?.[place.id];
    if (offline) {
      setProfile(saved || null);
      setProfileState("ready");
      return undefined;
    }
    let cancelled = false;
    setProfileState("loading");
    mapService.villageProfile(place.id)
      .then((data) => {
        if (cancelled) return;
        setProfile(data.profile);
        setProfileState("ready");
        saveOfflineProfile(mandal.key, place.id, data.profile);
      })
      .catch(() => {
        if (cancelled) return;
        setProfile(saved || null);
        setProfileState(saved ? "ready" : "error");
      });
    return () => { cancelled = true; };
  }, [place.id, isVillage, offline, mandal.key]);

  const nearest = FACILITY_LAYERS.map((layer) => {
    let best = null;
    for (const facility of facilities) {
      if (facility.layer !== layer) continue;
      const distance = distanceKm(place.latitude, place.longitude, facility.latitude, facility.longitude);
      if (!best || distance < best.distance) best = { facility, distance };
    }
    return { layer, ...best };
  });

  const remove = async () => {
    if (!window.confirm(t("villageExplorer.addPlace.confirmRemove"))) return;
    try {
      await mapService.removePlace(place.id);
      notify(t("villageExplorer.addPlace.removed"), { type: "success" });
      onRemoved(place);
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("villageExplorer.addPlace.error")), { type: "error" });
    }
  };

  const optionLabel = (field) => (profile?.[field] ? t(`villageExplorer.options.${field}.${profile[field]}`) : "");
  const number = (value) => (value === null || value === undefined ? "" : new Intl.NumberFormat(locale).format(value));

  return (
    <section className="space-y-4" aria-labelledby="place-title">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide" style={{ color: LAYER_COLORS[place.layer] }}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: LAYER_COLORS[place.layer] }} aria-hidden="true" />
            {isVillage ? t("villageExplorer.profile.title") : kind}
          </p>
          <h2 id="place-title" className="mt-1 text-xl font-bold text-forest-900">{label(place)}</h2>
          {place.nameTe && place.name && locale === "te" && <p className="text-sm text-slate-500">{place.name}</p>}
          {!place.nameTe && place.name && isVillage && <p className="text-sm text-slate-500">{kind}</p>}
        </div>
        <button type="button" onClick={onClose} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600" aria-label={t("villageExplorer.profile.close")}>
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <Badge variant={sourceVariant[place.source] || "gray"}>{t(`villageExplorer.sources.${place.source}`)}</Badge>
        <Badge variant="cream">{t("villageExplorer.profile.mandal")}: {locale === "te" ? mandal.telugu : mandal.name}</Badge>
        {mandal.district && <Badge variant="cream">{t("villageExplorer.profile.district")}: {t(`villageExplorer.districtGroups.${mandal.district}`, { defaultValue: mandal.district })}</Badge>}
      </div>

      <ul className="space-y-1 text-sm text-slate-700">
        <li>{t("villageExplorer.distanceFromHq", { km: km(mandal.headquarters) })}</li>
        {myLocation && <li>{t("villageExplorer.distanceFromYou", { km: km(myLocation) })}</li>}
      </ul>

      {!isVillage && (
        <div className="space-y-2 text-sm text-slate-700">
          {place.village && <p>{place.village}</p>}
          {place.hours && <p>{t("villageExplorer.hours", { hours: place.hours })}</p>}
          {place.notes && <p className="leading-6">{place.notes}</p>}
          {place.phone && (
            <a href={`tel:${place.phone.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-emerald-700 px-3 text-sm font-semibold text-white hover:bg-emerald-800">
              <Phone size={15} aria-hidden="true" />{t("villageExplorer.call", { phone: place.phone })}
            </a>
          )}
        </div>
      )}

      {isVillage && (
        <>
          {profileState === "loading" ? (
            <Skeleton className="h-32 rounded-2xl" />
          ) : (
            <div className="space-y-2">
              {profileState === "error" && <p className="text-sm text-amber-800">{t("villageExplorer.profile.loadError")}</p>}
              <div className="grid grid-cols-2 gap-2">
                <ProfileRow icon={Users} label={t("villageExplorer.profile.population")} value={number(profile?.population)} />
                <ProfileRow icon={Users} label={t("villageExplorer.profile.households")} value={number(profile?.households)} />
                <ProfileRow icon={Route} label={t("villageExplorer.profile.roads")} value={optionLabel("roadConnectivity")} />
                <ProfileRow icon={Droplets} label={t("villageExplorer.profile.water")} value={optionLabel("drinkingWater")} />
                <ProfileRow icon={Zap} label={t("villageExplorer.profile.electricity")} value={optionLabel("electricity")} />
                <ProfileRow icon={Signal} label={t("villageExplorer.profile.mobile")} value={optionLabel("mobileNetwork")} />
              </div>
              {profile?.populationSource && <p className="text-xs text-slate-500">{t("villageExplorer.profile.source", { source: profile.populationSource })}</p>}
              {profile?.notes && <p className="text-sm leading-6 text-slate-700"><span className="font-semibold">{t("villageExplorer.profile.notes")}:</span> {profile.notes}</p>}
              {profile?.updatedAt && <p className="text-xs text-slate-500">{t("villageExplorer.profile.updated", { date: dateFormat.format(new Date(profile.updatedAt)) })}</p>}
              {canEdit && isOsmPlace(place.id) && !offline && (
                <Button size="sm" variant="secondary" onClick={() => setEditing(true)}><PencilLine size={15} aria-hidden="true" />{t("villageExplorer.profile.edit")}</Button>
              )}
              {!profile && <p className="text-xs leading-5 text-slate-500">{t("villageExplorer.profile.officialsOnly")}</p>}
            </div>
          )}

          <div>
            <h3 className="text-sm font-bold text-slate-900">{t("villageExplorer.profile.nearest")}</h3>
            <ul className="mt-2 space-y-1.5">
              {nearest.map((item) => (
                <li key={item.layer} className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2 text-sm">
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: LAYER_COLORS[item.layer] }} aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-slate-500">{t(`villageExplorer.layers.${item.layer}`)}</span>
                      {item.facility ? (
                        <button type="button" onClick={() => onSelect(item.facility)} className="block truncate text-left font-semibold text-forest-800 hover:underline">{label(item.facility)}</button>
                      ) : (
                        <span className="text-slate-400">{t("villageExplorer.profile.nearestNone")}</span>
                      )}
                    </span>
                  </span>
                  {item.facility && <span className="shrink-0 font-semibold text-slate-700">{formatKm(item.distance, locale)} km</span>}
                </li>
              ))}
            </ul>
            <p className="mt-1 text-xs text-slate-500">{t("villageExplorer.straightLine")}</p>
          </div>

          <div className="grid gap-2">
            <div className="rounded-2xl border border-lime-200 bg-lime-50/60 p-3">
              <p className="flex items-center gap-1.5 text-sm font-bold text-lime-950"><Wheat size={15} aria-hidden="true" />{t("villageExplorer.profile.agriculture")}</p>
              <p className="mt-1 text-sm text-slate-700">{t("villageExplorer.profile.agricultureBody")}</p>
              <Link to="/agriculture" className="mt-1 inline-block text-sm font-semibold text-lime-800 hover:underline">{t("villageExplorer.profile.openAgriculture")}</Link>
            </div>
            <div className="rounded-2xl border border-orange-200 bg-orange-50/60 p-3">
              <p className="flex items-center gap-1.5 text-sm font-bold text-orange-950"><Landmark size={15} aria-hidden="true" />{t("villageExplorer.profile.services")}</p>
              <p className="mt-1 text-sm text-slate-700">{t("villageExplorer.profile.servicesBody")}</p>
              <Link to="/services" className="mt-1 inline-block text-sm font-semibold text-orange-800 hover:underline">{t("villageExplorer.profile.openServices")}</Link>
            </div>
          </div>
        </>
      )}

      <DirectionsLinks place={place} origin={myLocation} />

      {place.canManage && !offline && (
        <Button size="sm" variant="ghost" onClick={() => void remove()}><Trash2 size={15} aria-hidden="true" />{t("villageExplorer.addPlace.remove")}</Button>
      )}

      {isVillage && (
        <VillageProfileForm
          open={editing}
          onClose={() => setEditing(false)}
          place={place}
          mandal={mandal}
          profile={profile}
          options={profileOptions}
          onSaved={(saved) => {
            setProfile(saved);
            setEditing(false);
            saveOfflineProfile(mandal.key, place.id, saved);
          }}
        />
      )}
    </section>
  );
}

export function AddPlaceModal({ open, onClose, mandal, point, onPickAgain, onSaved }) {
  const { t } = useTranslation();
  const { notify } = useToast();
  const empty = { name: "", layer: "hospitals", kind: "", village: "", phone: "", hours: "", notes: "" };
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) setError("");
  }, [open]);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const save = async (event) => {
    event.preventDefault();
    if (!point) {
      setError(t("villageExplorer.addPlace.noPoint"));
      return;
    }
    if (!form.name.trim()) {
      setError(t("villageExplorer.addPlace.error"));
      return;
    }
    setSaving(true);
    setError("");
    try {
      const values = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value.trim()]).filter(([, value]) => value));
      const place = await mapService.addPlace({ ...values, layer: form.layer, mandalKey: mandal.key, latitude: point.latitude, longitude: point.longitude });
      notify(t("villageExplorer.addPlace.saved"), { type: "success" });
      setForm(empty);
      onSaved(place);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("villageExplorer.addPlace.error")));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={t("villageExplorer.addPlace.title")}>
      <form className="grid gap-3 sm:grid-cols-2" onSubmit={save} noValidate>
        {error && <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 sm:col-span-2" role="alert">{error}</p>}
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-50 p-3 text-sm sm:col-span-2">
          <span className="font-semibold text-slate-800">
            {point ? t("villageExplorer.addPlace.picked", { lat: point.latitude.toFixed(5), lon: point.longitude.toFixed(5) }) : t("villageExplorer.addPlace.noPoint")}
          </span>
          <Button size="sm" variant="secondary" onClick={onPickAgain}>{t("villageExplorer.addPlace.pickOnMap")}</Button>
        </div>
        <div className="sm:col-span-2">
          <Input label={t("villageExplorer.addPlace.name")} value={form.name} onChange={update("name")} maxLength={160} required />
        </div>
        <Select label={t("villageExplorer.addPlace.layer")} value={form.layer} onChange={update("layer")}>
          {FACILITY_LAYERS.map((layer) => <option key={layer} value={layer}>{t(`villageExplorer.layers.${layer}`)}</option>)}
        </Select>
        <Input label={t("villageExplorer.addPlace.kind")} value={form.kind} onChange={update("kind")} maxLength={80} />
        <Input label={t("villageExplorer.addPlace.village")} value={form.village} onChange={update("village")} maxLength={120} />
        <Input label={t("villageExplorer.addPlace.phone")} type="tel" inputMode="tel" value={form.phone} onChange={update("phone")} maxLength={16} />
        <div className="sm:col-span-2">
          <Input label={t("villageExplorer.addPlace.hours")} value={form.hours} onChange={update("hours")} maxLength={120} />
        </div>
        <div className="grid gap-1.5 sm:col-span-2">
          <label htmlFor="place-notes" className="text-sm font-semibold text-slate-800">{t("villageExplorer.addPlace.notes")}</label>
          <textarea id="place-notes" rows={2} maxLength={500} value={form.notes} onChange={update("notes")} className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/20" />
        </div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <Button variant="secondary" onClick={onClose}>{t("villageExplorer.form.cancel")}</Button>
          <Button type="submit" isLoading={saving}>{t("villageExplorer.addPlace.save")}</Button>
        </div>
      </form>
    </Modal>
  );
}
