#!/usr/bin/env node
/**
 * audit-layout.cjs — can a viewer read every text of a clip, whatever covers it?
 *
 * Opens a composition in the renderer's own browser and, on a grid of frames,
 * takes three pictures of the same frame:
 *   A  as rendered
 *   B  the same with every glyph made transparent
 *   E  only the glyphs, black on white, at full opacity ("expected ink")
 * A minus B is the ink that really reaches the viewer, so z-order, opacity,
 * plates, clipping and video need no special reasoning. E says where ink should
 * be. The DOM (hit testing, clip boxes, transforms) only names the culprit.
 *
 * A defect counts when it LASTS: 0.7 s on the grid, or it is there at the
 * reading hold just before the next beat. A wipe or a typewriter in progress is
 * not a defect.
 *
 * Usage:
 *   node tools/audit-layout.cjs --comp <CompId> --id <feature id>
 *        [--bundle <dir>]   reuse a bundle of src/index.ts (else one is made and deleted)
 *        [--browser <path>] chrome-headless-shell (else Remotion's own)
 *        [--out <file.json>] [--dump <dir>]  (dump: PNG of a frame per problem)
 *        [--step 10] [--pages 2] [--text]
 * Exit 0 = nothing blocking, 1 = blocking problems, 2 = the check could not run
 * (which says nothing about the clip).
 *
 * data-audit="ignore" on an element exempts the text inside it. It does not
 * exempt that element from covering somebody else's text.
 */
const fs = require("fs");
const os = require("os");
const path = require("path");
const zlib = require("zlib");

const ROOT = path.resolve(__dirname, "..");
const T0 = Date.now();

/* ── thresholds (calibrated 2026-12-25 on about 40 published clips) ─────────── */
const TH = {
  lastS: 0.7, // a defect must last this long, or be there at the hold
  coveredFrac: 0.12, // share of a line's ink hidden by something in front
  coveredEm: 0.6, // …or about one whole letter of a longer line
  cutEm: 0.15, // width of a line outside its clip box, in em
  cutEdgeEm: 0.06, // …the frame edge itself forgives only the side bearing
  newStage: 0.55, // share of the frame above which a cover is the next scene, not a card
  cutPx: 4, // …and at least this many px (font metrics differ between machines)
  smallBlock: 11,
  smallWarn: 16,
  contrastBlock: 2,
  contrastWarn: 4.5,
  mainText: 0.95, // a text this close to the largest in the frame is the beat's message
  noiseStd: 16, // luminance spread behind a text that sits on a recording
  frozenWarnS: 5,
  frozenBlockS: 7.5, // 286 beats measured: good clips stay under 6.2 s, a dead one had 7.9 s
  emptyWarn: 16, // cells of 48, the factory's own frame-fill grid
  emptyBlock: 9,
  ghost: 2.5, // under something in front, ink weaker than this is not seen
  backdrop: 3, // behind a frame-wide plate, text weaker than this is scenery
};

/* ── arguments ────────────────────────────────────────────────────────── */
function parseArgs(argv) {
  const a = { step: 10, pages: 2 };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (!k.startsWith("--")) throw new Error(`unexpected argument ${k}`);
    if (k === "--text") a.text = true;
    else a[k.slice(2)] = argv[++i];
  }
  if (!a.comp || !a.id) throw new Error("usage: audit-layout.cjs --comp <CompId> --id <feature id> [--bundle dir] [--browser path] [--out file.json]");
  if (!/^[a-z0-9-]+$/i.test(a.id)) throw new Error(`bad --id ${a.id}`);
  a.step = Math.max(2, Number(a.step) || 10);
  a.pages = Math.max(1, Number(a.pages) || 2);
  return a;
}

/* ── PNG (8-bit RGB/RGBA, not interlaced: what Chrome writes) ─────────── */
function decodePng(buf) {
  let p = 8;
  let w = 0;
  let h = 0;
  let ch = 4;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p);
    const type = buf.toString("latin1", p + 4, p + 8);
    const d = buf.subarray(p + 8, p + 8 + len);
    if (type === "IHDR") {
      w = d.readUInt32BE(0);
      h = d.readUInt32BE(4);
      if (d[8] !== 8 || (d[9] !== 6 && d[9] !== 2) || d[12]) throw new Error("unexpected PNG format");
      ch = d[9] === 6 ? 4 : 3;
    } else if (type === "IDAT") idat.push(d);
    else if (type === "IEND") break;
    p += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * ch;
  const px = Buffer.allocUnsafe(stride * h);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)];
    const s = y * (stride + 1) + 1;
    const o = y * stride;
    if (f === 0) raw.copy(px, o, s, s + stride);
    else
      for (let x = 0; x < stride; x++) {
        const a = x >= ch ? px[o + x - ch] : 0;
        const b = y ? px[o + x - stride] : 0;
        const c = x >= ch && y ? px[o + x - stride - ch] : 0;
        let v = raw[s + x];
        if (f === 1) v += a;
        else if (f === 2) v += b;
        else if (f === 3) v += (a + b) >> 1;
        else {
          const q = a + b - c;
          const pa = Math.abs(q - a);
          const pb = Math.abs(q - b);
          const pc = Math.abs(q - c);
          v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        }
        px[o + x] = v & 255;
      }
  }
  return { w, h, ch, px };
}

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
function encodePng(w, h, rgb) {
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
    let c = 0xffffffff;
    for (const b of body) c = CRC[(c ^ b) & 255] ^ (c >>> 8);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE((c ^ 0xffffffff) >>> 0, body.length + 4);
    return out;
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0);
  head.writeUInt32BE(h, 4);
  head.set([8, 2, 0, 0, 0], 8);
  const raw = Buffer.alloc((w * 3 + 1) * h);
  for (let y = 0; y < h; y++) rgb.copy(raw, y * (w * 3 + 1) + 1, y * w * 3, (y + 1) * w * 3);
  return Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), chunk("IHDR", head), chunk("IDAT", zlib.deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

/* ── stand-in recordings ──────────────────────────────────────────────── */
/**
 * Recordings exist only on the GitHub runner. Where one is missing, a page-like
 * stand-in goes into the BUNDLE for the length of the audit and is removed
 * again, so a later render can never pick it up.
 */
function makeStubs(id, bundleDir) {
  const spec = path.join(ROOT, "src/compositions/feature-demos/shots", `${id}.json`);
  if (!fs.existsSync(spec)) return { made: [], fake: 0 };
  const s = JSON.parse(fs.readFileSync(spec, "utf8"));
  if (!s.viewport || !Array.isArray(s.shots)) return { made: [], fake: 0 };
  const dir = path.join(bundleDir, "public/rec");
  const made = [];
  let fake = 0;
  // half the real size: the composition stretches it to the recording's size
  const w = Math.floor((s.viewport.width * s.dsf) / 4) * 2;
  const h = Math.floor((s.viewport.height * s.dsf) / 4) * 2;
  let png = null;
  for (const shot of s.shots) {
    const file = path.join(dir, `${id}-${shot.name}.mp4`);
    if (fs.existsSync(file)) continue;
    const real = path.join(ROOT, "public/rec", `${id}-${shot.name}.mp4`);
    fs.mkdirSync(dir, { recursive: true });
    made.push(file);
    if (fs.existsSync(real)) {
      fs.copyFileSync(real, file);
      continue;
    }
    fake++;
    if (!png) {
      png = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "audit-stub-")), "page.png");
      const H = h * 2;
      const rgb = Buffer.alloc(w * H * 3, 250);
      const bar = (x, y, bw, bh, c) => {
        for (let yy = y; yy < Math.min(H, y + bh); yy++) for (let xx = x; xx < Math.min(w, x + bw); xx++) rgb.fill(c, (yy * w + xx) * 3, (yy * w + xx) * 3 + 3);
      };
      for (let y = 30, i = 0; y < H; y += i % 9 === 0 ? 35 : 17, i++) {
        const x0 = Math.round(w * 0.12);
        if (i % 9 === 0) bar(x0, y, Math.round(w * 0.5), 14, 30);
        else for (let x = x0, k = i; x < w * 0.85; k++) {
          const ww = 11 + ((k * 37) % 30);
          for (let q = 0; q < ww; q += 4) bar(x + q, y + ((k + q) % 2), 2, 6, 90);
          x += ww + 6;
        }
      }
      fs.writeFileSync(png, encodePng(w, H, rgb));
    }
    const args = ["-y", "-v", "error", "-framerate", "10", "-i", png, "-vf", `loop=-1:1:0,format=yuv420p,crop=${w}:${h}:0:'min(n*3,${h})'`, "-frames:v", String(Math.ceil(shot.frames / 3) + 1), "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", file];
    const { spawnSync } = require("child_process");
    let r = spawnSync("ffmpeg", args);
    if (r.error || r.status !== 0) r = spawnSync("npx", ["remotion", "ffmpeg", ...args], { cwd: ROOT });
    if (r.status !== 0) throw new Error(`cannot make a stand-in recording: ${String(r.stderr).slice(0, 300)}`);
  }
  if (png) fs.rmSync(path.dirname(png), { recursive: true, force: true });
  return { made, fake };
}

/* ── in the page ──────────────────────────────────────────────────────── */
/* Runs in the browser: must be self-contained, and must never throw (Remotion
   closes the page on an exception), so everything returns a JSON string. */
function pageProbe(frameW, frameH) {
  try {
    if (!document.getElementById("__audit_pe")) {
      const st = document.createElement("style");
      st.id = "__audit_pe";
      st.textContent = "*{pointer-events:auto!important}";
      document.head.appendChild(st);
    }
    const cs = new Map();
    const css = (el) => {
      let c = cs.get(el);
      if (!c) cs.set(el, (c = getComputedStyle(el)));
      return c;
    };
    const alphaOf = (color) => {
      if (!color || color === "transparent") return 0;
      const m = /rgba?\(([^)]+)\)/.exec(color);
      if (!m) return /\/\s*([\d.]+)/.test(color) ? parseFloat(/\/\s*([\d.]+)/.exec(color)[1]) : 1;
      const p = m[1].split(/[\s,/]+/).filter(Boolean);
      return p.length > 3 ? parseFloat(p[3]) : 1;
    };
    const opCache = new Map();
    const opacityOf = (el) => {
      if (!el || el === document.documentElement) return 1;
      if (opCache.has(el)) return opCache.get(el);
      const v = parseFloat(css(el).opacity) * opacityOf(el.parentElement);
      opCache.set(el, v);
      return v;
    };
    const scCache = new Map();
    const scaleOf = (el) => {
      if (!el || el === document.documentElement) return 1;
      if (scCache.has(el)) return scCache.get(el);
      const c = css(el);
      let s = 1;
      if (c.transform && c.transform !== "none") {
        const m = new DOMMatrixReadOnly(c.transform);
        s *= Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 0;
      }
      if (c.scale && c.scale !== "none") s *= parseFloat(c.scale) || 1;
      if (c.zoom && c.zoom !== "normal") s *= parseFloat(c.zoom) || 1;
      s *= scaleOf(el.parentElement);
      scCache.set(el, s);
      return s;
    };
    /** how opaque the element itself paints, 0..1 */
    const paints = (el) => {
      const c = css(el);
      if (c.visibility === "hidden") return 0;
      const o = opacityOf(el);
      const tag = el.tagName.toLowerCase();
      if (tag === "img" || tag === "video" || tag === "canvas") return o;
      if (el instanceof SVGElement) {
        if (tag === "svg" || tag === "g" || tag === "text" || tag === "tspan") return tag === "svg" ? o * alphaOf(c.backgroundColor) : 0;
        return c.fill === "none" ? 0 : o * alphaOf(c.fill) * parseFloat(c.fillOpacity || "1");
      }
      let a = alphaOf(c.backgroundColor);
      if (c.backgroundImage !== "none" && c.webkitBackgroundClip !== "text") {
        if (/url\(/.test(c.backgroundImage)) a = 1;
        else {
          const cols = c.backgroundImage.match(/rgba?\([^)]+\)|transparent/g) || [];
          if (cols.length) a = Math.max(a, cols.reduce((t, x) => t + alphaOf(x), 0) / cols.length);
        }
      }
      return a * o;
    };
    const rectOf = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left, y: r.top, w: r.width, h: r.height };
    };
    const describe = (el) => {
      if (!el) return null;
      const slot = el.closest("[data-slot]");
      const t = (el.innerText || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 50);
      const r = rectOf(el);
      return `${el.tagName.toLowerCase()}${slot ? `[${slot.dataset.slot}]` : ""} ${Math.round(r.w)}x${Math.round(r.h)} at ${Math.round(r.x)},${Math.round(r.y)}${t ? ` "${t}"` : ""}`;
    };
    /** visible box of a text whose parent is `el`: every clipping ancestor and the frame */
    const clipOf = (el) => {
      let L = 0;
      let T = 0;
      let R = frameW;
      let B = frameH;
      let by = null;
      let ell = false;
      let skipTo = null; // absolutely positioned: static ancestors do not clip it
      for (let p = el; p && p !== document.documentElement; p = p.parentElement) {
        const c = css(p);
        const positioned = c.position !== "static" || c.transform !== "none" || c.filter !== "none";
        const applies = !skipTo || positioned;
        if (applies && p !== document.body) {
          skipTo = null;
          const hidX = c.overflowX !== "visible";
          const hidY = c.overflowY !== "visible";
          const r = p.getBoundingClientRect();
          const inline = c.display === "inline";
          if (!inline && (hidX || hidY)) {
            if (hidX && r.left > L) (L = r.left), (by = p);
            if (hidX && r.right < R) (R = r.right), (by = p);
            if (hidY && r.top > T) (T = r.top), (by = p);
            if (hidY && r.bottom < B) (B = r.bottom), (by = p);
            if (c.textOverflow === "ellipsis" || (c.webkitLineClamp && c.webkitLineClamp !== "none")) ell = true;
          }
        }
        const cp = /^inset\(([^)]*)\)/.exec(c.clipPath || "");
        if (cp) {
          const r = p.getBoundingClientRect();
          const v = cp[1].split(" round ")[0].trim().split(/\s+/);
          const q = [v[0], v[1] ?? v[0], v[2] ?? v[0], v[3] ?? v[1] ?? v[0]].map((x, i) => (x.endsWith("%") ? (parseFloat(x) / 100) * (i % 2 ? r.width : r.height) : parseFloat(x) * scaleOf(p)));
          if (r.top + q[0] > T) (T = r.top + q[0]), (by = p);
          if (r.right - q[1] < R) (R = r.right - q[1]), (by = p);
          if (r.bottom - q[2] < B) (B = r.bottom - q[2]), (by = p);
          if (r.left + q[3] > L) (L = r.left + q[3]), (by = p);
        }
        if (c.position === "absolute" && !skipTo) skipTo = p;
      }
      return { L, T, R, B, by, ell };
    };
    /** does it hide or dim what is behind it? A frame-wide see-through plate is staging, not a card */
    const coversAt = (e, fs) => {
      const p = paints(e);
      if (p < 0.3) return false;
      const r = e.getBoundingClientRect();
      if (r.height <= Math.max(5, 0.25 * fs) || r.width <= Math.max(5, 0.35 * fs)) return false; // a strike, an underline, a thin beam
      return p > 0.93 || r.width * r.height < 0.4 * frameW * frameH;
    };
    const stackCache = new Map();
    const stackAt = (x, y) => {
      const k = `${Math.round(x)},${Math.round(y)}`;
      if (!stackCache.has(k)) stackCache.set(k, document.elementsFromPoint(x, y));
      return stackCache.get(k);
    };
    /** nearest thing painted IN FRONT of `el` at a point, opaque enough to hide it */
    const coverAt = (el, x, y, fs) => {
      const st = stackAt(x, y);
      let i = st.findIndex((e) => e === el || el.contains(e));
      if (i < 0) return null;
      // el may be hit first through a child; everything before the first hit is in front
      let best = null;
      for (let k = 0; k < i; k++) if (!st[k].contains(el) && coversAt(st[k], fs)) best = st[k];
      return best;
    };
    /** a see-through plate over most of the frame: what is behind it is backdrop, not text to read */
    const veiledAt = (el, x, y) => {
      for (const e of stackAt(x, y)) {
        if (e === el || el.contains(e)) return false;
        if (e.contains(el)) continue;
        const p = paints(e);
        if (p < 0.2 || p > 0.93) continue;
        const r = e.getBoundingClientRect();
        if (r.width * r.height >= 0.4 * frameW * frameH) return true;
      }
      return false;
    };
    const videoBehind = (el, x, y) => {
      const st = stackAt(x, y);
      const i = st.findIndex((e) => e === el || el.contains(e));
      for (let k = Math.max(0, i); k < st.length; k++) {
        const t = st[k].tagName;
        if ((t === "IMG" || t === "VIDEO") && paints(st[k]) > 0.05) return true;
        if (paints(st[k]) > 0.93) return false;
      }
      return false;
    };
    const blockOf = (el) => {
      let p = el;
      while (p.parentElement && /^inline/.test(css(p).display)) p = p.parentElement;
      return p;
    };
    // elements are remounted between beats and between pages: a text is known by
    // its words and its turn among equal ones
    const seenText = new Map();
    const ids = new Map();
    const idOf = (el, text) => {
      if (!ids.has(el)) {
        const n = (seenText.get(text) || 0) + 1;
        seenText.set(text, n);
        ids.set(el, `${text.slice(0, 80).replace(/\|/g, "/")}#${n}`);
      }
      return ids.get(el);
    };

    const lines = [];
    const els = [];
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      const text = n.nodeValue.replace(/\s+/g, " ").trim();
      if (!text) continue;
      const el = n.parentElement;
      if (!el || /^(SCRIPT|STYLE|NOSCRIPT|TITLE|DESC)$/i.test(el.tagName)) continue;
      const c = css(el);
      if (c.visibility === "hidden") continue;
      const op = opacityOf(el);
      if (op < 0.08) continue;
      const svg = el instanceof SVGElement;
      const colA = alphaOf(svg ? c.fill : c.webkitTextFillColor);
      const clipText = (() => {
        for (let p = el; p && p !== document.body; p = p.parentElement) if (css(p).webkitBackgroundClip === "text") return true;
        return false;
      })();
      if (colA < 0.08 && !clipText && !parseFloat(c.webkitTextStrokeWidth)) continue;
      // pictographs and lone punctuation are drawing, not text
      if (!/[\p{L}\p{N}]/u.test(text)) continue;
      range.selectNodeContents(n);
      const rects = [...range.getClientRects()].filter((r) => r.width > 0.5 && r.height > 0.5);
      if (!rects.length) continue;
      let fs = parseFloat(c.fontSize) * scaleOf(el);
      if (svg && el.getScreenCTM) {
        const m = el.getScreenCTM();
        if (m) fs = parseFloat(c.fontSize) * Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
      }
      const ig = !!el.closest('[data-audit="ignore"]');
      const clip = clipOf(el);
      const r0 = rects[0];
      const veil = veiledAt(el, Math.max(1, Math.min(frameW - 1, r0.left + r0.width / 2)), Math.max(1, Math.min(frameH - 1, r0.top + r0.height / 2)));
      const block = blockOf(el);
      const blockText = (block.textContent || "").replace(/\s+/g, " ").trim().slice(0, 140);
      let struck = false;
      for (let p = el; p && p !== block.parentElement; p = p.parentElement) if (/line-through/.test(css(p).textDecorationLine)) struck = true;
      const ellCss = clip.ell && (() => {
        for (let p = el; p && p !== document.body; p = p.parentElement) {
          const k = css(p);
          if (k.overflowX !== "visible" && (k.textOverflow === "ellipsis" || (k.webkitLineClamp && k.webkitLineClamp !== "none"))) return p.scrollWidth > p.clientWidth + 1 || p.scrollHeight > p.clientHeight + 2;
        }
        return false;
      })();
      rects.forEach((r, li) => {
        // glyph ink of capitals sits between ~22 % and ~80 % of the content area
        const box = { x: r.left, y: r.top + r.height * 0.22, w: r.width, h: r.height * 0.58 };
        const ix0 = Math.max(box.x, clip.L);
        const ix1 = Math.min(box.x + box.w, clip.R);
        const iy0 = Math.max(box.y, clip.T);
        const iy1 = Math.min(box.y + box.h, clip.B);
        const segs = [];
        if (ix1 - ix0 > 1 && iy1 - iy0 > 1) {
          const nSeg = Math.max(1, Math.min(24, Math.round((ix1 - ix0) / Math.max(8, fs * 0.8))));
          for (let s = 0; s < nSeg; s++) {
            const a = ix0 + ((ix1 - ix0) * s) / nSeg;
            const b = ix0 + ((ix1 - ix0) * (s + 1)) / nSeg;
            const x = (a + b) / 2;
            let cov = null;
            for (const fy of [0.5, 0.15, 0.85]) {
              cov = coverAt(el, x, iy0 + (iy1 - iy0) * fy, fs);
              if (cov) break;
            }
            let ci = -1;
            if (cov) {
              ci = els.indexOf(cov);
              if (ci < 0) ci = els.push(cov) - 1;
            }
            segs.push([a, b, ci]);
          }
        }
        lines.push({
          el: idOf(n, text), li, text, blockText, block: idOf(block, blockText), fs, op: op * (clipText ? 1 : colA), ig, veil, struck,
          box, vis: { x: ix0, y: iy0, w: ix1 - ix0, h: iy1 - iy0 }, clipBy: clip.by ? describe(clip.by) : "the frame edge",
          ell: ellCss, segs, weight: c.fontWeight,
          video: segs.length ? videoBehind(el, (segs[0][0] + segs[segs.length - 1][1]) / 2, (iy0 + iy1) / 2) : false,
          sig: `${el.tagName}|${c.fontSize}|${c.fontWeight}`, _el: el,
        });
      });
    }

    // For a covered line: is it one slide replacing another, or a card in the way?
    const covers = els.map((e) => {
      const b = rectOf(e);
      const w = Math.min(frameW, b.x + b.w) - Math.max(0, b.x);
      const h = Math.min(frameH, b.y + b.h) - Math.max(0, b.y);
      // a picture may have holes, so only a painted box is called solid
      return { ...b, d: describe(e), area: (w * h) / (frameW * frameH), solid: e.tagName !== "IMG" && !(e instanceof SVGElement) && paints(e) > 0.93 };
    });
    for (const l of lines) {
      const ci = l.segs.map((s) => s[2]).find((k) => k >= 0);
      if (ci === undefined) continue;
      let layer = l._el;
      while (layer.parentElement && !layer.parentElement.contains(els[ci])) layer = layer.parentElement;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      let k = 0;
      for (const d of [layer, ...layer.querySelectorAll("*")]) {
        if (k++ > 400) break;
        if (paints(d) < 0.3 && !(d.childNodes.length === 1 && d.firstChild.nodeType === 3)) continue;
        const r = d.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top); x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
      }
      const cb = covers[ci];
      const iw = Math.max(0, Math.min(x1, cb.x + cb.w) - Math.max(x0, cb.x));
      const ih = Math.max(0, Math.min(y1, cb.y + cb.h) - Math.max(y0, cb.y));
      const inter = iw * ih;
      l.iou = inter / ((x1 - x0) * (y1 - y0) + cb.w * cb.h - inter || 1);
    }

    // Two readable texts printed over each other (nothing solid between them).
    const pairs = [];
    for (let i = 0; i < lines.length; i++)
      for (let j = i + 1; j < lines.length; j++) {
        const a = lines[i];
        const b = lines[j];
        if (a.el === b.el || a.text === b.text) continue;
        if (a.op < 0.25 || b.op < 0.25) continue;
        const x0 = Math.max(a.vis.x, b.vis.x);
        const x1 = Math.min(a.vis.x + a.vis.w, b.vis.x + b.vis.w);
        const y0 = Math.max(a.vis.y, b.vis.y);
        const y1 = Math.min(a.vis.y + a.vis.h, b.vis.y + b.vis.h);
        if (x1 - x0 < 0.4 * Math.min(a.fs, b.fs) || y1 - y0 < 0.25 * Math.min(a.vis.h, b.vis.h)) continue;
        const x = (x0 + x1) / 2;
        const y = (y0 + y1) / 2;
        const st = stackAt(x, y);
        const ia = st.indexOf(a._el);
        const ib = st.indexOf(b._el);
        if (ia < 0 || ib < 0) continue;
        const up = Math.min(ia, ib);
        const lo = Math.max(ia, ib);
        let sep = false;
        for (let k = up; k < lo; k++) if (!st[k].contains(st[lo]) && paints(st[k]) >= 0.93) sep = true;
        if (!sep) pairs.push([i, j, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }]);
      }
    for (const l of lines) delete l._el;
    return JSON.stringify({ lines, covers, pairs });
  } catch (e) {
    return JSON.stringify({ error: String((e && e.stack) || e) });
  }
}

function pageMode(mode) {
  try {
    let st = document.getElementById("__audit_mode");
    if (!st) {
      st = document.createElement("style");
      st.id = "__audit_mode";
      document.head.appendChild(st);
      for (const el of document.querySelectorAll("*")) void el;
    }
    const mark = (on) => {
      for (const el of document.querySelectorAll("[data-auditclip]")) el.removeAttribute("data-auditclip");
      if (on) for (const el of document.body.querySelectorAll("*")) if (getComputedStyle(el).webkitBackgroundClip === "text") el.setAttribute("data-auditclip", "1");
    };
    const still = "*,*::before,*::after{transition:none!important}";
    if (mode === "A") {
      st.textContent = "";
      mark(false);
    } else {
      st.textContent = "";
      mark(true);
      const noGlyph =
        "*,*::before,*::after{-webkit-text-fill-color:transparent!important;-webkit-text-stroke-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important}" +
        "svg text,svg tspan,svg textPath{fill:transparent!important;stroke:transparent!important}[data-auditclip]{background-image:none!important;background-color:transparent!important}";
      const onlyGlyph =
        "*,*::before,*::after{-webkit-text-fill-color:#000!important;-webkit-text-stroke-color:#000!important;text-shadow:none!important;text-decoration-color:transparent!important;background:transparent!important;border-color:transparent!important;border-image:none!important;box-shadow:none!important;outline-color:transparent!important;opacity:1!important;filter:none!important;backdrop-filter:none!important;mix-blend-mode:normal!important;mask:none!important;-webkit-mask:none!important}" +
        "img,video,canvas,svg *{visibility:hidden!important}svg text,svg tspan,svg textPath{visibility:visible!important;fill:#000!important;fill-opacity:1!important}";
      st.textContent = still + (mode === "B" ? noGlyph : onlyGlyph);
    }
    return "ok";
  } catch (e) {
    return "error " + e;
  }
}

/* ── pixels ───────────────────────────────────────────────────────────── */
const LIN = Float64Array.from({ length: 256 }, (_, i) => {
  const c = i / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
});
const lum = (r, g, b) => 0.2126 * LIN[r] + 0.7152 * LIN[g] + 0.0722 * LIN[b];
const ratio = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
const median = (v) => (v.length ? v.sort((x, y) => x - y)[v.length >> 1] : null);

/** Ink statistics of one rectangle: expected ink, ink that shows, its contrast. */
function inkStats(A, B, E, x0, y0, x1, y1, cover) {
  x0 = Math.max(0, Math.floor(x0));
  y0 = Math.max(0, Math.floor(y0));
  x1 = Math.min(A.w, Math.ceil(x1));
  y1 = Math.min(A.h, Math.ceil(y1));
  let want = 0;
  let seen = 0;
  let under = 0; // expected ink behind the cover…
  let lost = 0; // …and how much of it does not reach the viewer
  const cr = [];
  const crSeen = [];
  let sum = 0;
  let sum2 = 0;
  let n = 0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) {
      const e = E.px[(y * E.w + x) * E.ch];
      const ib = (y * B.w + x) * B.ch;
      const v = 0.3 * B.px[ib] + 0.59 * B.px[ib + 1] + 0.11 * B.px[ib + 2];
      sum += v;
      sum2 += v * v;
      n++;
      if (e > 110) continue;
      want++;
      const ia = (y * A.w + x) * A.ch;
      const d = Math.max(Math.abs(A.px[ia] - B.px[ib]), Math.abs(A.px[ia + 1] - B.px[ib + 1]), Math.abs(A.px[ia + 2] - B.px[ib + 2]));
      const q = ratio(lum(A.px[ia], A.px[ia + 1], A.px[ia + 2]), lum(B.px[ib], B.px[ib + 1], B.px[ib + 2]));
      // a card of 90 % opacity leaves a ghost of the text: that is not seen either
      const in_ = cover && x >= cover.x && x < cover.x + cover.w && y >= cover.y && y < cover.y + cover.h;
      if (in_) under++;
      // behind a solid box nothing is seen; whatever ink is there belongs to the box's own text
      if (in_ && (cover.solid || q < TH.ghost)) lost++;
      else if (d >= 8) seen++;
      if (e < 60 && !(in_ && cover.solid)) {
        cr.push(q);
        if (d >= 8) crSeen.push(q);
      }
    }
  return { want, seen, under, lost, cr, crSeen, std: n ? Math.sqrt(Math.max(0, sum2 / n - (sum / n) ** 2)) : 0 };
}

/** Same grid as the factory's frame-fill gate: cells of 8x6 that hold anything. */
function fillCells(A) {
  const hist = new Map();
  const S = 4;
  for (let y = 0; y < A.h; y += S)
    for (let x = 0; x < A.w; x += S) {
      const i = (y * A.w + x) * A.ch;
      const k = ((A.px[i] >> 3) << 10) | ((A.px[i + 1] >> 3) << 5) | (A.px[i + 2] >> 3);
      const h = hist.get(k) || [0, 0, 0, 0];
      h[0]++;
      h[1] += A.px[i];
      h[2] += A.px[i + 1];
      h[3] += A.px[i + 2];
      hist.set(k, h);
    }
  const top = [...hist.values()].sort((a, b) => b[0] - a[0])[0];
  const bg = [top[1] / top[0], top[2] / top[0], top[3] / top[0]];
  let cells = 0;
  const cw = A.w / 8;
  const ch = A.h / 6;
  for (let cy = 0; cy < 6; cy++)
    for (let cx = 0; cx < 8; cx++) {
      let ink = 0;
      let n = 0;
      for (let y = Math.round(cy * ch); y < (cy + 1) * ch; y += S)
        for (let x = Math.round(cx * cw); x < (cx + 1) * cw; x += S) {
          const i = (y * A.w + x) * A.ch;
          n++;
          if (Math.max(Math.abs(A.px[i] - bg[0]), Math.abs(A.px[i + 1] - bg[1]), Math.abs(A.px[i + 2] - bg[2])) > 10) ink++;
        }
      if (ink > 0.05 * n) cells++;
    }
  return cells;
}

/** 320x180 thumbnail (nearest) for the "does anything move" measure. */
function thumb(A) {
  const t = Buffer.allocUnsafe(320 * 180 * 3);
  for (let y = 0; y < 180; y++)
    for (let x = 0; x < 320; x++) {
      const i = (Math.floor(((y + 0.5) * A.h) / 180) * A.w + Math.floor(((x + 0.5) * A.w) / 320)) * A.ch;
      A.px.copy(t, (y * 320 + x) * 3, i, i + 3);
    }
  return t;
}
const moved = (a, b) => {
  let n = 0;
  for (let i = 0; i < a.length; i += 3) if (Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2])) > 12) n++;
  return n;
};

/* ── language ─────────────────────────────────────────────────────────── */
// Defaults of the digest effects (they are Norwegian) that leak into English
// clips when a label is not passed. Whole words only.
const FALLBACK = /(^|[^\p{L}])(FØR|Før|NÅ|Nå|Totalt|TOTALT|Prosessen|PROSESSEN|Mål|MÅL|Andre|ANDRE|Næringsliv)(?![\p{L}])/u;
const POSTER = /\d\s*poster(?![\p{L}])/iu;
const NORSK = /(^|[^\p{L}])(og|ikke|etter|eller|hvordan|hvorfor|kilde|uten|også|være|må|når|på|så|blir|flere|siden|gjør)(?![\p{L}])/iu;
const CYR = /[\u0400-\u04FF]{2,}/;

/* ── one frame ────────────────────────────────────────────────────────── */
function judgeFrame(probe, A, B, E) {
  const hits = [];
  const add = (kind, severity, l, extra = {}) =>
    hits.push({ kind, severity, text: l.text.length < 4 && l.blockText.length > l.text.length ? l.blockText : l.text, box: l.box, key: `${kind}|${l.el}|${l.li}`, el: l.el, block: l.block, ...extra });
  const maxFs = Math.max(0, ...probe.lines.filter((l) => l.vis.w > 1 && l.vis.h > 1 && !l.ig && !l.veil).map((l) => l.fs));
  const CUT = /(…|\.\.\.)$/;
  // a truncated text is the beat's message when nothing else of its size is whole
  const isMain = (l) => l.fs >= TH.mainText * maxFs && !probe.lines.some((o) => o.blockText !== l.blockText && !o.ig && !o.veil && o.vis.w > 1 && o.fs >= TH.mainText * l.fs && !CUT.test(o.text) && !o.ell);
  const clean = new Set(); // el|line shown whole
  const good = new Map(); // el|line -> contrast, to know what was readable earlier in the beat
  const stats = probe.lines.map((l) => {
    if (l.vis.w <= 1 || l.vis.h <= 1) return null;
    const segs = l.segs.map(([a, b, c]) => ({ c, w: b - a, ...inkStats(A, B, E, a, l.vis.y, b, l.vis.y + l.vis.h, c >= 0 ? probe.covers[c] : null) }));
    const want = segs.reduce((t, s) => t + s.want, 0);
    const all = median([].concat(...segs.map((s) => s.cr)));
    return { segs, want, seen: segs.reduce((t, s) => t + s.seen, 0), ignore: l.ig || (l.veil && (all === null || all < TH.backdrop)) };
  });
  probe.lines.forEach((l, i) => {
    const s = stats[i];
    if (!s || s.ignore || s.want < 6) return;
    // a new stage over the whole frame: the old one is still mounted, nobody sees it
    if (s.segs.every((g) => g.c >= 0 && probe.covers[g.c].area >= TH.newStage)) return;
    const index = /^\d{1,2}$/.test(l.text) && l.fs < 30; // "01" in front of a list item
    let hidden = 0;
    let hiddenW = 0;
    let by = -1;
    for (const g of s.segs) if (g.lost > 0.3 * g.under) (hidden += g.lost), (hiddenW += (g.w * g.lost) / g.under), (by = g.c);
    const hf = hidden / s.want;
    const covered = hf >= TH.coveredFrac || (hiddenW >= TH.coveredEm * l.fs && hf > 0.03);
    if (covered) {
      const replaced = hf > 0.9 && l.iou >= 0.6;
      s.covered = true;
      if (!replaced) add("covered", "block", l, { by: probe.covers[by].d, detail: `${Math.round(hf * 100)}% of the ink is hidden`, m: hf });
      if (hf > 0.5) return; // nothing else to say about a text nobody sees
    }
    const shownFrac = s.seen / s.want;
    // geometry: how much of the line lies outside its clip box
    const lost = { l: l.vis.x - l.box.x, r: l.box.x + l.box.w - (l.vis.x + l.vis.w), t: l.vis.y - l.box.y, b: l.box.y + l.box.h - (l.vis.y + l.vis.h) };
    const cutX = Math.max(lost.l, lost.r);
    const cutY = Math.max(lost.t, lost.b);
    if (l.ell) add("ellipsis", isMain(l) ? "block" : "warn", l, { by: l.clipBy, detail: "truncated by CSS", m: 1 });
    else if ((cutX > TH.cutPx && cutX > (l.box.x < -TH.cutPx || l.box.x + l.box.w > A.w + TH.cutPx ? TH.cutEdgeEm : TH.cutEm) * l.fs) || (cutY > 2 && cutY > 0.2 * l.box.h))
      add("cut", "block", l, { by: l.clipBy, detail: cutX > cutY ? `${Math.round(cutX)} px of the line are outside` : `${Math.round((100 * cutY) / l.box.h)}% of the line height is cut`, m: Math.max(cutX / l.box.w, cutY / l.box.h) });
    else if (cutY > 1) add("cut", "warn", l, { by: l.clipBy, detail: `${Math.round((100 * cutY) / l.box.h)}% of the line height is cut`, m: cutY / l.box.h });
    if (CUT.test(l.text) && l.text.length > 6) add("ellipsis", "warn", l, { main: isMain(l), detail: "ends in an ellipsis", m: 1 });

    if (!covered && shownFrac > 0.7 && !hits.some((h) => h.kind === "cut" && h.key === `cut|${l.el}|${l.li}`)) clean.add(`${l.el}|${l.li}`);

    // contrast of the ink nobody hides
    // (in a stack of cards the expected ink also holds the words of the cards below: count what shows)
    const open = s.segs.filter((g) => g.lost <= 0.3 * g.under);
    const v = l.vis;
    const shared = probe.lines.some((o) => o !== l && o.vis.w > 1 && o.vis.h > 1 && Math.min(v.x + v.w, o.vis.x + o.vis.w) - Math.max(v.x, o.vis.x) > 2 && Math.min(v.y + v.h, o.vis.y + o.vis.h) - Math.max(v.y, o.vis.y) > 2);
    const crSeen = [].concat(...open.map((g) => g.crSeen));
    const cr = shared && crSeen.length > 0.1 * s.want ? crSeen : [].concat(...open.map((g) => g.cr));
    const c = cr.length >= 4 ? median(cr) : null;
    if (c !== null) {
      good.set(`${l.el}|${l.li}`, c);
      if (c < TH.contrastWarn && !(c < 1.05 && l.op < 0.15))
        add("contrast", c < TH.contrastBlock && !index ? "block" : "warn", l, { detail: `contrast ${c.toFixed(2)}:1`, m: 1 / c, op: l.op, sig: l.sig, struck: l.struck, video: l.video, c });
      const std = Math.max(...s.segs.map((g) => g.std));
      if (l.video && std > TH.noiseStd) add("contrast", "warn", l, { detail: `sits on a busy recording (spread ${std.toFixed(0)})`, m: std / 255, key: `noise|${l.el}|${l.li}`, video: true, busy: true });
    }
    // a lone index number ("01") carries no message: never more than a warning
    if (shownFrac > 0.3 && l.fs < TH.smallWarn - 0.05) add("small", l.fs < TH.smallBlock - 0.05 && /\p{L}/u.test(l.text) ? "block" : "warn", l, { detail: `${l.fs.toFixed(1)} px`, m: 1 / l.fs });
    if (shownFrac > 0.3) {
      const f = FALLBACK.exec(l.text);
      if (f) add("foreign", "block", l, { detail: `Norwegian "${f[2]}"`, m: 1 });
      else if (POSTER.test(l.text) || (/poster/i.test(l.text) && POSTER.test(l.blockText))) add("foreign", "block", l, { detail: 'Norwegian "poster"', m: 1 });
      else if (CYR.test(l.text)) add("foreign", /[A-Za-z]{3}/.test(l.text) ? "warn" : "block", l, { detail: "Cyrillic", m: 1 }) // a quoted word inside an English line is content;
      else if (NORSK.test(l.text)) add("foreign", "warn", l, { detail: `Norwegian "${NORSK.exec(l.text)[2]}"`, m: 1 });
    }
  });
  // dimmed on purpose: a look-alike sibling is clearly brighter
  for (const h of hits)
    if (h.kind === "contrast" && !h.busy) {
      const twin = probe.lines.some((o) => o.el !== h.el && o.sig === h.sig && o.op > h.op + 0.2);
      if (twin && h.op < 0.75) h.dim = true;
      if (h.struck) h.dim = true;
    }
  for (const [i, j, box] of probe.pairs) {
    const a = stats[i];
    const b = stats[j];
    if (!a || !b || a.ignore || b.ignore || a.seen < 0.4 * a.want || b.seen < 0.4 * b.want || a.covered || b.covered) continue;
    const p = probe.lines[i];
    const q = probe.lines[j];
    hits.push({ kind: "text-on-text", severity: "block", text: p.text, by: q.text, detail: `overlap ${Math.round(box.w)}x${Math.round(box.h)} px`, box, key: `tt|${p.el}|${q.el}`, el: p.el, block: p.block, m: box.w * box.h });
  }
  return { hits, good, clean };
}

/* ── main ─────────────────────────────────────────────────────────────── */
async function main() {
  const args = parseArgs(process.argv.slice(2));
  const { RenderInternals } = require("@remotion/renderer");
  const dist = path.dirname(require.resolve("@remotion/renderer"));
  const { makePage } = require(path.join(dist, "make-page.js"));
  const { seekToFrame } = require(path.join(dist, "seek-to-frame.js"));
  const { puppeteerEvaluateWithCatch } = require(path.join(dist, "puppeteer-evaluate.js"));
  const { screenshotTask } = require(path.join(dist, "screenshot-task.js"));
  const log = (m) => process.stderr.write(`[audit ${((Date.now() - T0) / 1000).toFixed(1)}s] ${m}\n`);
  const TIMEOUT = 60000;

  const vo = JSON.parse(fs.readFileSync(path.join(ROOT, "vo-scripts/feature-vo", `vo-${args.id}.json`), "utf8"));
  if (!Array.isArray(vo.timeline) || !vo.timeline.length) throw new Error(`vo-${args.id}.json has no timeline`);

  const cleanup = [];
  try {
    let bundleDir = args.bundle && path.resolve(args.bundle);
    if (!bundleDir) {
      const { bundle } = require("@remotion/bundler");
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "audit-bundle-"));
      cleanup.push(() => fs.rmSync(tmp, { recursive: true, force: true }));
      bundleDir = await bundle({ entryPoint: path.join(ROOT, "src/index.ts"), outDir: tmp, rootDir: ROOT });
      log("bundled");
    }
    const stubs = [];
    cleanup.push(() => stubs.forEach((f) => fs.rmSync(f, { force: true })));
    const { made, fake } = makeStubs(args.id, bundleDir);
    stubs.push(...made);
    if (fake) log(`${fake} stand-in recording(s)`);

    const server = await RenderInternals.prepareServer({
      webpackConfigOrServeUrl: bundleDir, port: null, remotionRoot: ROOT, offthreadVideoThreads: 2, logLevel: "error", indent: false,
      offthreadVideoCacheSizeInBytes: null, binariesDirectory: null, forceIPv4: false,
    });
    cleanup.push(() => server.closeServer(true));
    let browser = null;
    for (let i = 1; !browser; i++) {
      try {
        browser = await RenderInternals.internalOpenBrowser({
          browser: "chrome", browserExecutable: args.browser || null, chromiumOptions: {}, forceDeviceScaleFactor: 1, indent: false, viewport: null,
          logLevel: "error", onBrowserDownload: () => ({ version: null, onProgress: () => undefined }), chromeMode: "headless-shell",
        });
      } catch (e) {
        if (i >= 3) throw e;
        log(`browser did not start (${String(e.message).split("\n")[0]}), again`);
      }
    }
    cleanup.push(() => browser.close({ silent: true }));

    const common = { indent: false, logLevel: "error", onBrowserLog: null };
    const { metadata } = await RenderInternals.internalSelectComposition({
      ...common, id: args.comp, serveUrl: server.serveUrl, browserExecutable: args.browser || null, chromiumOptions: {}, envVariables: {}, port: null,
      puppeteerInstance: browser, serializedInputPropsWithCustomSchema: "{}", timeoutInMilliseconds: TIMEOUT, server, offthreadVideoCacheSizeInBytes: null,
      offthreadVideoThreads: 2, binariesDirectory: null, onBrowserDownload: () => ({ version: null, onProgress: () => undefined }), chromeMode: "headless-shell",
      mediaCacheSizeInBytes: null, onLog: () => undefined, onServeUrlVisited: () => undefined,
    });
    const comp = metadata;
    const fps = comp.fps;
    const total = comp.durationInFrames;
    log(`${comp.id} ${comp.width}x${comp.height}, ${total} frames`);

    // beats: from start_f to the next start_f, the last one to the end
    const beats = vo.timeline.map((b, i) => ({ beat: b.beat, from: b.start_f, to: Math.min(total, i + 1 < vo.timeline.length ? vo.timeline[i + 1].start_f : total) })).filter((b) => b.to > b.from);
    const frames = new Set();
    for (const b of beats) {
      // hold: a composition's own cut can sit a few frames off the measurement
      b.hold = Math.max(b.from, b.to - 8);
      for (let f = b.from + 4; f < b.hold; f += args.step) frames.add(f);
      for (const q of [0.5, 0.75]) frames.add(Math.min(b.hold, Math.round(b.from + q * (b.to - b.from))));
      frames.add(b.hold);
    }
    const checked = [...frames].sort((a, b) => a - b);

    const results = new Map();
    const dumpA = new Map();
    let next = 0;
    const worker = async (idx) => {
      const pages = [];
      const page = await makePage({
        ...common, context: server.sourceMap, initialFrame: checked[0], browserReplacer: { getBrowser: () => browser }, pagesArray: pages, scale: 1,
        timeoutInMilliseconds: TIMEOUT, composition: comp, proxyPort: server.offthreadPort, serveUrl: server.serveUrl, muted: true, envVariables: {},
        serializedInputPropsWithCustomSchema: "{}", serializedResolvedPropsWithCustomSchema: JSON.stringify(comp.props || {}), imageFormat: "png", pageIndex: idx,
        isMainTab: idx === 0, mediaCacheSizeInBytes: null, onLog: () => undefined, darkMode: false,
      });
      const evaluate = async (pageFunction, a, frame) => (await puppeteerEvaluateWithCatch({ page, pageFunction, args: a, frame, timeoutInMilliseconds: TIMEOUT })).value;
      const shot = () => screenshotTask({ format: "png", height: comp.height, width: comp.width, omitBackground: false, page, path: null, jpegQuality: undefined, scale: 1 });
      const mode = async (m, f) => {
        const r = await evaluate(pageMode, [m], f);
        if (r !== "ok") throw new Error(`page mode ${m}: ${r}`);
      };
      while (next < checked.length) {
        const f = checked[next++];
        await seekToFrame({ frame: f, page, composition: comp.id, timeoutInMilliseconds: TIMEOUT, logLevel: "error", indent: false, attempt: 1 });
        const probe = JSON.parse(await evaluate(pageProbe, [comp.width, comp.height], f));
        if (probe.error) throw new Error(`probe failed at frame ${f}: ${probe.error}`);
        const rawA = await shot();
        await mode("B", f);
        const rawB = await shot();
        await mode("E", f);
        const rawE = await shot();
        await mode("A", f);
        const A = decodePng(rawA);
        const r = judgeFrame(probe, A, decodePng(rawB), decodePng(rawE));
        r.cells = fillCells(A);
        r.thumb = thumb(A);
        results.set(f, r);
        if (args.dump) dumpA.set(f, rawA);
      }
    };
    await Promise.all(Array.from({ length: Math.min(args.pages, checked.length) }, (_, i) => worker(i)));
    log(`${checked.length} frames looked at`);

    const problems = [];
    const beatOut = [];
    const need = Math.round(TH.lastS * fps);
    let prevF = null; // stillness is counted across beats: the viewer sees no border
    let stillStart = 0;
    for (const b of beats) {
      const fr = checked.filter((f) => f >= b.from && f < b.to);
      const byKey = new Map();
      for (const f of fr) for (const h of results.get(f).hits) {
        if (!byKey.has(h.key)) byKey.set(h.key, []);
        byKey.get(h.key).push({ ...h, f });
      }
      const lasting = (list, test = () => true) => {
        // longest run of consecutive grid frames that show it
        const at = new Set(list.filter(test).map((h) => h.f));
        let best = 0;
        let start = null;
        let prev = null;
        for (const f of fr) {
          if (at.has(f)) {
            if (start === null) start = f;
            prev = f;
            best = Math.max(best, prev - start);
          } else start = null;
        }
        const last2 = fr.slice(-2);
        return best >= need || (last2.length > 0 && last2.every((f) => at.has(f)));
      };
      const found = [];
      for (const [key, list] of byKey) {
        if (!lasting(list)) continue;
        let severity = lasting(list, (h) => h.severity === "block") ? "block" : "warn";
        const worst = list.filter((h) => h.severity === severity).sort((x, y) => y.m - x.m)[0] || list[0];
        if (worst.kind === "contrast" && !worst.busy) {
          if (list.every((h) => h.dim)) continue;
          // was it readable for a while in this beat? then it was dimmed after being read
          const [, el, li] = key.split("|");
          const ok = fr.filter((f) => (results.get(f).good.get(`${el}|${li}`) || 0) >= 3).length * args.step;
          if (severity === "block" && (ok >= need || worst.video)) severity = "warn";
        }
        // it slides into the clear and stays readable: an arrival, not a layout fault
        if (severity === "block" && (worst.kind === "cut" || worst.kind === "covered")) {
          const id = key.slice(worst.kind.length + 1);
          const last = Math.max(...list.map((h) => h.f));
          const after = fr.filter((f) => f > last && results.get(f).clean.has(id));
          if (after.length && after[after.length - 1] === b.hold && b.hold - after[0] >= need) severity = "warn";
        }
        if (worst.kind === "ellipsis" && worst.main) severity = "block";
        found.push({ kind: worst.kind, severity, beat: b.beat, frames: list.map((h) => h.f), text: worst.text.slice(0, 120), by: worst.by || null, detail: worst.detail, box: worst.box, at: worst.f, block: worst.block });
      }
      // several lines or spans of one block with the same trouble are one problem
      const merged = new Map();
      for (const p of found) {
        const k = `${p.kind}|${p.severity}|${p.block.replace(/#\d+$/, "")}|${p.kind === "contrast" ? p.detail.replace(/[\d.]+/g, "") : ""}`;
        const m = merged.get(k);
        if (!m) merged.set(k, { ...p });
        else {
          if (!m.text.includes(p.text)) m.text = `${m.text} ${p.text}`.slice(0, 160);
          m.frames = [...new Set([...m.frames, ...p.frames])].sort((x, y) => x - y);
          const x = Math.min(m.box.x, p.box.x);
          const y = Math.min(m.box.y, p.box.y);
          m.box = { x, y, w: Math.max(m.box.x + m.box.w, p.box.x + p.box.w) - x, h: Math.max(m.box.y + m.box.h, p.box.y + p.box.h) - y };
        }
      }
      problems.push(...merged.values());

      // how long nothing moves
      let still = 0;
      let stillFrom = b.from;
      for (const f of fr) {
        if (prevF === null || moved(results.get(prevF).thumb, results.get(f).thumb) > 24) stillStart = f;
        prevF = f;
        if (f - stillStart > still) (still = f - stillStart), (stillFrom = stillStart);
      }
      const longest = still / fps;
      const whole = { x: 0, y: 0, w: comp.width, h: comp.height };
      if (longest >= TH.frozenWarnS)
        problems.push({ kind: "frozen", severity: longest >= TH.frozenBlockS ? "block" : "warn", beat: b.beat, frames: [stillFrom, stillFrom + still], text: "", by: null, detail: `nothing moves for ${longest.toFixed(1)} s`, box: whole, at: stillFrom });
      const cells = results.get(b.hold).cells;
      if (cells < TH.emptyWarn)
        problems.push({ kind: "empty", severity: cells < TH.emptyBlock ? "block" : "warn", beat: b.beat, frames: [b.hold], text: "", by: null, detail: `${cells} of 48 cells hold anything at the hold`, box: whole, at: b.hold });
      beatOut.push({ beat: b.beat, fill: Number((cells / 48).toFixed(2)), longestStill_s: Number(longest.toFixed(1)) });
    }

    // the same small print in every beat is one remark
    for (let i = 0; i < problems.length; i++) {
      const p = problems[i];
      if (p.kind !== "small") continue;
      for (let j = problems.length - 1; j > i; j--) {
        const q = problems[j];
        if (q.kind !== "small" || q.severity !== p.severity || q.text !== p.text || Math.abs(q.box.y - p.box.y) > 6 || Math.abs(q.box.x - p.box.x) > 6) continue;
        p.frames = [...new Set([...p.frames, ...q.frames])].sort((x, y) => x - y);
        problems.splice(j, 1);
      }
    }

    const order = { block: 0, warn: 1 };
    problems.sort((a, b) => order[a.severity] - order[b.severity]);
    if (args.dump) {
      fs.mkdirSync(args.dump, { recursive: true });
      for (const p of problems) if (p.severity === "block") fs.writeFileSync(path.join(args.dump, `${args.id}-${p.at}.png`), dumpA.get(p.at) || dumpA.get(checked[checked.length - 1]));
      for (const b of beats) fs.writeFileSync(path.join(args.dump, `${args.id}-${b.beat}-hold-${b.hold}.png`), dumpA.get(b.hold));
    }
    const r1 = (v) => Math.round(v);
    const out = {
      id: args.id, comp: args.comp, checked,
      problems: problems.map(({ block, at, ...p }) => ({ ...p, box: { x: r1(p.box.x), y: r1(p.box.y), w: r1(p.box.w), h: r1(p.box.h) } })),
      beats: beatOut, standInRecordings: fake, seconds: Number(((Date.now() - T0) / 1000).toFixed(1)),
    };
    if (args.out) fs.writeFileSync(args.out, JSON.stringify(out, null, 1));
    if (args.text || args.out) for (const p of out.problems) console.log(`${p.severity.toUpperCase()} ${p.kind} ${p.beat} f${p.frames[0]}-${p.frames[p.frames.length - 1]} "${p.text}"${p.by ? ` by ${p.by}` : ""} — ${p.detail} @${p.box.x},${p.box.y} ${p.box.w}x${p.box.h}`);
    else console.log(JSON.stringify(out));
    const blocking = out.problems.filter((p) => p.severity === "block").length;
    log(`${blocking} blocking, ${out.problems.length - blocking} warnings`);
    return blocking ? 1 : 0;
  } finally {
    for (const c of cleanup.reverse()) {
      try {
        await c();
      } catch {
        /* leaving anyway */
      }
    }
  }
}

main().then(
  (code) => process.exit(code),
  (e) => {
    process.stderr.write(`audit could not run: ${String((e && e.stack) || e).slice(0, 900)}\n`);
    process.exit(2);
  },
);
