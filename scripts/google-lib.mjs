export const PLACE_LANGS = ["sv", "en", "de", "nl"];

const PLACE_ID_PATTERN = /^[A-Za-z0-9_-]{10,}$/;

export function assertPlaceId(value) {
  const placeId = String(value || "").trim();
  if (!PLACE_ID_PATTERN.test(placeId)) {
    throw new Error("GOOGLE_PLACE_ID does not look like a Place ID.");
  }
  return placeId;
}

export function httpsOnly(value) {
  if (!value || typeof value !== "string") return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return "";
    return url.href;
  } catch {
    return "";
  }
}

export function isoDate(value) {
  if (!value || typeof value !== "string") return null;
  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value);
  return match ? match[1] : null;
}

export function normalizeVisitDate(value) {
  if (!value || typeof value !== "object") return null;
  const year = Number(value.year);
  const month = Number(value.month);
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) return null;
  return { year, month };
}

function textOf(field) {
  if (typeof field === "string") return field;
  if (!field || typeof field !== "object") return "";
  return typeof field.text === "string" ? field.text : "";
}

function blankReview(review) {
  const originalText = textOf(review.originalText) || textOf(review.text);
  const originalLanguage = review.originalText?.languageCode || review.text?.languageCode || "";
  return {
    id: review.name,
    source: "google",
    origin: "places-api",
    author: review.authorAttribution?.displayName || "",
    authorUri: httpsOnly(review.authorAttribution?.uri),
    authorPhotoUri: httpsOnly(review.authorAttribution?.photoUri),
    rating: typeof review.rating === "number" ? review.rating : null,
    ratingScale: 5,
    date: isoDate(review.publishTime),
    publishTime: typeof review.publishTime === "string" ? review.publishTime : null,
    originalText,
    originalLanguage,
    url: httpsOnly(review.googleMapsUri),
    flagContentUri: httpsOnly(review.flagContentUri),
    visitDate: normalizeVisitDate(review.visitDate),
    translations: {},
  };
}

/**
 * Keep the latest Place Details snapshot.
 * Review text is stored only so the static site can render it, and the fetch
 * overwrites the whole snapshot. reviewSummary is intentionally dropped.
 */
export function mapPlaceResponses(payloadsByLang) {
  const langs = PLACE_LANGS.filter((lang) => payloadsByLang?.[lang]?.id || payloadsByLang?.[lang]?.reviews);
  if (!langs.length) {
    throw new Error("Place Details returned no usable payload.");
  }
  const primary = payloadsByLang.sv || payloadsByLang[langs[0]];
  const reviewsById = new Map();

  for (const lang of langs) {
    const payload = payloadsByLang[lang];
    const reviews = Array.isArray(payload.reviews) ? payload.reviews.slice(0, 5) : [];
    for (const review of reviews) {
      if (!review || typeof review.name !== "string" || !review.name) continue;
      let entry = reviewsById.get(review.name);
      if (!entry) {
        entry = blankReview(review);
        reviewsById.set(review.name, entry);
      } else if (!entry.originalText && textOf(review.originalText)) {
        entry.originalText = textOf(review.originalText);
        entry.originalLanguage = review.originalText?.languageCode || entry.originalLanguage;
      }
      entry.translations[lang] = {
        text: textOf(review.text),
        relativeTime: typeof review.relativePublishTimeDescription === "string"
          ? review.relativePublishTimeDescription
          : "",
      };
    }
  }

  const reviews = [...reviewsById.values()].sort((a, b) => String(b.publishTime || "").localeCompare(String(a.publishTime || "")));

  return {
    fetchedAt: new Date().toISOString(),
    placeId: primary.id || null,
    displayName: primary.displayName?.text || null,
    googleMapsUri: httpsOnly(primary.googleMapsUri),
    rating: typeof primary.rating === "number" ? primary.rating : null,
    userRatingCount: Number.isFinite(primary.userRatingCount) ? primary.userRatingCount : null,
    languages: langs,
    reviews,
    notice: "Latest Places API snapshot. Overwritten on each successful fetch. Not a long-term archive. See README.",
  };
}

export function sameGoogleSubstance(left, right) {
  const strip = (doc) => {
    if (!doc) return null;
    const { fetchedAt, ...rest } = doc;
    return rest;
  };
  return JSON.stringify(strip(left)) === JSON.stringify(strip(right));
}
