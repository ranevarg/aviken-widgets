(function () {
  const SCRIPT = document.currentScript;
  const DEFAULT_ACCENT = "#2f5d50";
  const TIME_ZONE = "Europe/Stockholm";

  const I18N = {
    sv: {
      heading: "Himlen över Åviken",
      place: "Ängesträsk, Niemisel",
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
      heading: "Sky over Åviken",
      place: "Ängesträsk, Niemisel",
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
      heading: "Himmel über Åviken",
      place: "Ängesträsk, Niemisel",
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
      heading: "Hemel boven Åviken",
      place: "Ängesträsk, Niemisel",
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
    clear: '<circle cx="16" cy="16" r="5" fill="none" stroke="currentColor" stroke-width="1.6"/><g stroke="currentColor" stroke-width="1.6"><path d="M16 3v3M16 26v3M3 16h3M26 16h3M6.5 6.5l2 2M23.5 23.5l2 2M6.5 25.5l2-2M23.5 8.5l2-2"/></g>',
    partly: '<circle cx="12" cy="13" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M14 22h8a4 4 0 0 0 0-8 5 5 0 0 0-9.5 1.5A3.5 3.5 0 0 0 14 22z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    cloud: '<path d="M10 23h12a5 5 0 0 0 .4-10 6 6 0 0 0-11.5 1.6A4 4 0 0 0 10 23z" fill="none" stroke="currentColor" stroke-width="1.6"/>',
    rain: '<path d="M9 16h12a4 4 0 0 0 .3-8 5 5 0 0 0-9.6 1.4A3.2 3.2 0 0 0 9 16z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 19l-1 4M16 19l-1 4M20 19l-1 4" stroke="currentColor" stroke-width="1.6"/>',
    snow: '<path d="M9 15h12a4 4 0 0 0 .3-8 5 5 0 0 0-9.6 1.4A3.2 3.2 0 0 0 9 15z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 19v4M16 19v4M20 19v4M10.5 21h3M14.5 21h3M18.5 21h3" stroke="currentColor" stroke-width="1.6"/>',
    sleet: '<path d="M9 15h12a4 4 0 0 0 .3-8 5 5 0 0 0-9.6 1.4A3.2 3.2 0 0 0 9 15z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 19l-1 3M18 19v4" stroke="currentColor" stroke-width="1.6"/>',
    fog: '<path d="M6 12h20M6 16h20M8 20h16" stroke="currentColor" stroke-width="1.6"/>',
    storm: '<path d="M9 15h12a4 4 0 0 0 .3-8 5 5 0 0 0-9.6 1.4A3.2 3.2 0 0 0 9 15z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M15 17l-2 4h3l-2 4" stroke="currentColor" stroke-width="1.6" fill="none"/>',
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

  function ensureCss(script) {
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
    return new Intl.DateTimeFormat(lang, {
      timeZone: TIME_ZONE,
      hour: "2-digit",
      minute: "2-digit",
      month: withDate ? "short" : undefined,
      day: withDate ? "numeric" : undefined,
    }).format(date);
  }

  function formatDay(value, lang) {
    const [year, month, day] = String(value).split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day, 12));
    return new Intl.DateTimeFormat(lang, { timeZone: "UTC", weekday: "short", day: "numeric", month: "short" }).format(date);
  }

  function formatUpdated(value, lang) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat(lang, {
      timeZone: TIME_ZONE,
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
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
      document.title = strings.heading;
      document.body.style.margin = "0";
      document.body.style.background = options.themeResolved === "dark" ? "#171614" : "#ffffff";
      document.body.style.color = options.themeResolved === "dark" ? "#f4f1ea" : "#1c1917";
      document.body.style.fontFamily = options.font || 'system-ui, -apple-system, "Segoe UI", sans-serif';
    }
  }

  function chanceLabel(strings, chance) {
    return strings[chance] || strings.unknown;
  }

  function tonightCopy(strings, night) {
    if (!night || night.chance == null) return strings.empty;
    if (night.chance === "bright") return strings.brightCopy;
    const sentence = strings.chanceCopy[night.chance] || "";
    return night.cloud != null && night.cloud >= 60 ? `${sentence} ${strings.clouds}` : sentence;
  }

  function nightCard(night, strings, lang) {
    const card = h("article", { class: "aviken-sky-night" });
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
    const bits = [];
    const precip = day.precip == null ? "" : new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }).format(day.precip);
    if (day.wind != null) bits.push(`${strings.wind}\u00a0${day.wind}\u00a0m/s`);
    if (day.precip != null) bits.push(`${strings.precip}\u00a0${precip}\u00a0mm`);
    if (bits.length) card.append(h("span", { class: "aviken-sky-meta", text: bits.join(" · ") }));
    return card;
  }

  function render(root) {
    const { options, sky } = root._aviken;
    const strings = t(options.lang);
    paint(root);
    const heading = h("h2", { text: strings.heading });
    const pieces = [heading, h("p", { class: "aviken-sky-place", text: strings.place })];
    const tonight = (sky.nights || [])[0];
    if (!tonight && !(sky.days || []).length) {
      pieces.push(h("p", { text: strings.empty }));
    } else if (tonight) {
      const panel = h("article", { class: "aviken-sky-panel" });
      panel.append(h("h3", { text: strings.tonight }));
      panel.append(h("p", { class: "aviken-sky-chance", "data-chance": tonight.chance || "unknown", text: chanceLabel(strings, tonight.chance) }));
      panel.append(h("p", { class: "aviken-sky-copy", text: tonightCopy(strings, tonight) }));
      const facts = h("div", { class: "aviken-sky-facts" });
      if (tonight.polarNight) facts.append(h("span", { text: strings.polar }));
      if (tonight.darkStart && tonight.darkEnd) {
        facts.append(h("span", { text: `${strings.dark} ${range(tonight.darkStart, tonight.darkEnd, options.lang)}` }));
      }
      if (tonight.chance !== "bright" && tonight.bestStart && tonight.bestEnd) {
        facts.append(h("span", { text: `${strings.best} ${range(tonight.bestStart, tonight.bestEnd, options.lang)}` }));
      }
      if (tonight.cloud != null && tonight.chance !== "bright") facts.append(h("span", { text: `${strings.cloud} ${tonight.cloud} %` }));
      if (tonight.kp != null) facts.append(h("span", { text: `Kp ${tonight.kp}` }));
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
      pieces.push(h("h3", { text: strings.weather }));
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
    root.replaceChildren(h("h2", { text: strings.heading }), h("p", { text: strings[key] }));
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
