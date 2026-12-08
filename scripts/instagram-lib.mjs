export const MAX_POSTS = 50;
export const HASHTAG = "avikencabin";
export const ACCOUNT = "aviken_cabin";

const CDN_SUFFIXES = [".cdninstagram.com", ".fbcdn.net", ".instagram.com"];

export function graphVersion() {
  const raw = String(process.env.IG_GRAPH_VERSION || "v25.0").trim();
  const version = raw.startsWith("v") ? raw : `v${raw}`;
  if (!/^v\d+\.\d+$/.test(version)) {
    throw new Error("IG_GRAPH_VERSION must look like v25.0");
  }
  return version;
}

export function redact(value) {
  return String(value ?? "").replace(/access_token=[^&\s]+/gi, "access_token=(redacted)");
}

export function isAllowedMediaUrl(value) {
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    const host = url.hostname.toLowerCase();
    return CDN_SUFFIXES.some((suffix) => host === suffix.slice(1) || host.endsWith(suffix));
  } catch {
    return false;
  }
}

export function isInstagramPermalink(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && (url.hostname === "www.instagram.com" || url.hostname === "instagram.com");
  } catch {
    return false;
  }
}

export function stripAccessToken(value) {
  if (!value) return "";
  const url = new URL(value);
  url.searchParams.delete("access_token");
  return url.href;
}

export function normalizeTimestamp(value) {
  if (value == null || value === "") return null;
  if (typeof value === "number" || /^\d+$/.test(String(value))) {
    const numeric = Number(value);
    const milliseconds = numeric < 1e12 ? numeric * 1000 : numeric;
    const date = new Date(milliseconds);
    return Number.isNaN(date.getTime()) ? null : date.toISOString();
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function mediaFilename(id) {
  const safe = String(id).replace(/[^A-Za-z0-9_-]/g, "");
  if (!safe) throw new Error("Instagram media id is empty after sanitizing.");
  return `${safe}.jpg`;
}

function cleanUrl(value) {
  if (!value || typeof value !== "string") return null;
  if (!isAllowedMediaUrl(value)) return null;
  return stripAccessToken(value);
}

export function normalizeMedia(item, via) {
  if (!item || item.id == null) return null;
  const children = Array.isArray(item.children?.data) ? item.children.data : [];
  const child = children.find((entry) => entry?.media_url || entry?.thumbnail_url);
  const permalink = typeof item.permalink === "string" ? item.permalink : "";
  if (!isInstagramPermalink(permalink)) return null;
  const caption = typeof item.caption === "string" ? item.caption.slice(0, 2200) : "";
  return {
    id: String(item.id),
    mediaType: item.media_type || "IMAGE",
    mediaUrl: cleanUrl(item.media_url || child?.media_url || ""),
    thumbnailUrl: cleanUrl(item.thumbnail_url || child?.thumbnail_url || ""),
    permalink,
    caption,
    timestamp: normalizeTimestamp(item.timestamp),
    via: [via],
    localMedia: null,
  };
}

export function mergePosts(existing, incoming) {
  const byId = new Map();
  for (const post of existing || []) {
    if (post?.id) byId.set(String(post.id), { ...post, via: [...(post.via || [])] });
  }
  for (const post of incoming || []) {
    if (!post?.id) continue;
    const id = String(post.id);
    const previous = byId.get(id);
    if (!previous) {
      byId.set(id, { ...post, id });
      continue;
    }
    const via = [...new Set([...(previous.via || []), ...(post.via || [])])];
    byId.set(id, {
      ...previous,
      ...post,
      id,
      via,
      localMedia: post.localMedia || previous.localMedia || null,
      mediaUrl: post.mediaUrl || previous.mediaUrl || null,
      thumbnailUrl: post.thumbnailUrl || previous.thumbnailUrl || null,
      caption: post.caption || previous.caption || "",
      permalink: post.permalink || previous.permalink,
      timestamp: post.timestamp || previous.timestamp || null,
    });
  }
  return [...byId.values()]
    .sort((a, b) => String(b.timestamp || "").localeCompare(String(a.timestamp || "")))
    .slice(0, MAX_POSTS);
}

export async function graphGet(url) {
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(25000) });
  } catch (error) {
    throw new Error(`Graph request failed: ${redact(error.message)}`);
  }
  let body = {};
  try {
    body = await response.json();
  } catch {
    body = {};
  }
  if (!response.ok || body.error) {
    const error = new Error(redact(body.error?.message || `HTTP ${response.status}`));
    error.code = body.error?.code || response.status;
    throw error;
  }
  return body;
}

export function graphUrl(path, params, token) {
  const version = graphVersion();
  const url = new URL(`https://graph.facebook.com/${version}/${String(path).replace(/^\//, "")}`);
  for (const [key, value] of Object.entries(params || {})) {
    if (value != null && value !== "") url.searchParams.set(key, String(value));
  }
  url.searchParams.set("access_token", token);
  return url;
}
