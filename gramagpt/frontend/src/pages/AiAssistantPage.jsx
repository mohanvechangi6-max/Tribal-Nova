import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bot,
  MessageSquarePlus,
  Mic,
  MicOff,
  Send,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router-dom";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";
import Skeleton from "../components/ui/Skeleton";
import { useAuth } from "../context/AuthContext";
import { aiService } from "../services/aiService";
import { getApiErrorMessage } from "../utils/apiError";
import { pickVoice, splitForSpeech, voiceLanguages } from "../utils/speech";

const suggestedQuestionIds = ["scheme", "documents", "weather"];
const VOICE_MODE_KEY = "gramagpt-voice-mode";

function formatDate(value, locale) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(date);
}

function ChatMessage({ message, locale, onSpeak, speechSupported, t }) {
  const isAssistant = message.role === "assistant";
  return (
    <article className={`flex gap-3 ${isAssistant ? "" : "flex-row-reverse"}`}>
      <div
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl ${
          isAssistant ? "bg-forest-700 text-white" : "bg-earth-100 text-earth-800"
        }`}
        aria-hidden="true"
      >
        {isAssistant ? <Bot size={21} /> : <span className="text-sm font-bold">{t("aiPage.you")}</span>}
      </div>
      <div className={`max-w-[88%] min-w-0 ${isAssistant ? "" : "text-right"}`}>
        <div className={`rounded-2xl px-4 py-3 text-left shadow-sm ${
          isAssistant
            ? "rounded-tl-sm border border-forest-100 bg-white text-slate-800"
            : "rounded-tr-sm bg-forest-700 text-white"
        }`}>
          <p className="whitespace-pre-wrap break-words text-sm leading-6">{message.text}</p>
        </div>
        {isAssistant && message.sourceUrls?.length > 0 && (
          <div className="mt-2 text-left">
            <p className="mb-1 text-xs font-semibold text-slate-600">{t("aiPage.officialSources")}</p>
            <ul className="space-y-1">
              {message.sourceUrls.map((url) => (
                <li key={url}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="break-all text-xs font-medium text-forest-800 underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
                  >
                    {url}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        {isAssistant && (
          <div className="mt-1 flex items-center gap-2 text-left">
            {message.createdAt && <span className="text-[11px] text-slate-500">{formatDate(message.createdAt, locale)}</span>}
            {speechSupported && (
              <button
                type="button"
                onClick={() => onSpeak(message.text)}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-forest-800 hover:bg-forest-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600"
                aria-label={t("aiPage.readAloud")}
              >
                <Volume2 size={15} aria-hidden="true" /> {t("aiPage.readAloud")}
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

export default function AiAssistantPage() {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const locale = i18n.resolvedLanguage || user?.preferredLanguage || "te";
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [historyLoading, setHistoryLoading] = useState(true);
  const [openingSession, setOpeningSession] = useState(false);
  const [sending, setSending] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [error, setError] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [voiceInputSupported, setVoiceInputSupported] = useState(false);
  const [voiceOutputSupported, setVoiceOutputSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [interimText, setInterimText] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [voices, setVoices] = useState([]);
  const [voiceMode, setVoiceMode] = useState(
    () => window.localStorage.getItem(VOICE_MODE_KEY) === "on",
  );
  const voiceModeRef = useRef(voiceMode);
  const sendMessageRef = useRef(null);
  const speechTokenRef = useRef(0);
  const mountedRef = useRef(true);
  const recognitionRef = useRef(null);
  const openRequestRef = useRef(0);
  const bottomRef = useRef(null);
  const submittedPromptRef = useRef("");

  const refreshSessions = useCallback(async () => {
    const result = await aiService.listSessions();
    setSessions(result);
    return result;
  }, []);

  const openSession = useCallback(async (sessionId) => {
    const requestId = ++openRequestRef.current;
    setOpeningSession(true);
    setError("");
    try {
      const session = await aiService.getSession(sessionId);
      if (requestId !== openRequestRef.current) return;
      setActiveSessionId(session.id);
      setMessages(session.messages);
    } catch (requestError) {
      if (requestId === openRequestRef.current) {
        setError(getApiErrorMessage(requestError, t("aiPage.historyError")));
      }
    } finally {
      if (requestId === openRequestRef.current) setOpeningSession(false);
    }
  }, [t]);

  useEffect(() => {
    let active = true;
    async function loadHistory() {
      try {
        const result = await aiService.listSessions();
        if (!active) return;
        setSessions(result);
        if (result.length) {
          const session = await aiService.getSession(result[0].id);
          if (active) {
            setActiveSessionId(session.id);
            setMessages(session.messages);
          }
        }
      } catch (requestError) {
        if (active) setError(getApiErrorMessage(requestError, t("aiPage.historyError")));
      } finally {
        if (active) setHistoryLoading(false);
      }
    }
    loadHistory();
    return () => { active = false; };
  }, [t]);

  useEffect(() => {
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setVoiceInputSupported(Boolean(Recognition));
    setVoiceOutputSupported(
      typeof window.speechSynthesis !== "undefined" &&
      typeof window.SpeechSynthesisUtterance !== "undefined",
    );
    if (!Recognition) return undefined;

    const recognition = new Recognition();
    recognition.lang = voiceLanguages[locale] || voiceLanguages.te;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let finalText = "";
      let interim = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (result.isFinal) finalText += result[0].transcript;
        else interim += result[0].transcript;
      }
      setInterimText(interim.trim());
      const transcript = finalText.trim();
      if (!transcript) return;
      setVoiceError("");
      setInterimText("");
      if (voiceModeRef.current && sendMessageRef.current) {
        void sendMessageRef.current(transcript, { spoken: true });
      } else {
        setInput((current) => `${current}${current ? " " : ""}${transcript}`);
      }
    };
    recognition.onerror = (event) => {
      setListening(false);
      setInterimText("");
      if (event.error === "aborted") return;
      if (event.error === "no-speech") setVoiceError(t("aiPage.voiceNoSpeech"));
      else if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setVoiceError(t("aiPage.voicePermission"));
      } else setVoiceError(t("aiPage.voiceError"));
    };
    recognition.onend = () => {
      setListening(false);
      setInterimText("");
    };
    recognitionRef.current = recognition;

    return () => {
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      recognition.abort();
      recognitionRef.current = null;
    };
  }, [locale, t]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      speechTokenRef.current += 1;
      if (typeof window.speechSynthesis !== "undefined") window.speechSynthesis.cancel();
    };
  }, []);

  // Voices load asynchronously in most browsers.
  useEffect(() => {
    if (typeof window.speechSynthesis === "undefined") return undefined;
    const loadVoices = () => setVoices(window.speechSynthesis.getVoices());
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
  }, []);

  useEffect(() => {
    voiceModeRef.current = voiceMode;
    window.localStorage.setItem(VOICE_MODE_KEY, voiceMode ? "on" : "off");
  }, [voiceMode]);

  const speechLang = voiceLanguages[locale] || voiceLanguages.te;
  const hasLanguageVoice = Boolean(pickVoice(voices, speechLang));

  const stopSpeaking = useCallback(() => {
    speechTokenRef.current += 1;
    if (typeof window.speechSynthesis !== "undefined") window.speechSynthesis.cancel();
    setSpeaking(false);
  }, []);

  const startListening = useCallback(() => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      setVoiceError(t("aiPage.voiceUnsupported"));
      return;
    }
    stopSpeaking();
    setVoiceError("");
    try {
      recognition.start();
      setListening(true);
    } catch {
      // start() throws if recognition is already running; that is fine.
    }
  }, [stopSpeaking, t]);

  const speak = useCallback((text, { thenListen = false } = {}) => {
    if (!voiceOutputSupported) {
      setVoiceError(t("aiPage.voiceUnsupported"));
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    const chunks = splitForSpeech(text);
    if (!chunks.length) return;
    const token = ++speechTokenRef.current;
    const voice = pickVoice(synth.getVoices(), speechLang);
    setSpeaking(true);
    try {
      chunks.forEach((chunk, index) => {
        const utterance = new window.SpeechSynthesisUtterance(chunk);
        utterance.lang = speechLang;
        utterance.rate = 0.95;
        if (voice) utterance.voice = voice;
        utterance.onerror = () => {
          if (token === speechTokenRef.current) setSpeaking(false);
        };
        if (index === chunks.length - 1) {
          utterance.onend = () => {
            if (token !== speechTokenRef.current || !mountedRef.current) return;
            setSpeaking(false);
            if (thenListen && voiceModeRef.current) startListening();
          };
        }
        synth.speak(utterance);
      });
    } catch {
      // A speech failure must never look like a failed chat reply.
      synth.cancel();
      setSpeaking(false);
      setVoiceError(t("aiPage.voiceUnsupported"));
    }
  }, [speechLang, startListening, t, voiceOutputSupported]);

  const toggleVoiceMode = () => {
    const next = !voiceMode;
    setVoiceMode(next);
    if (!next) {
      stopSpeaking();
      recognitionRef.current?.abort();
    }
  };

  const startNewChat = () => {
    openRequestRef.current += 1;
    setActiveSessionId("");
    setMessages([]);
    setError("");
    setInput("");
    setOpeningSession(false);
  };

  const sendMessage = async (rawMessage, { spoken = false } = {}) => {
    const message = rawMessage.trim();
    if (!message || sending || openingSession) return;
    stopSpeaking();
    const optimisticId = `pending-${Date.now()}`;
    setMessages((current) => [...current, { id: optimisticId, role: "user", text: message }]);
    setInput("");
    setSending(true);
    setError("");
    try {
      const result = await aiService.sendMessage({
        message,
        language: ["te", "en", "hi"].includes(locale) ? locale : "te",
        ...(activeSessionId ? { sessionId: activeSessionId } : {}),
      });
      setActiveSessionId(result.session.id);
      setMessages(result.session.messages);
      if (voiceModeRef.current && mountedRef.current) {
        const reply = [...result.session.messages].reverse().find((item) => item.role === "assistant");
        // After a spoken question, listen again once the answer has been read out.
        if (reply) speak(reply.text, { thenListen: spoken });
      }
      await refreshSessions();
    } catch (requestError) {
      setMessages((current) => current.filter((item) => item.id !== optimisticId));
      setInput(message);
      setError(getApiErrorMessage(requestError, t("aiPage.chatError")));
    } finally {
      setSending(false);
    }
  };

  sendMessageRef.current = sendMessage;

  useEffect(() => {
    const prompt = searchParams.get("q")?.trim();
    if (!prompt || historyLoading || sending || openingSession) return;
    if (submittedPromptRef.current === prompt) return;
    submittedPromptRef.current = prompt;
    setSearchParams({}, { replace: true });
    void sendMessage(prompt).finally(() => {
      submittedPromptRef.current = "";
    });
  }, [historyLoading, openingSession, searchParams, sending, setSearchParams]);

  const submit = (event) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const clearChat = async () => {
    if (!activeSessionId) return;
    if (!window.confirm(t("aiPage.confirmClear"))) return;
    setClearing(true);
    setError("");
    try {
      await aiService.clearSession(activeSessionId);
      setActiveSessionId("");
      setMessages([]);
      await refreshSessions();
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, t("aiPage.clearError")));
    } finally {
      setClearing(false);
    }
  };

  const toggleListening = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    startListening();
  };

  return (
    <div className="grid w-full gap-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="min-w-0" aria-label={t("aiPage.chatHistory")}>
        <Card className="h-full">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-base font-bold text-forest-900">{t("aiPage.chatHistory")}</h2>
            <Button size="sm" variant="secondary" onClick={startNewChat} aria-label={t("aiPage.newChat")}>
              <MessageSquarePlus size={16} aria-hidden="true" /> {t("aiPage.newChat")}
            </Button>
          </div>
          <div className="mt-4 max-h-64 space-y-2 overflow-y-auto lg:max-h-[65vh]">
            {historyLoading ? (
              [0, 1, 2].map((item) => <Skeleton key={item} className="h-16 rounded-xl" />)
            ) : sessions.length ? sessions.map((session) => (
              <button
                key={session.id}
                type="button"
                onClick={() => void openSession(session.id)}
                className={`block min-h-16 w-full rounded-xl border p-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 ${
                  activeSessionId === session.id
                    ? "border-forest-300 bg-forest-50"
                    : "border-slate-100 bg-white hover:bg-slate-50"
                }`}
              >
                <span className="block truncate text-sm font-semibold text-slate-800">{session.title}</span>
                <span className="mt-1 block truncate text-xs text-slate-500">
                  {session.preview || t("aiPage.emptyPreview")}
                </span>
              </button>
            )) : (
              <p className="rounded-xl bg-cream-50 p-3 text-sm text-slate-600">{t("aiPage.noHistory")}</p>
            )}
          </div>
        </Card>
      </aside>

      <section className="flex min-w-0 flex-col" aria-labelledby="ai-page-title">
        <Card className="!p-0 flex min-h-[68vh] flex-1 flex-col">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-forest-100 px-4 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-forest-700 text-white shadow-sm">
                <Bot size={26} aria-hidden="true" />
              </div>
              <div>
                <h1 id="ai-page-title" className="text-lg font-bold text-forest-900">{t("pages.assistant")}</h1>
                <p className="text-xs text-slate-600">{t("aiPage.subtitle")}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {voiceOutputSupported && (
                <Button
                  size="sm"
                  variant={voiceMode ? "primary" : "secondary"}
                  onClick={toggleVoiceMode}
                  aria-pressed={voiceMode}
                >
                  {voiceMode ? <Volume2 size={16} aria-hidden="true" /> : <VolumeX size={16} aria-hidden="true" />}
                  {voiceMode ? t("aiPage.voiceModeOn") : t("aiPage.voiceModeOff")}
                </Button>
              )}
              <Badge variant="green">{t("aiPage.languageLabel", { language: t(`aiPage.languages.${locale}`, { defaultValue: t("aiPage.languages.te") }) })}</Badge>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => void clearChat()}
                disabled={!activeSessionId || clearing || sending}
                isLoading={clearing}
              >
                <Trash2 size={16} aria-hidden="true" /> {t("aiPage.clearChat")}
              </Button>
            </div>
          </header>

          <div className="flex-1 space-y-5 overflow-y-auto bg-cream-50/60 px-4 py-5 sm:px-6" aria-live="polite">
            {openingSession ? (
              <div className="space-y-4">
                <Skeleton className="h-24 rounded-2xl" />
                <Skeleton className="ml-auto h-20 w-3/4 rounded-2xl" />
              </div>
            ) : messages.length ? (
              messages.map((message) => (
                <ChatMessage
                  key={message.id}
                  message={message}
                  locale={locale}
                  onSpeak={speak}
                  speechSupported={voiceOutputSupported}
                  t={t}
                />
              ))
            ) : (
              <div className="mx-auto max-w-xl py-6 text-center">
                <div className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-forest-100 text-forest-800">
                  <Bot size={34} aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-xl font-bold text-forest-900">{t("aiPage.welcomeTitle")}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{t("aiPage.welcomeDescription")}</p>
                <div className="mt-5 grid gap-2 sm:grid-cols-3">
                  {suggestedQuestionIds.map((questionId) => (
                    <button
                      key={questionId}
                      type="button"
                      disabled={sending || openingSession}
                      onClick={() => void sendMessage(t(`aiPage.suggested.${questionId}`))}
                      className="min-h-14 rounded-2xl border border-forest-100 bg-white px-3 py-2 text-left text-sm font-medium text-forest-900 shadow-sm transition hover:border-forest-300 hover:bg-forest-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 disabled:opacity-60"
                    >
                      {t(`aiPage.suggested.${questionId}`)}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {sending && (
              <div className="flex items-center gap-3 text-sm text-slate-600" role="status">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-forest-700 text-white"><Bot size={19} aria-hidden="true" /></span>
                <span>{t("aiPage.typing")} <span className="animate-pulse">•••</span></span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {(listening || speaking) && (
            <div className="flex items-center justify-between gap-3 border-t border-forest-100 bg-forest-50 px-4 py-3 sm:px-6" role="status" aria-live="polite">
              <div className="flex min-w-0 items-center gap-3">
                <span className="relative flex h-3 w-3 shrink-0" aria-hidden="true">
                  <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${listening ? "bg-red-500" : "bg-forest-500"}`} />
                  <span className={`relative inline-flex h-3 w-3 rounded-full ${listening ? "bg-red-600" : "bg-forest-600"}`} />
                </span>
                <span className="min-w-0 truncate text-sm font-semibold text-forest-900">
                  {listening ? (interimText || t("aiPage.listeningNow")) : t("aiPage.speakingNow")}
                </span>
              </div>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => (listening ? recognitionRef.current?.stop() : stopSpeaking())}
              >
                <Square size={14} aria-hidden="true" />
                {listening ? t("aiPage.stopListening") : t("aiPage.stopSpeaking")}
              </Button>
            </div>
          )}

          {(error || voiceError || !voiceInputSupported || !voiceOutputSupported
            || (voiceOutputSupported && voices.length > 0 && !hasLanguageVoice)) && (
            <div className="space-y-2 border-t border-slate-100 px-4 pt-3 sm:px-6">
              {error && <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{error}</p>}
              {voiceError && <p className="text-sm text-amber-900" role="status">{voiceError}</p>}
              {(!voiceInputSupported || !voiceOutputSupported) && (
                <p className="text-xs leading-5 text-slate-600" role="status">{t("aiPage.voiceUnsupported")}</p>
              )}
              {voiceOutputSupported && voices.length > 0 && !hasLanguageVoice && (
                <p className="text-xs leading-5 text-amber-900" role="status">{t("aiPage.voiceMissing")}</p>
              )}
            </div>
          )}

          <form className="border-t border-slate-100 p-4 sm:p-5" onSubmit={submit}>
            <div className="flex items-end gap-2">
              <label className="sr-only" htmlFor="ai-message">{t("aiPage.messageLabel")}</label>
              <textarea
                id="ai-message"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                    event.preventDefault();
                    void sendMessage(input);
                  }
                }}
                maxLength={4000}
                rows={2}
                placeholder={t("aiPage.messagePlaceholder")}
                disabled={sending || openingSession}
                className="min-h-14 flex-1 resize-y rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm leading-6 text-slate-900 focus:border-forest-600 focus:outline-none focus:ring-2 focus:ring-forest-600/20 disabled:bg-slate-50"
              />
              {voiceInputSupported && (
                <Button
                  type="button"
                  size="md"
                  variant={listening ? "danger" : "secondary"}
                  onClick={toggleListening}
                  disabled={sending || openingSession}
                  aria-label={listening ? t("aiPage.stopListening") : t("aiPage.startListening")}
                  title={listening ? t("aiPage.stopListening") : t("aiPage.startListening")}
                >
                  {listening ? <MicOff size={19} aria-hidden="true" /> : <Mic size={19} aria-hidden="true" />}
                </Button>
              )}
              <Button type="submit" disabled={!input.trim() || sending || openingSession} isLoading={sending} aria-label={t("aiPage.send")}>
                <Send size={18} aria-hidden="true" /> <span className="hidden sm:inline">{t("aiPage.send")}</span>
              </Button>
            </div>
            {voiceMode && voiceInputSupported && (
              <p className="mt-2 text-xs font-medium leading-5 text-forest-800">{t("aiPage.voiceModeHint")}</p>
            )}
            <p className="mt-2 text-xs leading-5 text-slate-500">{t("aiPage.disclaimer")}</p>
          </form>
        </Card>
      </section>
    </div>
  );
}
