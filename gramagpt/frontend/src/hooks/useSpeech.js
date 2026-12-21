import { useCallback, useEffect, useRef, useState } from "react";
import { pickVoice, splitForSpeech, voiceLanguages } from "../utils/speech";

// Read-aloud and voice input for one page. Only one text is spoken at a time;
// speakingId tells which one, so each "Listen" button can show a stop state.
export function useSpeech(locale) {
  const lang = voiceLanguages[locale] || voiceLanguages.te;
  const [speakingId, setSpeakingId] = useState(null);
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [voices, setVoices] = useState([]);
  const tokenRef = useRef(0);
  const recognitionRef = useRef(null);

  const outputSupported = typeof window !== "undefined"
    && typeof window.speechSynthesis !== "undefined"
    && typeof window.SpeechSynthesisUtterance !== "undefined";
  const Recognition = typeof window !== "undefined"
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : null;
  const inputSupported = Boolean(Recognition);

  useEffect(() => {
    if (!outputSupported) return undefined;
    const load = () => setVoices(window.speechSynthesis.getVoices());
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", load);
  }, [outputSupported]);

  const stop = useCallback(() => {
    tokenRef.current += 1;
    if (outputSupported) window.speechSynthesis.cancel();
    setSpeakingId(null);
  }, [outputSupported]);

  const speak = useCallback((text, id = "default") => {
    if (!outputSupported) return false;
    const synth = window.speechSynthesis;
    synth.cancel();
    const chunks = splitForSpeech(text);
    if (!chunks.length) return false;
    const token = ++tokenRef.current;
    const voice = pickVoice(synth.getVoices(), lang);
    setSpeakingId(id);
    try {
      chunks.forEach((chunk, index) => {
        const utterance = new window.SpeechSynthesisUtterance(chunk);
        utterance.lang = lang;
        utterance.rate = 0.95;
        if (voice) utterance.voice = voice;
        utterance.onerror = () => { if (token === tokenRef.current) setSpeakingId(null); };
        if (index === chunks.length - 1) {
          utterance.onend = () => { if (token === tokenRef.current) setSpeakingId(null); };
        }
        synth.speak(utterance);
      });
      return true;
    } catch {
      synth.cancel();
      setSpeakingId(null);
      return false;
    }
  }, [lang, outputSupported]);

  const toggleSpeak = useCallback((text, id) => {
    if (speakingId === id) stop();
    else speak(text, id);
  }, [speak, speakingId, stop]);

  // Listens once and calls onResult with the final words; onError gets an error code.
  const listen = useCallback(({ onResult, onError } = {}) => {
    if (!Recognition) {
      onError?.("unsupported");
      return;
    }
    stop();
    recognitionRef.current?.abort();
    const recognition = new Recognition();
    recognition.lang = lang;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      let finalText = "";
      let partial = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (result.isFinal) finalText += result[0].transcript;
        else partial += result[0].transcript;
      }
      setInterim(partial.trim());
      if (finalText.trim()) {
        setInterim("");
        onResult?.(finalText.trim());
      }
    };
    recognition.onerror = (event) => {
      setListening(false);
      setInterim("");
      if (event.error !== "aborted") onError?.(event.error);
    };
    recognition.onend = () => {
      setListening(false);
      setInterim("");
    };
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }, [Recognition, lang, stop]);

  const stopListening = useCallback(() => recognitionRef.current?.stop(), []);

  useEffect(() => () => {
    tokenRef.current += 1;
    recognitionRef.current?.abort();
    if (typeof window.speechSynthesis !== "undefined") window.speechSynthesis.cancel();
  }, []);

  return {
    speak,
    stop,
    toggleSpeak,
    speakingId,
    listen,
    stopListening,
    listening,
    interim,
    inputSupported,
    outputSupported,
    hasLanguageVoice: Boolean(pickVoice(voices, lang)),
    voicesLoaded: voices.length > 0,
  };
}
