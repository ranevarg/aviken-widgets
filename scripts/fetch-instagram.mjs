import { execFile } from "node:child_process";
import { mkdir, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

import { canonical, readJson, writeJson } from "./io.mjs";
import {
  ACCOUNT,
  graphGet,
  graphUrl,
  HASHTAG,
  isAllowedMediaUrl,
  mediaFilename,
  mergePosts,
  normalizeMedia,
  redact,
  stripAccessToken,
} from "./instagram-lib.mjs";

const execFileAsync = promisify(execFile);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const postsPath = path.join(root, "data", "instagram.json");
const statePath = path.join(root, "data", "instagram-state.json");
const mediaDir = path.join(root, "media", "instagram");

const ACCOUNT_FIELDS = "id,caption,media_type,media_url,permalink,thumbnail_url,timestamp,children{media_url,media_type,thumbnail_url}";
const HASHTAG_FIELDS = "id,caption,media_type,media_url,permalink,thumbnail_url,timestamp";

function publicError(error) {
  return {
    message: redact(error.message).slice(0, 300),
    code: error.code ?? null,
  };
}

async function fetchMediaEdge(path, fields, params, token, via) {
  const url = graphUrl(path, { ...params, fields }, token);
  const body = await graphGet(url);
  return (body.data || []).map((item) => normalizeMedia(item, via)).filter(Boolean);
}

async function fetchAccount(userId, token) {
  try {
    return await fetchMediaEdge(`${userId}/media`, ACCOUNT_FIELDS, { limit: "30" }, token, "account");
  } catch (error) {
    if (error.code === 190) throw error;
    console.warn(`Account media retry without album children: ${redact(error.message)}`);
    return fetchMediaEdge(
      `${userId}/media`,
      "id,caption,media_type,media_url,permalink,thumbnail_url,timestamp",
      { limit: "30" },
      token,
      "account",
    );
  }
}

async function resolveHashtagId(userId, token, state) {
  if (state.hashtagId && state.hashtag === HASHTAG) return state.hashtagId;
  const url = graphUrl("ig_hashtag_search", { user_id: userId, q: HASHTAG }, token);
  const body = await graphGet(url);
  const id = body.data?.[0]?.id;
  if (!id) throw new Error("ig_hashtag_search returned no id for avikencabin.");
  return String(id);
}

async function fetchHashtagPage(hashtagId, userId, token, fields) {
  const posts = [];
  let url = graphUrl(`${hashtagId}/recent_media`, {
    user_id: userId,
    fields,
    limit: "50",
  }, token);
  for (let page = 0; page < 2 && url; page += 1) {
    const body = await graphGet(url);
    for (const item of body.data || []) {
      const post = normalizeMedia(item, "hashtag");
      if (post) posts.push(post);
    }
    const next = body.paging?.next;
    url = next ? new URL(next) : null;
  }
  return posts;
}

async function fetchHashtag(hashtagId, userId, token) {
  try {
    return await fetchHashtagPage(hashtagId, userId, token, HASHTAG_FIELDS);
  } catch (error) {
    if (error.code === 190) throw error;
    console.warn(`Hashtag media retry with fewer fields: ${redact(error.message)}`);
    return fetchHashtagPage(hashtagId, userId, token, "id,caption,media_type,media_url,permalink,timestamp");
  }
}

async function debugExpiry(token) {
  const appId = process.env.META_APP_ID || "";
  const appSecret = process.env.META_APP_SECRET || "";
  if (!appId || !appSecret) return { tokenExpiresAt: undefined, warning: undefined };
  const url = graphUrl("debug_token", { input_token: token }, `${appId}|${appSecret}`);
  const body = await graphGet(url);
  const expiresAt = body.data?.expires_at;
  if (!expiresAt) return { tokenExpiresAt: null, warning: null };
  const iso = new Date(expiresAt * 1000).toISOString();
  const daysLeft = (expiresAt * 1000 - Date.now()) / 86400000;
  let warning = null;
  if (daysLeft < 14) {
    warning = `Instagram token expires ${iso}. Create a new long-lived user token and update the IG_ACCESS_TOKEN secret.`;
    console.warn(`::warning::${warning}`);
  }
  return { tokenExpiresAt: iso, warning };
}

function sniffImage(buffer) {
  if (buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return "jpeg";
  if (buffer.length >= 8 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return "png";
  if (buffer.length >= 12 && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (buffer.length >= 6 && buffer.toString("ascii", 0, 3) === "GIF") return "gif";
  return "";
}

async function downloadJpeg(url, dest) {
  if (!isAllowedMediaUrl(url)) throw new Error("media URL host is not an Instagram CDN");
  const response = await fetch(stripAccessToken(url), {
    redirect: "follow",
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) throw new Error(`download HTTP ${response.status}`);
  const finalUrl = response.url;
  if (finalUrl && !isAllowedMediaUrl(finalUrl)) throw new Error("redirect left the Instagram CDN");
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.length < 32 || buffer.length > 8_000_000) throw new Error("image size is out of range");
  if (!sniffImage(buffer)) throw new Error("response is not an image");
  await mkdir(path.dirname(dest), { recursive: true });
  const source = `${dest}.src`;
  await writeFile(source, buffer);
  try {
    await execFileAsync("ffmpeg", [
      "-hide_banner",
      "-loglevel",
      "error",
      "-y",
      "-i",
      source,
      "-vf",
      "scale='min(720,iw)':-2",
      "-q:v",
      "5",
      dest,
    ], { timeout: 30000 });
  } catch (error) {
    if (sniffImage(buffer) !== "jpeg") {
      await rm(source, { force: true });
      throw new Error(`ffmpeg failed: ${redact(error.message)}`);
    }
    await writeFile(dest, buffer);
  } finally {
    await rm(source, { force: true });
  }
}

function imageUrlFor(post) {
  if (post.mediaType === "VIDEO") return post.thumbnailUrl || post.mediaUrl;
  return post.mediaUrl || post.thumbnailUrl;
}

async function ensureThumbnails(posts) {
  await mkdir(mediaDir, { recursive: true });
  for (const post of posts) {
    const filename = mediaFilename(post.id);
    const relative = `media/instagram/${filename}`;
    const absolute = path.join(root, "media", "instagram", filename);
    if (post.localMedia === relative) {
      try {
        const info = await stat(absolute);
        if (info.size > 0) continue;
      } catch {
        post.localMedia = null;
      }
    }
    const remote = imageUrlFor(post);
    if (!remote) continue;
    try {
      await downloadJpeg(remote, absolute);
      post.localMedia = relative;
      console.log(`Saved thumbnail ${relative}`);
    } catch (error) {
      console.warn(`Thumbnail skipped for ${post.id}: ${redact(error.message)}`);
    }
  }
}

async function removeOrphans(posts) {
  const keep = new Set(posts.map((post) => post.localMedia).filter(Boolean));
  let names = [];
  try {
    names = await readdir(mediaDir);
  } catch {
    return;
  }
  for (const name of names) {
    if (name === ".gitkeep" || name.endsWith(".tmp") || name.endsWith(".src")) continue;
    const relative = `media/instagram/${name}`;
    if (!keep.has(relative)) {
      await rm(path.join(mediaDir, name), { force: true });
      console.log(`Removed old thumbnail ${relative}`);
    }
  }
}

export async function main() {
  const userId = process.env.IG_USER_ID || "";
  const token = process.env.IG_ACCESS_TOKEN || "";
  if (!userId || !token) {
    console.log("Instagram secrets missing (IG_USER_ID, IG_ACCESS_TOKEN). Leaving data/instagram.json unchanged.");
    return;
  }

  const stored = await readJson(postsPath, { posts: [] });
  const state = await readJson(statePath, { hashtag: HASHTAG, hashtagId: null });
  const incoming = [];
  let accountError = null;
  let hashtagError = null;
  let hashtagId = state.hashtagId || null;

  try {
    incoming.push(...await fetchAccount(userId, token));
    console.log(`Account media: ${incoming.length} posts`);
  } catch (error) {
    accountError = publicError(error);
    console.warn(`Account media failed (${accountError.code}): ${accountError.message}`);
  }

  try {
    hashtagId = await resolveHashtagId(userId, token, { ...state, hashtagId });
    const tagged = await fetchHashtag(hashtagId, userId, token);
    incoming.push(...tagged);
    console.log(`Hashtag media: ${tagged.length} posts`);
  } catch (error) {
    hashtagError = publicError(error);
    console.warn(`Hashtag media failed (${hashtagError.code}): ${hashtagError.message}`);
  }

  if (accountError && hashtagError) {
    throw new Error(`Instagram fetch failed. Account: ${accountError.message}. Hashtag: ${hashtagError.message}`);
  }

  let expiry = { tokenExpiresAt: state.tokenExpiresAt ?? null, warning: state.warning ?? null };
  try {
    const checked = await debugExpiry(token);
    if (checked.tokenExpiresAt !== undefined) expiry = checked;
  } catch (error) {
    console.warn(`Token debug skipped: ${redact(error.message)}`);
  }

  const merged = mergePosts(stored.posts || [], incoming);
  await ensureThumbnails(merged);
  await removeOrphans(merged);

  const nextPosts = {
    _comment: stored._comment || "Accumulated public posts for #avikencabin and @aviken_cabin.",
    updatedAt: stored.updatedAt || null,
    hashtag: HASHTAG,
    account: ACCOUNT,
    accountUrl: stored.accountUrl || "https://www.instagram.com/aviken_cabin/",
    hashtagUrl: stored.hashtagUrl || "https://www.instagram.com/explore/tags/avikencabin/",
    posts: merged,
  };
  if (canonical(stored.posts || []) !== canonical(merged)) {
    nextPosts.updatedAt = new Date().toISOString();
    await writeJson(postsPath, nextPosts);
    console.log(`Wrote ${merged.length} Instagram posts.`);
  } else {
    console.log("Instagram posts unchanged.");
  }

  const nextState = {
    hashtag: HASHTAG,
    hashtagId,
    tokenExpiresAt: expiry.tokenExpiresAt ?? null,
    accountError,
    hashtagError,
    warning: expiry.warning ?? null,
  };
  if (canonical(state) !== canonical(nextState)) {
    await writeJson(statePath, nextState);
    console.log("Updated data/instagram-state.json");
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().catch((error) => {
    console.error(redact(error.message));
    process.exitCode = 1;
  });
}
