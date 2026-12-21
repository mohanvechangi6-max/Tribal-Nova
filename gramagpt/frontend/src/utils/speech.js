// Speech helpers shared by the AI assistant and the Agriculture Hub.

export const voiceLanguages = { te: "te-IN", en: "en-IN", hi: "hi-IN" };

// Removes links and markdown symbols so the speech engine does not read them out.
export function cleanForSpeech(text) {
  return (text || "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*#_`>|~]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

// Browsers stop long utterances part-way, so speak sentence-sized pieces.
export function splitForSpeech(text, maxLength = 180) {
  const sentences = cleanForSpeech(text).match(/[^.!?।\n]+[.!?।]*/g) || [];
  const chunks = [];
  let current = "";
  for (const raw of sentences) {
    const sentence = raw.trim();
    if (!sentence) continue;
    if (current && current.length + sentence.length + 1 > maxLength) {
      chunks.push(current);
      current = "";
    }
    if (sentence.length > maxLength) {
      const words = sentence.split(" ");
      for (const word of words) {
        if (current && current.length + word.length + 1 > maxLength) {
          chunks.push(current);
          current = "";
        }
        current = current ? `${current} ${word}` : word;
      }
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function pickVoice(voices, lang) {
  const target = lang.toLowerCase();
  const prefix = target.split("-")[0];
  const matches = voices.filter((voice) => voice.lang.toLowerCase().replace("_", "-") === target);
  const candidates = matches.length
    ? matches
    : voices.filter((voice) => voice.lang.toLowerCase().startsWith(prefix));
  return candidates.find((voice) => /natural|online|google/i.test(voice.name)) || candidates[0] || null;
}
