(function () {
  const SCRIPT = document.currentScript;
  const DEFAULT_ACCENT = "#123b30";
  const TIME_ZONE = "Europe/Stockholm";
  const SEASONS = ["winter", "spring", "summer", "autumn"];
  const STATUS = {
    sv: { loading: "Hämtar tips…", loadError: "Tipsen kunde inte hämtas.", seasons: "Välj årstid" },
    en: { loading: "Loading things to do…", loadError: "The tips could not be loaded.", seasons: "Choose a season" },
    de: { loading: "Tipps werden geladen…", loadError: "Die Tipps konnten nicht geladen werden.", seasons: "Jahreszeit wählen" },
    nl: { loading: "Tips laden…", loadError: "De tips konden niet worden geladen.", seasons: "Kies een seizoen" },
  };

  function statusText(lang) { return STATUS[lang] || STATUS.en; }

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
    return STATUS[code] ? code : "en";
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

  function seasonFromDate(date) {
    const month = Number(new Intl.DateTimeFormat("en-GB", {
      timeZone: TIME_ZONE,
      month: "numeric",
    }).format(date));
    if (month === 12 || month <= 3) return "winter";
    if (month <= 5) return "spring";
    if (month <= 8) return "summer";
    return "autumn";
  }

  function hostSeason() {
    const active = document.querySelector("[id^='season-tab-'][aria-selected='true'], [id^='season-tab-'].is-active");
    if (!active) return "";
    const season = active.id.replace(/^season-tab-/, "");
    return SEASONS.includes(season) ? season : "";
  }

  function readOptions(node, extra) {
    const theme = ["light", "dark", "auto"].includes(node.dataset.theme) ? node.dataset.theme : "light";
    const requested = String(node.dataset.season || "").toLowerCase();
    const season = SEASONS.includes(requested) ? requested : (hostSeason() || seasonFromDate(new Date()));
    return {
      lang: normalizeLang(node.dataset.lang),
      theme,
      themeResolved: resolveTheme(theme),
      accent: safeColor(node.dataset.accent),
      font: safeFont(node.dataset.font),
      season,
      seasonLocked: SEASONS.includes(requested),
      base: extra.base,
      iframe: Boolean(extra.iframe),
    };
  }

  function ensureCss(script) {
    const href = new URL("things.css", script.src).href;
    return new Promise((resolve) => {
      let link = document.querySelector('link[data-aviken-css="things"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        link.dataset.avikenCss = "things";
        document.head.appendChild(link);
      }
      if (link.sheet || link.dataset.loaded === "1") { resolve(); return; }
      link.addEventListener("load", () => { link.dataset.loaded = "1"; resolve(); }, { once: true });
      link.addEventListener("error", () => resolve(), { once: true });
    });
  }

  function pick(value, lang) {
    if (value && typeof value === "object") return value[lang] || value.en || value.sv || "";
    return value == null ? "" : String(value);
  }

  function safePosition(value) {
    const position = String(value || "").trim();
    if (/^(center|top|bottom|left|right|\d{1,3}%)(\s+(center|top|bottom|left|right|\d{1,3}%))?$/.test(position)) return position;
    return "";
  }

  function imageUrl(base, item) {
    if (item.file) return new URL(item.file, base).href;
    return item.image || "";
  }

  function reducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  function paint(root) {
    const options = root._aviken.options;
    const section = root._aviken.data && root._aviken.data.section;
    root.classList.add("aviken-things");
    root.dataset.theme = options.themeResolved;
    root.lang = options.lang;
    root.style.setProperty("--aviken-accent", options.accent);
    root.style.fontFamily = !options.iframe && options.font ? options.font : "";
    if (options.iframe) {
      document.documentElement.lang = options.lang;
      document.title = section ? pick(section.heading, options.lang) : "Åviken";
      document.body.style.margin = "0";
      document.body.style.background = options.themeResolved === "dark" ? "#041f1a" : "#fbfaf6";
      document.body.style.color = options.themeResolved === "dark" ? "#f1ecdf" : "#153028";
      document.body.style.fontFamily = options.font || '"DM Sans", sans-serif';
    }
  }

  function creditLine(item, prefix) {
    const credit = item.credit;
    if (!credit || !credit.text) return null;
    const line = h("p", { class: "aviken-things-credit" });
    line.append(document.createTextNode(`${prefix} `));
    if (credit.source && credit.author) {
      line.append(h("a", { href: credit.source, target: "_blank", rel: "noopener noreferrer", text: credit.author }));
    } else {
      line.append(document.createTextNode(credit.author || credit.text));
    }
    if (credit.license) {
      line.append(document.createTextNode(" · "));
      if (credit.licenseUrl) {
        line.append(h("a", { href: credit.licenseUrl, target: "_blank", rel: "noopener noreferrer", text: credit.license }));
      } else {
        line.append(document.createTextNode(credit.license));
      }
    }
    return line;
  }

  function card(item, lang, section, base) {
    const article = h("article", { class: "aviken-things-card" });
    const media = h("div", { class: "aviken-things-media" });
    const image = h("img", {
      src: imageUrl(base, item),
      alt: pick(item.alt, lang),
      loading: "lazy",
      decoding: "async",
    });
    const position = safePosition(item.objectPosition);
    if (position) image.style.objectPosition = position;
    media.append(image);
    const credit = creditLine(item, pick(section.photoPrefix, lang));
    if (credit) media.append(credit);
    article.append(media);
    const body = h("div", { class: "aviken-things-body" });
    body.append(h("h3", { text: pick(item.title, lang) }));
    body.append(h("p", { text: pick(item.text, lang) }));
    const href = pick(item.link, lang);
    if (href) {
      const link = h("a", {
        class: "aviken-things-link",
        href,
        target: "_blank",
        rel: "noopener noreferrer",
      });
      link.append(document.createTextNode(`${pick(section.readMore, lang)} `));
      link.append(h("span", { "aria-hidden": "true", text: "→" }));
      body.append(link);
    } else {
      body.append(h("span", { class: "aviken-things-spacer" }));
    }
    article.append(body);
    return article;
  }

  function scrollStep(track) {
    const cardNode = track.querySelector(".aviken-things-card");
    if (!cardNode) return Math.max(240, track.clientWidth * 0.8);
    const styles = getComputedStyle(track);
    const gap = parseFloat(styles.columnGap || styles.gap) || 20;
    return cardNode.getBoundingClientRect().width + gap;
  }

  function updateArrows(track) {
    const root = track.closest(".aviken-things");
    if (!root) return;
    const [prev, next] = root.querySelectorAll(".aviken-things-arrow");
    if (!prev || !next) return;
    const max = track.scrollWidth - track.clientWidth;
    prev.disabled = track.scrollLeft <= 4;
    next.disabled = max <= 4 || track.scrollLeft >= max - 4;
  }

  function move(track, direction) {
    track.scrollBy({
      left: direction * scrollStep(track),
      behavior: reducedMotion() ? "auto" : "smooth",
    });
  }

  function calendarLine(section, lang) {
    const calendar = section.calendar || {};
    const line = h("p", { class: "aviken-things-calendar" });
    line.append(document.createTextNode(pick(calendar.before, lang)));
    const url = pick(calendar.url, lang);
    const label = pick(calendar.linkText, lang);
    if (url && label) {
      line.append(h("a", { href: url, target: "_blank", rel: "noopener noreferrer", text: label }));
    } else if (label) {
      line.append(document.createTextNode(label));
    }
    line.append(document.createTextNode(pick(calendar.after, lang)));
    return line;
  }

  function render(root) {
    const { options, data } = root._aviken;
    const lang = options.lang;
    const section = data.section || {};
    const season = data.seasons && data.seasons[options.season] ? options.season : "winter";
    options.season = season;
    const pack = (data.seasons && data.seasons[season]) || { items: [] };
    const restoreFocus = root.contains(document.activeElement);
    paint(root);
    const tabs = h("div", { class: "aviken-things-tabs", role: "tablist", "aria-label": statusText(lang).seasons });
    SEASONS.forEach((key) => {
      const entry = data.seasons && data.seasons[key];
      if (!entry) return;
      const selected = key === season;
      tabs.append(h("button", {
        type: "button",
        role: "tab",
        id: `aviken-things-tab-${key}`,
        class: "aviken-things-tab",
        "data-season-tab": key,
        "aria-selected": selected ? "true" : "false",
        "aria-controls": "aviken-things-panel",
        tabindex: selected ? "0" : "-1",
        text: pick(entry.label, lang),
      }));
    });
    const lead = h("div");
    const eyebrow = section.eyebrowFormat || "{label} · {months}";
    lead.append(h("p", {
      class: "aviken-things-eyebrow",
      text: eyebrow.replace("{label}", pick(pack.label, lang)).replace("{months}", pick(pack.months, lang)),
    }));
    lead.append(h("h2", { class: "aviken-things-title", text: pick(section.heading, lang) }));
    lead.append(h("p", { class: "aviken-things-intro", text: pick(pack.intro, lang) }));
    const arrows = h("div", { class: "aviken-things-arrows" });
    arrows.append(h("button", { type: "button", class: "aviken-things-arrow", "data-dir": "-1", "aria-label": pick(section.prevLabel, lang) }, [
      h("span", { "aria-hidden": "true", text: "←" }),
    ]));
    arrows.append(h("button", { type: "button", class: "aviken-things-arrow", "data-dir": "1", "aria-label": pick(section.nextLabel, lang) }, [
      h("span", { "aria-hidden": "true", text: "→" }),
    ]));
    const head = h("div", { class: "aviken-things-head" }, [lead, arrows]);
    const label = `${pick(section.trackLabel, lang)} · ${pick(pack.label, lang)}`;
    const track = h("div", {
      class: "aviken-things-track",
      id: "aviken-things-panel",
      role: "tabpanel",
      tabindex: "0",
      "aria-labelledby": `aviken-things-tab-${season}`,
      "aria-label": label,
    });
    (pack.items || []).forEach((item) => track.append(card(item, lang, section, options.base)));
    root.replaceChildren(tabs, head, track, calendarLine(section, lang));
    const refresh = () => updateArrows(track);
    track.addEventListener("scroll", refresh, { passive: true });
    track.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") { event.preventDefault(); move(track, 1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); move(track, -1); }
    });
    arrows.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => move(track, Number(button.dataset.dir)));
    });
    tabs.addEventListener("keydown", (event) => onTabKey(root, event));
    tabs.querySelectorAll("[data-season-tab]").forEach((button) => {
      button.addEventListener("click", () => setSeason(root, button.dataset.seasonTab));
    });
    if (typeof ResizeObserver === "function") new ResizeObserver(refresh).observe(track);
    requestAnimationFrame(refresh);
    if (restoreFocus) {
      const selected = root.querySelector("[data-season-tab][aria-selected='true']");
      if (selected) selected.focus();
    }
    if (options.iframe && root._avikenSendHeight) root._avikenSendHeight();
  }

  function onTabKey(root, event) {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(event.key)) return;
    const tabs = [...root.querySelectorAll("[data-season-tab]")];
    const current = tabs.findIndex((tab) => tab === document.activeElement);
    if (current < 0) return;
    event.preventDefault();
    let next = current;
    if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
    if (event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabs.length - 1;
    setSeason(root, tabs[next].dataset.seasonTab);
  }

  function setSeason(root, season) {
    if (!root._aviken || !SEASONS.includes(season) || root._aviken.options.season === season) return;
    root._aviken.options.season = season;
    render(root);
  }

  function showStatus(root, key) {
    paint(root);
    const strings = statusText(root._aviken.options.lang);
    root.replaceChildren(h("p", { class: "aviken-things-status", text: strings[key] }));
    if (root._aviken.options.iframe && root._avikenSendHeight) root._avikenSendHeight();
  }

  function watchHost(root) {
    if (root.dataset.avikenHost === "1" || root._aviken.options.seasonLocked) return;
    root.dataset.avikenHost = "1";
    document.addEventListener("click", (event) => {
      const tab = event.target.closest && event.target.closest("[id^='season-tab-']");
      if (!tab || !root.isConnected || root._aviken.options.seasonLocked) return;
      const season = tab.id.replace(/^season-tab-/, "");
      if (SEASONS.includes(season)) setSeason(root, season);
    });
  }

  async function mount(node, extra) {
    if (!node) return;
    if (extra && extra.base) node._avikenBase = extra.base;
    const base = (extra && extra.base) || node._avikenBase;
    if (!base) return;
    const options = readOptions(node, { base, iframe: Boolean(extra && extra.iframe) });
    const request = (node._avikenReq || 0) + 1;
    node._avikenReq = request;
    node._aviken = { options, data: null };
    if (options.iframe && node.dataset.avikenResize !== "1") {
      node.dataset.avikenResize = "1";
      node._avikenSendHeight = () => {
        parent.postMessage({
          source: "aviken-widget",
          widget: "things",
          height: Math.ceil(document.documentElement.scrollHeight),
        }, "*");
      };
      if (typeof ResizeObserver === "function") new ResizeObserver(node._avikenSendHeight).observe(document.body);
    }
    showStatus(node, "loading");
    try {
      const response = await fetch(new URL("data/things.json", options.base), { credentials: "omit" });
      if (!response.ok) throw new Error(String(response.status));
      const data = await response.json();
      if (node._avikenReq !== request) return;
      node._aviken.data = data;
      watchHost(node);
      render(node);
    } catch {
      if (node._avikenReq !== request) return;
      showStatus(node, "loadError");
    }
  }

  function copyAttrs(script, node, override) {
    ["lang", "theme", "accent", "font", "season"].forEach((key) => {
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
      : [...new Set([...document.querySelectorAll("[data-aviken='things'], #aviken-things")])];
    if (!nodes.length) {
      console.warn('Åviken things: no target. Add <div id="aviken-things"></div>.');
      return;
    }
    nodes.forEach((node) => {
      copyAttrs(script, node, Boolean(script.dataset.target));
      mount(node, { base, iframe: false });
    });
  }

  async function bootFrame(script) {
    await ensureCss(script);
    const node = document.querySelector(script.dataset.target || "#aviken-things");
    if (!node) return;
    const params = new URLSearchParams(location.search);
    ["lang", "theme", "accent", "font", "season"].forEach((key) => {
      const value = params.get(key);
      if (value) node.setAttribute(`data-${key}`, value);
    });
    mount(node, { base: new URL("../", script.src), iframe: true });
  }

  window.AvikenThings = { mount };
  if (!SCRIPT) return;
  if (SCRIPT.dataset.embed === "iframe") bootFrame(SCRIPT);
  else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => bootEmbed(SCRIPT));
  else bootEmbed(SCRIPT);
})();
