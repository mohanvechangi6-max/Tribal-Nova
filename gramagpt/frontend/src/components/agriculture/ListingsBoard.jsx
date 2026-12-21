import { CheckCircle2, MapPin, Phone, Plus, Search, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Input from "../ui/Input";
import Modal from "../ui/Modal";
import Select from "../ui/Select";
import Skeleton from "../ui/Skeleton";
import { useToast } from "../ui/ToastProvider";
import { useAuth } from "../../context/AuthContext";
import { ALLURI_MANDALS } from "../../data/governmentSchemes";
import { agricultureService } from "../../services/agricultureService";
import { getApiErrorMessage } from "../../utils/apiError";
import { SectionTitle } from "./AgriShared";

const UNITS = ["kg", "quintal", "tonne", "bag", "dozen", "piece", "litre", "acre", "hour", "day"];
const typeVariant = { produce: "green", buyer: "blue", equipment: "amber" };

function emptyForm(type, user) {
  return {
    type,
    title: "",
    item: "",
    quantity: "",
    unit: type === "equipment" ? "" : "kg",
    price: "",
    priceUnit: type === "equipment" ? "day" : "kg",
    mandal: "",
    village: "",
    contactName: user?.name || "",
    contactPhone: user?.phone || "",
    description: "",
  };
}

const mandalNames = ALLURI_MANDALS.map((mandal) => (typeof mandal === "string" ? mandal : mandal.name || mandal.en || mandal.english)).filter(Boolean);

export default function ListingsBoard({ types, title, sub, icon }) {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { notify } = useToast();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(() => emptyForm(types[0], user));
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const locale = i18n.resolvedLanguage || "te";
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  const priceFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 });

  const load = useCallback(async (search = "") => {
    setLoading(true);
    setLoadError(false);
    try {
      const params = filter === "mine"
        ? { mine: "true", type: types.join(",") }
        : { type: filter === "all" ? types.join(",") : filter, ...(search.trim() ? { q: search.trim() } : {}) };
      setListings(await agricultureService.listings(params));
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [filter, types]);

  useEffect(() => { void load(query); }, [load]); // eslint-disable-line react-hooks/exhaustive-deps

  const openForm = () => {
    setForm(emptyForm(filter !== "all" && filter !== "mine" ? filter : types[0], user));
    setFormError("");
    setFormOpen(true);
  };

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.item.trim() || !form.mandal.trim() || !form.contactName.trim() || !form.contactPhone.trim()) {
      setFormError(t("agriHub.listing.required"));
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      const payload = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, typeof value === "string" ? value.trim() : value]));
      if (!payload.quantity) delete payload.quantity;
      if (!payload.price) delete payload.price;
      if (!payload.quantity) delete payload.unit;
      if (!payload.price) delete payload.priceUnit;
      const created = await agricultureService.createListing(payload);
      setListings((current) => [created, ...current]);
      setFormOpen(false);
      notify(t("agriHub.listing.created"), { type: "success" });
    } catch (requestError) {
      setFormError(getApiErrorMessage(requestError, t("agriHub.listing.loadError")));
    } finally {
      setSaving(false);
    }
  };

  const closeListing = async (listing) => {
    try {
      const updated = await agricultureService.closeListing(listing.id);
      setListings((current) => current.map((item) => (item.id === listing.id ? updated : item)).filter((item) => filter === "mine" || item.status === "active"));
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("agriHub.listing.loadError")), { type: "error" });
    }
  };

  const deleteListing = async (listing) => {
    if (!window.confirm(t("agriHub.listing.confirmDelete"))) return;
    try {
      await agricultureService.deleteListing(listing.id);
      setListings((current) => current.filter((item) => item.id !== listing.id));
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("agriHub.listing.loadError")), { type: "error" });
    }
  };

  const unitLabel = (unit) => (unit ? t(`agriHub.listing.units.${unit}`) : "");
  const filters = [...(types.length > 1 ? ["all", ...types] : [types[0]]), "mine"];

  return (
    <Card>
      <SectionTitle
        icon={icon}
        sub={sub}
        action={<Button onClick={openForm}><Plus size={17} aria-hidden="true" />{t("agriHub.listing.newPost")}</Button>}
      >
        {title}
      </SectionTitle>

      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2" role="group" aria-label={title}>
          {filters.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              aria-pressed={filter === key}
              className={`min-h-9 rounded-full border px-3 text-sm font-semibold ${filter === key ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
            >
              {key === "all" ? t("agriHub.listing.all") : key === "mine" ? t("agriHub.listing.mine") : t(`agriHub.listing.types.${key}`)}
            </button>
          ))}
        </div>
        {filter !== "mine" && (
          <form className="flex gap-2 lg:w-80" onSubmit={(event) => { event.preventDefault(); void load(query); }}>
            <div className="flex-1">
              <Input hideLabel label={t("agriHub.listing.search")} placeholder={t("agriHub.listing.search")} value={query} onChange={(event) => setQuery(event.target.value)} maxLength={80} />
            </div>
            <Button type="submit" variant="secondary" aria-label={t("agriHub.listing.search")}><Search size={17} aria-hidden="true" /></Button>
          </form>
        )}
      </div>

      <div className="mt-4">
        {loading ? (
          <div className="grid gap-3 md:grid-cols-2">{[0, 1].map((item) => <Skeleton key={item} className="h-36 rounded-2xl" />)}</div>
        ) : loadError ? (
          <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900" role="status">{t("agriHub.listing.loadError")}</p>
        ) : listings.length === 0 ? (
          <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">{t("agriHub.listing.empty")}</p>
        ) : (
          <ul className="grid gap-3 md:grid-cols-2">
            {listings.map((listing) => (
              <li key={listing.id} className={`flex flex-col rounded-2xl border p-4 ${listing.status === "active" ? "border-slate-200 bg-white" : "border-slate-200 bg-slate-50 opacity-80"}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={typeVariant[listing.type]}>{t(`agriHub.listing.types.${listing.type}`)}</Badge>
                  {listing.status !== "active" && <Badge variant="gray">{t("agriHub.listing.closed")}</Badge>}
                </div>
                <p className="mt-2 font-bold text-slate-900">{listing.title}</p>
                <p className="text-sm text-slate-600">
                  {listing.item}
                  {listing.quantity !== null && ` · ${priceFormat.format(listing.quantity)} ${unitLabel(listing.unit)}`}
                </p>
                {listing.price !== null && (
                  <p className="mt-1 text-lg font-bold text-emerald-800">
                    ₹{priceFormat.format(listing.price)}
                    {listing.priceUnit && <span className="text-sm font-semibold text-slate-600"> {t("agriHub.listing.perUnit", { unit: unitLabel(listing.priceUnit) })}</span>}
                  </p>
                )}
                {listing.description && <p className="mt-1 text-sm leading-6 text-slate-700">{listing.description}</p>}
                <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600">
                  <MapPin size={14} aria-hidden="true" />{[listing.village, listing.mandal].filter(Boolean).join(", ")}
                </p>
                <p className="mt-1 text-xs text-slate-500">{listing.contactName} · {t("agriHub.listing.posted", { date: dateFormat.format(new Date(listing.createdAt)) })}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {listing.status === "active" && !listing.isMine && (
                    <a href={`tel:${listing.contactPhone.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-emerald-700 px-3 text-sm font-semibold text-white hover:bg-emerald-800">
                      <Phone size={15} aria-hidden="true" />{t("agriHub.listing.callNow")} {listing.contactPhone}
                    </a>
                  )}
                  {listing.canManage && listing.status === "active" && (
                    <Button size="sm" variant="secondary" onClick={() => void closeListing(listing)}><CheckCircle2 size={15} aria-hidden="true" />{t("agriHub.listing.close")}</Button>
                  )}
                  {listing.canManage && (
                    <Button size="sm" variant="ghost" onClick={() => void deleteListing(listing)}><Trash2 size={15} aria-hidden="true" />{t("agriHub.listing.delete")}</Button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="mt-4 text-xs leading-5 text-slate-500">{t("agriHub.listing.safety")}</p>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={t("agriHub.listing.newPost")}>
        <form className="grid gap-3 sm:grid-cols-2" onSubmit={submit} noValidate>
          {formError && <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 sm:col-span-2" role="alert">{formError}</p>}
          {types.length > 1 && (
            <div className="sm:col-span-2">
              <Select label={t("agriHub.listing.type")} value={form.type} onChange={update("type")}>
                {types.map((type) => <option key={type} value={type}>{t(`agriHub.listing.types.${type}`)}</option>)}
              </Select>
            </div>
          )}
          <div className="sm:col-span-2">
            <Input label={t("agriHub.listing.title")} value={form.title} onChange={update("title")} placeholder={t("agriHub.listing.titlePlaceholder")} maxLength={120} required />
          </div>
          <Input label={t("agriHub.listing.item")} value={form.item} onChange={update("item")} maxLength={80} required />
          <div className="grid grid-cols-2 gap-2">
            <Input label={t("agriHub.listing.quantity")} inputMode="decimal" value={form.quantity} onChange={update("quantity")} maxLength={10} />
            <Select label={t("agriHub.listing.unit")} value={form.unit} onChange={update("unit")}>
              <option value="">—</option>
              {UNITS.map((unit) => <option key={unit} value={unit}>{unitLabel(unit)}</option>)}
            </Select>
          </div>
          <Input label={t("agriHub.listing.price")} inputMode="decimal" value={form.price} onChange={update("price")} maxLength={10} />
          <Select label={t("agriHub.listing.priceUnit")} value={form.priceUnit} onChange={update("priceUnit")}>
            <option value="">—</option>
            {UNITS.map((unit) => <option key={unit} value={unit}>{unitLabel(unit)}</option>)}
          </Select>
          {mandalNames.length ? (
            <Select label={t("agriHub.listing.mandal")} value={form.mandal} onChange={update("mandal")} required>
              <option value="">—</option>
              {mandalNames.map((name) => <option key={name} value={name}>{name}</option>)}
            </Select>
          ) : (
            <Input label={t("agriHub.listing.mandal")} value={form.mandal} onChange={update("mandal")} maxLength={80} required />
          )}
          <Input label={t("agriHub.listing.village")} value={form.village} onChange={update("village")} maxLength={80} />
          <Input label={t("agriHub.listing.contactName")} value={form.contactName} onChange={update("contactName")} maxLength={100} required />
          <Input label={t("agriHub.listing.contactPhone")} type="tel" inputMode="tel" value={form.contactPhone} onChange={update("contactPhone")} helperText={t("agriHub.listing.phoneHint")} maxLength={16} required />
          <div className="grid gap-1.5 sm:col-span-2">
            <label htmlFor="listing-description" className="text-sm font-semibold text-slate-800">{t("agriHub.listing.description")}</label>
            <textarea id="listing-description" value={form.description} onChange={update("description")} rows={3} maxLength={1000} className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/20" />
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <Button variant="secondary" onClick={() => setFormOpen(false)}>{t("agriHub.listing.cancel")}</Button>
            <Button type="submit" isLoading={saving}>{t("agriHub.listing.submit")}</Button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}
