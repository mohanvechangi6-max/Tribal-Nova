// Local search for the Offline Knowledge Library. Runs entirely in the browser.
// Telugu words change their endings (పథకం / పథకాలు / పథకానికి), so both the query and
// the text are compared on word stems, and Telugu / English synonyms count as the same word.

const STOP_WORDS = new Set([
  "గురించి", "చెప్పు", "చెప్పండి", "ఏమిటి", "ఏమి", "ఎలా", "ఏ", "ఏం", "కావాలి", "ఉంది", "ఉన్నాయి", "చేయాలి",
  "కోసం", "మరియు", "లో", "కి", "కు", "నా", "మా", "ఎక్కడ", "ఎప్పుడు", "ఎవరు", "ఎంత",
  "what", "how", "is", "are", "the", "a", "an", "for", "to", "of", "in", "on", "about", "tell", "me",
  "my", "do", "i", "can", "and", "or", "with", "where", "when", "which", "who", "please",
  "क्या", "कैसे", "के", "की", "का", "में", "है", "बारे", "बताओ", "बताइए",
]);

// Telugu vowel signs, virama, anusvara and visarga at the end of a word.
const TELUGU_ENDING = /[\u0C3E-\u0C4D\u0C55\u0C56\u0C02\u0C03]+$/u;
const TELUGU_SUFFIXES = ["లకు", "లలో", "లను", "ానికి", "ాన్ని", "నికి", "ంలో", "లో", "ను", "కు", "కి", "తో", "లు", "ం"];

export function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();
}

export function stem(word) {
  let result = word;
  if (/[\u0C00-\u0C7F]/u.test(result)) {
    for (const suffix of TELUGU_SUFFIXES) {
      if (result.length - suffix.length >= 2 && result.endsWith(suffix)) {
        result = result.slice(0, -suffix.length);
        break;
      }
    }
    const bare = result.replace(TELUGU_ENDING, "");
    if (bare.length >= 2) result = bare;
  } else if (result.length > 4 && result.endsWith("s")) {
    result = result.slice(0, -1);
  }
  return result;
}

export function buildSynonymIndex(groups) {
  const index = new Map();
  for (const group of groups) {
    const forms = group.map(normalize).filter(Boolean);
    for (const form of forms) index.set(form, forms);
  }
  return index;
}

// Splits a query into word groups; each group holds the word, its stem and its synonyms.
export function parseQuery(query, synonymIndex) {
  const text = normalize(query);
  if (!text) return [];
  const words = text.split(" ").filter((word) => word.length > 1 && !STOP_WORDS.has(word));
  const groups = [];
  const used = new Set();
  // Two-word synonyms first ("first aid", "google pay").
  for (let i = 0; i < words.length - 1; i += 1) {
    const pair = `${words[i]} ${words[i + 1]}`;
    if (synonymIndex.has(pair)) {
      groups.push(new Set(synonymIndex.get(pair)));
      used.add(i);
      used.add(i + 1);
    }
  }
  words.forEach((word, i) => {
    if (used.has(i)) return;
    const wordStem = stem(word);
    const forms = new Set([word]);
    if (wordStem.length >= 3) forms.add(wordStem);
    const synonyms = synonymIndex.get(word) || synonymIndex.get(wordStem) || [];
    synonyms.forEach((form) => forms.add(form));
    groups.push(new Set([...forms].filter((form) => form.length > 1)));
  });
  return groups;
}

// Precomputes the searchable text of an article once.
export function indexArticle(item, extra = "") {
  const sectionText = (item.sections || [])
    .map((section) => `${section.heading} ${section.points.join(" ")}`)
    .join(" ");
  return {
    item,
    title: ` ${normalize(item.title)} `,
    keywords: ` ${normalize((item.keywords || []).join(" "))} `,
    summary: ` ${normalize(item.summary)} `,
    body: ` ${normalize(`${sectionText} ${extra}`)} `,
  };
}

function fieldMatches(field, form) {
  // Short Latin words (pm, tb, sc) must be whole words; others may be the start of a word.
  if (form.length <= 3 && !/[\u0C00-\u0C7F]/u.test(form)) return field.includes(` ${form} `);
  return field.includes(` ${form}`) || (form.length >= 4 && field.includes(form));
}

const WEIGHTS = [["title", 6], ["keywords", 4], ["summary", 2], ["body", 1]];

export function searchArticles(indexed, query, synonymIndex) {
  const groups = parseQuery(query, synonymIndex);
  if (!groups.length) return null; // no search: caller shows everything
  const results = [];
  for (const entry of indexed) {
    let score = 0;
    let matched = 0;
    for (const forms of groups) {
      let best = 0;
      for (const form of forms) {
        for (const [field, weight] of WEIGHTS) {
          if (weight > best && fieldMatches(entry[field], form)) best = weight;
        }
      }
      if (best) {
        matched += 1;
        score += best;
      }
    }
    if (matched) results.push({ item: entry.item, score: matched * 10 + score });
  }
  results.sort((a, b) => b.score - a.score);
  // Keep the close matches; a word that only appears somewhere in a long article is noise.
  const cutoff = (results[0]?.score || 0) * 0.4;
  return results.filter((result) => result.score >= cutoff).map((result) => result.item);
}
