import { Droplets, ExternalLink, FlaskRound, Handshake, IndianRupee, Search, Sprout, Store, Tractor, Wrench } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Input from "../ui/Input";
import {
  EQUIPMENT,
  EQUIPMENT_TIPS,
  FERTILIZER_TIPS,
  IRRIGATION_METHODS,
  MARKET_CHANNELS,
  ORGANIC_PESTICIDES,
  PESTICIDE_SAFETY,
  SEED_TIPS,
  SELLING_TIPS,
  SUBSIDY_TIPS,
} from "../../data/agricultureHub";
import { agricultureService } from "../../services/agricultureService";
import { BulletList, InfoTile, ListenButton, OfficialLink, SectionTitle } from "./AgriShared";
import ListingsBoard from "./ListingsBoard";

const LISTING_TYPES_MARKET = ["produce", "buyer"];
const LISTING_TYPES_EQUIPMENT = ["equipment"];

/* ---------------- Market prices & selling ---------------- */

export function MarketPanel({ speech, locale }) {
  const { t } = useTranslation();
  const [commodity, setCommodity] = useState("");
  const [district, setDistrict] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const dateFormat = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });
  const priceFormat = (value) => (value === null || value === undefined ? "—" : new Intl.NumberFormat(locale, { maximumFractionDigits: 2 }).format(value));

  const search = async (event) => {
    event.preventDefault();
    setLoading(true);
    setFailed(false);
    setData(null);
    try {
      setData(await agricultureService.marketPrices({
        state: "Andhra Pradesh",
        district: district.trim() || undefined,
        commodity: commodity.trim() || undefined,
        limit: 25,
      }));
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle icon={IndianRupee} sub={t("agriHub.market.pricesSub")}>{t("agriHub.market.pricesTitle")}</SectionTitle>
        <form className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end" onSubmit={search}>
          <Input label={t("agriculturePage.commodity")} value={commodity} onChange={(event) => setCommodity(event.target.value)} placeholder={t("agriculturePage.commodityPlaceholder")} maxLength={100} />
          <Input label={t("agriculturePage.market")} value={district} onChange={(event) => setDistrict(event.target.value)} placeholder="Visakhapatnam" maxLength={80} />
          <Button type="submit" isLoading={loading}><Search size={17} aria-hidden="true" />{t("agriculturePage.searchPrices")}</Button>
        </form>
        {failed && (
          <div className="mt-4 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-900" role="status">
            <p>{t("agriHub.market.fallback")}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <OfficialLink url="https://agmarknet.gov.in/" label="AGMARKNET" />
              <OfficialLink url="https://enam.gov.in/web/" label="e-NAM" />
            </div>
          </div>
        )}
        {data && (
          <div className="mt-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <a href={data.sourceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-semibold text-forest-800 underline">
                {t("agriculturePage.marketSource")} <ExternalLink size={14} aria-hidden="true" />
              </a>
              <span className="text-slate-600">{t("agriculturePage.lastUpdated")}: {dateFormat.format(new Date(data.lastUpdatedAt))}</span>
            </div>
            {data.prices.length === 0 ? (
              <p className="mt-4 text-sm text-slate-600">{t("agriculturePage.noMarketRecords")}</p>
            ) : (
              <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
                <table className="w-full min-w-[36rem] text-left text-sm">
                  <thead className="bg-emerald-50 text-xs uppercase text-slate-600">
                    <tr>
                      <th scope="col" className="px-3 py-2">{t("agriculturePage.market")}</th>
                      <th scope="col" className="px-3 py-2">{t("agriculturePage.commodity")}</th>
                      <th scope="col" className="px-3 py-2">{t("agriculturePage.date")}</th>
                      <th scope="col" className="px-3 py-2">{t("agriculturePage.minimumPrice")}</th>
                      <th scope="col" className="px-3 py-2">{t("agriculturePage.modalPrice")}</th>
                      <th scope="col" className="px-3 py-2">{t("agriculturePage.maximumPrice")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.prices.map((price, index) => (
                      <tr key={`${price.market}-${price.commodity}-${price.arrivalDate}-${index}`}>
                        <td className="px-3 py-2.5">{price.market}{price.district ? `, ${price.district}` : ""}</td>
                        <td className="px-3 py-2.5">{price.commodity}{price.variety ? ` · ${price.variety}` : ""}</td>
                        <td className="px-3 py-2.5">{price.arrivalDate || "—"}</td>
                        <td className="px-3 py-2.5">{priceFormat(price.minimumPrice)}</td>
                        <td className="px-3 py-2.5 font-semibold">{priceFormat(price.modalPrice)}</td>
                        <td className="px-3 py-2.5">{priceFormat(price.maximumPrice)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <SectionTitle icon={Store}>{t("agriHub.market.channelsTitle")}</SectionTitle>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {MARKET_CHANNELS.map((channel) => <InfoTile key={channel.name} title={channel.name}>{channel.body}</InfoTile>)}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <OfficialLink url="https://agmarknet.gov.in/" label="AGMARKNET" />
            <OfficialLink url="https://enam.gov.in/web/" label="e-NAM" />
          </div>
        </Card>
        <Card>
          <SectionTitle icon={Handshake} action={<ListenButton speech={speech} id="selling-tips" text={SELLING_TIPS.join(" ")} />}>{t("agriHub.market.tipsTitle")}</SectionTitle>
          <BulletList className="mt-4" items={SELLING_TIPS} />
        </Card>
      </div>

      <ListingsBoard types={LISTING_TYPES_MARKET} title={t("agriHub.market.boardTitle")} sub={t("agriHub.market.boardSub")} icon={Handshake} />
    </div>
  );
}

/* ---------------- Seeds, fertilizers & organic pest control ---------------- */

export function InputsPanel({ speech }) {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <SectionTitle icon={Sprout} action={<ListenButton speech={speech} id="seed-tips" text={SEED_TIPS.join(" ")} />}>{t("agriHub.inputs.seedTitle")}</SectionTitle>
          <BulletList className="mt-4" items={SEED_TIPS} />
        </Card>
        <Card>
          <SectionTitle icon={IndianRupee}>{t("agriHub.inputs.subsidyTitle")}</SectionTitle>
          <BulletList className="mt-4" items={SUBSIDY_TIPS} />
          <h3 className="mt-5 font-bold text-forest-900">{t("agriHub.soil.fertilizerTitle")}</h3>
          <BulletList className="mt-2" items={FERTILIZER_TIPS} />
        </Card>
      </div>
      <Card>
        <SectionTitle icon={FlaskRound}>{t("agriHub.inputs.organicTitle")}</SectionTitle>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {ORGANIC_PESTICIDES.map((item) => (
            <div key={item.name} className="rounded-2xl border border-lime-200 bg-lime-50/60 p-4">
              <p className="font-bold text-lime-950">{item.name}</p>
              <p className="mt-1 text-sm leading-6 text-slate-700"><span className="font-semibold">{t("agriHub.inputs.madeFrom")}:</span> {item.ingredients}</p>
              <p className="text-sm leading-6 text-slate-700"><span className="font-semibold">{t("agriHub.inputs.useFor")}:</span> {item.use}</p>
            </div>
          ))}
        </div>
        <h3 className="mt-5 font-bold text-forest-900">{t("agriHub.inputs.safetyTitle")}</h3>
        <BulletList className="mt-2" items={PESTICIDE_SAFETY} />
      </Card>
    </div>
  );
}

/* ---------------- Farm equipment ---------------- */

export function EquipmentPanel() {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card>
          <SectionTitle icon={Tractor}>{t("agriHub.equipment.typesTitle")}</SectionTitle>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {EQUIPMENT.map((item) => <InfoTile key={item.name} title={item.name}>{item.body}</InfoTile>)}
          </div>
        </Card>
        <Card>
          <SectionTitle icon={Wrench}>{t("agriHub.equipment.tipsTitle")}</SectionTitle>
          <BulletList className="mt-4" items={EQUIPMENT_TIPS} />
          <div className="mt-4"><OfficialLink url="https://agrimachinery.nic.in/" label="SMAM – agrimachinery.nic.in" /></div>
        </Card>
      </div>
      <ListingsBoard types={LISTING_TYPES_EQUIPMENT} title={t("agriHub.equipment.boardTitle")} sub={t("agriHub.equipment.boardSub")} icon={Tractor} />
    </div>
  );
}

/* ---------------- Water & irrigation ---------------- */

export function IrrigationPanel({ speech }) {
  const { t } = useTranslation();
  return (
    <div className="space-y-6">
      <Card>
        <SectionTitle icon={Droplets} sub={t("agriHub.irrigation.sub")}>{t("agriHub.irrigation.title")}</SectionTitle>
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        {IRRIGATION_METHODS.map((method) => (
          <Card key={method.key} className="border-sky-200">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-lg font-bold text-sky-950">{method.name}</h3>
                <p className="text-xs font-semibold text-slate-500">{method.english}</p>
              </div>
              <ListenButton speech={speech} id={`irrigation-${method.key}`} text={`${method.name}. ${method.points.join(" ")}`} />
            </div>
            <BulletList className="mt-3" items={method.points} />
          </Card>
        ))}
        <Card className="flex flex-col justify-center gap-3 border-sky-200 bg-sky-50/50">
          <OfficialLink url="https://pmksy.gov.in/" label="PMKSY – Per Drop More Crop" />
          <OfficialLink url="https://pmkusum.mnre.gov.in/" label="PM-KUSUM – Solar Pumps" />
          <OfficialLink url="https://horticulture.ap.gov.in/" label="AP Horticulture Department" />
        </Card>
      </div>
    </div>
  );
}
