import { Camera, ImagePlus, Mic, MicOff, Microscope, PhoneCall, ShieldAlert, Stethoscope } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Badge from "../ui/Badge";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Input from "../ui/Input";
import { HELPLINES } from "../../data/agricultureHub";
import { agricultureService } from "../../services/agricultureService";
import { getApiErrorMessage } from "../../utils/apiError";
import { AskAiButton, BulletList, CallLink, ListenButton, SectionTitle } from "./AgriShared";

const acceptedTypes = ["image/jpeg", "image/png", "image/webp"];

// Shrinks the photo in the browser so large phone pictures upload quickly.
async function compressPhoto(file, maxSide = 1600) {
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = reject;
      element.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    return blob ? new File([blob], "crop-photo.jpg", { type: "image/jpeg" }) : file;
  } finally {
    URL.revokeObjectURL(url);
  }
}

const confidenceVariant = { high: "green", medium: "amber", low: "gray" };

export default function CropDoctorPanel({ onAsk, speech, locale }) {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [cropName, setCropName] = useState("");
  const [symptoms, setSymptoms] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const choosePhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError("");
    setResult(null);
    if (!file.type.startsWith("image/")) {
      setError(t("agriHub.doctor.photoInvalid"));
      return;
    }
    let prepared = file;
    try {
      prepared = await compressPhoto(file);
    } catch {
      if (!acceptedTypes.includes(file.type)) {
        setError(t("agriHub.doctor.photoInvalid"));
        return;
      }
    }
    setPhoto(prepared);
    setPreview(URL.createObjectURL(prepared));
  };

  const analyze = async () => {
    if (!photo || analyzing) return;
    setAnalyzing(true);
    setError("");
    setResult(null);
    try {
      const data = await agricultureService.diagnoseCrop({
        image: photo,
        cropName: cropName.trim(),
        symptoms: symptoms.trim(),
        language: ["te", "en", "hi"].includes(locale) ? locale : "te",
      });
      setResult(data.diagnosis);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("agriHub.doctor.error")));
    } finally {
      setAnalyzing(false);
    }
  };

  const speakSymptoms = () => {
    if (speech.listening) {
      speech.stopListening();
      return;
    }
    speech.listen({ onResult: (text) => setSymptoms((current) => `${current}${current ? " " : ""}${text}`) });
  };

  const resultSections = result ? [
    { key: "symptomsSeen", items: result.symptoms },
    { key: "causes", items: result.causes },
    { key: "prevention", items: result.prevention },
    { key: "organic", items: result.organicTreatment },
  ].filter((section) => section.items?.length) : [];

  const resultSpeech = result ? [
    result.problem, result.summary,
    ...resultSections.map((section) => `${t(`agriHub.doctor.${section.key}`)}. ${section.items.join(" ")}`),
    result.whenToGetHelp,
  ].filter(Boolean).join(" ") : "";

  const kisan = HELPLINES[0];

  return (
    <div className="space-y-6">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Card className="border-emerald-200">
          <SectionTitle icon={Microscope} sub={t("agriHub.doctor.sub")}>{t("agriHub.doctor.title")}</SectionTitle>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={choosePhoto}
            aria-label={t("agriHub.doctor.choosePhoto")}
          />
          {preview ? (
            <div className="mt-4">
              <img src={preview} alt={t("agriHub.doctor.photoAlt")} className="max-h-80 w-full rounded-2xl border border-slate-200 object-contain bg-slate-50" />
              <Button variant="secondary" size="sm" className="mt-2" onClick={() => inputRef.current?.click()}>
                <ImagePlus size={16} aria-hidden="true" />{t("agriHub.doctor.changePhoto")}
              </Button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="mt-4 flex min-h-44 w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/60 p-6 text-emerald-900 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
            >
              <Camera size={36} aria-hidden="true" />
              <span className="font-bold">{t("agriHub.doctor.choosePhoto")}</span>
            </button>
          )}
          <div className="mt-4 grid gap-3">
            <Input label={t("agriHub.doctor.cropName")} value={cropName} onChange={(event) => setCropName(event.target.value)} placeholder={t("agriHub.doctor.cropPlaceholder")} maxLength={80} />
            <div className="grid gap-1.5">
              <label htmlFor="crop-symptoms" className="text-sm font-semibold text-slate-800">{t("agriHub.doctor.symptoms")}</label>
              <div className="flex items-start gap-2">
                <textarea
                  id="crop-symptoms"
                  value={symptoms}
                  onChange={(event) => setSymptoms(event.target.value)}
                  rows={2}
                  maxLength={1000}
                  placeholder={speech.listening && speech.interim ? speech.interim : t("agriHub.doctor.symptomsPlaceholder")}
                  className="min-h-12 flex-1 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/20"
                />
                {speech.inputSupported && (
                  <Button
                    variant={speech.listening ? "danger" : "secondary"}
                    onClick={speakSymptoms}
                    aria-label={speech.listening ? t("agriHub.stopVoice") : t("agriHub.doctor.speakSymptoms")}
                    title={speech.listening ? t("agriHub.stopVoice") : t("agriHub.doctor.speakSymptoms")}
                  >
                    {speech.listening ? <MicOff size={18} aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
                  </Button>
                )}
              </div>
            </div>
            <Button onClick={analyze} disabled={!photo} isLoading={analyzing}>
              <Stethoscope size={18} aria-hidden="true" />
              {analyzing ? t("agriHub.doctor.analyzing") : t("agriHub.doctor.analyze")}
            </Button>
            <p className="flex items-start gap-2 text-xs leading-5 text-slate-500">
              <ShieldAlert size={14} className="mt-0.5 shrink-0" aria-hidden="true" />{t("agriHub.doctor.disclaimer")}
            </p>
          </div>
        </Card>

        <div className="space-y-6">
          {(error || result || analyzing) && (
            <Card aria-live="polite">
              {analyzing && <p className="animate-pulse text-sm font-semibold text-emerald-900" role="status">{t("agriHub.doctor.analyzing")}</p>}
              {error && <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{error}</p>}
              {result && !result.isPlant && <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900" role="status">{t("agriHub.doctor.notPlant")}</p>}
              {result && result.isPlant && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">{t("agriHub.doctor.resultTitle")}</p>
                      <h3 className="mt-1 text-xl font-bold text-forest-900">{result.problem || "—"}</h3>
                      {result.crop && <p className="text-sm text-slate-600">{t("agriHub.doctor.crop")}: {result.crop}</p>}
                    </div>
                    <Badge variant={confidenceVariant[result.confidence] || "gray"}>
                      {t("agriHub.doctor.confidence", { level: t(`agriHub.doctor.confidenceLevels.${result.confidence}`) })}
                    </Badge>
                  </div>
                  {result.summary && <p className="text-sm leading-6 text-slate-800">{result.summary}</p>}
                  <div className="flex flex-wrap gap-2">
                    <ListenButton speech={speech} id="doctor-result" text={resultSpeech} />
                    {result.problem && (
                      <AskAiButton
                        onAsk={onAsk}
                        label={t("agriHub.doctor.askFollowUp")}
                        question={t("agriHub.doctor.followUpQuestion", { crop: result.crop || cropName || "", problem: result.problem })}
                      />
                    )}
                  </div>
                  {resultSections.map((section) => (
                    <section key={section.key}>
                      <h4 className="font-bold text-forest-900">{t(`agriHub.doctor.${section.key}`)}</h4>
                      <BulletList className="mt-1" items={section.items} />
                    </section>
                  ))}
                  {result.whenToGetHelp && (
                    <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                      <h4 className="font-bold text-amber-950">{t("agriHub.doctor.getHelp")}</h4>
                      <p className="mt-1 text-sm leading-6 text-amber-950">{result.whenToGetHelp}</p>
                    </section>
                  )}
                </div>
              )}
            </Card>
          )}
          <Card>
            <SectionTitle icon={PhoneCall}>{t("agriHub.doctor.expertTitle")}</SectionTitle>
            <p className="mt-3 text-sm leading-6 text-slate-700">{t("agriHub.doctor.expertBody")}</p>
            <div className="mt-3"><CallLink number={kisan.number} label={kisan.label} /></div>
          </Card>
        </div>
      </div>
    </div>
  );
}
