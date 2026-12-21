import { Bot, Mic, MicOff, RotateCcw, Send, Sprout, Square, Volume2, VolumeX } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Button from "../ui/Button";
import Card from "../ui/Card";
import Input from "../ui/Input";
import Select from "../ui/Select";
import { aiService } from "../../services/aiService";
import { getApiErrorMessage } from "../../utils/apiError";
import { SectionTitle } from "./AgriShared";

const sessionKey = "gramagpt-agri-session";
const readAloudKey = "gramagpt-agri-read-aloud";
const SEASONS = ["kharif", "rabi", "summer", "perennial"];
const SOIL_TYPES = ["red", "laterite", "valley", "forest", "unknown"];
const WATER_TYPES = ["rainfed", "borewell", "canal", "stream", "drip", "other"];

function currentSeason() {
  const month = new Date().getMonth() + 1;
  if (month >= 6 && month <= 9) return "kharif";
  if (month >= 10 || month <= 2) return "rabi";
  return "summer";
}

export default function FarmerAssistantPanel({ pendingQuestion, onPendingHandled, speech, locale, profile }) {
  const { t } = useTranslation();
  const [messages, setMessages] = useState([]);
  const [sessionId, setSessionId] = useState(() => localStorage.getItem(sessionKey) || "");
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [readAloud, setReadAloud] = useState(() => localStorage.getItem(readAloudKey) !== "off");
  const [recommend, setRecommend] = useState({ season: currentSeason(), soil: "red", water: "rainfed", land: "" });
  const listRef = useRef(null);
  const sendingRef = useRef(false);
  const language = ["te", "en", "hi"].includes(locale) ? locale : "te";

  // Restore the last farming chat so the conversation continues after a reload.
  useEffect(() => {
    if (!sessionId) return;
    let cancelled = false;
    aiService.getSession(sessionId)
      .then((session) => { if (!cancelled) setMessages(session.messages || []); })
      .catch(() => {
        if (cancelled) return;
        localStorage.removeItem(sessionKey);
        setSessionId("");
      });
    return () => { cancelled = true; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, sending]);

  useEffect(() => {
    if (!profile) return;
    setRecommend((current) => ({
      ...current,
      water: profile.irrigation || current.water,
      land: current.land || (profile.landAcres ?? "").toString(),
    }));
  }, [profile]);

  const send = useCallback(async (text) => {
    const message = text.trim();
    if (!message || sendingRef.current) return;
    sendingRef.current = true;
    setSending(true);
    setError("");
    setDraft("");
    speech.stop();
    setMessages((current) => [...current, { id: `local-${Date.now()}`, role: "user", text: message }]);
    try {
      const data = await aiService.sendMessage({
        message,
        language,
        topic: "agriculture",
        ...(sessionId ? { sessionId } : {}),
      });
      setSessionId(data.session.id);
      localStorage.setItem(sessionKey, data.session.id);
      setMessages(data.session.messages || []);
      if (readAloud && data.reply?.text) speech.speak(data.reply.text, data.reply.id);
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("agriHub.assistant.error")));
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }, [language, readAloud, sessionId, speech, t]);

  // A question sent from another section of the hub.
  useEffect(() => {
    if (!pendingQuestion) return;
    void send(pendingQuestion);
    onPendingHandled();
  }, [pendingQuestion]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleListening = () => {
    if (speech.listening) {
      speech.stopListening();
      return;
    }
    speech.listen({ onResult: (words) => { if (words) void send(words); } });
  };

  const toggleReadAloud = () => {
    const next = !readAloud;
    setReadAloud(next);
    localStorage.setItem(readAloudKey, next ? "on" : "off");
    if (!next) speech.stop();
  };

  const newChat = () => {
    speech.stop();
    localStorage.removeItem(sessionKey);
    setSessionId("");
    setMessages([]);
    setError("");
  };

  const askRecommendation = (event) => {
    event.preventDefault();
    void send(t("agriHub.assistant.recommendQuestion", {
      season: t(`agriHub.assistant.seasons.${recommend.season}`),
      soil: t(`agriHub.assistant.soilTypes.${recommend.soil}`),
      water: t(`agriHub.community.irrigationTypes.${recommend.water}`),
      land: recommend.land.trim() || "?",
      crops: profile?.crops?.length ? profile.crops.join(", ") : "—",
    }));
  };

  const quickQuestions = ["q1", "q2", "q3", "q4"].map((key) => t(`agriHub.assistant.quick.${key}`));

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <Card className="flex min-h-[32rem] flex-col border-emerald-200">
        <SectionTitle
          icon={Bot}
          sub={t("agriHub.assistant.sub")}
          action={(
            <div className="flex flex-wrap gap-2">
              {speech.outputSupported && (
                <Button size="sm" variant={readAloud ? "primary" : "secondary"} onClick={toggleReadAloud} aria-pressed={readAloud}>
                  {readAloud ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}
                  {t("agriHub.assistant.readAloud")}
                </Button>
              )}
              {messages.length > 0 && (
                <Button size="sm" variant="ghost" onClick={newChat}><RotateCcw size={15} aria-hidden="true" />{t("agriHub.assistant.newChat")}</Button>
              )}
            </div>
          )}
        >
          {t("agriHub.assistant.title")}
        </SectionTitle>

        <div ref={listRef} className="mt-4 flex-1 space-y-3 overflow-y-auto rounded-2xl bg-slate-50 p-3 sm:p-4" style={{ maxHeight: "32rem" }} aria-live="polite">
          {messages.length === 0 && !sending && (
            <div>
              <p className="text-sm font-semibold text-slate-700">{t("agriHub.assistant.quickTitle")}</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {quickQuestions.map((question) => (
                  <button key={question} type="button" onClick={() => void send(question)} className="rounded-xl border border-emerald-200 bg-white p-3 text-left text-sm text-emerald-950 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600">
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((message) => {
            const isAssistant = message.role === "assistant";
            const speaking = speech.speakingId === message.id;
            return (
              <div key={message.id} className={`flex ${isAssistant ? "justify-start" : "justify-end"}`}>
                <div className={`max-w-[90%] rounded-2xl px-4 py-3 ${isAssistant ? "border border-slate-200 bg-white text-slate-900" : "bg-emerald-700 text-white"}`}>
                  <p className="sr-only">{isAssistant ? t("agriHub.assistant.title") : t("agriHub.assistant.you")}</p>
                  <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.text}</p>
                  {isAssistant && speech.outputSupported && (
                    <button
                      type="button"
                      onClick={() => speech.toggleSpeak(message.text, message.id)}
                      aria-pressed={speaking}
                      className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:underline"
                    >
                      {speaking ? <Square size={12} aria-hidden="true" /> : <Volume2 size={13} aria-hidden="true" />}
                      {speaking ? t("agriHub.stopListen") : t("agriHub.listen")}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
          {sending && <p className="animate-pulse text-sm font-semibold text-emerald-900" role="status">{t("agriHub.assistant.typing")}</p>}
        </div>

        {error && <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{error}</p>}

        <form className="mt-3 flex items-end gap-2" onSubmit={(event) => { event.preventDefault(); void send(draft); }}>
          <div className="flex-1">
            <Input
              hideLabel
              label={t("agriHub.assistant.placeholder")}
              placeholder={speech.listening ? (speech.interim || t("agriHub.listening")) : t("agriHub.assistant.placeholder")}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={2000}
            />
          </div>
          {speech.inputSupported && (
            <Button
              variant={speech.listening ? "danger" : "secondary"}
              onClick={toggleListening}
              aria-label={speech.listening ? t("agriHub.assistant.stop") : t("agriHub.assistant.speak")}
              title={speech.listening ? t("agriHub.assistant.stop") : t("agriHub.assistant.speak")}
            >
              {speech.listening ? <MicOff size={18} aria-hidden="true" /> : <Mic size={18} aria-hidden="true" />}
            </Button>
          )}
          <Button type="submit" disabled={!draft.trim()} isLoading={sending} aria-label={t("agriHub.assistant.send")}>
            <Send size={18} aria-hidden="true" />
          </Button>
        </form>
        <p className="mt-2 text-xs text-slate-500">{t("agriHub.assistant.historyNote")} {t("agriHub.disclaimer")}</p>
      </Card>

      <Card>
        <SectionTitle icon={Sprout} sub={t("agriHub.assistant.recommendSub")}>{t("agriHub.assistant.recommendTitle")}</SectionTitle>
        <form className="mt-4 grid gap-3" onSubmit={askRecommendation}>
          <Select label={t("agriHub.assistant.season")} value={recommend.season} onChange={(event) => setRecommend((current) => ({ ...current, season: event.target.value }))}>
            {SEASONS.map((key) => <option key={key} value={key}>{t(`agriHub.assistant.seasons.${key}`)}</option>)}
          </Select>
          <Select label={t("agriHub.assistant.soilType")} value={recommend.soil} onChange={(event) => setRecommend((current) => ({ ...current, soil: event.target.value }))}>
            {SOIL_TYPES.map((key) => <option key={key} value={key}>{t(`agriHub.assistant.soilTypes.${key}`)}</option>)}
          </Select>
          <Select label={t("agriHub.assistant.water")} value={recommend.water} onChange={(event) => setRecommend((current) => ({ ...current, water: event.target.value }))}>
            {WATER_TYPES.map((key) => <option key={key} value={key}>{t(`agriHub.community.irrigationTypes.${key}`)}</option>)}
          </Select>
          <Input label={t("agriHub.assistant.landSize")} inputMode="decimal" value={recommend.land} onChange={(event) => setRecommend((current) => ({ ...current, land: event.target.value }))} maxLength={7} />
          <Button type="submit" disabled={sending}><Sprout size={17} aria-hidden="true" />{t("agriHub.assistant.recommend")}</Button>
        </form>
      </Card>
    </div>
  );
}
