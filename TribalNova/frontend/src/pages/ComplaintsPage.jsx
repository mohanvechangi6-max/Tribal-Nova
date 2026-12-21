import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ClipboardList, ImagePlus, MapPin, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";
import Skeleton from "../components/ui/Skeleton";
import { useToast } from "../components/ui/ToastProvider";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../context/SocketContext";
import { complaintImageUrl, complaintService } from "../services/complaintService";
import { villageService } from "../services/villageService";
import { getApiErrorMessage } from "../utils/apiError";
import { ROLES } from "../utils/roles";

const categoryKeys = ["roads", "water", "sanitation", "electricity", "education", "health", "other"];
const statusFilterKeys = [
  "submitted",
  "under_review",
  "in_review",
  "in_progress",
  "assigned",
  "resolved",
  "rejected",
];
const statusUpdateKeys = ["under_review", "in_progress", "resolved", "rejected"];
const pageSize = 12;

function isStaff(user) {
  return user?.roles?.some((role) =>
    [ROLES.VILLAGE_SECRETARY, ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN].includes(role),
  );
}

function complaintStatusKey(status) {
  if (status === "in_review") return "in_review";
  if (status === "assigned") return "assigned";
  return status;
}

function ComplaintStatusForm({ complaint, onUpdate, t }) {
  const [status, setStatus] = useState(
    () => statusUpdateKeys.find((item) => item !== complaint.status) || "under_review",
  );
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const updated = await onUpdate(complaint, { status, statusNote: note.trim() });
      if (updated) setNote("");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-[12rem_minmax(0,1fr)_auto]" onSubmit={submit}>
      <Select label={t("complaintsPage.status")} value={status} onChange={(event) => setStatus(event.target.value)}>
        {statusUpdateKeys.filter((item) => item !== complaint.status).map((item) => (
          <option key={item} value={item}>{t(`complaintsPage.statuses.${item}`)}</option>
        ))}
      </Select>
      <Input
        label={t("complaintsPage.statusNote")}
        placeholder={t("complaintsPage.statusNotePlaceholder")}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        maxLength={1000}
        required
      />
      <Button type="submit" className="self-end" isLoading={saving} disabled={!note.trim()}>
        {t("complaintsPage.updateStatus")}
      </Button>
    </form>
  );
}

export default function ComplaintsPage() {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const { socket } = useSocket();
  const { notify } = useToast();
  const imageInputRef = useRef(null);
  // Optional prefill, e.g. /complaints?category=water&title=... from the Government Services hub.
  const [searchParams] = useSearchParams();
  const assignedVillageId = user?.villageId ? String(user.villageId) : "";
  const canManage = isStaff(user);
  const [villages, setVillages] = useState([]);
  const [selectedVillageId, setSelectedVillageId] = useState(assignedVillageId);
  const [villageLoading, setVillageLoading] = useState(true);
  const [complaints, setComplaints] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [realtimeRefresh, setRealtimeRefresh] = useState(0);
  const [pagination, setPagination] = useState({ total: 0 });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [image, setImage] = useState(null);
  const [lastSubmittedTicket, setLastSubmittedTicket] = useState("");
  const [form, setForm] = useState(() => {
    const category = searchParams.get("category");
    return {
      title: (searchParams.get("title") || "").slice(0, 160),
      description: "",
      category: categoryKeys.includes(category) ? category : "other",
      locationDescription: "",
    };
  });

  useEffect(() => {
    let active = true;
    villageService
      .list()
      .then((availableVillages) => {
        if (!active) return;
        setVillages(availableVillages);
        if (!assignedVillageId) {
          const savedVillage = window.localStorage.getItem("gramagpt-village-id");
          if (savedVillage && availableVillages.some((village) => village.id === savedVillage)) {
            setSelectedVillageId(savedVillage);
          }
        }
      })
      .catch((requestError) => {
        if (active) setError(getApiErrorMessage(requestError, t("complaintsPage.loadError")));
      })
      .finally(() => {
        if (active) setVillageLoading(false);
      });
    return () => {
      active = false;
    };
  }, [assignedVillageId, t]);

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
    complaintService
      .list({
        status: statusFilter || undefined,
        search: search || undefined,
        page,
        limit: pageSize,
      })
      .then((result) => {
        if (active) {
          setComplaints(result.complaints);
          setPagination(result.pagination);
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(getApiErrorMessage(requestError, t("complaintsPage.loadError")));
          setComplaints([]);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [realtimeRefresh, statusFilter, search, page, t]);

  useEffect(() => {
    if (!socket) return undefined;
    const handleStatusChange = (event) => {
      if (statusFilter && statusFilter !== event.status) {
        setRealtimeRefresh((value) => value + 1);
        return;
      }
      setComplaints((current) => current.map((complaint) => {
        if (complaint._id !== event.complaintId) return complaint;
        const alreadyAdded = complaint.statusHistory?.some((entry) =>
          entry.status === event.status &&
          new Date(entry.changedAt).getTime() === new Date(event.statusHistory.changedAt).getTime(),
        );
        return {
          ...complaint,
          status: event.status,
          updatedAt: event.updatedAt,
          statusHistory: alreadyAdded
            ? complaint.statusHistory
            : [...(complaint.statusHistory || []), event.statusHistory],
        };
      }));
    };
    socket.on("complaint:statusChanged", handleStatusChange);
    return () => socket.off("complaint:statusChanged", handleStatusChange);
  }, [socket, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(pagination.total / pageSize));
  const locale = i18n.resolvedLanguage || "te";
  const dateFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" }),
    [locale],
  );

  const updateForm = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleImageChange = (event) => {
    const selectedFile = event.target.files?.[0] || null;
    if (selectedFile && selectedFile.size > 5 * 1024 * 1024) {
      notify(t("complaintsPage.imageTooLarge"), { type: "error" });
      event.target.value = "";
      setImage(null);
      return;
    }
    if (selectedFile && !["image/jpeg", "image/png", "image/webp"].includes(selectedFile.type)) {
      notify(t("complaintsPage.invalidImage"), { type: "error" });
      event.target.value = "";
      setImage(null);
      return;
    }
    setImage(selectedFile);
  };

  const submitComplaint = async (event) => {
    event.preventDefault();
    if (!assignedVillageId && !selectedVillageId) {
      notify(t("complaintsPage.noVillage"), { type: "error" });
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const created = await complaintService.create({
        ...form,
        villageId: assignedVillageId ? undefined : selectedVillageId,
        image,
      });
      setLastSubmittedTicket(created.ticketNumber);
      setForm({ title: "", description: "", category: "other", locationDescription: "" });
      setImage(null);
      if (imageInputRef.current) imageInputRef.current.value = "";
      notify(t("complaintsPage.submitSuccess"), { type: "success" });
      setPage(1);
      setSearch("");
      setSearchDraft("");
      setStatusFilter("");
      if (page === 1 && !search && !statusFilter) {
        setComplaints((current) => [created, ...current].slice(0, pageSize));
        setPagination((current) => ({ ...current, total: current.total + 1 }));
      }
    } catch (requestError) {
      const message = getApiErrorMessage(requestError, t("complaintsPage.submitError"));
      setError(message);
      notify(message, { type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatus = async (complaint, values) => {
    try {
      const updated = await complaintService.updateStatus(complaint._id, values);
      setComplaints((current) =>
        current.map((item) => (item._id === updated._id ? updated : item)),
      );
      notify(t("complaintsPage.statusUpdated"), { type: "success" });
      return true;
    } catch (requestError) {
      notify(getApiErrorMessage(requestError, t("complaintsPage.statusError")), { type: "error" });
      return false;
    }
  };

  return (
    <div className="w-full space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-forest-900 sm:text-3xl">
          {t("pages.complaints")}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">{t("complaintsPage.description")}</p>
      </header>

      <Card>
        <h2 className="flex items-center gap-2 text-lg font-bold text-forest-900">
          <Send size={20} aria-hidden="true" />
          {t("complaintsPage.submitComplaint")}
        </h2>
        <p className="mt-1 text-sm text-slate-600">{t("complaintsPage.imageHelp")}</p>
        {lastSubmittedTicket && (
          <p className="mt-4 rounded-2xl border border-forest-200 bg-forest-50 px-4 py-3 text-sm text-forest-900" role="status">
            {t("complaintsPage.ticketNumber")}: <strong>{lastSubmittedTicket}</strong>
          </p>
        )}
        {error && (
          <p className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
            {error}
          </p>
        )}
        <form className="mt-5 grid gap-4 md:grid-cols-2" onSubmit={submitComplaint}>
          <Input
            label={t("complaintsPage.title")}
            name="title"
            value={form.title}
            onChange={updateForm}
            maxLength={160}
            required
          />
          <Select
            label={t("complaintsPage.category")}
            name="category"
            value={form.category}
            onChange={updateForm}
          >
            {categoryKeys.map((category) => (
              <option key={category} value={category}>
                {t(`complaintsPage.categories.${category}`)}
              </option>
            ))}
          </Select>
          {!assignedVillageId && (
            <Select
              label={t("complaintsPage.village")}
              value={selectedVillageId}
              onChange={(event) => setSelectedVillageId(event.target.value)}
              disabled={villageLoading || villages.length === 0}
              required
            >
              <option value="">{t("complaintsPage.selectVillage")}</option>
              {villages.map((village) => (
                <option key={village.id} value={village.id}>{village.name}</option>
              ))}
            </Select>
          )}
          {!assignedVillageId && !villageLoading && villages.length === 0 && (
            <p className="self-center text-sm text-amber-800">{t("complaintsPage.noVillages")}</p>
          )}
          <Input
            label={t("complaintsPage.location")}
            name="locationDescription"
            value={form.locationDescription}
            onChange={updateForm}
            maxLength={500}
            placeholder={t("complaintsPage.locationPlaceholder")}
          />
          <label className="grid gap-1.5 text-sm font-semibold text-slate-800 md:col-span-2">
            {t("complaintsPage.descriptionField")}
            <textarea
              name="description"
              value={form.description}
              onChange={updateForm}
              maxLength={5000}
              required
              rows={4}
              className="field-control min-h-28 resize-y"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-slate-800 md:col-span-2">
            <span className="flex items-center gap-2">
              <ImagePlus size={17} aria-hidden="true" />
              {t("complaintsPage.image")}
            </span>
            <input
              ref={imageInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="field-control file:mr-3 file:rounded-xl file:border-0 file:bg-forest-100 file:px-3 file:py-2 file:font-semibold file:text-forest-800"
            />
          </label>
          <div className="md:col-span-2">
            <Button type="submit" isLoading={submitting} disabled={!assignedVillageId && !selectedVillageId}>
              <Send size={17} aria-hidden="true" />
              {submitting ? t("complaintsPage.saving") : t("complaintsPage.submit")}
            </Button>
          </div>
        </form>
      </Card>

      <section className="space-y-4" aria-labelledby="complaint-list-heading">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 id="complaint-list-heading" className="text-xl font-bold text-forest-900">
              {canManage ? t("complaintsPage.management") : t("complaintsPage.myComplaints")}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {t(canManage ? "complaintsPage.staffListDescription" : "complaintsPage.listDescription")}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={t("complaintsPage.search")}
              placeholder={t("complaintsPage.searchPlaceholder")}
              value={searchDraft}
              onChange={(event) => setSearchDraft(event.target.value)}
              maxLength={100}
            />
            <Select
              label={t("complaintsPage.status")}
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="">{t("complaintsPage.allStatuses")}</option>
              {statusFilterKeys.map((status) => (
                <option key={status} value={status}>{t(`complaintsPage.statuses.${status}`)}</option>
              ))}
            </Select>
          </div>
        </div>

        {loading ? (
          <div className="grid gap-4">
            {[0, 1, 2].map((item) => <Skeleton key={item} className="h-52 rounded-3xl" />)}
          </div>
        ) : complaints.length === 0 ? (
          <Card>
            <EmptyState
              icon={ClipboardList}
              title={t("complaintsPage.noComplaints")}
              description={t("complaintsPage.listDescription")}
            />
          </Card>
        ) : (
          <div className="grid gap-4">
            {complaints.map((complaint) => (
              <Card key={complaint._id}>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={complaint.status === "resolved" ? "green" : complaint.status === "rejected" ? "red" : "blue"}>
                        {t(`complaintsPage.statuses.${complaintStatusKey(complaint.status)}`)}
                      </Badge>
                      <Badge variant="gray">{t(`complaintsPage.categories.${complaint.category}`)}</Badge>
                      {complaint.isSampleData && <Badge variant="amber">{t("complaintsPage.sampleData")}</Badge>}
                    </div>
                    <h3 className="mt-3 text-lg font-bold text-forest-900">{complaint.title}</h3>
                    <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">{complaint.description}</p>
                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-600">
                      <span>
                        {t("complaintsPage.ticketNumber")}: <strong className="text-slate-800">{complaint.ticketNumber}</strong>
                      </span>
                      <span>{dateFormatter.format(new Date(complaint.createdAt))}</span>
                      {complaint.locationDescription && (
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={15} aria-hidden="true" />
                          {complaint.locationDescription}
                        </span>
                      )}
                    </div>
                    {complaint.attachmentUrls?.map((imageUrl) => (
                      <a
                        key={imageUrl}
                        href={complaintImageUrl(imageUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-forest-800 underline"
                      >
                        <ImagePlus size={16} aria-hidden="true" />
                        {t("complaintsPage.viewImage")}
                      </a>
                    ))}
                  </div>
                </div>

                {complaint.statusHistory?.length > 0 && (
                  <details className="mt-4 border-t border-slate-100 pt-4">
                    <summary className="cursor-pointer rounded-lg py-1 text-sm font-semibold text-forest-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600">
                      {t("complaintsPage.statusHistory")} ({complaint.statusHistory.length})
                    </summary>
                    <ol className="mt-3 space-y-3">
                      {complaint.statusHistory.map((entry, index) => (
                        <li key={`${complaint._id}-history-${index}`} className="border-l-2 border-forest-200 pl-3">
                          <p className="text-sm font-semibold text-slate-800">
                            {t(`complaintsPage.statuses.${complaintStatusKey(entry.status)}`)}
                            {entry.changedBy?.name ? ` · ${entry.changedBy.name}` : ""}
                          </p>
                          {entry.note && <p className="mt-1 text-sm text-slate-700">{entry.note}</p>}
                          {entry.changedAt && (
                            <time className="mt-1 block text-xs text-slate-500">
                              {dateFormatter.format(new Date(entry.changedAt))}
                            </time>
                          )}
                        </li>
                      ))}
                    </ol>
                  </details>
                )}
                {canManage && (
                  <ComplaintStatusForm
                    key={`${complaint._id}-${complaint.updatedAt}`}
                    complaint={complaint}
                    onUpdate={updateStatus}
                    t={t}
                  />
                )}
              </Card>
            ))}
          </div>
        )}

        {pageCount > 1 && (
          <nav className="flex items-center justify-center gap-3" aria-label={t("complaintsPage.pagination")}>
            <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>
              <ChevronLeft size={16} aria-hidden="true" />
              {t("complaintsPage.previous")}
            </Button>
            <span className="text-sm font-medium text-slate-700">{page} / {pageCount}</span>
            <Button variant="secondary" size="sm" disabled={page >= pageCount} onClick={() => setPage((value) => value + 1)}>
              {t("complaintsPage.next")}
              <ChevronRight size={16} aria-hidden="true" />
            </Button>
          </nav>
        )}
      </section>
    </div>
  );
}
