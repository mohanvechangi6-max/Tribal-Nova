import { HandCoins, Search } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Select from "../ui/Select";
import { EXTRA_AGRI_SCHEMES, HELPLINES } from "../../data/agricultureHub";
import { GOVERNMENT_SCHEMES } from "../../data/governmentSchemes";
import { BulletList, CallLink, ListenButton, OfficialLink, SectionTitle } from "./AgriShared";

const agricultureSchemes = GOVERNMENT_SCHEMES.filter((scheme) => scheme.category === "agriculture");
const needKeys = ["income", "insurance", "loan", "irrigation", "machinery", "seeds"];

export default function SchemesPanel({ onAsk, speech }) {
  const { t } = useTranslation();
  const [land, setLand] = useState("own");
  const [needs, setNeeds] = useState(["income"]);

  const toggleNeed = (key) => setNeeds((current) => (
    current.includes(key) ? current.filter((item) => item !== key) : [...current, key]
  ));

  const find = (event) => {
    event.preventDefault();
    onAsk(t("agriHub.schemes.finderQuestion", {
      land: t(`agriHub.schemes.landOptions.${land}`),
      needs: (needs.length ? needs : needKeys).map((key) => t(`agriHub.schemes.needOptions.${key}`)).join(", "),
    }));
  };

  return (
    <div className="space-y-6">
      <Card className="border-violet-200 bg-violet-50/40">
        <SectionTitle icon={Search} sub={t("agriHub.schemes.finderSub")}>{t("agriHub.schemes.finderTitle")}</SectionTitle>
        <form className="mt-4 grid gap-4 md:grid-cols-[16rem_minmax(0,1fr)]" onSubmit={find}>
          <Select label={t("agriHub.schemes.landStatus")} value={land} onChange={(event) => setLand(event.target.value)}>
            {Object.keys(t("agriHub.schemes.landOptions", { returnObjects: true })).map((key) => (
              <option key={key} value={key}>{t(`agriHub.schemes.landOptions.${key}`)}</option>
            ))}
          </Select>
          <fieldset>
            <legend className="text-sm font-semibold text-slate-800">{t("agriHub.schemes.needs")}</legend>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {needKeys.map((key) => (
                <label key={key} className={`inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border px-3 text-sm font-semibold ${needs.includes(key) ? "border-violet-600 bg-violet-600 text-white" : "border-slate-200 bg-white text-slate-700"}`}>
                  <input type="checkbox" className="sr-only" checked={needs.includes(key)} onChange={() => toggleNeed(key)} />
                  {t(`agriHub.schemes.needOptions.${key}`)}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="md:col-span-2">
            <Button type="submit"><Search size={17} aria-hidden="true" />{t("agriHub.schemes.find")}</Button>
            <p className="mt-2 text-xs text-slate-600">{t("agriHub.schemes.verify")}</p>
          </div>
        </form>
      </Card>

      <Card>
        <SectionTitle icon={HandCoins} sub={t("agriHub.schemes.sub")}>{t("agriHub.schemes.title")}</SectionTitle>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {agricultureSchemes.map((scheme) => (
            <article key={scheme.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {scheme.photo && <img src={scheme.photo.src} alt={scheme.photo.alt} loading="lazy" width="640" height="300" className="aspect-[16/6] w-full object-cover" />}
              <div className="space-y-3 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-lg font-bold text-slate-900">{scheme.name}</h3>
                  <ListenButton
                    speech={speech}
                    id={`scheme-${scheme.id}`}
                    text={[scheme.name, scheme.description, ...(scheme.benefits || []), ...(scheme.eligibility || []), ...(scheme.howToApply || [])].join(" ")}
                  />
                </div>
                <p className="text-sm leading-6 text-slate-700">{scheme.description}</p>
                {scheme.benefits?.length > 0 && <div><p className="text-sm font-bold text-forest-900">{t("agriHub.schemes.benefits")}</p><BulletList className="mt-1" items={scheme.benefits} /></div>}
                {scheme.eligibility?.length > 0 && <div><p className="text-sm font-bold text-forest-900">{t("agriHub.schemes.eligibility")}</p><BulletList className="mt-1" items={scheme.eligibility} /></div>}
                {scheme.documents?.length > 0 && <p className="text-sm text-slate-700"><span className="font-bold text-forest-900">{t("agriHub.schemes.documents")}:</span> {scheme.documents.join(", ")}</p>}
                {scheme.howToApply?.length > 0 && <div><p className="text-sm font-bold text-forest-900">{t("agriHub.schemes.howToApply")}</p><BulletList className="mt-1" items={scheme.howToApply} /></div>}
                {scheme.status && <p className="text-xs leading-5 text-slate-500">{scheme.status}</p>}
                {scheme.website && <OfficialLink url={scheme.website.url} label={scheme.website.label} />}
              </div>
            </article>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle>{t("agriHub.schemes.moreTitle")}</SectionTitle>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {EXTRA_AGRI_SCHEMES.map((scheme) => (
            <div key={scheme.name} className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="font-bold text-slate-900">{scheme.name}</p>
              <p className="text-xs font-semibold text-slate-500">{scheme.scope}</p>
              <p className="mt-1 text-sm leading-6 text-slate-700">{scheme.body}</p>
              <div className="mt-2"><OfficialLink url={scheme.website.url} label={scheme.website.label} /></div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Link to="/schemes" className="text-sm font-semibold text-forest-800 underline-offset-2 hover:underline">{t("agriHub.schemes.allSchemes")}</Link>
          {HELPLINES.slice(1).map((line) => <CallLink key={line.number} number={line.number} label={line.label} />)}
        </div>
      </Card>
    </div>
  );
}
