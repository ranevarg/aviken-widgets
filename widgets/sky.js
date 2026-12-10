(function () {
  const SCRIPT = document.currentScript;
  const DEFAULT_ACCENT = "#2f5d50";
  const TIME_ZONE = "Europe/Stockholm";

  const I18N = {
    sv: {
      eyebrow: "Natthimlen · Live från Åviken",
      question: "Dansar himlen i natt?",
      intro: "Norrskenschansen, molnen och mörkret över sjön, uppdaterat varje timme för just stugans plats.",
      tonight: "I natt",
      upcoming: "De närmaste nätterna",
      weather: "Vädret",
      low: "Låg chans",
      possible: "Möjligt",
      good: "God chans",
      high: "Hög chans",
      bright: "Ljusa nätter",
      unknown: "Ingen prognos",
      brightCopy: "I maj, juni och juli är nätterna ljusa här. Norrsken syns inte då, och det är inget fel på himlen.",
      chanceCopy: {
        low: "Norrsken är osannolikt i natt.",
        possible: "Norrsken kan synas om himlen är tillräckligt mörk.",
        good: "God chans till norrsken om molnen spricker upp.",
        high: "Hög chans till norrsken i natt.",
      },
      clouds: "Täta moln dämpar chansen.",
      darkFrom: "Mörkt från ca {start} till {end}",
      neverDark: "Det blir inte riktigt mörkt i natt.",
      activity: "Norrskensaktivitet: {level} (Kp {kp})",
      activityLow: "låg",
      activityPossible: "måttlig",
      activityGood: "god",
      activityHigh: "hög",
      dirs: ["N", "NÖ", "Ö", "SÖ", "S", "SV", "V", "NV"],
      dark: "Mörkt",
      best: "Bäst",
      polar: "Polarnatt. Solen stannar under horisonten.",
      cloud: "Moln",
      wind: "Vind",
      precip: "Nederbörd",
      updated: "Uppdaterad",
      credit: "Data: MET Norway, NOAA SWPC",
      loading: "Hämtar himlen…",
      loadError: "Prognosen kunde inte hämtas.",
      empty: "Ingen prognos ännu.",
      localTime: "tider vid stugan",
    },
    en: {
      eyebrow: "The night sky · Live from Åviken",
      question: "Will the sky dance tonight?",
      intro: "Aurora chance, cloud cover and darkness over the lake, updated every hour for the cabin's exact spot.",
      tonight: "Tonight",
      upcoming: "The next nights",
      weather: "Weather",
      low: "Low chance",
      possible: "Possible",
      good: "Good chance",
      high: "High chance",
      bright: "Bright nights",
      unknown: "No forecast",
      brightCopy: "In May, June and July the nights are bright here. The aurora will not show, and the sky is doing what it should.",
      chanceCopy: {
        low: "The aurora is unlikely tonight.",
        possible: "The aurora may show if the sky is dark enough.",
        good: "A good chance of aurora if the clouds break.",
        high: "A high chance of aurora tonight.",
      },
      clouds: "Thick cloud lowers the chance.",
      darkFrom: "Dark from about {start} until {end}",
      neverDark: "It does not get fully dark tonight.",
      activity: "Aurora activity: {level} (Kp {kp})",
      activityLow: "low",
      activityPossible: "moderate",
      activityGood: "good",
      activityHigh: "high",
      dirs: ["N", "NE", "E", "SE", "S", "SW", "W", "NW"],
      dark: "Dark",
      best: "Best",
      polar: "Polar night. The sun stays below the horizon.",
      cloud: "Cloud",
      wind: "Wind",
      precip: "Precipitation",
      updated: "Updated",
      credit: "Data: MET Norway, NOAA SWPC",
      loading: "Loading the sky…",
      loadError: "The forecast could not be loaded.",
      empty: "No forecast yet.",
      localTime: "times at the cabin",
    },
    de: {
      eyebrow: "Der Nachthimmel · Live aus Åviken",
      question: "Tanzt der Himmel heute Nacht?",
      intro: "Nordlichtchance, Wolken und Dunkelheit über dem See, stündlich aktualisiert für genau den Platz der Hütte.",
      tonight: "Heute Nacht",
      upcoming: "Die nächsten Nächte",
      weather: "Wetter",
      low: "Geringe Chance",
      possible: "Möglich",
      good: "Gute Chance",
      high: "Hohe Chance",
      bright: "Helle Nächte",
      unknown: "Keine Prognose",
      brightCopy: "Im Mai, Juni und Juli sind die Nächte hier hell. Nordlicht zeigt sich dann nicht, und am Himmel ist nichts verkehrt.",
      chanceCopy: {
        low: "Nordlicht ist heute Nacht unwahrscheinlich.",
        possible: "Nordlicht kann sichtbar werden, wenn der Himmel dunkel genug ist.",
        good: "Gute Chance auf Nordlicht, wenn die Wolken aufreißen.",
        high: "Hohe Chance auf Nordlicht heute Nacht.",
      },
      clouds: "Dichte Wolken senken die Chance.",
      darkFrom: "Dunkel von etwa {start} bis {end}",
      neverDark: "Es wird heute Nacht nicht richtig dunkel.",
      activity: "Polarlichtaktivität: {level} (Kp {kp})",
      activityLow: "gering",
      activityPossible: "mäßig",
      activityGood: "gut",
      activityHigh: "hoch",
      dirs: ["N", "NO", "O", "SO", "S", "SW", "W", "NW"],
      dark: "Dunkel",
      best: "Am besten",
      polar: "Polarnacht. Die Sonne bleibt unter dem Horizont.",
      cloud: "Wolken",
      wind: "Wind",
      precip: "Niederschlag",
      updated: "Aktualisiert",
      credit: "Daten: MET Norway, NOAA SWPC",
      loading: "Himmel wird geladen…",
      loadError: "Die Prognose konnte nicht geladen werden.",
      empty: "Noch keine Prognose.",
      localTime: "Zeiten an der Hütte",
    },
    nl: {
      eyebrow: "De nachthemel · Live vanuit Åviken",
      question: "Danst de lucht vannacht?",
      intro: "Kans op noorderlicht, bewolking en duisternis boven het meer, elk uur bijgewerkt voor precies de plek van de cabin.",
      tonight: "Vannacht",
      upcoming: "De komende nachten",
      weather: "Weer",
      low: "Kleine kans",
      possible: "Mogelijk",
      good: "Goede kans",
      high: "Hoge kans",
      bright: "Lichte nachten",
      unknown: "Geen verwachting",
      brightCopy: "In mei, juni en juli zijn de nachten hier licht. Het noorderlicht is dan niet te zien, en dat hoort zo.",
      chanceCopy: {
        low: "Noorderlicht is vannacht onwaarschijnlijk.",
        possible: "Noorderlicht kan zichtbaar zijn als de hemel donker genoeg is.",
        good: "Goede kans op noorderlicht als de wolken breken.",
        high: "Hoge kans op noorderlicht vannacht.",
      },
      clouds: "Dichte bewolking verlaagt de kans.",
      darkFrom: "Donker van ongeveer {start} tot {end}",
      neverDark: "Het wordt vannacht niet echt donker.",
      activity: "Noorderlichtactiviteit: {level} (Kp {kp})",
      activityLow: "laag",
      activityPossible: "matig",
      activityGood: "goed",
      activityHigh: "hoog",
      dirs: ["N", "NO", "O", "ZO", "Z", "ZW", "W", "NW"],
      dark: "Donker",
      best: "Best",
      polar: "Poolnacht. De zon blijft onder de horizon.",
      cloud: "Bewolking",
      wind: "Wind",
      precip: "Neerslag",
      updated: "Bijgewerkt",
      credit: "Gegevens: MET Norway, NOAA SWPC",
      loading: "Hemel laden…",
      loadError: "De verwachting kon niet worden geladen.",
      empty: "Nog geen verwachting.",
      localTime: "tijden bij de cabin",
    },
  };

  const ICONS = {
    clear: '<circle class="soft" cx="16" cy="16" r="6.2"/><circle class="accent" cx="16" cy="16" r="4.2" fill="none" stroke-width="1.7"/><g stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M16 2.5v3.2M16 26.3v3.2M2.5 16h3.2M26.3 16h3.2M6.2 6.2l2.2 2.2M23.6 23.6l2.2 2.2M6.2 25.8l2.2-2.2M23.6 8.4l2.2-2.2"/></g>',
    partly: '<circle class="soft" cx="11" cy="12" r="5"/><circle class="accent" cx="11" cy="12" r="3.2" fill="none" stroke-width="1.6"/><path d="M13.5 24.5h9.2a4.4 4.4 0 0 0 .3-8.8 6 6 0 0 0-11.4 1.8 3.8 3.8 0 0 0 1.9 7z" fill="none" stroke="currentColor" stroke-width="1.7"/>',
    cloud: '<path d="M9 24h13.2a5.2 5.2 0 0 0 .4-10.4 6.4 6.4 0 0 0-12.3 1.7A4.2 4.2 0 0 0 9 24z" fill="none" stroke="currentColor" stroke-width="1.7"/>',
    rain: '<path d="M8.5 17.5h13a4.6 4.6 0 0 0 .4-9.2 5.6 5.6 0 0 0-10.8 1.6 3.6 3.6 0 0 0-2.6 7.6z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M11 20.5l-1.2 4.2M16 20.5l-1.2 4.2M21 20.5l-1.2 4.2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    snow: '<path d="M8.5 16.5h13a4.6 4.6 0 0 0 .4-9.2 5.6 5.6 0 0 0-10.8 1.6 3.6 3.6 0 0 0-2.6 7.6z" fill="none" stroke="currentColor" stroke-width="1.7"/><g class="accent" stroke-width="1.7" stroke-linecap="round"><path d="M12 21v5M10.2 22.2l3.6 2.6M13.8 22.2l-3.6 2.6M20 21v5M18.2 22.2l3.6 2.6M21.8 22.2l-3.6 2.6"/></g>',
    sleet: '<path d="M8.5 16.5h13a4.6 4.6 0 0 0 .4-9.2 5.6 5.6 0 0 0-10.8 1.6 3.6 3.6 0 0 0-2.6 7.6z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M12 20l-1.2 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="accent" d="M20 20.5v5M18.4 21.6l3.2 2.2M21.6 21.6l-3.2 2.2" stroke-width="1.7" stroke-linecap="round"/>',
    fog: '<path d="M5 11h22M4 16h24M7 21h18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
    storm: '<path d="M8.5 16.5h13a4.6 4.6 0 0 0 .4-9.2 5.6 5.6 0 0 0-10.8 1.6 3.6 3.6 0 0 0-2.6 7.6z" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M16 18l-2.4 4.4h3.2L14.4 27" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/>',
  };

  function t(lang) { return I18N[lang] || I18N.sv; }

  function h(tag, props, kids) {
    const node = document.createElement(tag);
    Object.entries(props || {}).forEach(([key, value]) => {
      if (value == null || value === false) return;
      if (key === "class") node.className = value;
      else if (key === "text") node.textContent = String(value);
      else node.setAttribute(key, String(value));
    });
    (kids || []).forEach((kid) => { if (kid) node.append(kid); });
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

  function resolveTheme(theme) {
    if (theme === "dark" || theme === "light") return theme;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }

  function readOptions(node, extra) {
    const theme = ["light", "dark", "auto"].includes(node.dataset.theme) ? node.dataset.theme : "light";
    return {
      lang: normalizeLang(node.dataset.lang),
      theme,
      themeResolved: resolveTheme(theme),
      accent: safeColor(node.dataset.accent),
      font: safeFont(node.dataset.font),
      base: extra.base,
      iframe: Boolean(extra.iframe),
    };
  }

  function ensureFonts() {
    if (document.querySelector('link[data-aviken-font="sky"]')) return;
    try {
      if (document.fonts.check('400 16px "DM Sans"') && document.fonts.check('300 48px "Newsreader"')) return;
    } catch { /* The page has no Font Loading API, so load the faces below. */ }
    const preconnect = document.createElement("link");
    preconnect.rel = "preconnect";
    preconnect.href = "https://fonts.gstatic.com";
    preconnect.crossOrigin = "anonymous";
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600&family=Newsreader:ital,opsz,wght@0,6..72,300;0,6..72,400&display=swap";
    link.dataset.avikenFont = "sky";
    document.head.append(preconnect, link);
  }

  function ensureCss(script) {
    ensureFonts();
    const href = new URL("sky.css", script.src).href;
    return new Promise((resolve) => {
      let link = document.querySelector('link[data-aviken-css="sky"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        link.dataset.avikenCss = "sky";
        document.head.appendChild(link);
      }
      if (link.sheet || link.dataset.loaded === "1") { resolve(); return; }
      link.addEventListener("load", () => { link.dataset.loaded = "1"; resolve(); }, { once: true });
      link.addEventListener("error", () => resolve(), { once: true });
    });
  }

  function icon(name) {
    const wrap = h("span", { class: "aviken-sky-icon", "aria-hidden": "true" });
    wrap.innerHTML = `<svg viewBox="0 0 32 32" focusable="false">${ICONS[name] || ICONS.cloud}</svg>`;
    return wrap;
  }

  function formatWhen(value, lang, withDate) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(date);
    if (!withDate) return time;
    const day = new Intl.DateTimeFormat(lang, {
      timeZone: TIME_ZONE,
      month: "short",
      day: "numeric",
    }).format(date);
    return `${day} ${time}`;
  }

  function formatDay(value, lang) {
    const [year, month, day] = String(value).split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day, 12));
    return new Intl.DateTimeFormat(lang, { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(date);
  }

  function formatUpdated(value, lang) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const day = new Intl.DateTimeFormat(lang, {
      timeZone: TIME_ZONE,
      day: "numeric",
      month: "short",
    }).format(date);
    const time = new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(date);
    return `${day} ${time}`;
  }

  function localDateKey(value) {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date(value));
  }

  function range(start, end, lang) {
    if (!start || !end) return "";
    const sameDay = localDateKey(start) === localDateKey(end);
    return `${formatWhen(start, lang, false)}–${formatWhen(end, lang, !sameDay)}`;
  }

  function paint(root) {
    const options = root._aviken.options;
    const strings = t(options.lang);
    root.classList.add("aviken-sky");
    root.dataset.theme = options.themeResolved;
    root.lang = options.lang;
    root.style.setProperty("--aviken-accent", options.accent);
    root.style.fontFamily = !options.iframe && options.font ? options.font : "";
    if (options.iframe) {
      document.documentElement.lang = options.lang;
      document.title = strings.question;
      document.body.style.margin = "0";
      document.body.style.background = options.themeResolved === "dark" ? "#171614" : "#fbfaf6";
      document.body.style.color = options.themeResolved === "dark" ? "#f1ecdf" : "#153028";
      document.body.style.fontFamily = options.font || '"DM Sans", sans-serif';
    }
  }

  function chanceLabel(strings, chance) {
    return strings[chance] || strings.unknown;
  }

  function tonightCopy(strings, night) {
    if (!night || (night.chance == null && !night.neverDark)) return strings.empty;
    if (night.neverDark) return strings.neverDark;
    if (night.chance === "bright") return strings.brightCopy;
    const sentence = strings.chanceCopy[night.chance] || "";
    return night.cloud != null && night.cloud >= 60 ? `${sentence} ${strings.clouds}` : sentence;
  }

  function clock(value, lang) {
    const rounded = new Date(Math.round(new Date(value).getTime() / 300000) * 300000);
    return formatWhen(rounded.toISOString(), lang, false);
  }

  function compass(degrees, strings) {
    if (degrees == null || Number.isNaN(Number(degrees))) return "";
    const names = strings.dirs;
    const index = Math.round(Number(degrees) / 45) % 8;
    return names[(index + 8) % 8];
  }

  function activityLine(strings, night) {
    if (night.kp == null) return "";
    const level = {
      low: strings.activityLow,
      possible: strings.activityPossible,
      good: strings.activityGood,
      high: strings.activityHigh,
    }[night.activity] || strings.activityLow;
    return strings.activity.replace("{level}", level).replace("{kp}", String(night.kp));
  }

  function nightCard(night, strings, lang) {
    const card = h("article", { class: "aviken-sky-night", "data-chance": night.chance || "unknown" });
    card.append(h("span", { class: "aviken-sky-date", text: formatDay(night.date, lang) }));
    card.append(h("strong", { text: chanceLabel(strings, night.chance) }));
    if (night.chance !== "bright" && night.cloud != null) {
      card.append(h("span", { class: "aviken-sky-meta", text: `${strings.cloud} ${night.cloud} %` }));
    }
    return card;
  }

  function dayCard(day, strings, lang) {
    const card = h("article", { class: "aviken-sky-day" });
    card.append(icon(day.symbol));
    card.append(h("span", { class: "aviken-sky-date", text: formatDay(day.date, lang) }));
    const temps = [day.tempMax, day.tempMin].filter((value) => value != null);
    if (temps.length) card.append(h("span", { class: "aviken-sky-temp", text: `${day.tempMax}° / ${day.tempMin}°` }));
    const lines = [];
    if (day.wind != null) {
      const direction = compass(day.windFrom, strings);
      lines.push(`${strings.wind} ${day.wind} m/s${direction ? ` ${direction}` : ""}`);
    }
    if (day.precip != null) {
      const amount = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(day.precip);
      lines.push(`${strings.precip} ${amount} mm`);
    }
    lines.forEach((line) => card.append(h("span", { class: "aviken-sky-meta", text: line })));
    return card;
  }

  function sectionHead(strings) {
    const head = h("header", { class: "aviken-sky-head" });
    const lead = h("div", { class: "aviken-sky-lead" });
    lead.append(h("p", { class: "aviken-sky-eyebrow", text: strings.eyebrow }));
    lead.append(h("h2", { text: strings.question }));
    head.append(lead);
    head.append(h("p", { class: "aviken-sky-intro", text: strings.intro }));
    return head;
  }

  function render(root) {
    const { options, sky } = root._aviken;
    const strings = t(options.lang);
    paint(root);
    const pieces = [sectionHead(strings)];
    const tonight = (sky.nights || [])[0];
    if (!tonight && !(sky.days || []).length) {
      pieces.push(h("p", { text: strings.empty }));
    } else if (tonight) {
      const panel = h("article", { class: "aviken-sky-panel", "data-chance": tonight.chance || "unknown" });
      panel.append(h("h3", { text: strings.tonight }));
      panel.append(h("p", { class: "aviken-sky-chance", "data-chance": tonight.chance || "unknown", text: chanceLabel(strings, tonight.chance) }));
      panel.append(h("p", { class: "aviken-sky-copy", text: tonightCopy(strings, tonight) }));
      const facts = h("div", { class: "aviken-sky-facts" });
      if (tonight.polarNight) facts.append(h("span", { text: strings.polar }));
      if (tonight.darkStart && tonight.darkEnd) {
        facts.append(h("span", { text: strings.darkFrom.replace("{start}", clock(tonight.darkStart, options.lang)).replace("{end}", clock(tonight.darkEnd, options.lang)) }));
      }
      if (tonight.chance !== "bright" && tonight.bestStart && tonight.bestEnd) {
        facts.append(h("span", { text: `${strings.best} ${range(tonight.bestStart, tonight.bestEnd, options.lang)}` }));
      }
      if (tonight.cloud != null && tonight.chance !== "bright") facts.append(h("span", { text: `${strings.cloud} ${tonight.cloud} %` }));
      const activity = activityLine(strings, tonight);
      if (activity && tonight.chance !== "bright") facts.append(h("span", { text: activity }));
      panel.append(facts);
      pieces.push(panel);
      if ((sky.nights || []).length > 1) {
        pieces.push(h("h3", { text: strings.upcoming }));
        const row = h("div", { class: "aviken-sky-nights" });
        sky.nights.slice(0, 3).forEach((night) => row.append(nightCard(night, strings, options.lang)));
        pieces.push(row);
      }
    }
    if ((sky.days || []).length) {
      pieces.push(h("h3", { class: "aviken-sky-weather-title", text: strings.weather }));
      const row = h("div", { class: "aviken-sky-days" });
      sky.days.slice(0, 5).forEach((day) => row.append(dayCard(day, strings, options.lang)));
      pieces.push(row);
    }
    const updated = sky.fetchedAt ? `${strings.updated} ${formatUpdated(sky.fetchedAt, options.lang)} (${strings.localTime})` : "";
    pieces.push(h("p", { class: "aviken-sky-foot", text: [strings.credit, updated].filter(Boolean).join(" · ") }));
    root.replaceChildren(...pieces);
    if (options.iframe && root._avikenSendHeight) root._avikenSendHeight();
  }

  function showStatus(root, key) {
    paint(root);
    const strings = t(root._aviken.options.lang);
    root.replaceChildren(sectionHead(strings), h("p", { class: "aviken-sky-status", text: strings[key] }));
    if (root._aviken.options.iframe && root._avikenSendHeight) root._avikenSendHeight();
  }

  async function mount(node, extra) {
    if (!node) return;
    if (extra && extra.base) node._avikenBase = extra.base;
    const base = (extra && extra.base) || node._avikenBase;
    if (!base) return;
    const options = readOptions(node, { base, iframe: Boolean(extra && extra.iframe) });
    const request = (node._avikenReq || 0) + 1;
    node._avikenReq = request;
    node._aviken = { options, sky: {} };
    if (options.iframe && node.dataset.avikenResize !== "1") {
      node.dataset.avikenResize = "1";
      node._avikenSendHeight = () => {
        parent.postMessage({
          source: "aviken-widget",
          widget: "sky",
          height: Math.ceil(document.documentElement.scrollHeight),
        }, "*");
      };
      if (typeof ResizeObserver === "function") new ResizeObserver(node._avikenSendHeight).observe(document.body);
    }
    showStatus(node, "loading");
    try {
      const response = await fetch(new URL("data/sky.json", options.base), { credentials: "omit", cache: "no-cache" });
      if (!response.ok) throw new Error(String(response.status));
      const sky = await response.json();
      if (node._avikenReq !== request) return;
      const preview = node.dataset.preview;
      if (preview && ["low", "possible", "good", "high", "bright"].includes(preview) && sky.nights?.[0]) {
        sky.nights = sky.nights.map((night, index) => (index === 0 ? { ...night, chance: preview, neverDark: false } : night));
      }
      node._aviken.sky = sky;
      render(node);
    } catch {
      if (node._avikenReq !== request) return;
      showStatus(node, "loadError");
    }
  }

  function copyAttrs(script, node, override) {
    ["lang", "theme", "accent", "font"].forEach((key) => {
      const value = script.dataset[key];
      if (!value) return;
      if (override || !node.hasAttribute(`data-${key}`)) node.setAttribute(`data-${key}`, value);
    });
  }

  async function bootEmbed(script) {
    await ensureCss(script);
    const base = script.dataset.base ? new URL(script.dataset.base, document.baseURI) : new URL("../", script.src);
    const nodes = script.dataset.target
      ? [...document.querySelectorAll(script.dataset.target)]
      : [...new Set([...document.querySelectorAll("[data-aviken='sky'], #aviken-sky")])];
    if (!nodes.length) {
      console.warn('Åviken sky: no target. Add <div id="aviken-sky"></div>.');
      return;
    }
    nodes.forEach((node) => {
      copyAttrs(script, node, Boolean(script.dataset.target));
      mount(node, { base, iframe: false });
    });
  }

  async function bootFrame(script) {
    await ensureCss(script);
    const node = document.querySelector(script.dataset.target || "#aviken-sky");
    if (!node) return;
    const params = new URLSearchParams(location.search);
    ["lang", "theme", "accent", "font"].forEach((key) => {
      const value = params.get(key);
      if (value) node.setAttribute(`data-${key}`, value);
    });
    mount(node, { base: new URL("../", script.src), iframe: true });
  }

  window.AvikenSky = { mount };
  if (!SCRIPT) return;
  if (SCRIPT.dataset.embed === "iframe") bootFrame(SCRIPT);
  else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => bootEmbed(SCRIPT));
  else bootEmbed(SCRIPT);
})();
