import path from "node:path";
import { fileURLToPath } from "node:url";

import { readJson, writeJson } from "./io.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const reviewsPath = path.join(root, "data", "reviews.json");
const LANGS = ["sv", "en", "de", "nl"];
const TARGET = { sv: "SV", en: "EN", de: "DE", nl: "NL" };
const SOURCE = { de: "DE", en: "EN", sv: "SV", nl: "NL", cs: "CS" };

function needsText(review, lang) {
  return !review.translations?.[lang]?.text;
}

function needsReply(review, lang) {
  return Boolean(review.hostReply) && !review.translations?.[lang]?.hostReply;
}

function endpoint(apiKey) {
  return apiKey.endsWith(":fx")
    ? "https://api-free.deepl.com/v2/translate"
    : "https://api.deepl.com/v2/translate";
}

async function deepl(apiKey, text, target, source) {
  const body = { text: [text], target_lang: target, preserve_formatting: true };
  if (source) body.source_lang = source;
  const response = await fetch(endpoint(apiKey), {
    method: "POST",
    headers: {
      Authorization: `DeepL-Auth-Key ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(30000),
  });
  let payload = {};
  try {
    payload = await response.json();
  } catch {
    payload = {};
  }
  if (!response.ok) {
    throw new Error(payload.message || `DeepL HTTP ${response.status}`);
  }
  const translated = payload.translations?.[0]?.text;
  if (!translated) throw new Error("DeepL returned no text");
  return translated;
}

function sourceLang(review) {
  const codes = Array.isArray(review.languages) && review.languages.length === 1
    ? review.languages
    : (review.languages?.length ? [] : [review.language]);
  if (codes.length !== 1) return undefined;
  return SOURCE[String(codes[0] || "").toLowerCase().slice(0, 2)];
}

export async function main() {
  const apiKey = process.env.DEEPL_API_KEY || "";
  if (!apiKey) {
    console.log("DEEPL_API_KEY is missing. Leaving data/reviews.json unchanged.");
    return;
  }
  const doc = await readJson(reviewsPath, { reviews: [] });
  let filled = 0;
  for (const review of doc.reviews || []) {
    review.translations = review.translations || {};
    const source = sourceLang(review);
    for (const lang of LANGS) {
      const current = review.translations[lang] || {};
      let changed = false;
      if (needsText(review, lang)) {
        current.text = await deepl(apiKey, review.text || "", TARGET[lang], source);
        changed = true;
      }
      if (needsReply(review, lang)) {
        current.hostReply = await deepl(apiKey, review.hostReply, TARGET[lang], source);
        changed = true;
      }
      if (changed) {
        review.translations[lang] = current;
        filled += 1;
        console.log(`Filled ${review.id} ${lang}`);
      }
    }
  }
  if (!filled) {
    console.log("Every review already has sv, en, de and nl text.");
    return;
  }
  await writeJson(reviewsPath, doc);
  console.log(`Updated data/reviews.json (${filled} language fields).`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
