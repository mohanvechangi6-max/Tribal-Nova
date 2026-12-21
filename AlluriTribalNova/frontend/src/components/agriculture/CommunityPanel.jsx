import { BadgeCheck, GraduationCap, MessagesSquare, Trophy, UserRoundPlus, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Skeleton from "../ui/Skeleton";
import { useToast } from "../ui/ToastProvider";
import { CROPS, FARMER_GROUPS, TRAINING } from "../../data/agricultureHub";
import { ALLURI_MANDALS } from "../../data/governmentSchemes";
import { agricultureService } from "../../services/agricultureService";
import { getApiErrorMessage } from "../../utils/apiError";
import { InfoTile, SectionTitle } from "./AgriShared";

const LAND_TYPES = ["own", "tenant", "podu", "other"];
const IRRIGATION_TYPES = ["rainfed", "borewell", "canal", "stream", "drip", "other"];

export default function CommunityPanel({ profile, onProfileSaved }) {
  const { t } = useTranslation();
  const { notify } = useToast();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (profile && !form) {
      setForm({
        mandal: profile.mandal || "",
        village: profile.village || "",
        landAcres: profile.landAcres ?? "",
        landType: profile.landType || "",
        irrigation: profile.irrigation || "",
        crops: profile.crops || [],
        farmerGroup: profile.farmerGroup || "",
      });
    }
  }, [profile, form]);

  const update = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const toggleCrop = (name) => setForm((current) => ({
    ...current,
    crops: current.crops.includes(name) ? current.crops.filter((crop) => crop !== name) : [...current.crops, name].slice(0, 15),
  }));

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const landAcres = String(form.landAcres).trim();
      const saved = await agricultureService.saveFarmerProfile({
        ...form,
        mandal: form.mandal.trim(),
        village: form.village.trim(),
        farmerGroup: form.farmerGroup.trim(),
        landAcres: landAcres === "" ? null : Number(landAcres),
      });
      onProfileSaved(saved);
      notify(t("agriHub.community.saved"), { type: "success" });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("agriHub.community.saveError")));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-emerald-200">
        <SectionTitle
          icon={UserRoundPlus}
          sub={t("agriHub.community.registerSub")}
          action={profile?.isRegistered ? <Badge variant="green"><BadgeCheck size={14} aria-hidden="true" /> {t("agriHub.community.registered")}</Badge> : null}
        >
          {t("agriHub.community.registerTitle")}
        </SectionTitle>
        {!form ? (
          <Skeleton className="mt-4 h-48 rounded-2xl" />
        ) : (
          <form className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3" onSubmit={save} noValidate>
            {error && <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 sm:col-span-2 lg:col-span-3" role="alert">{error}</p>}
            <Select label={t("agriHub.community.mandal")} value={form.mandal} onChange={update("mandal")}>
              <option value="">{t("agriHub.community.select")}</option>
              {ALLURI_MANDALS.map((name) => <option key={name} value={name}>{name}</option>)}
              {form.mandal && !ALLURI_MANDALS.includes(form.mandal) && <option value={form.mandal}>{form.mandal}</option>}
            </Select>
            <Input label={t("agriHub.community.village")} value={form.village} onChange={update("village")} maxLength={80} />
            <Input label={t("agriHub.community.landAcres")} inputMode="decimal" value={form.landAcres} onChange={update("landAcres")} maxLength={7} />
            <Select label={t("agriHub.community.landType")} value={form.landType} onChange={update("landType")}>
              <option value="">{t("agriHub.community.select")}</option>
              {LAND_TYPES.map((key) => <option key={key} value={key}>{t(`agriHub.community.landTypes.${key}`)}</option>)}
            </Select>
            <Select label={t("agriHub.community.irrigation")} value={form.irrigation} onChange={update("irrigation")}>
              <option value="">{t("agriHub.community.select")}</option>
              {IRRIGATION_TYPES.map((key) => <option key={key} value={key}>{t(`agriHub.community.irrigationTypes.${key}`)}</option>)}
            </Select>
            <Input label={t("agriHub.community.farmerGroup")} value={form.farmerGroup} onChange={update("farmerGroup")} maxLength={120} />
            <fieldset className="sm:col-span-2 lg:col-span-3">
              <legend className="text-sm font-semibold text-slate-800">{t("agriHub.community.crops")}</legend>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {CROPS.map((crop) => {
                  const active = form.crops.includes(crop.name);
                  return (
                    <label key={crop.key} className={`inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-3 text-sm font-semibold ${active ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-200 bg-white text-slate-700"}`}>
                      <input type="checkbox" className="sr-only" checked={active} onChange={() => toggleCrop(crop.name)} />
                      <span aria-hidden="true">{crop.emoji}</span>{crop.telugu}
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <div className="sm:col-span-2 lg:col-span-3">
              <Button type="submit" isLoading={saving}>{t("agriHub.community.save")}</Button>
            </div>
          </form>
        )}
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <SectionTitle icon={Users}>{t("agriHub.community.groupsTitle")}</SectionTitle>
          <div className="mt-4 grid gap-3">
            {FARMER_GROUPS.map((group) => <InfoTile key={group.name} title={group.name}>{group.body}</InfoTile>)}
          </div>
        </Card>
        <Card>
          <SectionTitle icon={GraduationCap}>{t("agriHub.community.trainingTitle")}</SectionTitle>
          <div className="mt-4 grid gap-3">
            {TRAINING.map((item) => <InfoTile key={item.name} title={item.name}>{item.body}</InfoTile>)}
          </div>
        </Card>
        <Card>
          <SectionTitle icon={MessagesSquare}>{t("agriHub.community.discussionsTitle")}</SectionTitle>
          <p className="mt-3 text-sm leading-6 text-slate-700">{t("agriHub.community.discussionsBody")}</p>
          <Link to="/community?category=agriculture" className="mt-3 inline-block text-sm font-semibold text-forest-800 hover:underline">{t("agriHub.community.openForum")}</Link>
        </Card>
        <Card>
          <SectionTitle icon={Trophy}>{t("agriHub.community.storiesTitle")}</SectionTitle>
          <p className="mt-3 text-sm leading-6 text-slate-700">{t("agriHub.community.storiesBody")}</p>
          <Link to="/community?category=agriculture" className="mt-3 inline-block text-sm font-semibold text-forest-800 hover:underline">{t("agriHub.community.shareStory")}</Link>
        </Card>
      </div>
    </div>
  );
}
