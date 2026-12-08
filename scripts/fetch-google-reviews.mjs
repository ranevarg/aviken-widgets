import path from "node:path";
import { fileURLToPath } from "node:url";

import { assertPlaceId, mapPlaceResponses, PLACE_LANGS, sameGoogleSubstance } from "./google-lib.mjs";
import { readJson, writeJson } from "./io.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputPath = path.join(root, "data", "google-places.json");

const FIELD_MASK = "id,displayName,googleMapsUri,rating,userRatingCount,reviews";

async function fetchLanguage(placeId, apiKey, language) {
  const url = new URL(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`);
  url.searchParams.set("languageCode", language);
  const response = await fetch(url, {
    headers: {
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": FIELD_MASK,
      "Content-Type": "application/json",
    },
    signal: AbortSignal.timeout(25000),
  });
  let body = {};
  try {
    body = await response.json();
  } catch {
    body = {};
  }
  if (!response.ok) {
    const message = body.error?.message || body.error?.status || `HTTP ${response.status}`;
    const error = new Error(`${language}: ${message}`);
    error.status = response.status;
    throw error;
  }
  return body;
}

export async function main() {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY || "";
  const placeIdRaw = process.env.GOOGLE_PLACE_ID || "";
  if (!apiKey || !placeIdRaw) {
    console.log("Google Places secrets missing (GOOGLE_PLACES_API_KEY, GOOGLE_PLACE_ID). Leaving data/google-places.json unchanged.");
    return;
  }

  const placeId = assertPlaceId(placeIdRaw);
  const payloads = {};
  const failures = [];
  for (const language of PLACE_LANGS) {
    try {
      payloads[language] = await fetchLanguage(placeId, apiKey, language);
      console.log(`Place Details ${language}: ok`);
    } catch (error) {
      failures.push(error.message);
      console.warn(`Place Details ${language} failed: ${error.message}`);
    }
  }
  if (!Object.keys(payloads).length) {
    throw new Error(`All Place Details calls failed. ${failures.join(" | ")}`);
  }

  const next = mapPlaceResponses(payloads);
  const current = await readJson(outputPath, null);
  if (current && sameGoogleSubstance(current, next)) {
    console.log("Google snapshot unchanged. No file write.");
    return;
  }
  await writeJson(outputPath, next);
  console.log(`Wrote ${next.reviews.length} Google reviews. Rating ${next.rating ?? "n/a"}, count ${next.userRatingCount ?? "n/a"}.`);
  if (failures.length) {
    console.warn(`Partial language failure: ${failures.join(" | ")}`);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
