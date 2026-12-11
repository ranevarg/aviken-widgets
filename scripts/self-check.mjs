import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { mapPlaceResponses, sameGoogleSubstance } from "./google-lib.mjs";
import {
  isAllowedMediaUrl,
  isInstagramPermalink,
  mediaFilename,
  mergePosts,
  normalizeMedia,
  normalizeTimestamp,
  stripAccessToken,
} from "./instagram-lib.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
let failed = 0;

function assert(condition, message) {
  if (!condition) {
    failed += 1;
    console.error(`FAIL ${message}`);
  }
}

function read(relative) {
  return readFileSync(path.join(root, relative), "utf8");
}

function walk(dir, found = []) {
  for (const name of readdirSync(dir)) {
    if (name === ".git" || name === "node_modules") continue;
    const full = path.join(dir, name);
    const info = statSync(full);
    if (info.isDirectory()) walk(full, found);
    else found.push(full);
  }
  return found;
}

const reviews = JSON.parse(read("data/reviews.json"));
assert(Array.isArray(reviews.reviews), "reviews.json needs a reviews array");
const sources = new Set(reviews.reviews.map((review) => review.source));
const onlyExamples = reviews.reviews.length > 0 && reviews.reviews.every((review) => review.example === true);
if (onlyExamples) {
  assert(reviews.reviews.length >= 2 && reviews.reviews.length <= 3, "ship 2–3 example reviews");
  for (const source of ["google", "airbnb", "booking"]) {
    assert(sources.has(source), `example data is missing ${source}`);
  }
}
for (const review of reviews.reviews) {
  assert(typeof review.id === "string" && review.id, "review id");
  assert(["google", "airbnb", "booking"].includes(review.source), `bad source ${review.source}`);
  assert(typeof review.author === "string" && review.author, "author");
  assert(typeof review.text === "string", "text");
  assert(typeof review.rating === "number", "rating");
  const scale = review.source === "booking" ? 10 : 5;
  assert(review.ratingScale === scale, `${review.id} scale should be ${scale}`);
  assert(review.rating >= 1 && review.rating <= scale, `${review.id} rating out of range`);
  assert(/^\d{4}-\d{2}(-\d{2})?$/.test(review.date), `${review.id} date`);
  if (review.approximate) assert(/^\d{4}-\d{2}$/.test(review.date), `${review.id} approximate date is a month`);
  if (review.example === true) assert(review.author === "Example", `${review.id} example author`);
  if (review.url) assert(review.url.startsWith("https://"), "review url must be https");
  assert(!/\[(text cut off|truncated)/i.test(review.text), `${review.id} still has a collector note`);
  assert(!review.hostReply || !/\[truncated/i.test(review.hostReply), `${review.id} reply still has a collector note`);
}
assert(!reviews.reviews.some((review) => review.author === "Example" || review.example === true), "example reviews are gone");
assert(reviews.reviews.length === 23, "expected the collected guest reviews");
assert(reviews.aggregates.airbnb.rating === 4.96 && reviews.aggregates.airbnb.count === 24, "airbnb aggregate");
assert(reviews.aggregates.booking.rating === 9.8 && reviews.aggregates.booking.count === 9, "booking aggregate");
assert(reviews.aggregates.google.rating === 4 && reviews.aggregates.google.count === 1, "google aggregate");
const lisa = reviews.reviews.find((review) => review.id === "booking-lisa-2026-01-03");
const sebastian = reviews.reviews.find((review) => review.id === "booking-sebastian-2025-12-18");
assert(lisa && lisa.truncated === true && lisa.text.includes("…"), "Lisa's cut-off text keeps an ellipsis");
assert(sebastian && sebastian.hostReplyTruncated === true && sebastian.hostReply.endsWith("…"), "Sebastian's reply keeps an ellipsis");
assert(reviews.reviews.filter((review) => review.translated).every((review) => review.source === "airbnb" && review.language === "en"), "Airbnb translations are marked");
const jessica = reviews.reviews.find((review) => review.id === "airbnb-jessica-2026-02");
assert(jessica.text.startsWith("Die Cabin ist wirklich toll!"), "Jessica's German original stays");
assert(jessica.translations.sv.text.includes("Stugan är verkligen toppen"), "Jessica's Swedish translation");
for (const review of reviews.reviews) {
  for (const lang of ["sv", "en", "de", "nl"]) {
    assert(review.translations?.[lang]?.text, `${review.id} missing ${lang}`);
    if (review.hostReply) assert(review.translations[lang].hostReply, `${review.id} missing ${lang} reply`);
    if (review.truncated) assert(review.translations[lang].text.includes("…"), `${review.id} ${lang} ellipsis`);
    if (review.hostReplyTruncated) assert(review.translations[lang].hostReply.endsWith("…"), `${review.id} ${lang} reply ellipsis`);
  }
}
assert(read("widgets/reviews.js").includes("viaAirbnb"), "Airbnb via-note");
assert(read("widgets/reviews.js").includes("Origineel tonen"), "Dutch original toggle");
assert(read("scripts/translate-reviews.mjs").includes("DEEPL_API_KEY is missing"), "DeepL skip");

const { cloudPenalty, isBrightSeason, levelFromKp, levelFromOvation, nauticalDark, nearestOvation, stronger } = await import("./sky-lib.mjs");
assert(nearestOvation([[22, 66, 16], [20, 65, 40]], 66.0086, 22.1628).probability === 16, "nearest aurora grid point");
assert(stronger(levelFromOvation(16), levelFromKp(2.3)) === "possible", "ovation and Kp combine");
assert(cloudPenalty("good", 90) === "low", "thick cloud lowers the chance");
assert(isBrightSeason("2026-06-15") && !isBrightSeason("2026-12-10"), "bright season is May through July");
assert(read(".github/workflows/pages.yml").includes("Fetch sky"), "Pages redeploys after Fetch sky");
assert(read(".github/workflows/fetch-sky.yml").includes("15 * * * *"), "sky fetch is hourly");
const decemberDark = nauticalDark("2026-12-10");
assert(!decemberDark.neverDark && new Date(decemberDark.start) > new Date("2026-12-10T12:00:00Z"), "nautical dusk is after sunset");
assert(nauticalDark("2026-06-21").neverDark, "midsummer never reaches nautical dark");

const places = JSON.parse(read("data/google-places.json"));
assert(Array.isArray(places.reviews) && places.reviews.length <= 5, "Google cache keeps at most 5 reviews");
assert(!("reviewSummary" in places), "reviewSummary must not be stored");
for (const review of places.reviews) {
  assert(review.origin === "places-api", "cached Google review origin");
  assert(!review.reviewSummary, "cached review must not carry a summary");
}

const instagram = JSON.parse(read("data/instagram.json"));
assert(instagram.hashtag === "avikencabin", "hashtag");
assert(instagram.account === "aviken_cabin", "account");
assert(Array.isArray(instagram.posts) && instagram.posts.length <= 50, "Instagram feed keeps at most 50 posts");
for (const post of instagram.posts) {
  assert(isInstagramPermalink(post.permalink), `bad permalink ${post.id}`);
}

const mapped = mapPlaceResponses({
  sv: {
    id: "ChIJtest",
    displayName: { text: "Åviken Cabin" },
    rating: 4.8,
    userRatingCount: 12,
    googleMapsUri: "https://maps.google.com/?cid=1",
    reviewSummary: { text: "should be dropped" },
    reviews: Array.from({ length: 6 }, (_, index) => ({
      name: `places/ChIJtest/reviews/${index}`,
      rating: 5,
      publishTime: `2026-01-0${index + 1}T00:00:00Z`,
      relativePublishTimeDescription: "för en vecka sedan",
      text: { text: `Svensk text ${index}`, languageCode: "sv" },
      originalText: { text: `Original ${index}`, languageCode: "en" },
      authorAttribution: {
        displayName: "Example",
        uri: "https://www.google.com/maps/contrib/1",
        photoUri: "https://lh3.googleusercontent.com/a/example",
      },
      googleMapsUri: "https://www.google.com/maps/reviews/1",
      flagContentUri: "http://insecure.example/flag",
      visitDate: { year: 2026, month: 6 },
    })),
  },
  en: {
    id: "ChIJtest",
    rating: 4.8,
    userRatingCount: 12,
    reviews: [{
      name: "places/ChIJtest/reviews/0",
      rating: 5,
      relativePublishTimeDescription: "a week ago",
      text: { text: "English text 0", languageCode: "en" },
      originalText: { text: "Original 0", languageCode: "en" },
    }],
  },
});
assert(mapped.reviews.length === 5, "API reviews capped at 5");
assert(!JSON.stringify(mapped).includes("reviewSummary"), "review summary leaked into the cache");
assert(!JSON.stringify(mapped).includes("should be dropped"), "summary text leaked");
assert(mapped.reviews[0].flagContentUri === "", "http flag link dropped");
assert(mapped.reviews.find((review) => review.id.endsWith("/0")).translations.en.relativeTime === "a week ago", "english relative time");
assert(mapped.reviews[0].visitDate.month === 6, "visit date");
assert(sameGoogleSubstance(mapped, { ...mapped, fetchedAt: "2000-01-01T00:00:00Z" }), "fetchedAt ignored in comparison");

const older = { id: "1", timestamp: "2026-01-01T00:00:00.000Z", permalink: "https://www.instagram.com/p/old/", caption: "keep", localMedia: "media/instagram/1.jpg", via: ["hashtag"] };
const newer = { id: "1", timestamp: "2026-12-01T00:00:00.000Z", permalink: "https://www.instagram.com/p/old/", caption: "", localMedia: null, via: ["account"], mediaUrl: "https://scontent.cdninstagram.com/v/img.jpg" };
const merged = mergePosts(
  [older],
  [newer, ...Array.from({ length: 60 }, (_, index) => ({
    id: `n${index}`,
    timestamp: `2026-01-${String((index % 28) + 1).padStart(2, "0")}T00:00:00.000Z`,
    permalink: "https://www.instagram.com/p/x/",
  }))],
);
assert(merged.length === 50, "cap 50");
assert(merged[0].id === "1", "newest post stays first");
const kept = merged.find((post) => post.id === "1");
assert(kept.localMedia === "media/instagram/1.jpg", "thumbnail path preserved");
assert(kept.caption === "keep", "empty caption does not wipe the saved one");
assert(kept.via.includes("account") && kept.via.includes("hashtag"), "sources merge");

assert(normalizeTimestamp(1700000000).startsWith("2023-11-14"), "unix seconds");
assert(normalizeTimestamp("2026-05-01T12:00:00+0000").startsWith("2026-05-01"), "iso timestamp");
assert(isAllowedMediaUrl("https://scontent.cdninstagram.com/v/a.jpg"), "cdn allowed");
assert(!isAllowedMediaUrl("http://scontent.cdninstagram.com/v/a.jpg"), "http rejected");
assert(!isAllowedMediaUrl("https://evil.example/scontent.cdninstagram.com"), "foreign host rejected");
assert(isInstagramPermalink("https://www.instagram.com/p/abc/"), "permalink");
assert(!isInstagramPermalink("https://example.com/p/abc/"), "foreign permalink");
assert(!stripAccessToken("https://scontent.cdninstagram.com/v/a.jpg?access_token=SECRET").includes("SECRET"), "token stripped");
assert(mediaFilename("1789").endsWith(".jpg"), "filename");

const normalized = normalizeMedia({
  id: "99",
  media_type: "IMAGE",
  media_url: "https://scontent.cdninstagram.com/v/a.jpg?access_token=SECRET",
  permalink: "https://www.instagram.com/p/abc/",
  caption: "Hej",
  timestamp: "2026-05-01T12:00:00+0000",
}, "hashtag");
assert(normalized && !normalized.mediaUrl.includes("SECRET"), "normalized media strips token");
assert(normalizeMedia({ id: "1", permalink: "https://example.com/p/a" }, "account") == null, "bad permalink dropped");

const banned = [
  "write a review",
  "skriv ett omdöme",
  "skriv en recension",
  "bewertung schreiben",
  "schrijf een review",
  "ai-generated",
  "ai-sammanfattning",
  "review summary",
];
for (const relative of ["widgets/reviews.js", "widgets/instagram.js", "widgets/reviews.html", "widgets/instagram.html", "index.html"]) {
  const source = read(relative).toLowerCase();
  for (const phrase of banned) assert(!source.includes(phrase), `${relative} contains ${phrase}`);
}

const widgetSource = ["widgets/reviews.js", "widgets/instagram.js"].map(read).join("\n");
assert(!/fonts\.googleapis|googletagmanager|google-analytics|cdn\.elfsight/i.test(widgetSource), "third-party script");
assert(read("widgets/reviews.js").includes('alt: "Google Maps"'), "Google Maps attribution label");
assert(read("README.md").includes("GOOGLE_PLACES_API_KEY"), "readme mentions Google secret");
assert(read("README.md").includes("IG_ACCESS_TOKEN"), "readme mentions Instagram secret");
assert(read("index.html").includes("widgets/reviews.js"), "demo includes reviews");
assert(read("index.html").includes("widgets/instagram.js"), "demo includes instagram");
assert(read("index.html").includes("widgets/things.js"), "demo includes things");
const things = JSON.parse(read("data/things.json"));
for (const season of ["winter", "spring", "summer", "autumn"]) {
  assert(Array.isArray(things.seasons?.[season]?.items) && things.seasons[season].items.length > 0, `things season ${season}`);
}
const thingsBlob = JSON.stringify(things).toLowerCase();
for (const phrase of ["swimming", "bathing", "bada", "simma"]) {
  assert(!thingsBlob.includes(phrase), `things content mentions ${phrase}`);
}
for (const season of Object.values(things.seasons)) {
  for (const item of season.items) {
    assert(item.file && item.file.startsWith("assets/things/"), `local image for ${item.id}`);
    assert(existsSync(path.join(root, item.file)), `missing ${item.file}`);
    for (const lang of ["sv", "en", "de", "nl"]) {
      assert(item.title?.[lang] && item.alt?.[lang], `${item.id} ${lang}`);
    }
  }
}
for (const lang of ["sv", "en", "de", "nl"]) {
  assert(read("widgets/reviews.js").includes(`${lang}:`), `reviews strings ${lang}`);
  assert(read("widgets/instagram.js").includes(`${lang}:`), `instagram strings ${lang}`);
}

for (const file of walk(root)) {
  if (!/\.(mjs|js|html|yml|md|json|css)$/.test(file)) continue;
  const text = readFileSync(file, "utf8");
  assert(!/AIza[0-9A-Za-z_-]{20,}/.test(text), `possible Google key in ${path.relative(root, file)}`);
  assert(!/EAA[A-Za-z0-9]{20,}/.test(text), `possible Meta token in ${path.relative(root, file)}`);
}

if (failed) {
  console.error(`${failed} check(s) failed`);
  process.exit(1);
}
console.log("self-check ok");
