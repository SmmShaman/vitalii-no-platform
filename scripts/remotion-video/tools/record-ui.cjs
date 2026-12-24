#!/usr/bin/env node
/**
 * record-ui.cjs — deterministic, frame-exact capture of LIVE web pages for a
 * feature clip (owner rule 2026-09-06: the centre of a UI beat is the real
 * product, not a drawn mockup).
 *
 * Why not Playwright's recordVideo: its webm timeline stretches ~1.1x against
 * wall-clock (measured on the Elvarika demo), so narration placed by time
 * walks off the picture. Here every clip frame is one screenshot taken at a
 * scroll position and mouse position computed FROM THE FRAME NUMBER, so the
 * result is as deterministic as a Remotion render and lands exactly inside
 * the voice-synced beat windows.
 *
 * Input:   src/compositions/feature-demos/shots/<id>.json   (the shot spec — see
 *          live-primitives.tsx for the type; the composition imports the same file)
 * Output:  public/rec/<id>-<shot>/fNNNN.jpg   one JPEG per frame, 30 fps (git-ignored)
 *          public/rec/<id>-<shot>.json        per-frame cursor, for debugging
 * Then:    bash tools/encode-rec.sh <id>      → public/rec/<id>-<shot>.mp4 (H.264)
 *
 * Usage:   node tools/record-ui.cjs <id> [shot ...]
 *          PW_PATH=<playwright package dir>   when playwright is not in node_modules
 *          CHROME=<chromium executable>       to override the browser build
 *
 * A page that answers with HTTP >= 400 FAILS the run on purpose: a 404 recorded
 * into a clip is worse than no clip, and the factory reads the failure.
 */
const fs = require("fs");
const path = require("path");

const { chromium } = require(process.env.PW_PATH || "playwright");

const FPS = 30;
const RVID = path.resolve(__dirname, "..");
const OUT_DIR = path.join(RVID, "public", "rec");
const SPEC_DIR = path.join(RVID, "src", "compositions", "feature-demos", "shots");

// ── keyframe interpolation — MUST stay identical to live-primitives.tsx ──
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
/** kfs: [[frame, v1, v2, ...], ...] sorted by frame → values at frame f, eased between keys. */
function track(kfs, f) {
  if (!kfs.length) return [];
  if (f <= kfs[0][0]) return kfs[0].slice(1);
  const last = kfs[kfs.length - 1];
  if (f >= last[0]) return last.slice(1);
  for (let i = 1; i < kfs.length; i++) {
    const a = kfs[i - 1], b = kfs[i];
    if (f <= b[0]) {
      const t = easeInOut((f - a[0]) / (b[0] - a[0]));
      return a.slice(1).map((v, k) => v + (b[k + 1] - v) * t);
    }
  }
  return last.slice(1);
}

function loadSpec(id) {
  const p = path.join(SPEC_DIR, `${id}.json`);
  if (!fs.existsSync(p)) throw new Error(`no shot spec at ${path.relative(RVID, p)}`);
  const spec = JSON.parse(fs.readFileSync(p, "utf8"));
  const problems = [];
  if (!spec.viewport || !spec.viewport.width || !spec.viewport.height) problems.push("viewport {width,height} missing");
  if (!spec.dsf) problems.push("dsf missing");
  if (!Array.isArray(spec.shots) || !spec.shots.length) problems.push("shots[] empty");
  for (const s of spec.shots || []) {
    if (!/^[a-z0-9-]+$/.test(s.name || "")) problems.push(`shot name "${s.name}" must be [a-z0-9-]`);
    if (!/^https?:\/\//.test(s.url || "")) problems.push(`${s.name}: url must be http(s)`);
    if (!(s.frames >= 30)) problems.push(`${s.name}: frames must be >= 30`);
    for (const key of ["scroll", "mouse"]) {
      const k = s[key];
      if (!Array.isArray(k) || !k.length) { problems.push(`${s.name}: ${key} keyframes missing`); continue; }
      for (let i = 1; i < k.length; i++) if (!(k[i][0] > k[i - 1][0])) problems.push(`${s.name}: ${key} keyframes must be strictly increasing in frame`);
      if (k[k.length - 1][0] > s.frames - 1) problems.push(`${s.name}: ${key} keyframe beyond the last frame ${s.frames - 1}`);
    }
    for (const c of s.clicks || []) if (!(c >= 0 && c < s.frames)) problems.push(`${s.name}: click at ${c} outside 0..${s.frames - 1}`);
  }
  if (problems.length) throw new Error(`shot spec ${id}.json is invalid:\n  - ` + problems.join("\n  - "));
  return spec;
}

async function dismissBanners(page, hide) {
  // Cookie banners on vitalii.no ("Accept all") and github.com ("Accept").
  for (const label of [/^Accept all$/i, /^Accept$/i, /^Accept all cookies$/i]) {
    try {
      const btn = page.getByRole("button", { name: label }).first();
      if (await btn.isVisible({ timeout: 800 })) {
        await btn.click({ timeout: 2000 });
        await page.waitForTimeout(400);
      }
    } catch {
      /* not there */
    }
  }
  const sel = [`[class*="cookie" i]`, `[id*="cookie" i]`, `[aria-label*="cookie" i]`, ...hide];
  await page.addStyleTag({ content: `${sel.join(", ")} { display: none !important; }` }).catch(() => {});
}

/**
 * Navigate without waiting for networkidle. The /features hub carries ~280
 * autoplay <video> cards (2 MB of HTML); it never goes network-idle, its "load"
 * took ~75 s, and Playwright's page.screenshot then hung on "waiting for fonts"
 * (every Feature Clip failure since 2026-11-04). So: commit on DOMContentLoaded
 * (that response carries the HTTP status), then give load / networkidle / fonts
 * each a bounded wait and continue with what is there.
 */
async function openPage(page, shot) {
  let resp = null;
  try {
    resp = await page.goto(shot.url, { waitUntil: "domcontentloaded", timeout: 60000 });
  } catch (e) {
    console.log(`[${shot.name}] DOMContentLoaded not reached (${e.message.split("\n")[0]}) — continuing with what loaded`);
  }
  for (const [state, ms] of [["load", 30000], ["networkidle", 15000]]) {
    const t = Date.now();
    try {
      await page.waitForLoadState(state, { timeout: ms });
    } catch {
      console.log(`[${shot.name}] ${state} not reached in ${ms / 1000} s — continuing`);
      break;
    }
    console.log(`[${shot.name}] ${state} after ${((Date.now() - t) / 1000).toFixed(1)} s more`);
  }
  await waitFonts(page, 10000, shot.name);
  return resp;
}

/** document.fonts.ready, but never longer than ms. */
async function waitFonts(page, ms, name) {
  const ok = await page
    .evaluate((t) => Promise.race([document.fonts.ready.then(() => true), new Promise((r) => setTimeout(() => r(false), t))]), ms)
    .catch(() => false);
  if (!ok) console.log(`[${name}] fonts not ready in ${ms / 1000} s — continuing`);
}

/**
 * One frame = one CDP Page.captureScreenshot of the viewport at device pixels
 * (byte-identical to page.screenshot at scale "device" — checked on a scrolled
 * page 2026-11-12), but without Playwright's
 * unbounded "waiting for fonts" step. A capture that stalls is retried, then
 * fails the run — a missing frame is never papered over.
 */
async function grabFrame(page, cdp, spec, file) {
  // The clip is in document coordinates; scale = dsf gives device pixels.
  // Read the real scroll offset (the browser clamps it at the page bottom).
  const [x, y] = await page.evaluate(() => [window.scrollX, window.scrollY]);
  const params = {
    format: "jpeg",
    quality: 90,
    captureBeyondViewport: false,
    clip: { x, y, width: spec.viewport.width, height: spec.viewport.height, scale: spec.dsf },
  };
  for (let attempt = 1; ; attempt++) {
    try {
      const shot = await Promise.race([
        cdp.send("Page.captureScreenshot", params),
        new Promise((_, rej) => setTimeout(() => rej(new Error("captureScreenshot timed out after 30 s")), 30000)),
      ]);
      fs.writeFileSync(file, Buffer.from(shot.data, "base64"));
      return;
    } catch (e) {
      if (attempt >= 3) throw new Error(`frame ${path.basename(file)}: ${e.message}`);
      console.log(`frame ${path.basename(file)}: ${e.message} — freezing videos, retry ${attempt}`);
      // Last resort: a still card beats a dead run. Not awaited without a bound,
      // the renderer may be the thing that is stuck.
      await Promise.race([
        page
          .evaluate(() => {
            window.__recFreezeVideos = true;
            document.querySelectorAll("video").forEach((v) => v.pause());
          })
          .catch(() => {}),
        new Promise((res) => setTimeout(res, 10000)),
      ]);
    }
  }
}

/**
 * No clip is downloaded until its card is in view. By 2026-12-16 the hub had 333
 * autoplay cards; every one of them queued a request the moment the page opened
 * (~650 waiting on six connections), so "load" never came, the cards actually on
 * screen starved, and captures around frames 27-72 stalled (15 red runs in five
 * nights). Pausing from inside the page is too late — the requests are already
 * queued — so they are refused at the network layer; throttleVideos() adds a URL
 * to `allowed` when its card comes into view and reloads that one element.
 */
const VIDEO_URL = /\.(mp4|webm|mov)(\?|$)/i;
async function holdVideos(ctx, allowed) {
  await ctx.route(VIDEO_URL, (route) => (allowed.has(route.request().url()) ? route.continue() : route.abort()).catch(() => {}));
}

/** Wait until the videos in view show a picture, but never longer than ms. */
async function waitVisibleVideos(page, ms) {
  await page
    .waitForFunction(
      () =>
        [...document.querySelectorAll("video")].every((v) => {
          const r = v.getBoundingClientRect();
          return r.bottom <= 0 || r.top >= window.innerHeight || v.readyState >= 2;
        }),
      null,
      { timeout: ms, polling: 200 },
    )
    .catch(() => {});
}

/**
 * Keep only the <video> elements inside the viewport playing. The /features hub
 * carries ~280 autoplay cards; with all of them decoding in software
 * (--disable-gpu) the renderer starves and Page.captureScreenshot stalls past
 * 30 s mid-shot (v24 on 2026-11-13 at frame 51, v23 on 2026-11-12) even after
 * the load/fonts fix. Off-screen videos are paused and stop buffering; the few
 * on screen keep playing, so the recording looks the same.
 */
async function throttleVideos(page, allowed) {
  const wanted = await page
    .evaluate(() => {
      if (window.__recFreezeVideos) return [];
      const h = window.innerHeight;
      const urls = [];
      for (const v of document.querySelectorAll("video")) {
        const r = v.getBoundingClientRect();
        const visible = r.bottom > -h * 0.25 && r.top < h * 1.25;
        if (visible) {
          if (!v.dataset.recLive) {
            const src = v.src || (v.querySelector("source") || {}).src;
            if (src) urls.push(src);
          } else if (v.paused) v.play().catch(() => {});
        } else if (!v.paused) {
          v.pause();
          v.preload = "none";
        }
      }
      return urls;
    })
    .catch(() => []);
  if (!wanted.length) return;
  wanted.forEach((u) => allowed.add(u));
  await page
    .evaluate((urls) => {
      for (const v of document.querySelectorAll("video")) {
        const src = v.src || (v.querySelector("source") || {}).src;
        if (v.dataset.recLive || !urls.includes(src)) continue;
        v.dataset.recLive = "1";
        v.muted = true;
        v.preload = "auto";
        v.load(); // its first request was refused; ask again
        v.play().catch(() => {});
      }
    }, wanted)
    .catch(() => {});
}

async function recordShot(browser, spec, shot, id) {
  const ctx = await browser.newContext({
    viewport: spec.viewport,
    deviceScaleFactor: spec.dsf,
    locale: "en-US",
    colorScheme: "light",
    userAgent:
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0 Safari/537.36",
  });
  const allowed = new Set();
  await holdVideos(ctx, allowed);
  const page = await ctx.newPage();
  console.log(`[${shot.name}] goto ${shot.url}`);
  let resp = await openPage(page, shot);
  if (resp && resp.status() === 429) {
    // github.com throttles /commits/<branch> per IP without a Retry-After; one
    // pause and one more try before failing the run (factory rule 2026-09-08).
    console.log(`[${shot.name}] HTTP 429 — waiting 30 s and retrying once`);
    await page.waitForTimeout(30000);
    resp = (await openPage(page, shot)) || resp;
  }
  if (resp && resp.status() >= 400) throw new Error(`[${shot.name}] ${shot.url} answered HTTP ${resp.status()}`);
  await throttleVideos(page, allowed);
  await page.waitForTimeout(800);
  const hide = [...(spec.hide || []), ...(shot.hide || [])];
  await dismissBanners(page, hide);
  // Warm the whole scroll range once so lazy content is in place before frame 0.
  // Videos have no size of their own until they load; reserve 16:9 so the
  // page does not jump when a card comes into view.
  await page.addStyleTag({ content: `video { aspect-ratio: auto 16 / 9; }` }).catch(() => {});
  // A re-shoot records the feature's own page, which by then plays the PREVIOUS
  // render of this very clip: its big words ghost behind the new ones. Keep the
  // box (scroll targets stay valid), hide the picture.
  if (shot.url.split(/[?#]/)[0].toLowerCase().endsWith(`-${String(spec.id).toLowerCase()}`)) {
    await page.addStyleTag({ content: `video { visibility: hidden !important; }` }).catch(() => {});
  }
  const maxY = Math.max(...shot.scroll.map((k) => k[1]));
  const warmUntil = Date.now() + 45000;
  for (let y = 0; ; y = Math.min(maxY, y + spec.viewport.height)) {
    await page.evaluate((yy) => window.scrollTo(0, yy), y);
    await throttleVideos(page, allowed);
    await waitVisibleVideos(page, 5000);
    if (y >= maxY || Date.now() > warmUntil) break;
  }
  await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo(0, 0));
  await throttleVideos(page, allowed);
  await waitVisibleVideos(page, 5000);
  await page.waitForTimeout(600);

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const framesDir = path.join(OUT_DIR, `${id}-${shot.name}`);
  fs.rmSync(framesDir, { recursive: true, force: true });
  fs.mkdirSync(framesDir);
  const cdp = await page.context().newCDPSession(page);
  const cursor = [];
  const clicks = new Set(shot.clicks || []);
  const t0 = Date.now();
  for (let f = 0; f < shot.frames; f++) {
    const [y] = track(shot.scroll, f);
    const [mx, my] = track(shot.mouse, f);
    await page.evaluate((yy) => window.scrollTo(0, yy), Math.round(y));
    await throttleVideos(page, allowed);
    await page.mouse.move(mx, my);
    if (clicks.has(f)) {
      // A real click: the page may navigate or open something; give it a beat.
      await page.mouse.click(mx, my);
      await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
      await waitFonts(page, 3000, shot.name);
      await page.waitForTimeout(300);
      await dismissBanners(page, hide);
    }
    await page.waitForTimeout(25);
    await grabFrame(page, cdp, spec, path.join(framesDir, `f${String(f).padStart(4, "0")}.jpg`));
    cursor.push([Math.round(mx), Math.round(my)]);
    if (f % 30 === 0) console.log(`[${shot.name}] frame ${f}/${shot.frames}`);
  }
  console.log(`[${shot.name}] ${shot.frames} frames in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  await ctx.close();

  const written = fs.readdirSync(framesDir).filter((n) => n.endsWith(".jpg")).length;
  if (written !== shot.frames) throw new Error(`[${shot.name}] expected ${shot.frames} frames, found ${written}`);
  fs.writeFileSync(
    path.join(OUT_DIR, `${id}-${shot.name}.json`),
    JSON.stringify({ id, shot: shot.name, url: shot.url, fps: FPS, frames: shot.frames, viewport: spec.viewport, dsf: spec.dsf, cursor }),
  );
  const mb = (fs.readdirSync(framesDir).reduce((a, n) => a + fs.statSync(path.join(framesDir, n)).size, 0) / 1048576).toFixed(1);
  console.log(`[${shot.name}] -> ${path.relative(process.cwd(), framesDir)}/ (${mb} MB of frames)`);
}

(async () => {
  const [id, ...only] = process.argv.slice(2);
  if (!id) {
    console.error("usage: node tools/record-ui.cjs <feature id> [shot ...]");
    process.exit(2);
  }
  const spec = loadSpec(id);
  const browser = await chromium.launch({
    executablePath: process.env.CHROME || undefined,
    args: ["--hide-scrollbars", "--disable-gpu"],
  });
  try {
    for (const shot of spec.shots) {
      if (only.length && !only.includes(shot.name)) continue;
      await recordShot(browser, spec, shot, id);
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error("record-ui failed:", e.message || e);
  process.exit(1);
});
