import { useCallback, useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Bell, Building2, Check, ChevronLeft, ChevronRight, ClipboardList, FolderKanban, HandHeart, LayoutDashboard, Shield, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuth } from "../context/AuthContext";
import { adminService } from "../services/adminService";
import { complaintService } from "../services/complaintService";
import { contentService } from "../services/contentService";
import { schemeService } from "../services/schemeService";
import { villageService } from "../services/villageService";
import { ROLES } from "../utils/roles";
import { getApiErrorMessage } from "../utils/apiError";
import { useToast } from "../components/ui/ToastProvider";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Input from "../components/ui/Input";
import Select from "../components/ui/Select";

const PAGE_SIZE = 10;
const COLORS = ["#147d54", "#e89b3c", "#5085c5", "#c76d60", "#8559aa", "#7b8b82"];
const statusOptions = ["submitted", "under_review", "in_progress", "resolved", "rejected"];
const statusUpdateOptions = ["under_review", "in_progress", "resolved", "rejected"];
const schemeCategories = ["agriculture", "education", "energy", "finance", "health", "livelihood", "rural-development", "social-security", "water-sanitation", "other"];
const resources = {
  announcements: { title: "announcements", icon: Bell, columns: [["title", "Title"], ["status", "Status"], ["lastVerifiedAt", "Verified"]], fields: [["title", "Title", "text"], ["body", "Message", "textarea"], ["officialSourceUrl", "Official source URL", "url"], ["lastVerifiedAt", "Last verified", "date"], ["status", "Status", "select", ["published", "draft", "archived"]], ["audience", "Audience", "select", ["everyone", "citizens", "farmers", "staff"]]] },
  projects: { title: "projects", icon: FolderKanban, columns: [["name", "Project"], ["category", "Category"], ["status", "Status"], ["targetDate", "Target date"]], fields: [["name", "Name", "text"], ["description", "Description", "textarea"], ["category", "Category", "text"], ["status", "Status", "select", ["planned", "in_progress", "completed", "on_hold"]], ["startDate", "Start date", "date"], ["targetDate", "Target date", "date"], ["budgetAmount", "Budget (₹)", "number"]] },
};

function Field({ field, value, onChange, t }) {
  const [name, label, type, options] = field;
  const fieldLabel = t(`adminPage.fields.${name}`, { defaultValue: label });
  if (type === "select") return <Select label={fieldLabel} value={value ?? ""} onChange={(e) => onChange(name, e.target.value)}><option value="">{t("adminPage.select")}</option>{options.map((option) => typeof option === "string" ? <option key={option}>{option.replaceAll("_", " ")}</option> : <option key={option.value} value={option.value}>{option.label}</option>)}</Select>;
  if (type === "textarea") return <label className="grid gap-1.5 text-sm font-semibold text-slate-800">{fieldLabel}<textarea className="field-control min-h-24" value={value ?? ""} onChange={(e) => onChange(name, e.target.value)} required /></label>;
  return <Input label={fieldLabel} type={type} value={value ?? ""} onChange={(e) => onChange(name, e.target.value)} required={!["startDate", "targetDate", "budgetAmount", "pincode", "contactPhone", "population", "households", "officialSourceUrl", "lastVerifiedAt"].includes(name)} />;
}

function DataTable({ columns, rows, renderActions, t }) {
  return <div className="overflow-x-auto rounded-2xl border border-slate-200"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-forest-50 text-xs uppercase tracking-wide text-forest-900"><tr>{columns.map(([key, label]) => <th key={key} className="px-4 py-3 font-bold">{t(`adminPage.columns.${key}`, { defaultValue: label })}</th>)}{renderActions && <th className="px-4 py-3">{t("adminPage.actions")}</th>}</tr></thead><tbody className="divide-y divide-slate-100 bg-white">{rows.length ? rows.map((row, index) => <tr key={row.id || row._id || index} className="hover:bg-cream-50">{columns.map(([key]) => <td key={key} className="max-w-64 truncate px-4 py-3 text-slate-700">{key === "isActive" ? (row[key] ? t("common.active", "Active") : t("common.inactive", "Inactive")) : key === "roles" ? (row[key] || []).join(", ") : row[key]?.name || (row[key] ? String(row[key]).slice(0, 10) : "—")}</td>)}{renderActions && <td className="px-4 py-3">{renderActions(row)}</td>}</tr>) : <tr><td colSpan={columns.length + (renderActions ? 1 : 0)} className="px-4 py-10 text-center text-slate-500">{t("adminPage.noRecords")}</td></tr>}</tbody></table></div>;
}

export default function AdminPage() {
  const { user } = useAuth(); const { notify } = useToast(); const { t } = useTranslation();
  const isDistrict = user?.roles?.includes(ROLES.DISTRICT_ADMIN);
  const isVillageAdmin = user?.roles?.some((role) => [ROLES.VILLAGE_ADMIN, ROLES.DISTRICT_ADMIN].includes(role));
  const [section, setSection] = useState("overview"); const [page, setPage] = useState(1); const [searchInput, setSearchInput] = useState(""); const [search, setSearch] = useState(""); const [status, setStatus] = useState(""); const [category, setCategory] = useState(""); const [role, setRole] = useState(""); const [selectedVillage, setSelectedVillage] = useState("");
  const [data, setData] = useState([]); const [pagination, setPagination] = useState({ total: 0 }); const [stats, setStats] = useState(null); const [villages, setVillages] = useState([]); const [assignees, setAssignees] = useState([]); const [assigneesByVillage, setAssigneesByVillage] = useState({}); const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [editing, setEditing] = useState(null); const [form, setForm] = useState({}); const [saving, setSaving] = useState(false);
  const villageId = user?.villageId?.toString?.() || user?.villageId || selectedVillage;
  const tabs = useMemo(() => [
    ["overview", "overview", LayoutDashboard], ["citizens", "citizens", Users], ["complaints", "complaints", ClipboardList],
    ...(isVillageAdmin ? [["village", "village", Building2], ["schemes", "schemes", HandHeart], ["announcements", "announcements", Bell], ["projects", "projects", FolderKanban]] : []),
    ...(!isVillageAdmin ? [["announcements", "announcements", Bell], ["projects", "projects", FolderKanban]] : []),
    ...(isDistrict ? [["users", "users", Shield]] : []),
  ], [isDistrict, isVillageAdmin]);

  useEffect(() => { const timer = setTimeout(() => { setSearch(searchInput.trim()); setPage(1); }, 250); return () => clearTimeout(timer); }, [searchInput]);
  useEffect(() => { setPage(1); setStatus(""); setCategory(""); setRole(""); setSearchInput(""); setSearch(""); }, [section]);
  useEffect(() => {
    let active = true;
    villageService.list()
      .then((result) => { if (active) setVillages(result); })
      .catch((requestError) => { if (active) notify(getApiErrorMessage(requestError, t("adminPage.villageLoadError")), { type: "error" }); });
    return () => { active = false; };
  }, [notify, t]);
  useEffect(() => {
    if (!villageId) return;
    adminService.assignees(villageId).then(setAssignees).catch((requestError) => notify(getApiErrorMessage(requestError, t("adminPage.assigneesLoadError")), { type: "error" }));
  }, [notify, t, villageId]);
  useEffect(() => {
    if (section !== "complaints" || !isDistrict) return;
    const ids = [...new Set(data.map((item) => item.villageId?._id?.toString?.() || item.villageId?.toString?.() || item.villageId).filter(Boolean))].filter((id) => !assigneesByVillage[id]);
    if (!ids.length) return;
    Promise.all(ids.map(async (id) => [id, await adminService.assignees(id)])).then((pairs) => setAssigneesByVillage((current) => ({ ...current, ...Object.fromEntries(pairs) }))).catch((requestError) => notify(getApiErrorMessage(requestError, t("adminPage.assigneesLoadError")), { type: "error" }));
  }, [data, section, isDistrict, assigneesByVillage, notify, t]);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      if (section === "overview") { setStats(await adminService.statistics(villageId)); setData([]); }
      else if (section === "village") { const result = await adminService.villages({ page, limit: PAGE_SIZE, search: search || undefined, status: status || undefined, villageId: villageId || undefined }); setData(result.villages); setPagination(result.pagination); }
      else {
        let result;
        const filters = { page, limit: PAGE_SIZE, search: search || undefined, status: status || undefined, category: ["complaints", "schemes", "projects"].includes(section) ? category || undefined : undefined, villageId: villageId || undefined };
        if (section === "citizens") result = await adminService.citizens(filters);
        else if (section === "users") result = await adminService.users({ ...filters, role: role || undefined });
        else if (section === "complaints") result = await complaintService.list(filters);
        else if (section === "schemes") result = await schemeService.list(filters);
        else if (resources[section]) result = await contentService.list(section, { ...filters, audience: section === "announcements" ? category || undefined : undefined });
        const key = { citizens: "citizens", users: "users", complaints: "complaints", schemes: "schemes" }[section] || "items";
        setData(result?.[key] || []); setPagination(result?.pagination || { total: 0 });
      }
    } catch (requestError) { setData([]); setError(getApiErrorMessage(requestError, t("adminPage.loadError"))); }
    finally { setLoading(false); }
  }, [section, villageId, page, search, status, category, role, t]);
  useEffect(() => { load(); }, [load]);

  const pageCount = Math.max(1, Math.ceil((pagination.total || 0) / PAGE_SIZE));
  const startCreate = () => { setEditing({ type: "create" }); setForm(section === "schemes" ? { category: "other", scope: "central", status: "draft" } : section === "announcements" ? { audience: "everyone", status: "published" } : section === "projects" ? { status: "planned", category: "community" } : {}); };
  const startEdit = (row) => { setEditing({ type: "edit", row }); setForm({ ...row, startDate: row.startDate?.slice?.(0, 10) || "", targetDate: row.targetDate?.slice?.(0, 10) || "", publishedAt: row.publishedAt?.slice?.(0, 10) || "", lastVerifiedAt: row.lastVerifiedAt?.slice?.(0, 10) || "" }); };
  const setValue = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const saveForm = async (event) => {
    event.preventDefault(); setSaving(true);
    try {
      if (section === "village") {
        const fields = ["name", "district", "mandal", "state", "pincode", "description", "contactPhone", "population", "households", "latitude", "longitude"];
        await adminService.updateVillage(editing.row.id, Object.fromEntries(fields.filter((field) => form[field] !== undefined).map((field) => [field, form[field] === "" ? null : form[field]])));
      }
      else if (section === "schemes") editing.type === "create" ? await schemeService.create({ ...form, lastVerifiedAt: form.lastVerifiedAt }) : await schemeService.update(editing.row._id, form);
      else editing.type === "create" ? await contentService.create(section, form) : await contentService.update(section, editing.row._id, form);
      notify(t("adminPage.saved"), { type: "success" }); setEditing(null); await load();
    } catch (requestError) { notify(getApiErrorMessage(requestError, t("adminPage.saveError")), { type: "error" }); }
    finally { setSaving(false); }
  };
  const updateCitizen = async (row) => { try { await adminService.updateCitizenStatus(row.id, !row.isActive); await load(); } catch (e) { notify(getApiErrorMessage(e, t("adminPage.updateCitizenError")), { type: "error" }); } };
  const updateUser = async (row, changes) => { try { await adminService.updateUser(row.id, changes); await load(); } catch (e) { notify(getApiErrorMessage(e, t("adminPage.updateUserError")), { type: "error" }); } };
  const updateComplaint = async (row, changes) => { try { const updated = changes.assignedTo !== undefined ? await complaintService.assign(row._id, changes.assignedTo) : await complaintService.updateStatus(row._id, changes); notify(t("adminPage.complaintUpdated"), { type: "success" }); setData((rows) => rows.map((item) => item._id === updated._id ? updated : item)); } catch (e) { notify(getApiErrorMessage(e, t("adminPage.updateComplaintError")), { type: "error" }); } };
  const archive = async (row) => { try { if (section === "schemes") await schemeService.archive(row._id); else await contentService.archive(section, row._id); await load(); } catch (e) { notify(getApiErrorMessage(e, t("adminPage.archiveError")), { type: "error" }); } };

  const filterStatusOptions = section === "complaints" ? statusOptions
    : ["citizens", "users"].includes(section) ? ["active", "inactive"]
      : section === "projects" ? ["planned", "in_progress", "completed", "on_hold"]
        : ["published", "draft", "archived"];
  const commonFilters = <div className="grid gap-3 sm:grid-cols-[minmax(12rem,1fr)_12rem]">
    <Input label={t("adminPage.search")} placeholder={t("adminPage.searchPlaceholder")} value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
    <Select label={t("adminPage.status")} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">{t("adminPage.allStatuses")}</option>{filterStatusOptions.map((item) => <option key={item} value={item}>{item.replaceAll("_", " ")}</option>)}</Select>
    {["complaints", "schemes", "projects"].includes(section) && <Select label={t("adminPage.category")} value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}><option value="">{t("adminPage.allCategories")}</option>{(section === "complaints" ? ["roads", "water", "sanitation", "electricity", "education", "health", "other"] : section === "schemes" ? schemeCategories : ["water", "roads", "sanitation", "education", "health", "community", "other"]).map((item) => <option key={item} value={item}>{item.replaceAll("-", " ").replaceAll("_", " ")}</option>)}</Select>}
    {section === "announcements" && <Select label={t("adminPage.audience")} value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }}><option value="">{t("adminPage.allAudiences")}</option>{["everyone", "citizens", "farmers", "staff"].map((item) => <option key={item} value={item}>{item}</option>)}</Select>}
  </div>;
  const rowColumns = section === "citizens" ? [["name", "Citizen"], ["email", "Email"], ["phone", "Phone"], ["villageName", "Village"], ["isActive", "Status"]]
    : section === "users" ? [["name", "User"], ["email", "Email"], ["roles", "Roles"], ["villageName", "Village"], ["isActive", "Status"]]
    : section === "complaints" ? [["ticketNumber", "Ticket"], ["title", "Complaint"], ["category", "Category"], ["status", "Status"], ["createdBy", "Citizen"]]
    : section === "schemes" ? [["name", "Scheme"], ["category", "Category"], ["scope", "Scope"], ["status", "Status"]]
    : resources[section]?.columns || [];
  const editorFields = section === "village"
    ? [["name","Village name","text"],["district","District","text"],["mandal","Mandal","text"],["state","State","text"],["pincode","Pincode","text"],["contactPhone","Contact phone","tel"],["population","Population","number"],["households","Households","number"],["description","Description","textarea"]]
    : section === "schemes"
      ? [["name","Name","text"],["summary","Summary","textarea"],["eligibility","Eligibility","textarea"],["benefits","Benefits","textarea"],["category","Category","select",schemeCategories],["scope","Scope","select",["central","andhra-pradesh"]],["officialSourceUrl","Official HTTPS source URL","url"],["lastVerifiedAt","Last verified","date"],["status","Status","select",["published","draft","archived"]]]
      : [...(resources[section]?.fields || [])];
  if (isDistrict && editing?.type === "create" && section !== "village") editorFields.push(["villageId", "Village", "select", villages.map((village) => ({ value: village.id, label: village.name }))]);

  const renderActions = (row) => {
    if (section === "citizens") {
      return isVillageAdmin
        ? <Button size="sm" variant={row.isActive ? "danger" : "secondary"} onClick={() => updateCitizen(row)}>{row.isActive ? t("adminPage.deactivate") : t("adminPage.activate")}</Button>
        : <span>{row.isActive ? t("common.active", { defaultValue: "Active" }) : t("common.inactive", { defaultValue: "Inactive" })}</span>;
    }
    if (section === "users") return <div className="flex flex-wrap gap-2">
      <Select aria-label={t("adminPage.changeRole", { defaultValue: "Change role" })} value={row.roles[0] || ROLES.CITIZEN} onChange={(e) => updateUser(row, { roles: [e.target.value] })}>{Object.values(ROLES).map((item) => <option key={item}>{item}</option>)}</Select>
      <Select aria-label={t("adminPage.assignVillage", { defaultValue: "Assign village" })} value={row.villageId?._id || row.villageId?.id || row.villageId || ""} onChange={(e) => updateUser(row, { villageId: e.target.value || null })}><option value="">{t("adminPage.noVillage")}</option>{villages.map((village) => <option key={village.id} value={village.id}>{village.name}</option>)}</Select>
      <Button size="sm" variant="secondary" onClick={() => updateUser(row, { isActive: !row.isActive })}>{row.isActive ? t("adminPage.disable") : t("adminPage.enable")}</Button>
    </div>;
    if (section === "complaints") return <div className="flex min-w-56 flex-col gap-2">
      <Select aria-label={t("adminPage.assignComplaint", { defaultValue: "Assign complaint" })} value={row.assignedTo?._id || row.assignedTo || ""} onChange={(e) => updateComplaint(row, { assignedTo: e.target.value || null })}><option value="">{t("adminPage.unassigned")}</option>{(assigneesByVillage[row.villageId?._id?.toString?.() || row.villageId?.toString?.() || row.villageId] || assignees).map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</Select>
      <div className="flex gap-2"><Select aria-label={t("adminPage.complaintStatus", { defaultValue: "Complaint status" })} value={statusUpdateOptions.includes(row.status) ? row.status : "under_review"} onChange={(e) => updateComplaint(row, { status: e.target.value, statusNote: t("adminPage.ticketStatusNote", { status: e.target.value.replaceAll("_", " ") }) })}>{statusUpdateOptions.map((item) => <option key={item}>{item.replaceAll("_", " ")}</option>)}</Select>{row.status !== "resolved" && <Button size="sm" onClick={() => updateComplaint(row, { status: "resolved", statusNote: t("adminPage.complaintResolvedNote") })}><Check size={15}/>{t("adminPage.resolve")}</Button>}</div>
    </div>;
    if (section === "village") return <Button size="sm" variant="secondary" onClick={() => startEdit(row)}>{t("adminPage.editInfo")}</Button>;
    if (["schemes", "announcements", "projects"].includes(section)) return <div className="flex gap-2"><Button size="sm" variant="secondary" onClick={() => startEdit(row)}>{t("adminPage.edit")}</Button><Button size="sm" variant="danger" onClick={() => archive(row)}>{t("adminPage.archive")}</Button></div>;
    return null;
  };

  return <div className="w-full space-y-6">
    <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between"><div><p className="text-sm font-bold uppercase tracking-wider text-forest-700">{t("adminPage.eyebrow")}</p><h1 className="mt-1 text-3xl font-bold tracking-tight text-forest-900">{t("adminPage.title")}</h1><p className="mt-2 text-sm text-slate-600">{t("adminPage.description")}</p></div><span className="w-fit rounded-full bg-forest-50 px-3 py-1.5 text-sm font-semibold text-forest-800">{user?.roles?.join(" · ")}</span></header>
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label={t("adminPage.title")}>{tabs.map(([key, labelKey, Icon]) => <button key={key} role="tab" aria-selected={section === key} onClick={() => setSection(key)} className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${section === key ? "bg-forest-700 text-white" : "border border-slate-200 bg-white text-slate-700 hover:bg-forest-50"}`}><Icon size={17}/>{t(`adminPage.tabs.${labelKey}`)}</button>)}</div>
      {isDistrict && villages.length > 0 && <div className="w-full sm:max-w-xs"><Select label={t("adminPage.villageScope")} value={selectedVillage} onChange={(e) => { setSelectedVillage(e.target.value); setPage(1); }}><option value="">{t("adminPage.allVillages")}</option>{villages.map((village) => <option key={village.id} value={village.id}>{village.name}</option>)}</Select></div>}
    </div>
    {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
    {section === "overview" ? <>
      {loading || !stats ? <Card>{t("adminPage.loadingStatistics")}</Card> : <>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[["citizens", stats.summary.totalCitizens, Users], ["pendingComplaints", stats.summary.pendingComplaints, ClipboardList], ["activeSchemes", stats.summary.activeSchemes, HandHeart], ["totalProjects", stats.summary.totalProjects, FolderKanban]].map(([labelKey, value, Icon]) => <Card key={labelKey}><div className="flex items-center justify-between"><span className="text-sm font-semibold text-slate-600">{t(`adminPage.stats.${labelKey}`)}</span><span className="rounded-xl bg-forest-50 p-2.5 text-forest-700"><Icon size={19}/></span></div><p className="mt-3 text-3xl font-bold text-forest-900">{value}</p></Card>)}</div>
        <div className="grid gap-5 xl:grid-cols-2"><Card><h2 className="font-bold text-forest-900">{t("adminPage.charts.complaintsByStatus")}</h2><div className="mt-3 h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={stats.charts.complaintsByStatus}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="status" tick={{fontSize: 11}}/><YAxis allowDecimals={false}/><Tooltip/><Bar dataKey="count" fill="#147d54" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></Card><Card><h2 className="font-bold text-forest-900">{t("adminPage.charts.usersByRole")}</h2><div className="mt-3 h-72"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={stats.charts.usersByRole} dataKey="count" nameKey="role" outerRadius={100} label>{stats.charts.usersByRole.map((entry, index) => <Cell key={entry.role} fill={COLORS[index % COLORS.length]}/>)}</Pie><Tooltip/><Legend/></PieChart></ResponsiveContainer></div></Card><Card className="xl:col-span-2"><h2 className="font-bold text-forest-900">{t("adminPage.charts.complaintTrend")}</h2><div className="mt-3 h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={stats.charts.complaintTrend}><CartesianGrid strokeDasharray="3 3"/><XAxis dataKey="month"/><YAxis allowDecimals={false}/><Tooltip/><Legend/><Bar dataKey="submitted" name={t("adminPage.charts.submitted")} fill="#5085c5"/><Bar dataKey="resolved" name={t("adminPage.charts.resolved")} fill="#147d54"/></BarChart></ResponsiveContainer></div></Card></div>
      </>}</> : <Card>
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between"><div><h2 className="text-xl font-bold text-forest-900">{t(`adminPage.tabs.${section}`)}</h2><p className="mt-1 text-sm text-slate-600">{t("adminPage.records", { count: pagination.total || 0 })}</p></div><div className="flex flex-col gap-3 sm:flex-row sm:items-end">{section === "village" ? <div className="grid gap-3 sm:grid-cols-2"><Input label={t("adminPage.searchVillages")} placeholder={t("adminPage.villageSearchPlaceholder")} value={searchInput} onChange={(e) => setSearchInput(e.target.value)} /><Select label={t("adminPage.status")} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">{t("adminPage.allVillages")}</option><option value="active">{t("common.active", { defaultValue: "Active" })}</option><option value="inactive">{t("common.inactive", { defaultValue: "Inactive" })}</option></Select></div> : commonFilters}{section === "users" && <Select label={t("adminPage.role")} value={role} onChange={(e) => {setRole(e.target.value);setPage(1)}}><option value="">{t("adminPage.allRoles")}</option>{Object.values(ROLES).map((item)=><option key={item}>{item}</option>)}</Select>}{["announcements", "projects", "schemes"].includes(section) && <Button onClick={startCreate}>{t("adminPage.addNew")}</Button>}</div></div>
      {loading ? <div className="py-12 text-center text-slate-500">{t("adminPage.loading")}</div> : <DataTable t={t} columns={section === "village" ? [["name", "Village"], ["district", "District"], ["mandal", "Mandal"], ["population", "Population"], ["contactPhone", "Phone"]] : rowColumns} rows={data} renderActions={renderActions} />}
      {pageCount > 1 && <div className="mt-5 flex items-center justify-center gap-3"><Button size="sm" variant="secondary" disabled={page <= 1} onClick={() => setPage((v) => v - 1)}><ChevronLeft size={16}/>{t("adminPage.previous")}</Button><span className="text-sm font-medium">{t("adminPage.pageOf", { page, count: pageCount })}</span><Button size="sm" variant="secondary" disabled={page >= pageCount} onClick={() => setPage((v) => v + 1)}>{t("adminPage.next")}<ChevronRight size={16}/></Button></div>}
    </Card>}
    {editing && <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-slate-950/50 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setEditing(null); }}><form onSubmit={saveForm} className="my-auto max-h-[90vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"><div className="flex items-center justify-between"><h2 className="text-xl font-bold text-forest-900">{section === "village" ? t("adminPage.editVillageTitle") : t(editing.type === "create" ? "adminPage.createTitle" : "adminPage.editTitle", { section: t(`adminPage.tabs.${resources[section]?.title || "schemes"}`) })}</h2><button type="button" onClick={() => setEditing(null)} aria-label={t("adminPage.close")} className="rounded-lg px-3 py-1 text-xl text-slate-500">×</button></div>{editorFields.map((field) => <Field key={field[0]} field={field} value={form[field[0]]} onChange={setValue} t={t}/>)}<div className="flex justify-end gap-3"><Button type="button" variant="secondary" onClick={() => setEditing(null)}>{t("adminPage.cancel")}</Button><Button type="submit" isLoading={saving}>{t("adminPage.saveChanges")}</Button></div></form></div>}
  </div>;
}
