(function () {
  const SCRIPT = document.currentScript;
  const DEFAULT_ACCENT = "#2f5d50";
  const SOURCES = ["google", "airbnb", "booking"];
  const POLICY = "https://support.google.com/contributionpolicy/answer/7422880";

  const I18N = {
    en: {
      heading: "Reviews",
      readMore: "Read more",
      showLess: "Show less",
      all: "All",
      google: "Google",
      airbnb: "Airbnb",
      booking: "Booking.com",
      exampleBanner: "These are example reviews. Replace them in data/reviews.json.",
      exampleBadge: "Example",
      empty: "No reviews yet.",
      noMatch: "No reviews from this source.",
      averageShown: "Average of the reviews shown here",
      listedRating: "Overall rating",
      on: "on",
      aboutDate: "about {date}",
      hostReply: "Response from the host",
      hideHostReply: "Hide response",
      translatedByAirbnb: "Translated by Airbnb",
      viaAirbnb: "Translated (via Airbnb's English translation)",
      platformOne: "1 review",
      platformMany: "{n} reviews",
      officialGoogle: "Rating on Google",
      outOf: "of",
      googleOrder: "Google returns at most five reviews, chosen by relevance. Below, reviews are sorted by date, newest first.",
      viewOnMaps: "View on Google Maps",
      report: "Report review",
      showTranslation: "Show translation",
      showOriginal: "Show original",
      translatedFrom: "Translated from {lang}",
      originalLanguage: "Original language: {lang}",
      visited: "Visited {date}",
      policy: "Google does not verify every review, but it removes content that breaks its policies.",
      policyLink: "Review policy",
      prev: "Previous reviews",
      next: "Next reviews",
      loading: "Loading reviews…",
      loadError: "The reviews could not be loaded.",
      moreOn: "More on {source}",
      viewOn: "View on {source}",
      shownOne: "1 review here",
      shownMany: "{n} reviews here",
      googleOne: "1 review on Google",
      googleMany: "{n} reviews on Google",
      filters: "Filter by source",
      fromGoogle: "From Google Maps",
      stars: "{rating} of {scale}",
    },
    sv: {
      heading: "Omdömen",
      readMore: "Läs mer",
      showLess: "Visa mindre",
      all: "Alla",
      google: "Google",
      airbnb: "Airbnb",
      booking: "Booking.com",
      exampleBanner: "Det här är exempelomdömen. Byt ut dem i data/reviews.json.",
      exampleBadge: "Exempel",
      empty: "Inga omdömen ännu.",
      noMatch: "Inga omdömen från den här källan.",
      averageShown: "Medel av omdömena som visas här",
      listedRating: "Samlat betyg",
      on: "på",
      aboutDate: "cirka {date}",
      hostReply: "Svar från värden",
      hideHostReply: "Dölj svar",
      translatedByAirbnb: "Översatt av Airbnb",
      viaAirbnb: "Översatt (via Airbnbs engelska översättning)",
      platformOne: "1 omdöme",
      platformMany: "{n} omdömen",
      officialGoogle: "Betyg på Google",
      outOf: "av",
      googleOrder: "Google skickar högst fem omdömen, valda efter relevans. Här nedanför sorteras omdömena efter datum, nyast först.",
      viewOnMaps: "Visa på Google Maps",
      report: "Rapportera omdöme",
      showTranslation: "Visa översättning",
      showOriginal: "Visa original",
      translatedFrom: "Översatt från {lang}",
      originalLanguage: "Originalspråk: {lang}",
      visited: "Besök {date}",
      policy: "Google verifierar inte varje omdöme, men tar bort innehåll som bryter mot deras regler.",
      policyLink: "Omdömespolicy",
      prev: "Föregående omdömen",
      next: "Nästa omdömen",
      loading: "Hämtar omdömen…",
      loadError: "Omdömena kunde inte hämtas.",
      moreOn: "Fler på {source}",
      viewOn: "Visa på {source}",
      shownOne: "1 omdöme här",
      shownMany: "{n} omdömen här",
      googleOne: "1 omdöme på Google",
      googleMany: "{n} omdömen på Google",
      filters: "Filtrera på källa",
      fromGoogle: "Från Google Maps",
      stars: "{rating} av {scale}",
    },
    de: {
      heading: "Bewertungen",
      readMore: "Mehr lesen",
      showLess: "Weniger anzeigen",
      all: "Alle",
      google: "Google",
      airbnb: "Airbnb",
      booking: "Booking.com",
      exampleBanner: "Das sind Beispielbewertungen. Ersetze sie in data/reviews.json.",
      exampleBadge: "Beispiel",
      empty: "Noch keine Bewertungen.",
      noMatch: "Keine Bewertungen von dieser Quelle.",
      averageShown: "Durchschnitt der hier gezeigten Bewertungen",
      listedRating: "Gesamtbewertung",
      on: "auf",
      aboutDate: "etwa {date}",
      hostReply: "Antwort der Gastgeber",
      hideHostReply: "Antwort ausblenden",
      translatedByAirbnb: "Von Airbnb übersetzt",
      viaAirbnb: "Übersetzt (über Airbnbs englische Übersetzung)",
      platformOne: "1 Bewertung",
      platformMany: "{n} Bewertungen",
      officialGoogle: "Bewertung bei Google",
      outOf: "von",
      googleOrder: "Google liefert höchstens fünf Bewertungen, ausgewählt nach Relevanz. Unten sind sie nach Datum sortiert, neueste zuerst.",
      viewOnMaps: "Auf Google Maps ansehen",
      report: "Bewertung melden",
      showTranslation: "Übersetzung anzeigen",
      showOriginal: "Original anzeigen",
      translatedFrom: "Übersetzt · Original: {lang}",
      originalLanguage: "Originalsprache: {lang}",
      visited: "Besuch {date}",
      policy: "Google prüft nicht jede Bewertung, entfernt aber Inhalte, die gegen die Richtlinien verstoßen.",
      policyLink: "Bewertungsrichtlinie",
      prev: "Vorherige Bewertungen",
      next: "Nächste Bewertungen",
      loading: "Bewertungen werden geladen…",
      loadError: "Die Bewertungen konnten nicht geladen werden.",
      moreOn: "Mehr auf {source}",
      viewOn: "Auf {source} ansehen",
      shownOne: "1 Bewertung hier",
      shownMany: "{n} Bewertungen hier",
      googleOne: "1 Bewertung bei Google",
      googleMany: "{n} Bewertungen bei Google",
      filters: "Nach Quelle filtern",
      fromGoogle: "Von Google Maps",
      stars: "{rating} von {scale}",
    },
    nl: {
      heading: "Beoordelingen",
      readMore: "Lees meer",
      showLess: "Minder tonen",
      all: "Alles",
      google: "Google",
      airbnb: "Airbnb",
      booking: "Booking.com",
      exampleBanner: "Dit zijn voorbeeldbeoordelingen. Vervang ze in data/reviews.json.",
      exampleBadge: "Voorbeeld",
      empty: "Nog geen beoordelingen.",
      noMatch: "Geen beoordelingen van deze bron.",
      averageShown: "Gemiddelde van de beoordelingen die hier staan",
      listedRating: "Totaalscore",
      on: "op",
      aboutDate: "ongeveer {date}",
      hostReply: "Antwoord van de host",
      hideHostReply: "Verberg antwoord",
      translatedByAirbnb: "Vertaald door Airbnb",
      viaAirbnb: "Vertaald (via Airbnb's Engelse vertaling)",
      platformOne: "1 beoordeling",
      platformMany: "{n} beoordelingen",
      officialGoogle: "Beoordeling op Google",
      outOf: "van",
      googleOrder: "Google stuurt hoogstens vijf beoordelingen, gekozen op relevantie. Hieronder staan ze op datum, nieuwste eerst.",
      viewOnMaps: "Bekijk op Google Maps",
      report: "Beoordeling melden",
      showTranslation: "Toon vertaling",
      showOriginal: "Origineel tonen",
      translatedFrom: "Vertaald · origineel: {lang}",
      originalLanguage: "Oorspronkelijke taal: {lang}",
      visited: "Bezoek {date}",
      policy: "Google controleert niet elke beoordeling, maar verwijdert inhoud die tegen de regels ingaat.",
      policyLink: "Beoordelingsbeleid",
      prev: "Vorige beoordelingen",
      next: "Volgende beoordelingen",
      loading: "Beoordelingen laden…",
      loadError: "De beoordelingen konden niet worden geladen.",
      moreOn: "Meer op {source}",
      viewOn: "Bekijk op {source}",
      shownOne: "1 beoordeling hier",
      shownMany: "{n} beoordelingen hier",
      googleOne: "1 beoordeling op Google",
      googleMany: "{n} beoordelingen op Google",
      filters: "Filter op bron",
      fromGoogle: "Van Google Maps",
      stars: "{rating} van {scale}",
    },
  };

  function messages(lang) {
    const pack = I18N[lang] || I18N.sv;
    const formatCount = (n) => new Intl.NumberFormat(lang).format(n);
    return {
      ...pack,
      shownCount(n) {
        return n === 1 ? pack.shownOne : pack.shownMany.replace("{n}", formatCount(n));
      },
      googleCount(n) {
        return n === 1 ? pack.googleOne : pack.googleMany.replace("{n}", formatCount(n));
      },
      platformCount(n) {
        return n === 1 ? pack.platformOne : pack.platformMany.replace("{n}", formatCount(n));
      },
      fill(template, values) {
        return template.replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");
      },
    };
  }

  function h(tag, props, kids) {
    const node = document.createElement(tag);
    Object.entries(props || {}).forEach(([key, value]) => {
      if (value == null || value === false) return;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = String(value);
      else node.setAttribute(key, String(value));
    });
    (kids || []).forEach((kid) => {
      if (kid != null && kid !== false) node.append(kid);
    });
    return node;
  }

  function normalizeLang(value) {
    const code = String(value || "").toLowerCase().slice(0, 2);
    return I18N[code] ? code : "sv";
  }

  function safeColor(value) {
    const color = String(value || "").trim();
    if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(color)) return color;
    if (/^(rgb|hsl)a?\(\s*[0-9.%\s,/]+\)$/.test(color)) return color;
    return DEFAULT_ACCENT;
  }

  function safeFont(value) {
    const font = String(value || "").trim();
    if (!font || font.length > 160) return "";
    if (/[{};\\<>]|url\s*\(|expression\s*\(/i.test(font)) return "";
    return font;
  }

  function httpsUrl(value) {
    try {
      const url = new URL(value);
      return url.protocol === "https:" ? url.href : "";
    } catch {
      return "";
    }
  }

  function googleAvatar(value) {
    const url = httpsUrl(value);
    if (!url) return "";
    try {
      const host = new URL(url).hostname;
      if (host.endsWith(".googleusercontent.com") || host.endsWith(".ggpht.com")) return url;
    } catch {
      return "";
    }
    return "";
  }

  function resolveTheme(theme) {
    if (theme === "dark" || theme === "light") return theme;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function readOptions(node, extra) {
    const data = node.dataset;
    const theme = ["light", "dark", "auto"].includes(data.theme) ? data.theme : "light";
    const layout = data.layout === "grid" ? "grid" : "carousel";
    const sources = String(data.sources || "")
      .split(/[\s,]+/)
      .map((item) => item.trim().toLowerCase())
      .filter((item) => SOURCES.includes(item));
    const source = SOURCES.includes(data.source) ? data.source : "";
    const max = Number(data.max);
    const minRating = Number(data.minRating);
    return {
      lang: normalizeLang(data.lang),
      theme,
      themeResolved: resolveTheme(theme),
      accent: safeColor(data.accent),
      layout,
      filter: !/^(0|false|off|no)$/i.test(data.filter || ""),
      source: sources.length && !sources.includes(source) ? "" : source,
      sources: sources.length ? sources : null,
      minRating: Number.isFinite(minRating) && minRating > 0 ? minRating : 0,
      max: Number.isFinite(max) && max > 0 ? Math.floor(max) : 0,
      font: safeFont(data.font),
      base: extra.base,
      iframe: Boolean(extra.iframe),
    };
  }

  function ensureCss(script) {
    const href = new URL("reviews.css", script.src).href;
    return new Promise((resolve) => {
      let link = document.querySelector('link[data-aviken-css="reviews"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        link.dataset.avikenCss = "reviews";
        document.head.appendChild(link);
      }
      if (link.sheet || link.dataset.loaded === "1") {
        resolve();
        return;
      }
      link.addEventListener("load", () => {
        link.dataset.loaded = "1";
        resolve();
      }, { once: true });
      link.addEventListener("error", () => resolve(), { once: true });
    });
  }

  async function loadJson(url) {
    const response = await fetch(url, { credentials: "omit", cache: "no-cache" });
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  }

  async function loadData(base) {
    const curated = await loadJson(new URL("data/reviews.json", base));
    let places = null;
    try {
      places = await loadJson(new URL("data/google-places.json", base));
    } catch {
      places = null;
    }
    return { curated, places };
  }

  function fold(value) {
    return String(value || "").toLowerCase().replace(/\s+/g, " ").trim();
  }

  function sameGoogleReview(manual, api) {
    if (manual.googleReviewName && manual.googleReviewName === api.id) return true;
    if (!fold(manual.author) || fold(manual.author) !== fold(api.author)) return false;
    const left = fold(manual.text).slice(0, 80);
    const right = fold(api.originalText || api.text).slice(0, 80);
    if (left && right && (left === right || left.startsWith(right) || right.startsWith(left))) return true;
    const manualDate = String(manual.date || "").slice(0, 10);
    const apiDate = String(api.date || "").slice(0, 10);
    return Boolean(manualDate && manualDate === apiDate && Number(manual.rating) === Number(api.rating));
  }

  function stamp(review) {
    if (review.publishTime) {
      const published = Date.parse(review.publishTime);
      if (!Number.isNaN(published)) return published;
    }
    const value = String(review.date || "");
    const day = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
    if (day) return Date.UTC(Number(day[1]), Number(day[2]) - 1, Number(day[3]), 12);
    const month = /^(\d{4})-(\d{2})$/.exec(value);
    if (month) return Date.UTC(Number(month[1]), Number(month[2]) - 1, review.approximate ? 1 : 15, 12);
    return 0;
  }

  function combine(curated, places) {
    const api = Array.isArray(places?.reviews) ? places.reviews : [];
    const manual = Array.isArray(curated?.reviews) ? curated.reviews : [];
    const kept = manual.filter((review) => review?.source !== "google" || !api.some((item) => sameGoogleReview(review, item)));
    return [...kept, ...api]
      .filter((review) => review && SOURCES.includes(review.source))
      .sort((a, b) => stamp(b) - stamp(a));
  }

  function hasPlaces(places) {
    if (!places) return false;
    return typeof places.rating === "number" || (Array.isArray(places.reviews) && places.reviews.length > 0);
  }

  function ratingDigits(value) {
    const hundredths = Math.round(Math.abs(Number(value)) * 100);
    return hundredths % 10 === 0 ? 1 : 2;
  }

  function formatRating(value, lang) {
    const digits = ratingDigits(value);
    return new Intl.NumberFormat(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
  }

  function formatDate(value, lang) {
    const monthOnly = /^(\d{4})-(\d{2})$/.exec(String(value || ""));
    if (monthOnly) {
      const date = new Date(Number(monthOnly[1]), Number(monthOnly[2]) - 1, 1);
      return new Intl.DateTimeFormat(lang, { year: "numeric", month: "long" }).format(date);
    }
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ""));
    if (!match) return "";
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    return new Intl.DateTimeFormat(lang, { year: "numeric", month: "short", day: "numeric" }).format(date);
  }

  function formatReviewDate(review, lang, t) {
    const formatted = formatDate(review.date || review.publishTime, lang);
    if (review.approximate && formatted) return t.fill(t.aboutDate, { date: formatted });
    return formatted;
  }

  function normalizedStars(review) {
    const scale = Number(review.ratingScale) || (review.source === "booking" ? 10 : 5);
    if (typeof review.rating !== "number" || !scale) return null;
    return (review.rating / scale) * 5;
  }

  function sourceAllowed(source, options) {
    return !options.sources || options.sources.includes(source);
  }

  function languageName(code, lang) {
    if (!code) return "";
    try {
      return new Intl.DisplayNames([lang], { type: "language" }).of(String(code).slice(0, 2)) || code;
    } catch {
      return code;
    }
  }

  function regionName(code, lang) {
    if (!code) return "";
    if (/^[A-Za-z]{2}$/.test(code)) {
      try {
        return new Intl.DisplayNames([lang], { type: "region" }).of(code.toUpperCase()) || code;
      } catch {
        return code;
      }
    }
    return String(code);
  }

  function formatVisit(visit, lang) {
    if (!visit || !visit.year || !visit.month) return "";
    const date = new Date(Number(visit.year), Number(visit.month) - 1, 1);
    return new Intl.DateTimeFormat(lang, { month: "long", year: "numeric" }).format(date);
  }

  function sourceName(source, t) {
    if (source === "google") return t.google;
    if (source === "airbnb") return t.airbnb;
    return t.booking;
  }

  function summaryFor(source, reviews, places, aggregates, t, lang) {
    const rated = reviews.filter((review) => review.source === source && typeof review.rating === "number");
    const aggregate = aggregates?.[source] || {};
    const official = source === "google" && typeof places?.rating === "number";
    let rating;
    let scale;
    let caption;
    let countText;
    let url = "";
    if (official) {
      rating = places.rating;
      scale = 5;
      caption = t.officialGoogle;
      countText = typeof places.userRatingCount === "number" ? t.googleCount(places.userRatingCount) : t.shownCount(rated.length);
      url = httpsUrl(places.googleMapsUri);
    } else if (typeof aggregate.rating === "number") {
      rating = aggregate.rating;
      scale = Number(aggregate.scale) || (source === "booking" ? 10 : 5);
      caption = t.listedRating;
      countText = typeof aggregate.count === "number" ? t.platformCount(aggregate.count) : "";
      url = httpsUrl(aggregate.url);
    } else if (rated.length) {
      scale = Number(rated[0].ratingScale) || (source === "booking" ? 10 : 5);
      rating = rated.reduce((sum, review) => sum + Number(review.rating), 0) / rated.length;
      caption = t.averageShown;
      countText = t.shownCount(rated.length);
    } else {
      return null;
    }
    return { rating, scale, caption, countText, url, stars: (rating / scale) * 5 };
  }

  function starRow(valueOutOfFive, label) {
    const percent = Math.max(0, Math.min(100, (valueOutOfFive / 5) * 100));
    const wrap = h("span", { class: "aviken-stars", role: "img", "aria-label": label });
    wrap.style.setProperty("--aviken-fill", `${percent}%`);
    wrap.append(h("span", { class: "aviken-stars-base", "aria-hidden": "true", text: "★★★★★" }));
    wrap.append(h("span", { class: "aviken-stars-fill", "aria-hidden": "true", text: "★★★★★" }));
    return wrap;
  }

  function badge(source, t, href) {
    const props = { class: `aviken-badge aviken-badge-${source}`, text: sourceName(source, t) };
    if (!href) return h("span", props);
    return h("a", { ...props, href, target: "_blank", rel: "noopener noreferrer" });
  }

  function listingUrl(source, state) {
    return httpsUrl(state.data?.curated?.aggregates?.[source]?.url);
  }

  function aggregateHeader(aggregates, places, options, t, lang) {
    const parts = [];
    ["airbnb", "booking", "google"].forEach((source) => {
      if (!sourceAllowed(source, options)) return;
      const fromApi = source === "google" && typeof places?.rating === "number";
      const aggregate = aggregates?.[source] || {};
      const rating = fromApi ? places.rating : aggregate.rating;
      const scale = fromApi ? 5 : Number(aggregate.scale) || (source === "booking" ? 10 : 5);
      const count = fromApi && typeof places.userRatingCount === "number" ? places.userRatingCount : aggregate.count;
      if (typeof rating !== "number" || typeof count !== "number") return;
      const shown = formatRating(rating, lang);
      const score = scale === 10 ? `${shown}/${scale}` : `${shown} ★`;
      parts.push(`${score} ${t.on} ${sourceName(source, t)} (${new Intl.NumberFormat(lang).format(count)})`);
    });
    return parts.join(" · ");
  }

  function scoreCard(source, summary, t, lang) {
    const card = h("div", { class: "aviken-score" });
    card.append(badge(source, t, summary && summary.url));
    if (!summary) {
      card.append(h("p", { class: "aviken-muted", text: t.empty }));
      return card;
    }
    const label = t.fill(t.stars, { rating: formatRating(summary.rating, lang), scale: String(summary.scale) });
    card.append(starRow(summary.stars, label));
    const line = h("p", { class: "aviken-score-line" });
    line.append(h("strong", { text: formatRating(summary.rating, lang) }));
    line.append(h("span", { text: `${t.outOf} ${summary.scale}` }));
    card.append(line);
    card.append(h("p", { class: "aviken-muted", text: summary.caption }));
    if (summary.countText) card.append(h("p", { class: "aviken-muted", text: summary.countText }));
    if (summary.url) {
      card.append(h("a", {
        href: summary.url,
        target: "_blank",
        rel: "noopener noreferrer",
        text: t.fill(t.moreOn, { source: sourceName(source, t) }),
      }));
    }
    return card;
  }

  function originalCodes(review) {
    const list = Array.isArray(review.languages) && review.languages.length ? review.languages : [review.language];
    return list.filter(Boolean).map((code) => String(code).toLowerCase().slice(0, 2));
  }

  const FROM_NAMES = {
    sv: { de: "tyska", en: "engelska", sv: "svenska", nl: "nederländska", cs: "tjeckiska" },
    en: { de: "German", en: "English", sv: "Swedish", nl: "Dutch", cs: "Czech" },
    de: { de: "Deutschen", en: "Englischen", sv: "Schwedischen", nl: "Niederländischen", cs: "Tschechischen" },
    nl: { de: "Duits", en: "Engels", sv: "Zweeds", nl: "Nederlands", cs: "Tsjechisch" },
  };

  function translatedFromNote(codes, lang) {
    const names = codes.map((code) => FROM_NAMES[lang]?.[code] || code).filter(Boolean);
    if (!names.length) return "";
    if (lang === "de") {
      if (names.length === 1) return `Aus dem ${names[0]} übersetzt`;
      return `Aus dem ${names[0]} und dem ${names.slice(1).join(" und dem ")} übersetzt`;
    }
    if (lang === "nl") {
      if (names.length === 1) return `Vertaald uit het ${names[0]}`;
      return `Vertaald uit het ${names.join(" en het ")}`;
    }
    if (lang === "en") return `Translated from ${names.join(" and ")}`;
    return `Översatt från ${names.join(" och ")}`;
  }

  function reviewBody(review, lang, showingTranslation) {
    if (review.origin === "places-api") {
      const original = review.originalText || "";
      const translation = review.translations?.[lang]?.text || "";
      if (showingTranslation && translation && translation.trim() !== original.trim()) {
        return { text: translation, hostReply: "", mode: "translation", canToggle: true };
      }
      return { text: original || translation, hostReply: "", mode: "original", canToggle: Boolean(translation) };
    }
    const codes = originalCodes(review);
    const pack = review.translations?.[lang];
    const inLanguage = codes.includes(lang);
    const forceOriginal = showingTranslation === false;
    const showOriginal = forceOriginal || inLanguage || !pack?.text;
    if (showOriginal) {
      return {
        text: review.text || "",
        hostReply: review.hostReply || "",
        mode: "original",
        canToggle: Boolean(pack?.text) && !inLanguage,
        codes,
      };
    }
    return {
      text: pack.text,
      hostReply: pack.hostReply || "",
      mode: "translation",
      canToggle: true,
      codes,
    };
  }

  function authorNode(review) {
    const initial = String(review.author || "?").trim().slice(0, 1).toUpperCase() || "?";
    const photo = googleAvatar(review.authorPhotoUri);
    const avatar = photo
      ? h("img", { class: "aviken-avatar", src: photo, alt: "", width: "36", height: "36", loading: "lazy", decoding: "async" })
      : h("span", { class: "aviken-avatar-fallback", "aria-hidden": "true", text: initial });
    if (photo) {
      avatar.addEventListener("error", () => {
        avatar.replaceWith(h("span", { class: "aviken-avatar-fallback", "aria-hidden": "true", text: initial }));
      });
    }
    const name = h("span", { text: review.author || "" });
    const href = httpsUrl(review.authorUri);
    if (!href) return h("div", { class: "aviken-author" }, [avatar, name]);
    return h("a", { class: "aviken-author", href, target: "_blank", rel: "noopener noreferrer" }, [avatar, name]);
  }

  function reviewCard(review, state) {
    const { options } = state;
    const t = messages(options.lang);
    const body = review.origin === "places-api"
      ? reviewBody(review, options.lang, state.translated.has(review.id))
      : reviewBody(review, options.lang, state.forceOriginal.has(review.id) ? false : undefined);
    const scale = Number(review.ratingScale) || (review.source === "booking" ? 10 : 5);
    const card = h("article", { class: "aviken-card", "data-source": review.source, "data-id": review.id || "" });
    const top = h("div", { class: "aviken-card-top" });
    top.append(badge(review.source, t, listingUrl(review.source, state) || httpsUrl(review.url)));
    if (review.example) top.append(h("span", { class: "aviken-pill", text: t.exampleBadge }));
    card.append(top);
    if (typeof review.rating === "number") {
      const ratingLine = h("div", { class: "aviken-card-top" });
      const label = t.fill(t.stars, { rating: formatRating(review.rating, options.lang), scale: String(scale) });
      ratingLine.append(starRow((review.rating / scale) * 5, label));
      ratingLine.append(h("span", { class: "aviken-scale", text: `${formatRating(review.rating, options.lang)} / ${scale}` }));
      card.append(ratingLine);
    }
    card.append(authorNode(review));
    const metaBits = [formatReviewDate(review, options.lang, t), regionName(review.country, options.lang)];
    const relative = review.origin === "places-api" ? review.translations?.[options.lang]?.relativeTime : "";
    if (relative) metaBits.push(relative);
    const meta = metaBits.filter(Boolean).join(" · ");
    if (meta) card.append(h("p", { class: "aviken-muted", text: meta }));
    const text = h("p", { class: "aviken-text aviken-body", text: body.text });
    if (body.text.length > 180) text.setAttribute("data-clamped", "1");
    card.append(text);
    if (body.text.length > 180) {
      card.append(h("button", { type: "button", class: "aviken-textbtn", "data-action": "more", text: t.readMore }));
    }
    const originalLanguage = review.origin === "places-api" ? review.originalLanguage : review.language;
    let note = "";
    if (review.origin === "places-api") {
      if (body.mode === "translation" && originalLanguage) {
        note = t.fill(t.translatedFrom, { lang: languageName(originalLanguage, options.lang) });
      }
    } else if (body.mode === "translation" && review.translated && review.source === "airbnb") {
      note = t.viaAirbnb;
    } else if (body.mode === "translation") {
      note = translatedFromNote(body.codes || originalCodes(review), options.lang);
    } else if (body.mode === "original" && review.translated && review.source === "airbnb") {
      note = t.translatedByAirbnb;
    }
    if (note) card.append(h("p", { class: "aviken-note", text: note }));
    const apiTranslation = review.origin === "places-api" ? review.translations?.[options.lang]?.text : "";
    const canToggle = review.origin === "places-api"
      ? Boolean(apiTranslation && originalLanguage && apiTranslation.trim() !== String(review.originalText || "").trim())
      : body.canToggle;
    if (canToggle) {
      const showingOriginal = body.mode === "original";
      card.append(h("button", {
        type: "button",
        class: "aviken-textbtn",
        "data-action": review.origin === "places-api" ? "translation" : "original",
        "aria-pressed": showingOriginal ? "true" : "false",
        text: showingOriginal ? t.showTranslation : t.showOriginal,
      }));
    }
    const visit = formatVisit(review.visitDate, options.lang);
    if (visit) card.append(h("p", { class: "aviken-muted", text: t.fill(t.visited, { date: visit }) }));
    const links = h("div", { class: "aviken-links" });
    const maps = httpsUrl(review.url) || (review.origin === "places-api" ? httpsUrl(state.data.places?.googleMapsUri) : "");
    if (review.origin === "places-api" && maps) {
      links.append(h("a", { href: maps, target: "_blank", rel: "noopener noreferrer", text: t.viewOnMaps }));
    } else if (maps) {
      links.append(h("a", {
        href: maps,
        target: "_blank",
        rel: "noopener noreferrer",
        text: t.fill(t.viewOn, { source: sourceName(review.source, t) }),
      }));
    }
    const report = httpsUrl(review.flagContentUri);
    if (report) links.append(h("a", { href: report, target: "_blank", rel: "noopener noreferrer", text: t.report }));
    if (links.childNodes.length) card.append(links);
    if (body.hostReply) {
      card.append(h("button", { type: "button", class: "aviken-textbtn", "data-action": "reply", text: t.hostReply }));
      card.append(h("div", { class: "aviken-reply", hidden: "hidden" }, [
        h("p", { class: "aviken-text", text: body.hostReply }),
      ]));
    }
    return card;
  }

  function paint(root) {
    const state = root._aviken;
    const options = state.options;
    const t = messages(options.lang);
    root.classList.add("aviken-reviews");
    root.dataset.theme = options.themeResolved;
    root.dataset.layout = options.layout;
    root.lang = options.lang;
    root.style.setProperty("--aviken-accent", options.accent);
    root.style.fontFamily = !options.iframe && options.font ? options.font : "";
    if (options.iframe) {
      document.documentElement.lang = options.lang;
      document.title = t.heading;
      document.body.style.margin = "0";
      document.body.style.background = options.themeResolved === "dark" ? "#171614" : "#ffffff";
      document.body.style.color = options.themeResolved === "dark" ? "#f4f1ea" : "#1c1917";
      document.body.style.fontFamily = options.font || 'system-ui, -apple-system, "Segoe UI", sans-serif';
    }
  }

  function render(root) {
    const state = root._aviken;
    const options = state.options;
    const t = messages(options.lang);
    const reviews = state.reviews;
    paint(root);
    const headingId = root.id ? `${root.id}-heading` : `aviken-reviews-heading-${state.seq}`;
    const heading = h("h2", { id: headingId, text: t.heading });
    const pieces = [heading];
    if (reviews.some((review) => review.example)) pieces.push(h("p", { class: "aviken-banner", text: t.exampleBanner }));
    const places = hasPlaces(state.data.places) ? state.data.places : null;
    const summaryLine = aggregateHeader(state.data.curated?.aggregates, places, options, t, options.lang);
    if (summaryLine) pieces.push(h("p", { class: "aviken-agg", text: summaryLine }));
    const showGoogleBox = places && sourceAllowed("google", options) && (state.filter === "all" || state.filter === "google");
    if (showGoogleBox) {
      const box = h("section", { class: "aviken-google", "aria-label": t.fromGoogle });
      const logoName = options.themeResolved === "dark"
        ? "assets/google/GoogleMaps_Logo_White.svg"
        : "assets/google/GoogleMaps_Logo_Gray.svg";
      const logo = h("img", {
        class: "aviken-logo",
        src: new URL(logoName, options.base).href,
        alt: "Google Maps",
        width: "98",
        height: "18",
      });
      box.append(h("div", { class: "aviken-logo-wrap" }, [logo]));
      box.append(scoreCard("google", summaryFor("google", reviews, places, state.data.curated?.aggregates, t, options.lang), t, options.lang));
      box.append(h("p", { class: "aviken-muted", text: t.googleOrder }));
      const policy = h("p", { class: "aviken-muted" });
      policy.append(document.createTextNode(`${t.policy} `));
      policy.append(h("a", { href: `${POLICY}?hl=${options.lang}`, target: "_blank", rel: "noopener noreferrer", text: t.policyLink }));
      box.append(policy);
      pieces.push(box);
    }

    const scoreSources = ["airbnb", "booking", "google"].filter((source) => {
      if (!sourceAllowed(source, options)) return false;
      if (state.filter !== "all" && state.filter !== source) return false;
      if (source === "google" && showGoogleBox) return false;
      return true;
    });
    if (scoreSources.length) {
      const row = h("div", { class: "aviken-scores" });
      scoreSources.forEach((source) => {
        row.append(scoreCard(source, summaryFor(source, reviews, places, state.data.curated?.aggregates, t, options.lang), t, options.lang));
      });
      pieces.push(row);
    }

    if (options.filter) {
      const bar = h("div", { class: "aviken-filters", role: "group", "aria-label": t.filters });
      const choices = [["all", t.all], ...["airbnb", "booking", "google"].filter((source) => sourceAllowed(source, options)).map((source) => [source, sourceName(source, t)])];
      choices.forEach(([value, label]) => {
        bar.append(h("button", {
          type: "button",
          class: "aviken-chip",
          "data-action": "filter",
          "data-source": value,
          "aria-pressed": state.filter === value ? "true" : "false",
          text: label,
        }));
      });
      pieces.push(bar);
    }

    const visible = reviews.filter((review) => {
      if (!sourceAllowed(review.source, options)) return false;
      if (state.filter !== "all" && review.source !== state.filter) return false;
      if (!options.minRating) return true;
      const stars = normalizedStars(review);
      return stars == null || stars + 1e-9 >= options.minRating;
    });
    const limited = options.max ? visible.slice(0, options.max) : visible;
    if (!limited.length) {
      pieces.push(h("p", { class: "aviken-muted", text: reviews.length ? t.noMatch : t.empty }));
    } else {
      const track = h("div", { class: "aviken-track", tabindex: "0" });
      limited.forEach((review) => track.append(reviewCard(review, state)));
      const scroller = h("div", { class: "aviken-scroller" }, [
        h("button", { type: "button", class: "aviken-nav", "data-action": "prev", "aria-label": t.prev, text: "‹" }),
        track,
        h("button", { type: "button", class: "aviken-nav", "data-action": "next", "aria-label": t.next, text: "›" }),
      ]);
      pieces.push(scroller);
    }

    root.replaceChildren(...pieces);
    root.setAttribute("aria-labelledby", headingId);
    window.requestAnimationFrame(() => updateNav(root));
    if (options.iframe && root._avikenSendHeight) root._avikenSendHeight();
  }

  function updateNav(root) {
    const track = root.querySelector(".aviken-track");
    root.querySelectorAll(".aviken-nav").forEach((button) => {
      button.hidden = !track || track.scrollWidth <= track.clientWidth + 4;
    });
  }

  function showStatus(root, text) {
    paint(root);
    const t = messages(root._aviken.options.lang);
    const heading = h("h2", { text: t.heading });
    root.replaceChildren(heading, h("p", { class: "aviken-muted", text }));
    if (root._aviken.options.iframe && root._avikenSendHeight) root._avikenSendHeight();
  }

  function onClick(event) {
    const root = event.currentTarget;
    const button = event.target.closest("button");
    if (!button || !root.contains(button)) return;
    const action = button.dataset.action;
    const state = root._aviken;
    if (!state) return;
    if (action === "filter") {
      state.filter = button.dataset.source || "all";
      render(root);
      return;
    }
    if (action === "more") {
      const text = button.parentElement.querySelector(".aviken-body");
      if (!text) return;
      const clamped = text.getAttribute("data-clamped") === "1";
      text.setAttribute("data-clamped", clamped ? "0" : "1");
      button.textContent = clamped ? messages(state.options.lang).showLess : messages(state.options.lang).readMore;
      if (state.options.iframe && root._avikenSendHeight) root._avikenSendHeight();
      return;
    }
    if (action === "reply") {
      const reply = button.parentElement.querySelector(".aviken-reply");
      if (!reply) return;
      const opening = reply.hasAttribute("hidden");
      if (opening) reply.removeAttribute("hidden");
      else reply.setAttribute("hidden", "");
      button.textContent = opening ? messages(state.options.lang).hideHostReply : messages(state.options.lang).hostReply;
      if (state.options.iframe && root._avikenSendHeight) root._avikenSendHeight();
      return;
    }
    if (action === "translation" || action === "original") {
      const card = button.closest(".aviken-card");
      const id = card?.dataset.id;
      if (!id) return;
      const set = action === "original" ? state.forceOriginal : state.translated;
      if (set.has(id)) set.delete(id);
      else set.add(id);
      render(root);
      return;
    }
    if (action === "prev" || action === "next") {
      const track = root.querySelector(".aviken-track");
      const card = track?.querySelector(".aviken-card");
      if (!track) return;
      const amount = (card ? card.getBoundingClientRect().width : 280) + 12;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      track.scrollBy({ left: (action === "next" ? 1 : -1) * amount, behavior: reduce ? "auto" : "smooth" });
    }
  }

  function bind(root) {
    if (root.dataset.avikenBound === "1") return;
    root.dataset.avikenBound = "1";
    root.addEventListener("click", onClick);
  }

  function bindFrame(root) {
    if (!root._aviken?.options.iframe || root.dataset.avikenResize === "1") return;
    root.dataset.avikenResize = "1";
    const send = () => {
      const height = Math.ceil(document.documentElement.scrollHeight);
      parent.postMessage({ source: "aviken-widget", widget: "reviews", height }, "*");
    };
    root._avikenSendHeight = send;
    if (typeof ResizeObserver === "function") new ResizeObserver(send).observe(document.body);
    send();
  }

  let seq = 0;

  async function mount(node, extra) {
    if (!node) return;
    if (extra && extra.base) node._avikenBase = extra.base;
    const base = (extra && extra.base) || node._avikenBase;
    if (!base) {
      console.warn("Åviken reviews: missing base URL.");
      return;
    }
    const options = readOptions(node, { base, iframe: Boolean(extra && extra.iframe) });
    const request = (node._avikenReq || 0) + 1;
    node._avikenReq = request;
    node._aviken = {
      options,
      filter: options.source || "all",
      translated: new Set(),
      forceOriginal: new Set(),
      data: null,
      reviews: [],
      seq: ++seq,
    };
    bind(node);
    bindFrame(node);
    showStatus(node, messages(options.lang).loading);
    try {
      const data = await loadData(options.base);
      if (node._avikenReq !== request) return;
      node._aviken.data = data;
      node._aviken.reviews = combine(data.curated, data.places);
      render(node);
    } catch {
      if (node._avikenReq !== request) return;
      showStatus(node, messages(options.lang).loadError);
    }
  }

  function copyAttrs(script, node, override) {
    ["lang", "theme", "accent", "layout", "filter", "max", "source", "font", "sources", "min-rating"].forEach((key) => {
      const datasetKey = key.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
      const value = script.dataset[datasetKey];
      if (!value) return;
      if (override || !node.hasAttribute(`data-${key}`)) node.setAttribute(`data-${key}`, value);
    });
  }

  function targets(script) {
    if (script.dataset.target) return [...document.querySelectorAll(script.dataset.target)];
    return [...new Set([...document.querySelectorAll("[data-aviken='reviews'], #aviken-reviews")])];
  }

  async function bootEmbed(script) {
    await ensureCss(script);
    const base = script.dataset.base ? new URL(script.dataset.base, document.baseURI) : new URL("../", script.src);
    const nodes = targets(script);
    if (!nodes.length) {
      console.warn('Åviken reviews: no target. Add <div id="aviken-reviews"></div>.');
      return;
    }
    nodes.forEach((node) => {
      copyAttrs(script, node, Boolean(script.dataset.target));
      mount(node, { base, iframe: false });
    });
  }

  function readQuery(node) {
    const params = new URLSearchParams(location.search);
    ["lang", "theme", "accent", "layout", "filter", "max", "source", "font", "sources", "min-rating"].forEach((key) => {
      const value = params.get(key);
      if (value) node.setAttribute(`data-${key}`, value);
    });
  }

  async function bootFrame(script) {
    await ensureCss(script);
    const node = document.querySelector(script.dataset.target || "#aviken-reviews");
    if (!node) return;
    readQuery(node);
    mount(node, { base: new URL("../", script.src), iframe: true });
  }

  if (!window.__avikenReviewsResize) {
    window.__avikenReviewsResize = true;
    window.addEventListener("resize", () => {
      document.querySelectorAll(".aviken-reviews").forEach(updateNav);
    });
  }

  window.AvikenReviews = { mount };

  if (!SCRIPT) return;
  if (SCRIPT.dataset.embed === "iframe") bootFrame(SCRIPT);
  else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => bootEmbed(SCRIPT));
  else bootEmbed(SCRIPT);
})();
