import { useEffect, useState } from "react";
import { Phone, ShieldAlert } from "lucide-react";
import { useTranslation } from "react-i18next";
import Badge from "../components/ui/Badge";
import Card from "../components/ui/Card";
import EmptyState from "../components/ui/EmptyState";
import Select from "../components/ui/Select";
import Skeleton from "../components/ui/Skeleton";
import { useAuth } from "../context/AuthContext";
import { emergencyService } from "../services/emergencyService";
import { villageService } from "../services/villageService";
import { getApiErrorMessage } from "../utils/apiError";
import { ROLES } from "../utils/roles";

const villageStorageKey = "gramagpt-village-id";

function CallContact({ contact, t }) {
  const telephoneNumber = contact.phone.replace(/[^\d+]/g, "");
  return (
    <a
      href={`tel:${telephoneNumber}`}
      className="flex min-h-16 items-center justify-between gap-4 rounded-2xl border border-forest-100 bg-white px-4 py-3 text-left shadow-sm transition hover:border-forest-300 hover:bg-forest-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
      aria-label={`${t("emergencyPage.call")} ${contact.phone}`}
    >
      <span className="flex min-w-0 items-center gap-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-forest-100 text-forest-800">
          <Phone size={20} aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block truncate font-semibold text-forest-900">
            {contact.name || t(`emergencyPage.contacts.${contact.labelKey}`)}
          </span>
          {contact.address && <span className="block truncate text-xs text-slate-600">{contact.address}</span>}
        </span>
      </span>
      <span className="flex shrink-0 items-center gap-2">
        <span className="text-lg font-bold tabular-nums text-forest-900">{contact.phone}</span>
        {contact.isSampleData && <Badge variant="amber">{t("dashboardPage.sampleData")}</Badge>}
      </span>
    </a>
  );
}

export default function EmergencyPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const userVillageId = user?.villageId ? String(user.villageId) : "";
  const isDistrictAdmin = user?.roles?.includes(ROLES.DISTRICT_ADMIN);
  const [villages, setVillages] = useState([]);
  const [villageId, setVillageId] = useState(
    () => userVillageId || window.localStorage.getItem(villageStorageKey) || "",
  );
  const [contacts, setContacts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    villageService.list().then((items) => {
      if (!active) return;
      setVillages(items);
      if (!userVillageId) {
        const saved = window.localStorage.getItem(villageStorageKey);
        if (saved && items.some((village) => village.id === saved)) setVillageId(saved);
      }
    }).catch((requestError) => {
      if (active) setError(getApiErrorMessage(requestError, t("emergencyPage.loadError")));
    });
    return () => { active = false; };
  }, [userVillageId, t]);

  useEffect(() => {
    if (!villageId) {
      setContacts(null);
      setLoading(false);
      return undefined;
    }
    let active = true;
    setLoading(true);
    setError("");
    emergencyService.list(villageId).then((result) => {
      if (active) setContacts(result);
    }).catch((requestError) => {
      if (active) {
        setContacts(null);
        setError(getApiErrorMessage(requestError, t("emergencyPage.loadError")));
      }
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [villageId, t]);

  const changeVillage = (event) => {
    const value = event.target.value;
    setVillageId(value);
    if (value) window.localStorage.setItem(villageStorageKey, value);
  };

  return (
    <div className="w-full space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-forest-900 sm:text-3xl">
            <ShieldAlert className="text-red-700" aria-hidden="true" />
            {t("pages.emergency")}
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{t("emergencyPage.description")}</p>
        </div>
        {(isDistrictAdmin || !userVillageId) && (
          <div className="w-full sm:max-w-xs">
            <Select label={t("emergencyPage.village")} value={villageId} onChange={changeVillage}>
              {isDistrictAdmin && <option value="">{t("emergencyPage.selectVillage")}</option>}
              {villages.map((village) => <option key={village.id} value={village.id}>{village.name}</option>)}
            </Select>
          </div>
        )}
      </header>

      {error && <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}
      {!villageId && <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">{t("emergencyPage.selectVillageHint")}</p>}
      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2">{[0, 1, 2, 3].map((item) => <Skeleton key={item} className="h-20 rounded-2xl" />)}</div>
      ) : contacts ? (
        <>
          <Card>
            <h2 className="text-lg font-bold text-forest-900">{t("emergencyPage.nationalTitle")}</h2>
            <p className="mt-1 text-sm text-slate-600">{t("emergencyPage.nationalDescription")}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {contacts.nationalContacts.map((contact) => <CallContact key={contact.id} contact={contact} t={t} />)}
            </div>
          </Card>
          <Card>
            <h2 className="text-lg font-bold text-forest-900">{t("emergencyPage.localTitle")}</h2>
            <p className="mt-1 text-sm text-slate-600">
              {contacts.village.name}
              {contacts.village.isSampleData && <Badge variant="amber" className="ml-2">{t("dashboardPage.sampleData")}</Badge>}
            </p>
            {contacts.localContacts.length ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {contacts.localContacts.map((contact) => <CallContact key={contact.id} contact={contact} t={t} />)}
              </div>
            ) : (
              <div className="mt-4">
                <EmptyState title={t("emergencyPage.noLocalContacts")} description={t("emergencyPage.noLocalContactsHint")} />
              </div>
            )}
          </Card>
          <p className="text-xs leading-5 text-slate-500">{t("emergencyPage.safetyNote")}</p>
        </>
      ) : null}
    </div>
  );
}
