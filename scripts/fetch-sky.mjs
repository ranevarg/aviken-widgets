import path from "node:path";
import { fileURLToPath } from "node:url";

import { readJson, writeJson } from "./io.mjs";
import {
  LAT,
  LON,
  USER_AGENT,
  addDays,
  buildDays,
  buildNights,
  localParts,
  nearestOvation,
  offsetString,
  parseKpRows,
  round4,
  simplifySamples,
} from "./sky-lib.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outputPath = path.join(root, "data", "sky.json");

function emptyDocument() {
  return {
    fetchedAt: null,
    location: { name: "Åviken", lat: round4(LAT), lon: round4(LON) },
    ovation: null,
    nights: [],
    days: [],
    warnings: [],
    cache: { weatherLastModified: null, weatherExpires: null, samples: [], sun: {}, kp: [] },
  };
}

async function request(url, headers = {}) {
  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json", ...headers },
    signal: AbortSignal.timeout(30000),
  });
  return response;
}

async function refreshWeather(doc) {
  const expires = doc.cache?.weatherExpires ? new Date(doc.cache.weatherExpires) : null;
  const samplesHaveDirection = doc.cache.samples?.some((sample) => sample.windFrom != null);
  if (expires && expires.getTime() > Date.now() && doc.cache.samples?.length && samplesHaveDirection) {
    console.log("Weather cache still inside Expires. Reusing it.");
    return;
  }
  const url = new URL("https://api.met.no/weatherapi/locationforecast/2.0/compact");
  url.searchParams.set("lat", String(round4(LAT)));
  url.searchParams.set("lon", String(round4(LON)));
  const headers = {};
  if (doc.cache?.weatherLastModified && samplesHaveDirection) headers["If-Modified-Since"] = doc.cache.weatherLastModified;
  const response = await request(url, headers);
  if (response.status === 304) {
    console.log("Weather not modified.");
    return;
  }
  if (!response.ok) throw new Error(`Locationforecast HTTP ${response.status}`);
  const body = await response.json();
  doc.cache.samples = simplifySamples(body.properties?.timeseries);
  doc.cache.weatherLastModified = response.headers.get("last-modified");
  doc.cache.weatherExpires = response.headers.get("expires");
  console.log(`Weather samples: ${doc.cache.samples.length}`);
}

async function refreshSun(doc, now) {
  const today = localParts(now).date;
  doc.cache.sun = doc.cache.sun || {};
  for (let offset = -1; offset <= 4; offset += 1) {
    const date = addDays(today, offset);
    if (doc.cache.sun[date]?.fetchedOn === today) continue;
    const url = new URL("https://api.met.no/weatherapi/sunrise/3.0/sun");
    url.searchParams.set("lat", String(round4(LAT)));
    url.searchParams.set("lon", String(round4(LON)));
    url.searchParams.set("date", date);
    url.searchParams.set("offset", offsetString(new Date(`${date}T12:00:00Z`)));
    const response = await request(url);
    if (!response.ok) throw new Error(`Sunrise ${date} HTTP ${response.status}`);
    const body = await response.json();
    const props = body.properties || {};
    doc.cache.sun[date] = {
      sunrise: props.sunrise?.time || null,
      sunset: props.sunset?.time || null,
      fetchedOn: today,
    };
  }
}

async function refreshAurora(doc) {
  const ovationResponse = await request("https://services.swpc.noaa.gov/json/ovation_aurora_latest.json");
  if (!ovationResponse.ok) throw new Error(`OVATION HTTP ${ovationResponse.status}`);
  const ovation = await ovationResponse.json();
  const nearest = nearestOvation(ovation.coordinates);
  if (!nearest) throw new Error("OVATION grid was empty");
  doc.ovation = { ...nearest, forecastTime: ovation["Forecast Time"] || null };

  const kpResponse = await request("https://services.swpc.noaa.gov/products/noaa-planetary-k-index-forecast.json");
  if (!kpResponse.ok) throw new Error(`Kp HTTP ${kpResponse.status}`);
  doc.cache.kp = parseKpRows(await kpResponse.json());
  console.log(`Aurora probability ${doc.ovation.probability}% at ${doc.ovation.lat},${doc.ovation.lon}. Kp bins ${doc.cache.kp.length}.`);
}

export async function main() {
  const previous = await readJson(outputPath, null);
  const doc = previous && typeof previous === "object" ? previous : emptyDocument();
  doc.location = { name: "Åviken", lat: round4(LAT), lon: round4(LON) };
  doc.cache = doc.cache || emptyDocument().cache;
  doc.warnings = [];
  const now = new Date();
  doc.fetchedAt = now.toISOString();

  try {
    await refreshWeather(doc);
  } catch (error) {
    doc.warnings.push("weather");
    console.warn(`Weather kept from the previous file: ${error.message}`);
  }
  try {
    await refreshSun(doc, now);
  } catch (error) {
    doc.warnings.push("sun");
    console.warn(`Sunrise kept from the previous file: ${error.message}`);
  }
  try {
    await refreshAurora(doc);
  } catch (error) {
    doc.warnings.push("aurora");
    console.warn(`Aurora kept from the previous file: ${error.message}`);
  }

  try {
    if (doc.cache.samples?.length) doc.days = buildDays(doc.cache.samples, now);
    if (doc.cache.sun && Object.keys(doc.cache.sun).length) {
      doc.nights = buildNights({
        now,
        sunByDate: doc.cache.sun,
        samples: doc.cache.samples || [],
        kpBins: doc.cache.kp || [],
        ovation: doc.ovation,
      });
    }
  } catch (error) {
    doc.warnings.push("build");
    console.warn(`Kept the previous nights and days: ${error.message}`);
  }

  await writeJson(outputPath, doc);
  console.log(`Wrote data/sky.json. Nights ${doc.nights?.length || 0}, days ${doc.days?.length || 0}.`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 0;
  });
}
