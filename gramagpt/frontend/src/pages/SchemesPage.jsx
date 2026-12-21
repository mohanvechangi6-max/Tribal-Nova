import { useEffect, useMemo, useState } from "react";
import { BookOpenCheck, ChevronLeft, ChevronRight, ExternalLink, Heart, LayoutList, Plus, Search } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import GovernmentSchemesPanel from "../components/schemes/GovernmentSchemesPanel";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Input from "../components/ui/Input";
import Modal from "../components/ui/Modal";
import Select from "../components/ui/Select";
import Skeleton from "../components/ui/Skeleton";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../components/ui/ToastProvider";
import { schemeService } from "../services/schemeService";
import { getApiErrorMessage } from "../utils/apiError";
import { ROLES } from "../utils/roles";

const categoryKeys = [
  "agriculture",
  "education",
  "energy",
  "finance",
  "health",
  "livelihood",
  "rural-development",
  "social-security",
  "water-sanitation",
  "other",
];
const pageSize = 12;

function localDateValue(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

function listFromLines(value) {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function SchemeForm({ scheme, isDistrictAdmin, onSave, onCancel, saving, t }) {
  const [values, setValues] = useState(() => ({
    name: scheme?.name || "",
    summary: scheme?.summary || "",
    eligibility: scheme?.eligibility || "",
    benefits: scheme?.benefits || "",
    requiredDocuments: scheme?.requiredDocuments?.join("\n") || "",
    applicationProcedure: scheme?.applicationProcedure?.join("\n") || "",
    category: scheme?.category || "other",
    scope: scheme?.scope || "central",
    status: scheme?.status || "published",
    officialSourceUrl: scheme?.officialSourceUrl || "",
    lastVerifiedAt: localDateValue(scheme?.lastVerifiedAt),
  }));
  const update = (event) => {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const submit = (event) => {
    event.preventDefault();
    onSave({
      ...values,
      requiredDocuments: listFromLines(values.requiredDocuments),
      applicationProcedure: listFromLines(values.applicationProcedure),
      lastVerifiedAt: new Date(`${values.lastVerifiedAt}T12:00:00.000Z`).toISOString(),
    });
  };

  return (
    <form className="grid gap-4" onSubmit={submit}>
      <Input
        label={t("schemesPage.schemeName")}
        name="name"
        value={values.name}
        onChange={update}
        maxLength={180}
        required
      />
      <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
        {t("schemesPage.summary")}
        <textarea
          name="summary"
          value={values.summary}
          onChange={update}
          maxLength={1000}
          required
          rows={3}
          className="field-control min-h-24 resize-y"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label={t("schemesPage.category")} name="category" value={values.category} onChange={update}>
          {categoryKeys.map((category) => (
            <option key={category} value={category}>
              {t(`schemesPage.categories.${category}`)}
            </option>
          ))}
        </Select>
        {isDistrictAdmin && (
          <Select label={t("schemesPage.scope")} name="scope" value={values.scope} onChange={update}>
            <option value="central">{t("schemesPage.central")}</option>
            <option value="andhra-pradesh">{t("schemesPage.andhraPradesh")}</option>
          </Select>
        )}
      </div>
      <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
        {t("schemesPage.eligibility")}
        <textarea
          name="eligibility"
          value={values.eligibility}
          onChange={update}
          placeholder={t("schemesPage.eligibilityPlaceholder")}
          maxLength={4000}
          rows={3}
          className="field-control min-h-24 resize-y"
        />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
        {t("schemesPage.benefits")}
        <textarea
          name="benefits"
          value={values.benefits}
          onChange={update}
          placeholder={t("schemesPage.benefitsPlaceholder")}
          maxLength={4000}
          rows={3}
          className="field-control min-h-24 resize-y"
        />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
        {t("schemesPage.documents")}
        <textarea
          name="requiredDocuments"
          value={values.requiredDocuments}
          onChange={update}
          placeholder={t("schemesPage.documentsPlaceholder")}
          rows={3}
          className="field-control min-h-24 resize-y"
        />
      </label>
      <label className="grid gap-1.5 text-sm font-semibold text-slate-800">
        {t("schemesPage.procedure")}
        <textarea
          name="applicationProcedure"
          value={values.applicationProcedure}
          onChange={update}
          placeholder={t("schemesPage.procedurePlaceholder")}
          rows={3}
          className="field-control min-h-24 resize-y"
        />
      </label>
      <Input
        label={t("schemesPage.officialSourceUrl")}
        name="officialSourceUrl"
        type="url"
        value={values.officialSourceUrl}
        onChange={update}
        placeholder="https://"
        pattern="https://.*"
        required
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={t("schemesPage.lastVerifiedAt")}
          name="lastVerifiedAt"
          type="date"
          value={values.lastVerifiedAt}
          onChange={update}
          required
        />
        <Select label={t("schemesPage.status")} name="status" value={values.status} onChange={update}>
          <option value="published">{t("schemesPage.published")}</option>
          <option value="draft">{t("schemesPage.draft")}</option>
          {scheme?.status === "archived" && (
            <option value="archived">{t("schemesPage.archived")}</option>
          )}
        </Select>
      </div>
      <div className="flex flex-col-reverse justify-end gap-3 pt-2 sm:flex-row">
        <Button type="button" variant="secondary" onClick={onCancel}>
          {t("schemesPage.cancel")}
        </Button>
        <Button type="submit" isLoading={saving}>
          {t("schemesPage.save")}
        </Button>
      </div>
    </form>
  );
}

export default function SchemesPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { notify } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const view = searchParams.get("view") === "all" ? "all" : "guide";
  const isDistrictAdmin = user?.roles?.includes(ROLES.DISTRICT_ADMIN);
  const canManage = user?.roles?.some((role) =>
    [ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN].includes(role),
  );
  const [schemes, setSchemes] = useState([]);
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0 });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingScheme, setEditingScheme] = useState(null);
  const [refreshIndex, setRefreshIndex] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setSearch(searchDraft.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchDraft]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    schemeService
      .list({
        search: search || undefined,
        category: category || undefined,
        favoritesOnly: favoritesOnly || undefined,
        page,
        limit: pageSize,
      })
      .then((result) => {
        if (active) {
          setSchemes(result.schemes);
          setPagination(result.pagination);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiErrorMessage(requestError, t("schemesPage.loadError")));
          setSchemes([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, category, favoritesOnly, page, refreshIndex, t]);

  const pageCount = Math.max(1, Math.ceil(pagination.total / pageSize));
  const locale = i18n.resolvedLanguage || "te";
  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { dateStyle: "medium" }),
    [locale],
  );

  const openCreateModal = () => {
    setEditingScheme(null);
    setModalOpen(true);
  };
  const openEditModal = (scheme) => {
    setEditingScheme(scheme);
    setModalOpen(true);
  };
  const saveScheme = async (values) => {
    setSaving(true);
    try {
      if (editingScheme) await schemeService.update(editingScheme._id || editingScheme.id, values);
      else await schemeService.create(values);
      setModalOpen(false);
      notify(t("schemesPage.savedMessage"), { type: "success" });
      setPage(1);
      setSearchDraft("");
      setSearch("");
      setCategory("");
      setFavoritesOnly(false);
      setRefreshIndex((value) => value + 1);
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("schemesPage.saveError")), { type: "error" });
    } finally {
      setSaving(false);
    }
  };

  const archiveScheme = async (scheme) => {
    if (!window.confirm(t("schemesPage.confirmArchive"))) return;
    try {
      await schemeService.archive(scheme._id || scheme.id);
      notify(t("schemesPage.archivedMessage"), { type: "success" });
      setPage(1);
      setRefreshIndex((value) => value + 1);
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("schemesPage.saveError")), { type: "error" });
    }
  };

  const toggleFavorite = async (scheme) => {
    try {
      await schemeService.setFavorite(scheme._id || scheme.id, scheme.isFavorite);
      if (favoritesOnly && scheme.isFavorite) {
        setSchemes((current) => current.filter((item) => item.id !== scheme.id));
        setPagination((current) => ({ ...current, total: Math.max(0, current.total - 1) }));
      } else {
        setSchemes((current) =>
          current.map((item) =>
            item.id === scheme.id ? { ...item, isFavorite: !item.isFavorite } : item,
          ),
        );
      }
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("schemesPage.favoriteError")), { type: "error" });
    }
  };

  const currentDate = new Date();
  const getVerificationState = (value) => {
    const verifiedAt = new Date(value);
    const isOverdue = currentDate - verifiedAt > 365 * 24 * 60 * 60 * 1000;
    return {
      text: `${t("schemesPage.lastVerified")}: ${dateFormatter.format(verifiedAt)}`,
      isOverdue,
    };
  };

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-forest-900 sm:text-3xl">
            {t("pages.schemes")}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{t("schemesPage.description")}</p>
        </div>
        {canManage && view === "all" && (
          <Button onClick={openCreateModal}>
            <Plus size={18} aria-hidden="true" />
            {t("schemesPage.addScheme")}
          </Button>
        )}
      </header>

      <div className="flex flex-wrap gap-2" role="group" aria-label={t("pages.schemes")}>
        {[
          { key: "guide", icon: BookOpenCheck, label: t("schemesGuide.viewGuide") },
          { key: "all", icon: LayoutList, label: t("schemesGuide.viewAll") },
        ].map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={view === key}
            onClick={() => setSearchParams(key === "guide" ? {} : { view: key }, { replace: true })}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${view === key ? "bg-forest-700 text-white" : "border border-slate-200 bg-white text-slate-700 hover:bg-forest-50"}`}
          >
            <Icon size={17} aria-hidden="true" />{label}
          </button>
        ))}
      </div>

      {view === "guide" ? <GovernmentSchemesPanel /> : (<>
      <Card>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_16rem_auto] md:items-end">
          <div className="relative">
            <Search size={18} className="absolute left-3 top-10 text-slate-400" aria-hidden="true" />
            <Input
              label={t("schemesPage.search")}
              placeholder={t("schemesPage.searchPlaceholder")}
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
              maxLength={100}
              className="pl-10"
              aria-label={t("schemesPage.search")}
            />
          </div>
          <Select
            label={t("schemesPage.category")}
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
          >
            <option value="">{t("schemesPage.allCategories")}</option>
            {categoryKeys.map((item) => (
              <option key={item} value={item}>
                {t(`schemesPage.categories.${item}`)}
              </option>
            ))}
          </Select>
          <Button
            type="button"
            variant={favoritesOnly ? "primary" : "secondary"}
            aria-pressed={favoritesOnly}
            onClick={() => {
              setFavoritesOnly((value) => !value);
              setPage(1);
            }}
          >
            <Heart size={17} fill={favoritesOnly ? "currentColor" : "none"} aria-hidden="true" />
            {t("schemesPage.saved")}
          </Button>
        </div>
      </Card>

      {error && (
        <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
          {error}
        </p>
      )}
      {loading ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-72 rounded-3xl" />)}
        </div>
      ) : schemes.length === 0 ? (
        <Card>
          <EmptyState title={t("schemesPage.noResults")} />
        </Card>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {schemes.map((scheme) => {
            const verification = getVerificationState(scheme.lastVerifiedAt);
            const schemeId = scheme.id || scheme._id;
            return (
              <Card key={schemeId} className="flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    <Badge>{t(`schemesPage.categories.${scheme.category}`)}</Badge>
                    <Badge variant="blue">{t(`schemesPage.${scheme.scope === "central" ? "central" : "andhraPradesh"}`)}</Badge>
                    {scheme.isSampleData && <Badge variant="amber">{t("dashboardPage.sampleData")}</Badge>}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(scheme)}
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-rose-700 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500"
                    aria-label={t(scheme.isFavorite ? "schemesPage.unfavorite" : "schemesPage.favorite")}
                    aria-pressed={scheme.isFavorite}
                  >
                    <Heart size={20} fill={scheme.isFavorite ? "currentColor" : "none"} aria-hidden="true" />
                  </button>
                </div>
                <h2 className="mt-3 text-xl font-bold text-forest-900">{scheme.name}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-700">{scheme.summary}</p>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <SchemeDetails
                    title={t("schemesPage.eligibility")}
                    value={scheme.eligibility}
                    t={t}
                  />
                  <SchemeDetails
                    title={t("schemesPage.benefits")}
                    value={scheme.benefits}
                    t={t}
                  />
                </div>
                {scheme.requiredDocuments?.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-sm font-bold text-slate-800">{t("schemesPage.documents")}</h3>
                    <ul className="mt-1 list-inside list-disc space-y-1 text-sm text-slate-700">
                      {scheme.requiredDocuments.map((item, index) => <li key={`${schemeId}-doc-${index}`}>{item}</li>)}
                    </ul>
                  </div>
                )}
                {scheme.applicationProcedure?.length > 0 && (
                  <div className="mt-4">
                    <h3 className="text-sm font-bold text-slate-800">{t("schemesPage.procedure")}</h3>
                    <ol className="mt-1 list-inside list-decimal space-y-1 text-sm text-slate-700">
                      {scheme.applicationProcedure.map((item, index) => <li key={`${schemeId}-step-${index}`}>{item}</li>)}
                    </ol>
                  </div>
                )}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <div className="flex flex-wrap gap-2">
                    <Badge variant={verification.isOverdue ? "amber" : "gray"}>
                      {verification.text}
                    </Badge>
                    {verification.isOverdue && (
                      <Badge variant="amber">{t("schemesPage.verificationOverdue")}</Badge>
                    )}
                    {canManage && scheme.status !== "published" && (
                      <Badge variant={scheme.status === "draft" ? "cream" : "gray"}>
                        {t(`schemesPage.${scheme.status}`)}
                      </Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={scheme.officialSourceUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-forest-800 underline-offset-4 hover:bg-forest-50 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
                    >
                      {t("schemesPage.officialSource")}
                      <ExternalLink size={16} aria-hidden="true" />
                    </a>
                    {canManage && (
                      <>
                        <Button size="sm" variant="secondary" onClick={() => openEditModal(scheme)}>
                          {t("schemesPage.editScheme")}
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => archiveScheme(scheme)}>
                          {t("schemesPage.archive")}
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {pageCount > 1 && (
        <nav className="flex items-center justify-center gap-3" aria-label={t("schemesPage.pagination")}>
          <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
            <ChevronLeft size={16} aria-hidden="true" />
            {t("schemesPage.previous")}
          </Button>
          <span className="text-sm font-medium text-slate-700">
            {page} / {pageCount}
          </span>
          <Button variant="secondary" size="sm" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)}>
            {t("schemesPage.next")}
            <ChevronRight size={16} aria-hidden="true" />
          </Button>
        </nav>
      )}
      </>)}

      <Modal
        open={modalOpen}
        onClose={() => !saving && setModalOpen(false)}
        title={t(editingScheme ? "schemesPage.editScheme" : "schemesPage.addScheme")}
        description={t("schemesPage.adminDescription")}
        className="max-w-2xl"
      >
        <SchemeForm
          key={editingScheme?._id || editingScheme?.id || "new"}
          scheme={editingScheme}
          isDistrictAdmin={isDistrictAdmin}
          onSave={saveScheme}
          onCancel={() => setModalOpen(false)}
          saving={saving}
          t={t}
        />
      </Modal>
    </div>
  );
}

function SchemeDetails({ title, value, t }) {
  return (
    <div className="rounded-2xl bg-forest-50 p-3">
      <h3 className="text-sm font-bold text-forest-900">{title}</h3>
      <p className="mt-1 whitespace-pre-line text-sm leading-6 text-slate-700">
        {value || t("schemesPage.detailsNotRecorded")}
      </p>
    </div>
  );
}
