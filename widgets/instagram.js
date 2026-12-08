(function () {
  const SCRIPT = document.currentScript;
  const DEFAULT_ACCENT = "#2f5d50";

  const I18N = {
    en: {
      heading: "Instagram",
      emptyTitle: "No posts yet",
      emptyBody: "Public posts with #avikencabin will show up here after the feed is connected.",
      openHashtag: "See #avikencabin on Instagram",
      openAccount: "@aviken_cabin on Instagram",
      video: "Video",
      album: "Album",
      attribution: "Posts from Instagram",
      loading: "Loading posts…",
      loadError: "The Instagram feed could not be loaded.",
      prev: "Previous posts",
      next: "Next posts",
      posted: "Posted {date}",
    },
    sv: {
      heading: "Instagram",
      emptyTitle: "Inga inlägg ännu",
      emptyBody: "Öppna inlägg med #avikencabin visas här när flödet är kopplat.",
      openHashtag: "Se #avikencabin på Instagram",
      openAccount: "@aviken_cabin på Instagram",
      video: "Video",
      album: "Album",
      attribution: "Inlägg från Instagram",
      loading: "Hämtar inlägg…",
      loadError: "Instagram-flödet kunde inte hämtas.",
      prev: "Föregående inlägg",
      next: "Nästa inlägg",
      posted: "Publicerat {date}",
    },
    de: {
      heading: "Instagram",
      emptyTitle: "Noch keine Beiträge",
      emptyBody: "Öffentliche Beiträge mit #avikencabin erscheinen hier, sobald der Feed verbunden ist.",
      openHashtag: "#avikencabin auf Instagram",
      openAccount: "@aviken_cabin auf Instagram",
      video: "Video",
      album: "Album",
      attribution: "Beiträge von Instagram",
      loading: "Beiträge werden geladen…",
      loadError: "Der Instagram-Feed konnte nicht geladen werden.",
      prev: "Vorherige Beiträge",
      next: "Nächste Beiträge",
      posted: "Veröffentlicht {date}",
    },
    nl: {
      heading: "Instagram",
      emptyTitle: "Nog geen berichten",
      emptyBody: "Openbare berichten met #avikencabin verschijnen hier zodra de feed is gekoppeld.",
      openHashtag: "#avikencabin op Instagram",
      openAccount: "@aviken_cabin op Instagram",
      video: "Video",
      album: "Album",
      attribution: "Berichten van Instagram",
      loading: "Berichten laden…",
      loadError: "De Instagram-feed kon niet worden geladen.",
      prev: "Vorige berichten",
      next: "Volgende berichten",
      posted: "Geplaatst {date}",
    },
  };

  function t(lang) {
    return I18N[lang] || I18N.sv;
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
      const url = new URL(value, "https://example.invalid");
      return url.protocol === "https:" ? url.href : "";
    } catch {
      return "";
    }
  }

  function instagramUrl(value, fallback) {
    const url = httpsUrl(value);
    if (!url) return fallback;
    try {
      const host = new URL(url).hostname;
      if (host === "www.instagram.com" || host === "instagram.com") return url;
    } catch {
      return fallback;
    }
    return fallback;
  }

  function mediaUrl(value) {
    const url = httpsUrl(value);
    if (!url) return "";
    try {
      const host = new URL(url).hostname;
      if (host.endsWith(".cdninstagram.com") || host.endsWith(".fbcdn.net") || host === "cdninstagram.com" || host === "fbcdn.net") {
        return url;
      }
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
    const theme = ["light", "dark", "auto"].includes(node.dataset.theme) ? node.dataset.theme : "light";
    const max = Number(node.dataset.max);
    return {
      lang: normalizeLang(node.dataset.lang),
      theme,
      themeResolved: resolveTheme(theme),
      accent: safeColor(node.dataset.accent),
      layout: node.dataset.layout === "carousel" ? "carousel" : "grid",
      max: Number.isFinite(max) && max > 0 ? Math.floor(max) : 0,
      font: safeFont(node.dataset.font),
      base: extra.base,
      iframe: Boolean(extra.iframe),
    };
  }

  function ensureCss(script) {
    const href = new URL("instagram.css", script.src).href;
    return new Promise((resolve) => {
      let link = document.querySelector('link[data-aviken-css="instagram"]');
      if (!link) {
        link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        link.dataset.avikenCss = "instagram";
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

  function formatDate(value, lang) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat(lang, { year: "numeric", month: "short", day: "numeric" }).format(date);
  }

  function paint(root) {
    const options = root._aviken.options;
    const strings = t(options.lang);
    root.classList.add("aviken-instagram");
    root.dataset.theme = options.themeResolved;
    root.dataset.layout = options.layout;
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

  function localUrl(base, relative) {
    if (!relative || /^(https?:)?\/\//i.test(relative) || relative.includes("..")) return "";
    return new URL(relative, base).href;
  }

  function card(post, options, strings) {
    const permalink = instagramUrl(post.permalink, "https://www.instagram.com/explore/tags/avikencabin/");
    const link = h("a", {
      class: "aviken-ig-card",
      href: permalink,
      target: "_blank",
      rel: "noopener noreferrer",
    });
    const media = h("div", { class: "aviken-ig-media" });
    const caption = String(post.caption || "").trim();
    const alt = caption ? caption.slice(0, 140) : strings.heading;
    const src = localUrl(options.base, post.localMedia) || mediaUrl(post.mediaUrl) || mediaUrl(post.thumbnailUrl);
    const fallback = mediaUrl(post.mediaType === "VIDEO" ? post.thumbnailUrl : post.mediaUrl);
    if (src) {
      const image = h("img", { src, alt, loading: "lazy", decoding: "async" });
      image.addEventListener("error", () => {
        if (fallback && image.src !== fallback) {
          image.src = fallback;
          return;
        }
        image.replaceWith(h("div", { class: "aviken-ig-fallback", text: strings.heading }));
      });
      media.append(image);
    } else {
      media.append(h("div", { class: "aviken-ig-fallback", text: strings.heading }));
    }
    if (post.mediaType === "VIDEO" || post.mediaType === "CAROUSEL_ALBUM") {
      media.append(h("span", {
        class: "aviken-ig-type",
        text: post.mediaType === "VIDEO" ? strings.video : strings.album,
      }));
    }
    link.append(media);
    if (caption) link.append(h("span", { class: "aviken-ig-caption", text: caption }));
    const date = formatDate(post.timestamp, options.lang);
    if (date) link.append(h("span", { class: "aviken-ig-date", text: strings.posted.replace("{date}", date) }));
    return link;
  }

  function render(root) {
    const { options, feed } = root._aviken;
    const strings = t(options.lang);
    paint(root);
    const hashtag = String(feed.hashtag || "avikencabin").replace(/[^A-Za-z0-9_]/g, "") || "avikencabin";
    const account = String(feed.account || "aviken_cabin").replace(/[^A-Za-z0-9._]/g, "") || "aviken_cabin";
    const hashtagUrl = instagramUrl(feed.hashtagUrl, `https://www.instagram.com/explore/tags/${hashtag}/`);
    const accountUrl = instagramUrl(feed.accountUrl, `https://www.instagram.com/${account}/`);
    const heading = h("h2", { text: strings.heading });
    const intro = h("div", { class: "aviken-ig-intro" }, [
      h("a", { href: hashtagUrl, target: "_blank", rel: "noopener noreferrer", text: `#${hashtag}` }),
      h("a", { href: accountUrl, target: "_blank", rel: "noopener noreferrer", text: `@${account}` }),
    ]);
    const posts = Array.isArray(feed.posts) ? feed.posts : [];
    const visible = options.max ? posts.slice(0, options.max) : posts;
    const pieces = [heading, intro];
    if (!visible.length) {
      const empty = h("div", { class: "aviken-ig-empty" }, [
        h("strong", { text: strings.emptyTitle }),
        h("p", { text: strings.emptyBody }),
        h("p", {}, [h("a", { href: hashtagUrl, target: "_blank", rel: "noopener noreferrer", text: strings.openHashtag })]),
        h("p", {}, [h("a", { href: accountUrl, target: "_blank", rel: "noopener noreferrer", text: strings.openAccount })]),
      ]);
      pieces.push(empty);
    } else {
      const track = h("div", { class: "aviken-track" });
      visible.forEach((post) => track.append(card(post, options, strings)));
      pieces.push(h("div", { class: "aviken-scroller" }, [
        h("button", { type: "button", class: "aviken-nav", "data-action": "prev", "aria-label": strings.prev, text: "‹" }),
        track,
        h("button", { type: "button", class: "aviken-nav", "data-action": "next", "aria-label": strings.next, text: "›" }),
      ]));
    }
    pieces.push(h("p", { class: "aviken-ig-foot" }, [
      h("a", { href: "https://www.instagram.com/", target: "_blank", rel: "noopener noreferrer", text: strings.attribution }),
    ]));
    root.replaceChildren(...pieces);
    window.requestAnimationFrame(() => updateNav(root));
    if (options.iframe && root._avikenSendHeight) root._avikenSendHeight();
  }

  function updateNav(root) {
    const track = root.querySelector(".aviken-track");
    root.querySelectorAll(".aviken-nav").forEach((button) => {
      const overflow = track && root.dataset.layout === "carousel" && track.scrollWidth > track.clientWidth + 4;
      button.hidden = !overflow;
    });
  }

  function showStatus(root, key) {
    paint(root);
    const strings = t(root._aviken.options.lang);
    root.replaceChildren(h("h2", { text: strings.heading }), h("p", { text: strings[key] }));
    if (root._aviken.options.iframe && root._avikenSendHeight) root._avikenSendHeight();
  }

  function onClick(event) {
    const root = event.currentTarget;
    const button = event.target.closest("button");
    if (!button || !root.contains(button)) return;
    const track = root.querySelector(".aviken-track");
    const item = track?.querySelector(".aviken-ig-card");
    if (!track || !item) return;
    const amount = item.getBoundingClientRect().width + 12;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const direction = button.dataset.action === "next" ? 1 : -1;
    track.scrollBy({ left: direction * amount, behavior: reduce ? "auto" : "smooth" });
  }

  async function mount(node, extra) {
    if (!node) return;
    if (extra && extra.base) node._avikenBase = extra.base;
    const base = (extra && extra.base) || node._avikenBase;
    if (!base) {
      console.warn("Åviken Instagram: missing base URL.");
      return;
    }
    const options = readOptions(node, { base, iframe: Boolean(extra && extra.iframe) });
    const request = (node._avikenReq || 0) + 1;
    node._avikenReq = request;
    node._aviken = { options, feed: { posts: [] } };
    if (node.dataset.avikenBound !== "1") {
      node.dataset.avikenBound = "1";
      node.addEventListener("click", onClick);
    }
    if (options.iframe && node.dataset.avikenResize !== "1") {
      node.dataset.avikenResize = "1";
      node._avikenSendHeight = () => {
        parent.postMessage({
          source: "aviken-widget",
          widget: "instagram",
          height: Math.ceil(document.documentElement.scrollHeight),
        }, "*");
      };
      if (typeof ResizeObserver === "function") new ResizeObserver(node._avikenSendHeight).observe(document.body);
    }
    showStatus(node, "loading");
    try {
      const response = await fetch(new URL("data/instagram.json", options.base), { credentials: "omit", cache: "no-cache" });
      if (!response.ok) throw new Error(String(response.status));
      const feed = await response.json();
      if (node._avikenReq !== request) return;
      node._aviken.feed = feed;
      render(node);
    } catch {
      if (node._avikenReq !== request) return;
      showStatus(node, "loadError");
    }
  }

  function copyAttrs(script, node, override) {
    ["lang", "theme", "accent", "layout", "max", "font"].forEach((key) => {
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
      : [...new Set([...document.querySelectorAll("[data-aviken='instagram'], #aviken-instagram")])];
    if (!nodes.length) {
      console.warn('Åviken Instagram: no target. Add <div id="aviken-instagram"></div>.');
      return;
    }
    nodes.forEach((node) => {
      copyAttrs(script, node, Boolean(script.dataset.target));
      mount(node, { base, iframe: false });
    });
  }

  async function bootFrame(script) {
    await ensureCss(script);
    const node = document.querySelector(script.dataset.target || "#aviken-instagram");
    if (!node) return;
    const params = new URLSearchParams(location.search);
    ["lang", "theme", "accent", "layout", "max", "font"].forEach((key) => {
      const value = params.get(key);
      if (value) node.setAttribute(`data-${key}`, value);
    });
    mount(node, { base: new URL("../", script.src), iframe: true });
  }

  window.AvikenInstagram = { mount };
  if (!SCRIPT) return;
  if (SCRIPT.dataset.embed === "iframe") bootFrame(SCRIPT);
  else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => bootEmbed(SCRIPT));
  else bootEmbed(SCRIPT);
})();
