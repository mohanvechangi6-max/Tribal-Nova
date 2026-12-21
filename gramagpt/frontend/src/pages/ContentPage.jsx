import { useEffect, useMemo, useRef, useState } from "react";
import { Activity, ArrowLeft, ArrowRight, Clock3, ExternalLink, MapPin, PhoneCall, Plus, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import Select from "../components/ui/Select";
import Skeleton from "../components/ui/Skeleton";
import { useToast } from "../components/ui/ToastProvider";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { contentService } from "../services/contentService";
import { villageService } from "../services/villageService";
import { getApiErrorMessage } from "../utils/apiError";
import { ROLES } from "../utils/roles";

const pageSize = 12;
const villageStorageKey = "gramagpt-village-id";
const editorRoles = [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN];

const pageConfigs = {
  services: {
    resource: "services",
    titleKey: "pages.services",
    fields: [
      { name: "name", type: "text", required: true },
      { name: "category", type: "text", required: true },
      { name: "description", type: "textarea", required: true },
      { name: "officeName", type: "text" },
      { name: "address", type: "text" },
      { name: "contactPhone", type: "tel" },
      { name: "requiredDocuments", type: "array" },
      { name: "applicationSteps", type: "array" },
      { name: "officialSourceUrl", type: "url" },
      { name: "lastVerifiedAt", type: "date" },
      { name: "isActive", type: "checkbox" },
    ],
  },
  announcements: {
    resource: "announcements",
    titleKey: "pages.announcements",
    fields: [
      { name: "title", type: "text", required: true },
      { name: "body", type: "textarea", required: true },
      { name: "category", type: "select", options: ["general", "government", "education", "agriculture", "health", "emergency"] },
      { name: "audience", type: "select", options: ["everyone", "citizens", "farmers", "staff"] },
      { name: "publishedAt", type: "datetime-local" },
      { name: "expiresAt", type: "datetime-local" },
      { name: "status", type: "select", options: ["draft", "published", "archived"] },
      { name: "isPinned", type: "checkbox" },
    ],
  },
  events: {
    resource: "events",
    titleKey: "pages.events",
    fields: [
      { name: "title", type: "text", required: true },
      { name: "description", type: "textarea", required: true },
      { name: "venue", type: "text", required: true },
      { name: "startsAt", type: "datetime-local", required: true },
      { name: "endsAt", type: "datetime-local", required: true },
      { name: "registrationDeadline", type: "datetime-local" },
      { name: "status", type: "select", options: ["scheduled", "cancelled", "completed"] },
    ],
  },
  projects: {
    resource: "projects",
    titleKey: "pages.projects",
    fields: [
      { name: "name", type: "text", required: true },
      { name: "category", type: "text", required: true },
      { name: "description", type: "textarea", required: true },
      { name: "status", type: "select", options: ["planned", "in_progress", "completed", "on_hold"] },
      { name: "startDate", type: "date" },
      { name: "targetDate", type: "date" },
      { name: "budgetAmount", type: "number" },
      { name: "updateNote", type: "textarea" },
      { name: "progressPercent", type: "number" },
    ],
  },
  facilities: {
    resource: "facilities",
    titleKey: "pages.facilities",
    fields: [
      { name: "name", type: "text", required: true },
      { name: "type", type: "select", options: ["health", "education", "government", "water", "community", "other"] },
      { name: "address", type: "text", required: true },
      { name: "contactPhone", type: "tel" },
      { name: "openingHours", type: "text" },
      { name: "services", type: "array" },
      { name: "isActive", type: "checkbox" },
    ],
  },
  crops: {
    resource: "crops",
    titleKey: "pages.agriculture",
    fields: [
      { name: "cropName", type: "text", required: true },
      { name: "season", type: "select", options: ["kharif", "rabi", "zaid", "perennial", "year-round"] },
      { name: "description", type: "textarea", required: true },
      { name: "recommendations", type: "array", required: true },
      { name: "sources", type: "sources", required: true },
      { name: "isActive", type: "checkbox" },
    ],
  },
  health: {
    resource: "facilities",
    resourceType: "health",
    titleKey: "pages.health",
    fields: [
      { name: "name", type: "text", required: true },
      { name: "address", type: "text", required: true },
      { name: "contactPhone", type: "tel" },
      { name: "openingHours", type: "text" },
      { name: "services", type: "array" },
      { name: "isActive", type: "checkbox" },
    ],
  },
  education: {
    resource: "facilities",
    resourceType: "education",
    titleKey: "pages.education",
    fields: [
      { name: "name", type: "text", required: true },
      { name: "address", type: "text", required: true },
      { name: "contactPhone", type: "tel" },
      { name: "openingHours", type: "text" },
      { name: "services", type: "array" },
      { name: "isActive", type: "checkbox" },
    ],
  },
};

function toLocalInput(value, type) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return type === "datetime-local" ? date.toISOString().slice(0, 16) : date.toISOString().slice(0, 10);
}

function newFormValues(fields, item, resourceType) {
  const values = {};
  for (const field of fields) {
    let value = item?.[field.name];
    if (field.type === "array") value = Array.isArray(value) ? value.join("\n") : "";
    else if (field.type === "sources") {
      value = Array.isArray(value)
        ? value.map((source) => `${source.title} | ${source.url} | ${toLocalInput(source.lastVerifiedAt, "date")}`).join("\n")
        : "";
    }
    else if (field.type === "checkbox") value = value === undefined ? field.name === "isActive" : Boolean(value);
    else if (field.type === "date" || field.type === "datetime-local") value = toLocalInput(value, field.type);
    else if (field.type === "select") value = value || field.options[0];
    else value = value ?? "";
    values[field.name] = value;
  }
  if (resourceType) values.type = resourceType;
  return values;
}

function toPayload(values, fields, resourceType) {
  const payload = {};
  for (const field of fields) {
    const value = values[field.name];
    if (field.type === "array") {
      payload[field.name] = value.split("\n").map((entry) => entry.trim()).filter(Boolean);
    } else if (field.type === "date" || field.type === "datetime-local") {
      payload[field.name] = value ? new Date(value).toISOString() : null;
    } else if (field.type === "sources") {
      payload.sources = value
        .split("\n")
        .map((line) => line.split("|").map((part) => part.trim()))
        .filter((parts) => parts.some(Boolean))
        .map(([title, url, lastVerifiedAt]) => {
          const verifiedDate = new Date(`${lastVerifiedAt}T12:00:00.000Z`);
          if (!title || !/^https:\/\/\S+$/i.test(url) || !lastVerifiedAt || Number.isNaN(verifiedDate.getTime())) {
            throw new Error("invalidSource");
          }
          return { title, url, lastVerifiedAt: verifiedDate.toISOString() };
        });
    } else if (field.type === "number") {
      if (value !== "") payload[field.name] = Number(value);
    } else {
      payload[field.name] = value;
    }
  }
  if (resourceType) payload.type = resourceType;
  return payload;
}

function ContentForm({ config, item, resourceType, saving, onSave, onCancel, t }) {
  const [values, setValues] = useState(() => newFormValues(config.fields, item, resourceType));
  const [formError, setFormError] = useState("");
  const update = (event) => {
    const { name, value, checked, type } = event.target;
    setValues((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };
  const submit = (event) => {
    event.preventDefault();
    setFormError("");
    try {
      onSave(toPayload(values, config.fields, resourceType));
    } catch (error) {
      if (error.message !== "invalidSource") throw error;
      setFormError(t("contentPage.invalidSource"));
    }
  };

  return (
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={submit}>
      {config.fields.map((field) => {
        const label = t(`contentPage.fields.${field.name}`);
        if (field.type === "textarea" || field.type === "array" || field.type === "sources") {
          return (
            <label key={field.name} className="grid gap-1.5 text-sm font-semibold text-slate-800 sm:col-span-2">
              {label}
              <textarea
                name={field.name}
                value={values[field.name]}
                onChange={update}
                required={field.required}
                maxLength={field.name === "body" || field.name === "description" ? 10000 : 5000}
                rows={4}
                placeholder={
                  field.type === "sources"
                    ? t("contentPage.sourceLineFormat")
                    : field.type === "array"
                      ? t("contentPage.onePerLine")
                      : undefined
                }
                className="field-control min-h-24 resize-y"
              />
            </label>
          );
        }
        if (field.type === "checkbox") {
          return (
            <label key={field.name} className="flex min-h-12 items-center gap-3 text-sm font-semibold text-slate-800">
              <input
                type="checkbox"
                name={field.name}
                checked={values[field.name]}
                onChange={update}
                className="h-5 w-5 rounded border-slate-300 text-forest-700 focus:ring-forest-600"
              />
              {label}
            </label>
          );
        }
        if (field.type === "select") {
          return (
            <Select
              key={field.name}
              label={label}
              name={field.name}
              value={values[field.name]}
              onChange={update}
              required={field.required}
            >
              {field.options.map((option) => (
                <option key={option} value={option}>{t(`contentPage.options.${option}`)}</option>
              ))}
            </Select>
          );
        }
        return (
          <Input
            key={field.name}
            label={label}
            name={field.name}
            type={field.type}
            value={values[field.name]}
            onChange={update}
            required={field.required}
            min={field.name === "progressPercent" ? 0 : undefined}
            max={field.name === "progressPercent" ? 100 : undefined}
            step={field.type === "number" ? "any" : undefined}
            pattern={field.type === "url" ? "https://.*" : undefined}
            placeholder={field.type === "url" ? "https://" : undefined}
          />
        );
      })}
      {formError && <p className="text-sm text-red-700 sm:col-span-2" role="alert">{formError}</p>}
      <div className="flex flex-col-reverse justify-end gap-3 pt-2 sm:col-span-2 sm:flex-row">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={saving}>
          {t("contentPage.cancel")}
        </Button>
        <Button type="submit" isLoading={saving}>{t("contentPage.save")}</Button>
      </div>
    </form>
  );
}

function ContentField({ field, value, t, locale }) {
  if (value === null || value === undefined || value === "" || (Array.isArray(value) && value.length === 0)) {
    return null;
  }
  if (field === "officialSourceUrl") {
    return (
      <a href={value} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-forest-800 underline">
        {t("contentPage.officialSource")}
        <ExternalLink size={15} aria-hidden="true" />
      </a>
    );
  }
  if (field === "isSampleData") {
    return value ? <Badge variant="amber">{t("contentPage.sampleData")}</Badge> : null;
  }
  if (field === "sources") {
    return (
      <ul className="mt-2 space-y-2">
        {value.map((source, index) => (
          <li key={`${source.url}-${index}`} className="text-sm">
            <a href={source.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-forest-800 underline">
              {source.title}
              <ExternalLink size={14} className="ml-1 inline" aria-hidden="true" />
            </a>
            <p className="mt-1 text-slate-600">
              {t("contentPage.lastVerified")}: {new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(new Date(source.lastVerifiedAt))}
            </p>
          </li>
        ))}
      </ul>
    );
  }
  if (Array.isArray(value)) {
    return (
      <ul className="mt-2 list-inside list-disc space-y-1 text-sm leading-6 text-slate-700">
        {value.map((entry, index) => (
          <li key={`${field}-${index}`}>{typeof entry === "string" ? entry : entry.title || entry.note}</li>
        ))}
      </ul>
    );
  }
  if (field.toLowerCase().includes("date") || field.endsWith("At")) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    return <p className="mt-2 text-sm text-slate-600">{new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(date)}</p>;
  }
  if (typeof value === "boolean") {
    return <Badge variant={value ? "green" : "gray"}>{t(`contentPage.options.${String(value)}`)}</Badge>;
  }
  if (field === "status" || field === "type" || field === "category" || field === "audience" || field === "season") {
    return <Badge variant="blue">{t(`contentPage.options.${value}`, { defaultValue: value })}</Badge>;
  }
  if (field === "budgetAmount") {
    return <p className="mt-2 text-sm font-semibold text-slate-800">{new Intl.NumberFormat(locale, { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value)}</p>;
  }
  if (field === "progressPercent") {
    return <p className="mt-2 text-sm font-semibold text-slate-800">{value}%</p>;
  }
  return <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">{value}</p>;
}

export default function ContentPage({ resource, showHeader = true }) {
  const config = pageConfigs[resource];
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { socket, connected } = useSocket();
  const { notify } = useToast();
  const assignedVillageId = user?.villageId ? String(user.villageId) : "";
  const isDistrictAdmin = user?.roles?.includes(ROLES.DISTRICT_ADMIN);
  const canEdit = user?.roles?.some((role) => editorRoles.includes(role));
  const [villages, setVillages] = useState([]);
  const [villageId, setVillageId] = useState(
    () => assignedVillageId || window.localStorage.getItem(villageStorageKey) || "",
  );
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ total: 0 });
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const [lastUpdated, setLastUpdated] = useState(null);
  const hasLoaded = useRef(false);
  const loadedQuery = useRef("");
  const locale = i18n.resolvedLanguage || "te";
  const healthRealtimeActive = connected && Boolean(villageId);

  useEffect(() => {
    let active = true;
    villageService.list().then((result) => {
      if (!active) return;
      setVillages(result);
      if (!assignedVillageId) {
        const saved = window.localStorage.getItem(villageStorageKey);
        if (saved && result.some((village) => village.id === saved)) setVillageId(saved);
      }
    }).catch((requestError) => {
      if (active) setError(getApiErrorMessage(requestError, t("contentPage.loadError")));
    });
    return () => { active = false; };
  }, [assignedVillageId, t]);

  useEffect(() => {
    let active = true;
    const queryKey = JSON.stringify([resource, villageId, search, page]);
    if (loadedQuery.current !== queryKey) {
      loadedQuery.current = queryKey;
      hasLoaded.current = false;
      setItems([]);
      setPagination({ total: 0 });
      setLoading(true);
    } else if (!hasLoaded.current) {
      setLoading(true);
    }
    setError("");
    contentService.list(config.resource, {
      villageId: villageId || undefined,
      search: search || undefined,
      type: config.resourceType,
      page,
      limit: pageSize,
    }).then((result) => {
      if (active) {
        setItems(result.items);
        setPagination(result.pagination);
        setLastUpdated(new Date());
        hasLoaded.current = true;
      }
    }).catch((requestError) => {
      if (active) {
        if (!hasLoaded.current) setItems([]);
        setError(getApiErrorMessage(requestError, t("contentPage.loadError")));
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [config.resource, config.resourceType, villageId, search, page, refresh, t]);

  useEffect(() => {
    if (resource !== "health") return undefined;
    const intervalId = window.setInterval(() => setRefresh((value) => value + 1), 30000);
    return () => window.clearInterval(intervalId);
  }, [resource]);

  useEffect(() => {
    if (resource !== "health" || !socket || !villageId) return undefined;
    const joinVillage = () => socket.emit("village:join", { villageId });
    if (socket.connected) joinVillage();
    else socket.once("connect", joinVillage);
    const handleFacilitiesUpdated = (event) => {
      if (event?.villageId === villageId) setRefresh((value) => value + 1);
    };
    socket.on("health:facilitiesUpdated", handleFacilitiesUpdated);
    return () => {
      socket.off("connect", joinVillage);
      socket.off("health:facilitiesUpdated", handleFacilitiesUpdated);
    };
  }, [resource, socket, villageId]);

  const pageCount = Math.max(1, Math.ceil(pagination.total / pageSize));
  const fieldsToDisplay = useMemo(() => {
    switch (resource) {
      case "services": return ["category", "description", "officeName", "address", "contactPhone", "requiredDocuments", "applicationSteps", "officialSourceUrl", "lastVerifiedAt", "isSampleData"];
      case "announcements": return ["body", "category", "audience", "publishedAt", "expiresAt", "isPinned", "isSampleData"];
      case "events": return ["description", "venue", "startsAt", "endsAt", "registrationDeadline", "isSampleData"];
      case "projects": return ["description", "category", "status", "startDate", "targetDate", "budgetAmount", "updates", "isSampleData"];
      case "crops": return ["season", "description", "recommendations", "sources", "isSampleData"];
      default: return ["type", "address", "contactPhone", "openingHours", "services", "isSampleData"];
    }
  }, [resource]);

  const openNew = () => { setEditingItem(null); setModalOpen(true); };
  const openEdit = (item) => { setEditingItem(item); setModalOpen(true); };
  const saveItem = async (values) => {
    if (!assignedVillageId && !villageId) {
      notify(t("contentPage.selectVillageFirst"), { type: "error" });
      return;
    }
    setSaving(true);
    try {
      const payload = { ...values, villageId: villageId || assignedVillageId };
      if (editingItem) await contentService.update(config.resource, editingItem._id, payload);
      else await contentService.create(config.resource, payload);
      setModalOpen(false);
      setRefresh((value) => value + 1);
      notify(t("contentPage.saved"), { type: "success" });
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("contentPage.saveError")), { type: "error" });
    } finally {
      setSaving(false);
    }
  };
  const archiveItem = async (item) => {
    if (!window.confirm(t("contentPage.confirmArchive"))) return;
    try {
      await contentService.archive(config.resource, item._id);
      setRefresh((value) => value + 1);
      notify(t("contentPage.archived"), { type: "success" });
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("contentPage.saveError")), { type: "error" });
    }
  };
  const changeVillage = (event) => {
    const value = event.target.value;
    setVillageId(value);
    setPage(1);
    if (value) window.localStorage.setItem(villageStorageKey, value);
  };

  if (!config) return null;
  return (
    <div className="w-full space-y-6">
      {showHeader && <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-forest-900 sm:text-3xl">{t(config.titleKey)}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{t(`contentPage.descriptions.${resource}`)}</p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          {(isDistrictAdmin || !assignedVillageId) && (
            <div className="w-full sm:w-64">
              <Select label={t("contentPage.village")} value={villageId} onChange={changeVillage}>
                {isDistrictAdmin && <option value="">{t("contentPage.allVillages")}</option>}
                {villages.map((village) => <option key={village.id} value={village.id}>{village.name}</option>)}
              </Select>
            </div>
          )}
          {canEdit && (
            <Button onClick={openNew} disabled={!isDistrictAdmin && !assignedVillageId && !villageId}>
              <Plus size={18} aria-hidden="true" />
              {t("contentPage.add")}
            </Button>
          )}
          {resource === "health" && (
            <Button variant="secondary" onClick={() => setRefresh((value) => value + 1)} disabled={loading}>
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} aria-hidden="true" />
              {t("contentPage.health.refresh")}
            </Button>
          )}
        </div>
      </header>}

      {resource === "health" && (
        <section className="grid gap-4 rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50 to-white p-4 sm:grid-cols-[1fr_auto] sm:items-center" aria-label={t("contentPage.health.emergencyTitle")}>
          <div>
            <div className="flex items-center gap-2 text-rose-800">
              <Activity size={18} aria-hidden="true" />
              <h2 className="font-bold">{t("contentPage.health.emergencyTitle")}</h2>
            </div>
            <p className="mt-1 text-sm leading-6 text-slate-700">{t("contentPage.health.emergencyDescription")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href="tel:108" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-rose-700 px-4 font-bold text-white hover:bg-rose-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700 focus-visible:ring-offset-2">
              <PhoneCall size={16} aria-hidden="true" /> {t("contentPage.health.ambulance")} · 108
            </a>
            <a href="tel:112" className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-rose-300 bg-white px-4 font-bold text-rose-800 hover:bg-rose-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-700 focus-visible:ring-offset-2">
              <PhoneCall size={16} aria-hidden="true" /> {t("contentPage.health.emergencyNumber")} · 112
            </a>
          </div>
        </section>
      )}

      {resource === "health" && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600" aria-live="polite">
          <span className="inline-flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${healthRealtimeActive ? "bg-emerald-600" : "bg-amber-500"}`} aria-hidden="true" />
            {t(healthRealtimeActive ? "contentPage.health.live" : "contentPage.health.autoRefresh")}
          </span>
          {lastUpdated && <span>{t("contentPage.health.lastUpdated")}: {new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }).format(lastUpdated)}</span>}
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="w-full sm:max-w-sm">
          <Input
            label={t("contentPage.search")}
            value={search}
            onChange={(event) => { setSearch(event.target.value); setPage(1); }}
            placeholder={t("contentPage.searchPlaceholder")}
            maxLength={100}
          />
        </div>
      </div>

      {error && <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}
      {loading ? (
        <div className="grid gap-4 lg:grid-cols-2">{[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-64 rounded-3xl" />)}</div>
      ) : items.length === 0 ? (
        <Card><EmptyState title={t("contentPage.empty")} description={t(`contentPage.descriptions.${resource}`)} /></Card>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {items.map((item) => (
            <Card key={item._id} className="flex flex-col">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <h2 className="text-lg font-bold text-forest-900">{item.name || item.title || item.cropName}</h2>
                <div className="flex flex-wrap gap-2">
                  {item.isSampleData && <Badge variant="amber">{t("contentPage.sampleData")}</Badge>}
                  {item.isPinned && <Badge variant="blue">{t("contentPage.pinned")}</Badge>}
                  {item.status && <Badge variant="gray">{t(`contentPage.options.${item.status}`)}</Badge>}
                </div>
              </div>
              {resource === "health" ? (
                <div className="mt-3 space-y-3">
                  <div className="flex items-start gap-2 text-sm text-slate-700">
                    <MapPin size={17} className="mt-0.5 shrink-0 text-rose-700" aria-hidden="true" />
                    <span className="min-w-0 flex-1">{item.address}</span>
                    {item.address && <a href={`https://www.openstreetmap.org/search?query=${encodeURIComponent(`${item.name}, ${item.address}`)}`} target="_blank" rel="noopener noreferrer" className="shrink-0 font-semibold text-forest-800 underline">{t("contentPage.health.directions")}<ExternalLink size={13} className="ml-1 inline" aria-hidden="true" /></a>}
                  </div>
                  {item.contactPhone && <a className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-forest-50 px-3 text-sm font-semibold text-forest-800 hover:bg-forest-100" href={`tel:${item.contactPhone}`}><PhoneCall size={16} aria-hidden="true" />{item.contactPhone}</a>}
                  {item.openingHours && <p className="flex items-start gap-2 text-sm leading-6 text-slate-700"><Clock3 size={16} className="mt-1 shrink-0 text-slate-500" aria-hidden="true" />{item.openingHours}</p>}
                  {Array.isArray(item.services) && item.services.length > 0 && <div><h3 className="text-sm font-bold text-slate-800">{t("contentPage.fields.services")}</h3><ul className="mt-2 flex flex-wrap gap-2">{item.services.map((service, index) => <li key={`${item._id}-service-${index}`} className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-800">{service}</li>)}</ul></div>}
                </div>
              ) : (
              <div className="mt-3 space-y-3">
                {fieldsToDisplay.map((field) => {
                  if (field === "updates" && Array.isArray(item.updates) && item.updates.length > 0) {
                    return (
                      <div key={field}>
                        <h3 className="text-sm font-bold text-slate-800">{t("contentPage.fields.updates")}</h3>
                        <ul className="mt-2 space-y-2">
                          {item.updates.map((update, index) => (
                            <li key={`${item._id}-update-${index}`} className="rounded-xl bg-forest-50 p-3 text-sm text-slate-700">
                              {update.note} {update.progressPercent !== undefined ? `(${update.progressPercent}%)` : ""}
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  }
                  const value = item[field];
                  if (value === undefined || value === null || value === "") return null;
                  return (
                    <div key={field}>
                      {field !== "isSampleData" && <h3 className="text-sm font-bold text-slate-800">{t(`contentPage.fields.${field}`)}</h3>}
                      <ContentField field={field} value={value} t={t} locale={locale} />
                    </div>
                  );
                })}
              </div>
              )}
              {canEdit && (
                <div className="mt-auto flex justify-end gap-2 border-t border-slate-100 pt-4">
                  <Button size="sm" variant="secondary" onClick={() => openEdit(item)}>{t("contentPage.edit")}</Button>
                  <Button size="sm" variant="danger" onClick={() => archiveItem(item)}>{t("contentPage.archive")}</Button>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
      {pageCount > 1 && (
        <nav className="flex items-center justify-center gap-3" aria-label={t("contentPage.pagination")}>
          <Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
            <ArrowLeft size={16} aria-hidden="true" />{t("contentPage.previous")}
          </Button>
          <span className="text-sm font-medium text-slate-700">{page} / {pageCount}</span>
          <Button size="sm" variant="secondary" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)}>
            {t("contentPage.next")}<ArrowRight size={16} aria-hidden="true" />
          </Button>
        </nav>
      )}
      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={t(editingItem ? "contentPage.edit" : "contentPage.add")}
        description={t(`contentPage.descriptions.${resource}`)}
        className="max-w-3xl"
      >
        <ContentForm
          key={editingItem?._id || `new-${resource}`}
          config={config}
          item={editingItem}
          resourceType={config.resourceType}
          saving={saving}
          onSave={saveItem}
          onCancel={() => setModalOpen(false)}
          t={t}
        />
      </Modal>
    </div>
  );
}
