import { FlaskConical, Layers, Leaf, ListChecks, TestTube } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Input from "../ui/Input";
import Select from "../ui/Select";
import {
  FERTILIZER_TIPS,
  NUTRIENT_ADVICE,
  ORGANIC_MANURES,
  PH_ADVICE,
  SOIL_SAMPLE_STEPS,
  SOIL_TYPES,
} from "../../data/agricultureHub";
import { AskAiButton, BulletList, InfoTile, ListenButton, OfficialLink, SectionTitle } from "./AgriShared";

const nutrientKeys = ["nitrogen", "phosphorus", "potassium", "carbon"];

export function phBand(ph) {
  if (ph < 5.5) return "strongAcid";
  if (ph < 6.5) return "mildAcid";
  if (ph <= 7.5) return "neutral";
  return "alkaline";
}

export default function SoilHealthPanel({ onAsk, speech }) {
  const { t } = useTranslation();
  const [ph, setPh] = useState("");
  const [levels, setLevels] = useState({ nitrogen: "unknown", phosphorus: "unknown", potassium: "unknown", carbon: "unknown" });
  const [phError, setPhError] = useState("");
  const [advice, setAdvice] = useState(null);

  const checkSoil = (event) => {
    event.preventDefault();
    setPhError("");
    const sections = [];
    if (ph.trim()) {
      const value = Number(ph.replace(",", "."));
      if (!Number.isFinite(value) || value < 3 || value > 10) {
        setPhError(t("agriHub.soil.phInvalid"));
        setAdvice(null);
        return;
      }
      const band = PH_ADVICE[phBand(value)];
      sections.push({ title: `pH ${value} · ${band.label}`, items: band.advice });
    }
    for (const key of nutrientKeys) {
      const level = levels[key];
      if (level === "low" || level === "high") {
        sections.push({ title: `${NUTRIENT_ADVICE[key].label} · ${t(`agriHub.soil.levels.${level}`)}`, items: NUTRIENT_ADVICE[key][level] });
      } else if (level === "medium") {
        sections.push({ title: `${NUTRIENT_ADVICE[key].label} · ${t("agriHub.soil.levels.medium")}`, items: [FERTILIZER_TIPS[0]] });
      }
    }
    setAdvice(sections);
  };

  const report = [
    ph.trim() ? `pH ${ph.trim()}` : null,
    ...nutrientKeys
      .filter((key) => levels[key] !== "unknown")
      .map((key) => `${NUTRIENT_ADVICE[key].label}: ${t(`agriHub.soil.levels.${levels[key]}`)}`),
  ].filter(Boolean).join(", ");

  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle icon={Layers}>{t("agriHub.soil.typesTitle")}</SectionTitle>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {SOIL_TYPES.map((soil) => (
            <div key={soil.name} className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
              <p className="font-bold text-amber-950">{soil.name}</p>
              <dl className="mt-2 space-y-1 text-sm leading-6 text-slate-700">
                <div><dt className="inline font-semibold">{t("agriHub.soil.where")}: </dt><dd className="inline">{soil.where}</dd></div>
                <div><dt className="inline font-semibold">{t("agriHub.soil.traits")}: </dt><dd className="inline">{soil.traits}</dd></div>
                <div><dt className="inline font-semibold">{t("agriHub.soil.goodFor")}: </dt><dd className="inline">{soil.crops}</dd></div>
              </dl>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <SectionTitle
            icon={TestTube}
            sub={t("agriHub.soil.testingSub")}
            action={<ListenButton speech={speech} id="soil-steps" text={`${t("agriHub.soil.testingTitle")}. ${SOIL_SAMPLE_STEPS.join(" ")}`} />}
          >
            {t("agriHub.soil.testingTitle")}
          </SectionTitle>
          <ol className="mt-4 space-y-2">
            {SOIL_SAMPLE_STEPS.map((step, index) => (
              <li key={step} className="flex gap-3 text-sm leading-6 text-slate-700">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-amber-600 text-xs font-bold text-white">{index + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
          <div className="mt-4"><OfficialLink url="https://soilhealth.dac.gov.in/" label={t("agriHub.soil.cardPortal")} /></div>
        </Card>

        <Card className="border-emerald-200">
          <SectionTitle icon={FlaskConical} sub={t("agriHub.soil.checkerSub")}>{t("agriHub.soil.checkerTitle")}</SectionTitle>
          <form className="mt-4 grid gap-3 sm:grid-cols-2" onSubmit={checkSoil} noValidate>
            <Input
              label={t("agriHub.soil.ph")}
              inputMode="decimal"
              value={ph}
              onChange={(event) => setPh(event.target.value)}
              placeholder={t("agriHub.soil.phPlaceholder")}
              error={phError}
              maxLength={5}
            />
            {nutrientKeys.map((key) => (
              <Select
                key={key}
                label={t("agriHub.soil.level", { name: NUTRIENT_ADVICE[key].label })}
                value={levels[key]}
                onChange={(event) => setLevels((current) => ({ ...current, [key]: event.target.value }))}
              >
                {["unknown", "low", "medium", "high"].map((level) => (
                  <option key={level} value={level}>{t(`agriHub.soil.levels.${level}`)}</option>
                ))}
              </Select>
            ))}
            <div className="flex flex-wrap items-end gap-2 sm:col-span-2">
              <Button type="submit"><ListChecks size={17} aria-hidden="true" />{t("agriHub.soil.getAdvice")}</Button>
              {report && <AskAiButton onAsk={onAsk} label={t("agriHub.soil.askAi")} question={t("agriHub.soil.askQuestion", { report })} />}
            </div>
          </form>
          {advice && (
            <div className="mt-5 space-y-3" role="status" aria-live="polite">
              {advice.length === 0 ? (
                <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">{t("agriHub.soil.noAdvice")}</p>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-forest-900">{t("agriHub.soil.adviceTitle")}</h3>
                    <ListenButton speech={speech} id="soil-advice" text={advice.map((section) => `${section.title}. ${section.items.join(" ")}`).join(" ")} />
                  </div>
                  {advice.map((section) => (
                    <div key={section.title} className="rounded-2xl bg-emerald-50 p-4">
                      <p className="font-semibold text-emerald-950">{section.title}</p>
                      <BulletList className="mt-2" items={section.items} />
                    </div>
                  ))}
                </>
              )}
            </div>
          )}
        </Card>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <SectionTitle icon={Leaf}>{t("agriHub.soil.organicTitle")}</SectionTitle>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {ORGANIC_MANURES.map((item) => <InfoTile key={item.name} title={item.name}>{item.body}</InfoTile>)}
          </div>
        </Card>
        <Card>
          <SectionTitle icon={ListChecks}>{t("agriHub.soil.fertilizerTitle")}</SectionTitle>
          <BulletList className="mt-4" items={FERTILIZER_TIPS} />
        </Card>
      </div>
    </div>
  );
}
