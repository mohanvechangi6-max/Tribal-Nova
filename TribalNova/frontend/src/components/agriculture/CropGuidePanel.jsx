import { CalendarDays, Clock, Layers, Microscope, Sprout } from "lucide-react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import Card from "../ui/Card";
import { CROP_GROUPS, CROPS } from "../../data/agricultureHub";
import { AskAiButton, BulletList, ListenButton, SectionTitle } from "./AgriShared";

function cropSpeechText(crop, t) {
  return [
    `${crop.telugu}.`,
    `${t("agriHub.crops.season")}: ${crop.season}.`,
    `${t("agriHub.crops.duration")}: ${crop.duration}.`,
    `${t("agriHub.crops.soil")}: ${crop.soil}`,
    `${t("agriHub.crops.steps")}. ${crop.steps.join(" ")}`,
    `${t("agriHub.crops.problems")}. ${crop.problems.join(" ")}`,
    `${t("agriHub.crops.harvest")}. ${crop.harvest.join(" ")}`,
    `${t("agriHub.crops.selling")}. ${crop.selling.join(" ")}`,
  ].join(" ");
}

export default function CropGuidePanel({ selectedCrop, onSelectCrop, onAsk, onOpenTab, speech }) {
  const { t } = useTranslation();
  const [group, setGroup] = useState("all");
  const visible = useMemo(() => CROPS.filter((crop) => group === "all" || crop.group === group), [group]);
  const crop = CROPS.find((item) => item.key === selectedCrop) || visible[0] || CROPS[0];

  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle icon={Sprout} sub={t("agriHub.crops.sub")}>{t("agriHub.crops.title")}</SectionTitle>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label={t("agriHub.crops.title")}>
          {CROP_GROUPS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setGroup(item.key)}
              aria-pressed={group === item.key}
              className={`min-h-9 rounded-full border px-3 text-sm font-semibold ${group === item.key ? "border-emerald-700 bg-emerald-700 text-white" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {visible.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onSelectCrop(item.key)}
              aria-pressed={crop.key === item.key}
              className={`flex min-h-20 flex-col items-center justify-center gap-1 rounded-2xl border p-2 text-center transition ${crop.key === item.key ? "border-emerald-600 bg-emerald-50 shadow-sm ring-2 ring-emerald-600/30" : "border-slate-200 bg-white hover:border-emerald-300 hover:bg-emerald-50/50"}`}
            >
              <span className="text-2xl" aria-hidden="true">{item.emoji}</span>
              <span className="text-sm font-bold text-slate-900">{item.telugu}</span>
              <span className="text-[11px] text-slate-500">{item.name}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="border-emerald-200">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-100 text-3xl" aria-hidden="true">{crop.emoji}</span>
            <div>
              <h3 className="text-2xl font-bold text-forest-900">{crop.telugu}</h3>
              <p className="text-sm font-semibold text-slate-600">{crop.name}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <ListenButton speech={speech} id={`crop-${crop.key}`} text={cropSpeechText(crop, t)} />
            <AskAiButton onAsk={onAsk} label={t("agriHub.crops.askMore")} question={t("agriHub.crops.askQuestion", { crop: `${crop.telugu} (${crop.name})` })} />
          </div>
        </div>

        <dl className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            { icon: CalendarDays, label: t("agriHub.crops.season"), value: crop.season },
            { icon: Clock, label: t("agriHub.crops.duration"), value: crop.duration },
            { icon: Layers, label: t("agriHub.crops.soil"), value: crop.soil },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="rounded-2xl bg-emerald-50 p-4">
              <dt className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-emerald-800"><Icon size={15} aria-hidden="true" />{label}</dt>
              <dd className="mt-1 text-sm leading-6 text-slate-800">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 grid gap-5 lg:grid-cols-2">
          <section>
            <h4 className="font-bold text-forest-900">{t("agriHub.crops.steps")}</h4>
            <ol className="mt-2 space-y-2">
              {crop.steps.map((step, index) => (
                <li key={step} className="flex gap-3 text-sm leading-6 text-slate-700">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-700 text-xs font-bold text-white">{index + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>
          <section>
            <h4 className="font-bold text-forest-900">{t("agriHub.crops.problems")}</h4>
            <BulletList className="mt-2" items={crop.problems} />
            <button type="button" onClick={() => onOpenTab("doctor")} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 underline-offset-2 hover:underline">
              <Microscope size={15} aria-hidden="true" />{t("agriHub.crops.checkPhoto")}
            </button>
          </section>
          <section>
            <h4 className="font-bold text-forest-900">{t("agriHub.crops.harvest")}</h4>
            <BulletList className="mt-2" items={crop.harvest} />
          </section>
          <section>
            <h4 className="font-bold text-forest-900">{t("agriHub.crops.selling")}</h4>
            <BulletList className="mt-2" items={crop.selling} />
          </section>
        </div>
      </Card>
    </div>
  );
}
