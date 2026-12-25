/**
 * scene-kit — a feature clip as ONE JSON file (2026-12-25).
 *
 * The nightly agent used to place boxes by hand in ~300 lines of TSX it never saw
 * rendered; words were covered, cut, tiny or pale. Here the agent writes only
 * CONTENT (shots/<id>.scene.json); this file owns every coordinate, size, colour
 * and time. A clip built from a valid spec cannot overlap, cut or shrink its text.
 *
 *   spec ──> planClip() ──> <SceneClip>          draws the plan
 *                    └────> tools/check-scene.cjs  prints the plan's problems
 *
 * The SAME fitting code runs in node and in the browser: text is laid out with a
 * table of Inter's character widths (rounded up), so "the checker passed" means
 * "it fits". After the fonts load every line is measured once more with
 * @remotion/layout-utils and a line that is really wider than its box throws.
 *
 * Slots (SLOTS) never overlap. A scene lives inside `stage` and composes itself
 * with flex/grid; nothing in here takes a position from the spec.
 */
import React from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { measureText } from "@remotion/layout-utils";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadPlexMono } from "@remotion/google-fonts/IBMPlexMono";
import { ease, look, mix, punchScale, tween } from "../../components/effects/motion/grammar";
import { MOTION_EFFECTS, type MotionEffectType } from "../../components/effects/motion";
import { MOODS, PaletteProvider, cardShadow, type MoodName, type Palette } from "./bright-theme";
import { BrowserWindow } from "./bright-primitives";
import { LiveShot, LogWindow, WIN_BAR, logRows, recSize, type LogLine, type ShotsFile } from "./live-primitives";
import { MotionInsert } from "./motion-primitives";

/* ── spec ─────────────────────────────────────────────────────────────── */

export type LayoutName = "band" | "rail" | "railRight" | "hero";
export type SceneName = "effect" | "log" | "live" | "split" | "statement" | "compare" | "number" | "list";
/** Loose on purpose: a JSON import must cast to it. planClip()/check-scene.cjs do the strict part. */
export type SceneFields = { scene: string; [field: string]: unknown };
export type BeatSpec = SceneFields & { beat: string; claim: string };
export type SceneSpec = {
  id: string;
  product: { name: string; gloss: string };
  layout: string;
  mood: string;
  beats: BeatSpec[];
};
export type VoFile = {
  timeline: { beat: string; start_f: number; end_f: number }[];
  durationInFrames: number;
};

export const LAYOUTS: LayoutName[] = ["band", "rail", "railRight", "hero"];
export const SCENES: SceneName[] = ["effect", "log", "live", "split", "statement", "compare", "number", "list"];
/** Scenes a half of `split` can hold. */
export const SPLIT_SCENES: SceneName[] = ["log", "live", "statement", "number", "list"];

/* ── slots ────────────────────────────────────────────────────────────── */

export type Rect = { x: number; y: number; w: number; h: number };
export type Slots = { header: Rect; stage: Rect; side?: Rect; footer?: Rect };

export const SLOTS: Record<LayoutName, Slots> = {
  /** plate on top, full-width stage, dark claim band below */
  band: {
    header: { x: 0, y: 0, w: 1280, h: 60 },
    stage: { x: 0, y: 60, w: 1280, h: 540 },
    footer: { x: 0, y: 600, w: 1280, h: 120 },
  },
  /** dark rail on the left: plate, claim, progress */
  rail: {
    header: { x: 0, y: 0, w: 340, h: 200 },
    side: { x: 0, y: 200, w: 340, h: 520 },
    stage: { x: 340, y: 0, w: 940, h: 720 },
  },
  /** accent-coloured rail on the right */
  railRight: {
    stage: { x: 0, y: 0, w: 940, h: 720 },
    header: { x: 940, y: 0, w: 340, h: 200 },
    side: { x: 940, y: 200, w: 340, h: 520 },
  },
  /** dark frame, the claim as a headline, the stage as a sheet under it */
  hero: {
    header: { x: 0, y: 0, w: 1280, h: 56 },
    side: { x: 0, y: 56, w: 1280, h: 88 },
    stage: { x: 40, y: 144, w: 1200, h: 540 },
    footer: { x: 0, y: 692, w: 1280, h: 28 },
  },
};
/** Free margin inside the stage around every scene except `effect`, which fills the slot. */
export const STAGE_PAD = 36;
const isRail = (l: LayoutName) => l === "rail" || l === "railRight";

/** Smallest sizes on a 1280×720 frame. */
export const FLOOR = { body: 20, label: 16, claim: 26 } as const;

/* ── colours ──────────────────────────────────────────────────────────── */

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lum = (hex: string) => {
  const [r, g, b] = rgb(hex).map((v) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : Math.pow((v / 255 + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/** Moves `color` toward `ink` until it reads (≥ 4.6:1) on every background given. */
const readable = (color: string, ink: string, bgs: string[]) => {
  for (let p = 0; p < 1; p += 0.04) {
    const [a, b] = [rgb(color), rgb(ink)];
    const c = "#" + a.map((v, i) => Math.round(mix(p, v, b[i])).toString(16).padStart(2, "0")).join("");
    if (bgs.every((bg) => contrast(c, bg) >= 4.6)) return c;
  }
  return ink;
};

const DEEP: Record<MoodName, { deep: string; deeper: string; bright: string }> = {
  dawn: { deep: "#12213F", deeper: "#0B152B", bright: "#7DB0FF" },
  sand: { deep: "#33210F", deeper: "#1F140A", bright: "#F2A65E" },
  slate: { deep: "#14252F", deeper: "#0C171E", bright: "#5FD3E6" },
  mint: { deep: "#0E3024", deeper: "#081D16", bright: "#63DDA8" },
  violet: { deep: "#251B55", deeper: "#161036", bright: "#BBA4FF" },
};
export type KitColors = Palette & {
  /** dark mood colour: rails, bands, number cards */
  deep: string;
  /** near-black mood colour under catalog effects */
  deeper: string;
  /** accent that reads on deep and deeper */
  bright: string;
  onDeep: string;
  onDeepMuted: string;
};
/** The mood palettes with every text colour darkened until it passes 4.5:1 where the kit uses it. */
export const kitColors = (mood: MoodName): KitColors => {
  const P = MOODS[mood];
  const bgs = [P.bgTop, P.bgBottom, P.card, P.chipBg, P.accentBg, "#F4F7FC"];
  return {
    ...P,
    ...DEEP[mood],
    muted: readable(P.muted, P.ink, bgs),
    accent: readable(P.accent, P.ink, bgs),
    success: readable(P.success, P.ink, [...bgs, P.successBg]),
    danger: readable(P.danger, P.ink, [...bgs, P.dangerBg]),
    onDeep: "#F5F5F2",
    onDeepMuted: "#CDD0D3",
  };
};
/** Every text/background pair the kit draws, for the checker's self test. */
export const colorPairs = (K: KitColors): [string, string, string][] => [
  ["ink/bg", K.ink, K.bgBottom], ["muted/bg", K.muted, K.bgBottom], ["ink/accentBg", K.ink, K.accentBg],
  ["accent/card", K.accent, K.card], ["accent/bg", K.accent, K.bgBottom], ["white/accent", "#FFFFFF", K.accent],
  ["onDeep/deep", K.onDeep, K.deep], ["onDeepMuted/deep", K.onDeepMuted, K.deep], ["bright/deep", K.bright, K.deep],
  ["bright/deeper", K.bright, K.deeper], ["dark/bright", "#111111", K.bright], ["success/card", K.success, K.card],
  ["danger/card", K.danger, K.card], ["muted/chip", K.muted, K.chipBg],
];

/* ── text fitting (runs in node and in the browser) ───────────────────── */

/** Inter advance widths in 1/1000 em, the widest of weights 500, 650 and 800. */
const GLYPHS = " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~£©°·½×é÷–—‘’“”•…€←→−∞≈≤≥✓✗";
const WIDTHS = [
  267, 358, 586, 655, 660, 1029, 683, 354, 382, 382, 685, 686, 353, 471, 353, 400, 692, 441, 638, 657, 688, 634, 662, 588, 664, 662,
  353, 360, 686, 686, 686, 579, 1036, 770, 665, 744, 723, 610, 589, 752, 749, 286, 590, 738, 565, 943, 766, 773, 652, 782, 662, 660,
  677, 740, 770, 1059, 761, 752, 679, 382, 400, 382, 493, 544, 382, 588, 638, 595, 638, 601, 410, 639, 635, 283, 283, 593, 283, 927,
  635, 619, 638, 638, 436, 573, 400, 635, 629, 863, 594, 632, 581, 486, 388, 486, 686, 650, 914, 461, 353, 895, 686, 601, 686, 500,
  1000, 331, 331, 581, 569, 533, 1058, 692, 838, 838, 686, 833, 838, 838, 838, 838, 838,
];
const WIDTH_OF = new Map([...GLYPHS].map((c, i) => [c, WIDTHS[i] / 1000]));
/** Width of a line in em. Digits count as the widest digit: counters use tabular figures. */
export const emWidth = (s: string) =>
  [...s].reduce((w, c) => w + (c >= "0" && c <= "9" ? 0.692 : (WIDTH_OF.get(c) ?? 1.15)), 0);

export type Fit = { size: number; lines: string[]; lh: number; weight: number; w: number };
type FitOpts = { w: number; h: number; max: number; min: number; weight?: number; lh?: number; maxLines?: number };

const LH = 1.18;

/** Greedy wrap at `size`; a word wider than the box may break after / _ - . or fails (null). */
function wrap(text: string, w: number, size: number): string[] | null {
  const room = w / size;
  const words = text.trim().split(/\s+/).flatMap((word) => {
    if (emWidth(word) <= room) return [{ s: word, glue: false }];
    return word.split(/(?<=[/_\-.])/).map((s, i) => ({ s, glue: i > 0 }));
  });
  const lines: string[] = [];
  let line = "";
  for (const { s, glue } of words) {
    if (emWidth(s) > room) return null;
    const next = line ? line + (glue ? "" : " ") + s : s;
    if (line && emWidth(next) > room) {
      lines.push(line);
      line = s;
    } else line = next;
  }
  return line ? [...lines, line] : lines;
}

function tryFit(text: string, o: FitOpts): Fit | null {
  const lh = o.lh ?? LH;
  for (let size = o.max; size >= o.min; size -= 1) {
    const lines = wrap(text, o.w, size);
    if (!lines || lines.length > (o.maxLines ?? 99) || lines.length * size * lh > o.h) continue;
    // Same number of lines, but the most even ones.
    const ragged = (l: string[]) => Math.max(...l.map(emWidth)) - Math.min(...l.map(emWidth));
    let best = lines;
    for (let w = o.w * 0.97; w > o.w * 0.4; w -= o.w * 0.03) {
      const l = wrap(text, w, size);
      if (!l || l.length !== lines.length) break;
      if (ragged(l) < ragged(best)) best = l;
    }
    return { size, lines: best, lh, weight: o.weight ?? 650, w: o.w };
  }
  return null;
}

/** Collects what does not fit instead of drawing it. */
const short = (s: string) => (s.length > 60 ? s.slice(0, 57) + "..." : s);
export class Fitter {
  problems: string[] = [];
  /** Longest word, in letters, while an effect's data is checked (fields with their own `word` rule use that). */
  letters = Infinity;
  constructor(readonly zone: "wide" | "rail" = "wide") {}
  /** The limit that counts in this clip's layout. */
  z(v: ByZone) {
    return typeof v === "number" ? v : v[this.zone];
  }
  problem(path: string, msg: string) {
    this.problems.push(`${path}: ${msg}`);
  }
  text(path: string, raw: unknown, o: FitOpts): Fit {
    const text = String(raw ?? "").trim();
    const fit = tryFit(text, o);
    if (fit) return fit;
    let keep = text.length;
    while (keep > 1 && !tryFit(text.slice(0, keep), o)) keep--;
    const long = text.split(/\s+/).find((word) => !wrap(word, o.w, o.min));
    this.problem(
      path,
      long
        ? `the word "${long}" is too long for this place, use a shorter one`
        : `text does not fit, cut at least ${text.length - keep} of its ${text.length} characters ("${short(text)}")`,
    );
    return { size: o.min, lines: [text], lh: o.lh ?? LH, weight: o.weight ?? 650, w: o.w };
  }
  /** Siblings share one size: the largest that fits all of them. */
  group(paths: string[], texts: unknown[], o: FitOpts): Fit[] {
    const size = Math.min(...texts.map((t, i) => this.text(paths[i], t, o).size));
    return texts.map((t) => tryFit(String(t ?? "").trim(), { ...o, max: size }) ?? this.text(paths[0], t, o));
  }
}

/* ── catalog effects: what each may be given, and where it works ───────── */

/** `word` = the widest single word in em: a longer one would be broken in the middle. */
/** One number for every layout, or one for the full-width stages and one for the rails. */
type ByZone = number | { wide: number; rail: number };
type FieldRule =
  | { t: "text"; max: ByZone; req?: boolean; word?: ByZone | ((s: string, zone: "wide" | "rail") => number) }
  | { t: "num"; req?: boolean; min?: number; max?: number }
  | { t: "texts"; min: number; n: ByZone; max: ByZone; req?: boolean; word?: ByZone }
  | { t: "rows"; min: number; n: ByZone; row: Record<string, FieldRule>; req?: boolean }
  | { t: "one"; of: string[]; req?: boolean }
  | { t: "cells"; max: number; req?: boolean };
export type EffectRule = {
  fields: Record<string, FieldRule>;
  /** seconds until the last element has landed, on the effect's own clock */
  build: (d: Record<string, any>) => number;
  /** a catalog size change; ≥ 24 / (24·zoom) keeps its 24 px labels at 16 px on the clip */
  zoom?: Partial<Record<"wide" | "rail", number>>;
  /** empty stage px the effect reserves at the bottom for the digest's lower third */
  trim?: number;
  /** layouts where it does not fit, with the reason */
  deny?: Partial<Record<LayoutName, string>>;
  /** English words for labels whose fallback is Norwegian */
  defaults?: Record<string, unknown>;
};
const T = (max: ByZone, req = true, word?: Extract<FieldRule, { t: "text" }>["word"]): FieldRule => ({ t: "text", max, req, word });
const N = (min?: number, max?: number): FieldRule => ({ t: "num", req: true, min, max });
const len = (v: unknown) => (Array.isArray(v) ? v.length : 0);

/** The hub's type size follows the length of its text (56, 66 or 80 px in a 384 or 304 px box). */
const hubWord = (s: string, zone: "wide" | "rail") => (zone === "wide" ? 384 : 304) / (s.length > 16 ? 56 : s.length > 10 ? 66 : 80) + 0.15;

export const EFFECT_RULES: Partial<Record<MotionEffectType, EffectRule>> = {
  titleTakeover: { fields: { title: T(28), kicker: T(40, false) }, build: () => 1.1, zoom: { wide: 1.3, rail: 1.15 } },
  copyCorrection: { fields: { wrong: T({ wide: 26, rail: 18 }), right: T({ wide: 26, rail: 18 }), label: T(16, false) }, build: () => 3.15 },
  quoteMarker: { fields: { quote: T(110), highlight: T(40, false), source: T(44, false) }, build: () => 2.4, zoom: { wide: 1.15 } },
  sequentialBars: {
    fields: { title: T({ wide: 32, rail: 26 }, false), unit: T(8, false), items: { t: "rows", min: 2, n: 5, req: true, row: { label: T(14, true, { wide: 7.4, rail: 6.4 }), value: N(0) } } },
    build: (d) => 1 + len(d.items) * 0.9,
  },
  ratioBars: {
    fields: {
      title: T({ wide: 34, rail: 26 }, false), unit: T(8, false), caption: T(18, false),
      a: { t: "rows", min: 1, n: 1, req: true, row: { label: T(18), value: N(0.0001) } },
      b: { t: "rows", min: 1, n: 1, req: true, row: { label: T(18), value: N(0.0001) } },
    },
    build: () => 3.4,
    zoom: { wide: 1.1 },
  },
  // No `unit`: it is glued to the end label, which then lies on the line. Name the unit in the title.
  lineTrend: {
    fields: { title: T({ wide: 34, rail: 26 }, false), conclusion: T(56, false), points: { t: "rows", min: 3, n: 8, req: true, row: { label: T(8), value: N() } } },
    build: () => 4,
  },
  compositionStrip: {
    fields: { title: T({ wide: 34, rail: 26 }, false), items: { t: "rows", min: 2, n: 4, req: true, row: { label: T(18), value: N(0, 100) } } },
    build: (d) => 2.4 + len(d.items),
  },
  targetOverrun: {
    fields: { label: T({ wide: 36, rail: 26 }), value: N(0), target: N(0.0001), unit: T(8, false), targetLabel: T(22, false) },
    build: () => 3.6,
  },
  pipelineFlow: {
    fields: {
      steps: { t: "texts", min: 3, n: 4, max: 16, req: true },
      // 292 px inside at 58 px (one result) or 46 px (several)
      result: T(20, false, 5), results: { t: "texts", min: 1, n: 3, max: 20, word: 6.3 }, system: T(20, false),
    },
    build: (d) => 1.6 + len(d.steps) * 0.7,
    zoom: { wide: 1.25 },
    deny: { rail: "its steps get tiny, use a `list` scene in the same order", railRight: "its steps get tiny, use a `list` scene in the same order" },
    defaults: { system: "How it works" },
  },
  hubRouting: {
    fields: { inputs: { t: "texts", min: 2, n: 5, max: 20, req: true, word: { wide: 9, rail: 7 } },
      hub: T(18, true, hubWord), output: T(20, false, { wide: 9, rail: 7 }),
      outputs: { t: "texts", min: 1, n: 4, max: 20, word: { wide: 9, rail: 7 } },
    },
    build: () => 4,
  },
  cardCounter: {
    fields: { cards: { t: "rows", min: 2, n: 5, req: true, row: { label: T(16, true, { wide: 9, rail: 5.9 }), value: N(0) } }, unit: T(6, false), totalLabel: T(16, false), countLabel: T(10, false), summary: T(44, false) },
    build: (d) => 1.4 + len(d.cards) * 0.43,
    defaults: { totalLabel: "Total", countLabel: "items" },
  },
  handoffExplain: {
    fields: { from: T(28, true, 8), to: T(28, true, 8), points: { t: "texts", min: 2, n: 3, max: 36, req: true }, fromLabel: T(10, false), toLabel: T(10, false) },
    build: () => 4.3,
    defaults: { fromLabel: "BEFORE", toLabel: "NOW" },
  },
  timelineNodes: {
    fields: { nodes: { t: "rows", min: 3, n: { wide: 5, rail: 4 }, req: true, row: { date: T({ wide: 8, rail: 6 }), label: T(32, true, { wide: 9, rail: 7.6 }) } }, activeIndex: { t: "num", min: 0, max: 4 } },
    build: () => 4.6,
  },
  groupedBars: {
    fields: { series: { t: "texts", min: 2, n: 2, max: 16, req: true }, metrics: { t: "rows", min: 2, n: { wide: 2, rail: 3 }, req: true, row: { label: T(24), unit: T(8, false), a: N(0), b: N(0) } } },
    build: (d) => 1.2 + len(d.metrics) * 1.8,
  },
  costLedger: {
    fields: { title: T({ wide: 34, rail: 26 }, false), unit: T(10, false), totalLabel: T(18, false), lines: { t: "rows", min: 2, n: 4, req: true, row: { label: T(30), value: N(0) } } },
    build: (d) => 2.7 + len(d.lines) * 0.6,
    defaults: { totalLabel: "Total" },
  },
  featureMatrix: {
    fields: { options: { t: "texts", min: 2, n: { wide: 3, rail: 2 }, max: 14, req: true }, rows: { t: "rows", min: 2, n: 4, req: true, row: { label: T(18, true, { wide: 7.6, rail: 5.6 }), values: { t: "cells", max: 16, req: true } } } },
    build: (d) => 1 + (len(d.rows) - 1) * 1.2 + 1.2,
  },
  percentRing: {
    fields: { value: N(0, 100), label: T({ wide: 48, rail: 30 }, true, { wide: 9, rail: 6 }), threshold: { t: "num", min: 0, max: 100 }, notes: { t: "texts", min: 1, n: { wide: 2, rail: 1 }, max: 60 } },
    build: () => 3.8,
  },
  cornerTags: {
    fields: { statement: T({ wide: 32, rail: 44 }), tags: { t: "texts", min: 2, n: 4, max: 20, req: true } },
    build: (d) => 0.6 + (len(d.tags) - 1) * 0.72,
    trim: 140,
  },
  statusFocus: {
    fields: { title: T(32, false), claims: { t: "rows", min: 2, n: 3, req: true, row: { text: T(38), verdict: { t: "one", of: ["yes", "unclear", "no"], req: true } } } },
    build: (d) => 1 + len(d.claims) * 1.1,
    trim: 100,
  },
  // Left out on purpose:
  // regionCallout: points at a place in a photo, and the spec has no photo. Use `live` with a note.
  // quadrantPositioning: its labels land on the axis names whenever two points are close.
  // funnelAbsorption: its inputs are gone by the reading hold, an empty funnel stays. Use hubRouting.
  // keywordCaption: two small lines in an empty stage. Use `statement` with `mark`.
};


function checkField(F: Fitter, path: string, v: unknown, r: FieldRule) {
  if (v === undefined || v === null || v === "") {
    if (r.req) F.problem(path, "is missing");
    return;
  }
  const text = (p: string, s: unknown, max: number, word?: Extract<FieldRule, { t: "text" }>["word"]) => {
    if (typeof s === "string" && word !== undefined) {
      const long = s.split(/[\s-]+/).find((w) => emWidth(w) > (typeof word === "function" ? word(s, F.zone) : F.z(word)));
      if (long) F.problem(p, `the word "${long}" is too long for this place, use a shorter one`);
    } else if (typeof s === "string") {
      const long = s.split(/[\s-]+/).find((w) => w.length > F.letters);
      if (long) F.problem(p, `the word "${long}" has ${long.length} letters, at most ${F.letters} fit here`);
    }
    if (typeof s !== "string" || !s.trim()) F.problem(p, "must be a text");
    else if (s.trim().length > max) F.problem(p, `cut ${s.trim().length - max} characters (max ${max}): "${short(s.trim())}"`);
  };
  if (r.t === "text") text(path, v, F.z(r.max), r.word);
  else if (r.t === "num") {
    if (typeof v !== "number" || !Number.isFinite(v)) F.problem(path, "must be a plain number (no quotes, no unit)");
    else if (r.min !== undefined && v < r.min) F.problem(path, `must be ${r.min > 0 ? "above 0" : `at least ${r.min}`}`);
    else if (r.max !== undefined && v > r.max) F.problem(path, `must be at most ${r.max}`);
  } else if (r.t === "one") {
    if (!r.of.includes(v as string)) F.problem(path, `must be one of ${r.of.join(", ")}`);
  } else {
    const single = r.t === "rows" && r.n === 1;
    const arr = single && !Array.isArray(v) ? [v] : v;
    if (!Array.isArray(arr)) return F.problem(path, "must be a list");
    const [min, n] = r.t === "cells" ? [2, 3] : [r.min, F.z(r.n)];
    if (arr.length < min || arr.length > n) F.problem(path, `needs ${min === n ? min : `${min} to ${n}`} entries, has ${arr.length}`);
    arr.forEach((e, i) => {
      const p = single ? path : `${path}[${i}]`;
      if (r.t === "texts") text(p, e, F.z(r.max), r.word);
      else if (r.t === "cells") {
        if (typeof e !== "boolean") text(p, e, r.max);
      } else if (!e || typeof e !== "object") F.problem(p, `must be an object with ${Object.keys(r.row).join(", ")}`);
      else checkFields(F, p, e as Record<string, unknown>, r.row);
    });
  }
}
function checkFields(F: Fitter, path: string, d: Record<string, unknown>, rules: Record<string, FieldRule>) {
  for (const k of Object.keys(d)) if (!rules[k]) F.problem(`${path}.${k}`, `unknown field (known: ${Object.keys(rules).join(", ")})`);
  for (const [k, r] of Object.entries(rules)) checkField(F, `${path}.${k}`, d[k], r);
}

/* ── plans: content + box → sizes ─────────────────────────────────────── */

type Ctx = { layout: LayoutName; shots?: ShotsFile; F: Fitter; frames: number };
type Box = { w: number; h: number };
type Plan =
  | { kind: "effect"; effect: MotionEffectType; data: Record<string, unknown>; rule: EffectRule; zoom: number }
  | { kind: "statement"; text: Fit; sub?: Fit; mark: string[] }
  | { kind: "compare"; row: boolean; before: { label: Fit; text: Fit }; after: { label: Fit; text: Fit }; points: Fit[]; pointsH: number }
  | { kind: "number"; size: number; value: string | number; from?: string; count?: [number, number]; decimals: number; unit?: string; label: Fit }
  | { kind: "list"; mode: "columns" | "grid" | "rows"; title?: Fit; items: Fit[]; itemH: number }
  | { kind: "log"; title: string; lines: LogLine[]; size: number; win: Rect }
  | { kind: "live"; shot: string; win: Rect; url: string; note?: Fit; beside: boolean }
  | { kind: "split"; row: boolean; panes: { plan: Plan; box: Box }[] };

const GAP = 20;
const str = (F: Fitter, path: string, v: unknown, max: number, req = true): string => {
  checkField(F, path, v, { t: "text", max, req });
  return typeof v === "string" ? v.trim() : "";
};
const only = (F: Fitter, path: string, d: Record<string, unknown>, keys: string[]) => {
  for (const k of Object.keys(d))
    if (!["beat", "claim", "scene", ...keys].includes(k))
      F.problem(`${path}.${k}`, `unknown field for scene "${d.scene}" (known: ${keys.join(", ")})`);
};

/** Character ceilings of the native scenes. The fit decides last: a narrow place may ask for less. */
/** Scenes with a single thought, and the longest beat they can carry. */
export const THIN = ["number", "statement", "titleTakeover"];
export const THIN_MAX_S = 7;
export const LIMITS = {
  product: { name: 22, gloss: 60 },
  claim: 40,
  statement: { text: 90, sub: 90, mark: 30 },
  compare: { label: 18, text: 36, points: 3, point: 36 },
  number: { value: 8, unit: 12, label: 70, from: 8 },
  list: { title: 40, items: [2, 5], item: 48 },
  log: { title: 36, lines: [3, 8], t: 8, text: 70 },
  live: { note: 80 },
} as const;

function planScene(s: SceneFields, box: Box, path: string, c: Ctx, inSplit = false): Plan | null {
  const { F } = c;
  const { w, h } = box;
  const p = (k: string) => `${path}.${k}`;
  switch (s.scene) {
    case "effect": {
      only(F, path, s, ["effect", "data"]);
      const effect = s.effect as MotionEffectType;
      const rule = EFFECT_RULES[effect];
      if (!rule) {
        F.problem(p("effect"), `"${s.effect}" is not available (use one of ${Object.keys(EFFECT_RULES).join(", ")})`);
        return null;
      }
      const deny = rule.deny?.[c.layout];
      if (deny) F.problem(p("effect"), `"${effect}" does not work in layout "${c.layout}": ${deny}`);
      const raw = (s.data ?? {}) as Record<string, unknown>;
      const before = F.problems.length;
      const zoom = rule.zoom?.[F.zone] ?? 1;
      // Stages narrower than 1800 px break a word of more than 12 letters.
      F.letters = SLOTS[c.layout].stage.w / (0.667 * zoom) < 1795 ? 12 : 15;
      checkFields(F, p("data"), raw, rule.fields);
      F.letters = Infinity;
      const data = { ...rule.defaults, ...raw };
      if (F.problems.length === before && !MOTION_EFFECTS[effect].hasData(data)) F.problem(p("data"), `"${effect}" refuses this data and the render would crash`);
      return { kind: "effect", effect, data, rule, zoom };
    }
    case "statement": {
      only(F, path, s, ["text", "sub", "mark"]);
      const L = LIMITS.statement;
      const text = str(F, p("text"), s.text, L.text);
      const sub = str(F, p("sub"), s.sub, L.sub, false);
      const mark = str(F, p("mark"), s.mark, L.mark, false);
      if (mark && !text.includes(mark)) F.problem(p("mark"), `"${mark}" is not a part of the text`);
      const iw = w - 16 - 96;
      const ih = h - 72;
      return {
        kind: "statement",
        mark: mark ? mark.split(/\s+/) : [],
        text: F.text(p("text"), text, { w: iw, h: sub ? ih * 0.66 : ih, max: inSplit ? 72 : 104, min: 30, weight: 800, lh: 1.1 }),
        sub: sub ? F.text(p("sub"), sub, { w: iw, h: ih * 0.34 - 24, max: 34, min: 22, weight: 500, lh: 1.3 }) : undefined,
      };
    }
    case "compare": {
      only(F, path, s, ["before", "after", "points"]);
      const L = LIMITS.compare;
      const side = (k: "before" | "after") => {
        const d = (s[k] ?? {}) as Record<string, unknown>;
        for (const f of Object.keys(d)) if (!["label", "text"].includes(f)) F.problem(`${p(k)}.${f}`, "unknown field (known: label, text)");
        return { label: str(F, `${p(k)}.label`, d.label, L.label), text: str(F, `${p(k)}.text`, d.text, L.text) };
      };
      const [b, a] = [side("before"), side("after")];
      const points = (s.points ?? []) as unknown[];
      checkField(F, p("points"), s.points, { t: "texts", min: 1, n: L.points, max: L.point });
      const pointsH = points.length ? 104 : 0;
      const cardW = (w - 84) / 2;
      const cardH = h - (pointsH ? pointsH + GAP : 0);
      const label = (k: string, t: string) => F.text(`${p(k)}.label`, t, { w: cardW - 64, h: 40, max: 28, min: FLOOR.body, weight: 650, maxLines: 1 });
      const [tb, ta] = F.group([`${p("before")}.text`, `${p("after")}.text`], [b.text, a.text], { w: cardW - 64, h: cardH - 130, max: 92, min: 30, weight: 800, lh: 1.08 });
      return {
        kind: "compare", row: true, pointsH,
        before: { label: label("before", b.label), text: tb },
        after: { label: label("after", a.label), text: ta },
        points: points.length
          ? F.group(points.map((_, i) => `${p("points")}[${i}]`), points, { w: (w - GAP * (points.length - 1)) / points.length - 48, h: pointsH - 28, max: 30, min: FLOOR.body, weight: 600 })
          : [],
      };
    }
    case "number": {
      only(F, path, s, ["value", "unit", "label", "from"]);
      const L = LIMITS.number;
      const show = (v: unknown) => (typeof v === "number" ? v.toLocaleString("en-US") : String(v ?? "").trim());
      const value = show(s.value);
      const from = show(s.from);
      if (!value) F.problem(p("value"), "is missing");
      for (const [k, v] of [["value", value], ["from", from]] as const)
        if (v.length > L[k]) F.problem(p(k), `cut ${v.length - L[k]} characters (max ${L[k]}): "${v}"`);
      const unit = str(F, p("unit"), s.unit, L.unit, false);
      const em = emWidth(value) + (unit ? 0.12 + emWidth(unit) * 0.34 : 0) + (from ? emWidth(from) * 0.5 + 0.86 : 0);
      const size = Math.floor(Math.min(inSplit ? 170 : 250, h * 0.46, (w - 96) / em));
      if (size < 64) F.problem(p("value"), "value, unit and from are too long together, shorten the unit");
      const nums = typeof s.value === "number" ? [typeof s.from === "number" ? s.from : 0, s.value] : null;
      // 2 → 3 has nothing to count through: it would read "2 → 2" on the way.
      if (nums && Math.abs(nums[1] - nums[0]) < 5) nums[0] = nums[1];
      return {
        kind: "number", size, value: s.value as string | number, from: from || undefined, unit: unit || undefined,
        count: nums ? [nums[0], nums[1]] : undefined,
        decimals: nums ? (String(nums[1]).split(".")[1]?.length ?? 0) : 0,
        label: F.text(p("label"), str(F, p("label"), s.label, L.label), { w: w - 96, h: h - size * 1.1 - 100, max: 46, min: 24, weight: 650, lh: 1.25, maxLines: 3 }),
      };
    }
    case "list": {
      only(F, path, s, ["title", "items"]);
      const L = LIMITS.list;
      const items = Array.isArray(s.items) ? (s.items as unknown[]) : [];
      checkField(F, p("items"), s.items, { t: "texts", min: L.items[0], n: L.items[1], max: L.item, req: true });
      const t = str(F, p("title"), s.title, L.title, false);
      const title = t ? F.text(p("title"), t, { w, h: inSplit ? 78 : 50, max: 38, min: 26, weight: 800, maxLines: inSplit ? 2 : 1 }) : undefined;
      const H = h - (title ? title.lines.length * title.size * LH + 22 : 0);
      const n = Math.max(1, items.length);
      const mode = w >= 1000 && n <= 3 ? "columns" : w >= 1000 && n === 4 ? "grid" : "rows";
      const itemH = mode === "columns" ? H : mode === "grid" ? (H - GAP) / 2 : Math.min(150, (H - 14 * (n - 1)) / n);
      const itemW = mode === "columns" ? (w - GAP * (n - 1)) / n - 64 : mode === "grid" ? (w - GAP) / 2 - 130 : w - 130;
      return {
        kind: "list", mode, title, itemH,
        items: items.length
          ? F.group(items.map((_, i) => `${p("items")}[${i}]`), items, { w: itemW, h: mode === "columns" ? itemH - 170 : itemH - 20, max: mode === "columns" ? 48 : 40, min: 22, weight: 650 })
          : [],
      };
    }
    case "log": {
      only(F, path, s, ["title", "lines"]);
      const L = LIMITS.log;
      const title = str(F, p("title"), s.title, L.title);
      checkField(F, p("lines"), s.lines, {
        t: "rows", min: L.lines[0], n: L.lines[1], req: true,
        row: { t: { t: "text", max: L.t }, text: { t: "text", max: L.text, req: true }, tone: { t: "one", of: ["ink", "muted", "danger", "success", "accent"] } },
      });
      const lines = (Array.isArray(s.lines) ? s.lines : []).filter((l) => l && typeof l.text === "string") as LogLine[];
      // +1 row for the blinking caret under the last line
      const need = (size: number) => (lines.reduce((r, l) => r + logRows(l, w, size, 26), 0) + 1) * Math.round(size * 1.75) + WIN_BAR + 28;
      let size = inSplit ? 26 : 32;
      while (size > FLOOR.body && need(size) > h) size--;
      if (need(size) > h) F.problem(p("lines"), "the log is too tall here, remove a line or shorten the longest ones");
      const winH = Math.min(h, need(size));
      return { kind: "log", title, lines, size, win: { x: 0, y: (h - winH) / 2, w, h: winH } };
    }
    case "live": {
      only(F, path, s, ["shot", "note"]);
      const spec = c.shots?.shots.find((x) => x.name === s.shot);
      const note = str(F, p("note"), s.note, LIMITS.live.note, false);
      if (!c.shots || !spec) {
        F.problem(p("shot"), c.shots ? `no shot "${s.shot}" in shots/${c.shots.id}.json (it has: ${c.shots.shots.map((x) => x.name).join(", ")})` : `"${s.shot}" needs shots/<id>.json, which does not exist`);
        return null;
      }
      const rec = recSize(c.shots);
      const asp = rec.w / rec.h;
      const contain = (bw: number, bh: number) => {
        const ww = Math.min(bw, (bh - WIN_BAR) * asp);
        return { w: Math.floor(ww), h: Math.floor(ww / asp) + WIN_BAR };
      };
      const noteH = 84;
      const noteW = 300;
      const below = contain(w, h - (note ? noteH + 16 : 0));
      const side = contain(w - noteW - 24, h);
      const beside = !!note && w >= 800 && side.w * side.h > below.w * below.h * 1.1;
      const win = beside ? side : below;
      const scale = win.w / c.shots.viewport.width;
      if (scale < 0.68) {
        const under = { width: Math.round(w), height: Math.round(h - (note ? noteH + 16 : 0) - WIN_BAR) };
        const next = { width: Math.round(w - noteW - 24), height: Math.round(h - WIN_BAR) };
        const best = note && w >= 800 && next.width * next.height > under.width * under.height ? next : under;
        F.problem(p("shot"), `the recording would be shown at ${Math.round(scale * 100)} % size and be unreadable: set "viewport" in shots/${c.shots.id}.json to about ${JSON.stringify(best)}`);
      }
      if (spec.frames < c.frames * 0.6) F.problem(p("shot"), `"${s.shot}" records ${spec.frames} frames but its beat lasts ${c.frames}: set "frames" to about ${c.frames} and spread scroll and mouse over it`);
      let url = String(spec.url).replace(/^https?:\/\/(www\.)?/, "").replace(/[?#].*$/, "").replace(/\/$/, "");
      const chars = Math.floor((win.w - 140) / 9.8);
      if (url.length > chars) url = url.split("/")[0];
      return {
        kind: "live", shot: spec.name, url, beside,
        win: { x: beside ? 0 : (w - win.w) / 2, y: beside ? (h - win.h) / 2 : note ? Math.max(0, (h - win.h - noteH - 16) / 2) : (h - win.h) / 2, ...win },
        note: note
          ? F.text(p("note"), note, beside ? { w: noteW - 48, h: h - 80, max: 36, min: 22, weight: 650 } : { w: Math.max(win.w, Math.min(w, 760)) - 56, h: noteH - 20, max: 32, min: 22, weight: 650 })
          : undefined,
      };
    }
    case "split": {
      only(F, path, s, ["left", "right"]);
      if (inSplit) {
        F.problem(path, "split inside split is not allowed");
        return null;
      }
      const row = w >= 1000;
      const pane: Box = row ? { w: (w - 28) / 2, h } : { w, h: (h - 24) / 2 };
      const panes = (["left", "right"] as const).map((k) => {
        const d = s[k] as SceneFields | undefined;
        if (!d || !SPLIT_SCENES.includes(d.scene as SceneName)) {
          F.problem(p(k), `must be one of these scenes: ${SPLIT_SCENES.join(", ")}`);
          return null;
        }
        const plan = planScene(d, pane, p(k), c, true);
        return plan && { plan, box: pane };
      });
      return panes[0] && panes[1] ? { kind: "split", row, panes: [panes[0], panes[1]] } : null;
    }
    default:
      F.problem(p("scene"), `unknown scene "${s.scene}" (use one of ${SCENES.join(", ")})`);
      return null;
  }
}

export type BeatPlan = { beat: string; claim: Fit; plan: Plan; from: number; to: number };
export type ClipPlan = { layout: LayoutName; mood: MoodName; name: Fit; gloss: Fit; beats: BeatPlan[]; problems: string[] };

const stageInner = (l: LayoutName): Box => ({ w: SLOTS[l].stage.w - STAGE_PAD * 2, h: SLOTS[l].stage.h - STAGE_PAD * 2 });

/** Lays the whole clip out. Everything that would not look right is in `problems`. */
export function planClip(spec: SceneSpec, vo: VoFile, shots?: ShotsFile): ClipPlan {
  const F = new Fitter(isRail(spec.layout as LayoutName) ? "rail" : "wide");
  for (const k of Object.keys(spec)) if (!["id", "product", "layout", "mood", "beats"].includes(k)) F.problem(k, "unknown field");
  if (!LAYOUTS.includes(spec.layout as LayoutName)) F.problem("layout", `must be one of ${LAYOUTS.join(", ")}`);
  if (!(spec.mood in MOODS)) F.problem("mood", `must be one of ${Object.keys(MOODS).join(", ")}`);
  const layout = LAYOUTS.includes(spec.layout as LayoutName) ? (spec.layout as LayoutName) : "band";
  const mood = spec.mood in MOODS ? (spec.mood as MoodName) : "dawn";
  const rail = isRail(layout);
  const product = spec.product ?? { name: "", gloss: "" };
  const name = str(F, "product.name", product.name, LIMITS.product.name);
  const gloss = str(F, "product.gloss", product.gloss, LIMITS.product.gloss);
  const railW = 340 - 56;
  const nameFit = F.text("product.name", name, rail ? { w: railW, h: 44, max: 34, min: 22, weight: 800, maxLines: 1 } : { w: 420, h: 40, max: 28, min: 24, weight: 800, maxLines: 1 });
  const glossFit = F.text("product.gloss", gloss, rail ? { w: railW, h: 96, max: 22, min: FLOOR.body, weight: 500, lh: 1.28 } : { w: 1280 - 80 - 420, h: 34, max: 22, min: FLOOR.body, weight: 500, maxLines: 1 });

  const list = Array.isArray(spec.beats) ? spec.beats : [];
  const names = vo.timeline.map((t) => t.beat);
  if (list.map((b) => b.beat).join() !== names.join()) F.problem("beats", `must be exactly ${names.join(", ")} in this order (the voice file), got ${list.map((b) => b.beat).join(", ") || "none"}`);
  const beats: BeatPlan[] = [];
  list.forEach((b, i) => {
    const t = vo.timeline.find((x) => x.beat === b.beat);
    if (!t) return;
    const next = vo.timeline[vo.timeline.indexOf(t) + 1];
    const from = i === 0 ? 0 : t.start_f;
    const to = next ? next.start_f : vo.durationInFrames;
    const claim = str(F, `${b.beat}.claim`, b.claim, LIMITS.claim);
    const claimFit = F.text(`${b.beat}.claim`, claim, rail
      ? { w: railW, h: 270, max: 46, min: 28, weight: 800, lh: 1.12 }
      : layout === "hero"
        ? { w: 1200, h: 66, max: 52, min: 34, weight: 800, maxLines: 1 }
        : { w: 1200, h: 60, max: 46, min: 34, weight: 800, maxLines: 1 });
    const box = b.scene === "effect" ? SLOTS[layout].stage : stageInner(layout);
    // One figure or one sentence stands still once it has landed: on 2026-12-25 a "12 hours"
    // filled a 9.8 s beat and nothing moved for 8.4 s.
    const secs = ((next ? to : t.end_f + 30) - from) / 30;
    const thin = b.scene === "effect" ? String(b.effect) : String(b.scene);
    if (THIN.includes(thin) && secs > THIN_MAX_S) F.problem(`${b.beat}.scene`, `"${thin}" is too little for a beat of ${secs.toFixed(1)} s (at most ${THIN_MAX_S} s): use live, log, list with 3-5 items, compare with points, or split`);
    const plan = planScene(b, box, b.beat, { layout, shots, F, frames: to - from });
    if (plan) beats.push({ beat: b.beat, claim: claimFit, plan, from, to });
  });
  return { layout, mood, name: nameFit, gloss: glossFit, beats, problems: F.problems };
}

/* ── drawing ──────────────────────────────────────────────────────────── */

const FPS = 30;
const KitCtx = React.createContext<KitColors>(kitColors("dawn"));
const useKit = () => React.useContext(KitCtx);

/** Second at which step i of n lands: spread over the beat, always ≥ 1.3 s of hold left. */
const stepAt = (i: number, n: number, sec: number, first = 0.15) => {
  const last = Math.max(first + 0.2, Math.min(sec * 0.62, sec - 1.6));
  return n <= 1 ? first : first + ((last - first) * i) / (n - 1);
};

/** One piece arriving by the motion grammar, inside normal flow. Its place is reserved before it lands. */
const In: React.FC<{ t: number; at: number; kind?: "wipe" | "rise" | "punch"; dur?: number; style?: React.CSSProperties; children?: React.ReactNode }> = ({ t, at, kind = "wipe", dur = 0.4, style, children }) => {
  const p = tween(t, at, dur, ease.power3Out);
  const move: React.CSSProperties =
    t < at ? { visibility: "hidden" }
    : kind === "punch" ? { transform: `scale(${punchScale(t, at)})`, opacity: tween(t, at, 0.08, ease.linear) }
    : p >= 1 ? {}
    : kind === "rise" ? { transform: `translateY(${mix(p, 18, 0)}px)`, opacity: p }
    : { clipPath: `inset(-20px ${(1 - p) * 100}% -20px -20px)` };
  return <div style={{ ...style, ...move }}>{children}</div>;
};

/** Draws a Fit exactly as it was planned; words in `mark` get a highlight wiped under them at `markAt`. */
const Lines: React.FC<{ fit: Fit; color: string; align?: "left" | "center"; t?: number; at?: number; step?: number; mark?: string[]; markAt?: number; markColor?: string }> = ({ fit, color, align = "left", t = 99, at = 0, step = 0, mark = [], markAt = 0, markColor }) => {
  React.useMemo(() => {
    for (const line of fit.lines) {
      const real = measureText({ text: line, fontFamily: look.font, fontSize: fit.size, fontWeight: fit.weight }).width;
      if (real > fit.w * 1.01 + 1) throw new Error(`scene-kit: "${line}" is ${Math.round(real)} px wide in a ${Math.round(fit.w)} px box`);
    }
  }, [fit]);
  // Which words (counted over all lines) belong to the marked phrase.
  const words = fit.lines.flatMap((l) => l.split(" "));
  const hit = mark.length ? words.findIndex((_, i) => mark.every((m, k) => words[i + k]?.includes(m))) : -1;
  let count = 0;
  const p = tween(t, markAt, 0.45, ease.power3Out) * 100;
  return (
    <div style={{ fontFamily: look.font, fontSize: fit.size, fontWeight: fit.weight, lineHeight: fit.lh, color, textAlign: align, letterSpacing: fit.size >= 40 ? "-0.02em" : undefined }}>
      {fit.lines.map((line, i) => (
        <In key={i} t={t} at={at + i * step} style={{ whiteSpace: "pre" }}>
          {mark.length === 0
            ? line
            : line.split(" ").map((word, k) => {
                const full = hit >= 0 && count >= hit && count < hit + mark.length;
                count++;
                return (
                  <React.Fragment key={k}>
                    {k > 0 ? " " : ""}
                    <span style={full ? { background: `linear-gradient(${markColor}, ${markColor}) 0 0.95em / ${p}% 0.14em no-repeat` } : undefined}>{word}</span>
                  </React.Fragment>
                );
              })}
        </In>
      ))}
    </div>
  );
};

const card = (K: KitColors): React.CSSProperties => ({ background: K.card, borderRadius: 12, border: `1.5px solid ${K.border}`, boxShadow: cardShadow, boxSizing: "border-box" });

/** Title inside a BrowserWindow's address bar at a readable size (the window's own is 13 px). */
const WinTitle: React.FC<{ win: Rect; text: string }> = ({ win, text }) => {
  const K = useKit();
  return (
    <div style={{ position: "absolute", left: win.x + 96, top: win.y + 1, height: WIN_BAR, width: win.w - 120, display: "flex", alignItems: "center", fontFamily: look.font, fontSize: FLOOR.label, fontWeight: 650, color: K.muted, whiteSpace: "nowrap" }}>{text}</div>
  );
};

type DrawProps<K extends Plan["kind"]> = { plan: Extract<Plan, { kind: K }>; box: Box; from: number; to: number; shots?: ShotsFile; t: number; sec: number };

const Statement: React.FC<DrawProps<"statement">> = ({ plan, box, t, sec }) => {
  const K = useKit();
  const n = plan.text.lines.length;
  const lineStep = Math.min(0.5, (sec * 0.3) / n);
  return (
    <div style={{ ...card(K), width: box.w, height: box.h, display: "flex", overflow: "hidden" }}>
      <div data-audit="ignore" style={{ width: 16, height: `${tween(t, 0, 0.5, ease.power3Out) * 100}%`, background: K.accent }} />
      <div style={{ flex: 1, padding: "36px 48px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "center", gap: 24 }}>
        <Lines fit={plan.text} color={K.ink} t={t} at={0.12} step={lineStep} mark={plan.mark} markAt={stepAt(1, 2, sec) * 0.8} markColor={K.accent} />
        {plan.sub ? <Lines fit={plan.sub} color={K.muted} t={t} at={stepAt(1, 2, sec)} step={0.2} /> : null}
      </div>
    </div>
  );
};

const Compare: React.FC<DrawProps<"compare">> = ({ plan, box, t, sec }) => {
  const K = useKit();
  const n = 2 + plan.points.length;
  const swap = stepAt(1, n, sec);
  const cardW = (box.w - 84) / 2;
  const on = t >= swap;
  return (
    <div style={{ width: box.w, height: box.h, display: "flex", flexDirection: "column", gap: GAP }}>
      <div style={{ flex: 1, display: "flex", alignItems: "stretch", minHeight: 0 }}>
        <In t={t} at={0.1} kind="rise" style={{ width: cardW, ...card(K), borderTop: `8px solid ${K.muted}`, padding: "26px 32px", display: "flex", flexDirection: "column" }}>
          <Lines fit={plan.before.label} color={K.muted} />
          <div style={{ flex: 1, display: "flex", alignItems: "center" }}><Lines fit={plan.before.text} color={K.ink} t={t} at={0.25} step={0.15} /></div>
        </In>
        <div style={{ width: 84, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg data-audit="ignore" width={52} height={40} viewBox="0 0 52 40" style={{ clipPath: `inset(0 ${(1 - tween(t, swap - 0.2, 0.35, ease.power2Out)) * 100}% 0 0)` }}>
            <path d="M2 20H46M30 5L46 20L30 35" fill="none" stroke={K.accent} strokeWidth={7} />
          </svg>
        </div>
        <div style={{ width: cardW, borderRadius: 12, border: on ? "none" : `3px dashed ${K.accentEdge}`, boxSizing: "border-box", display: "flex" }}>
          <In t={t} at={swap} kind="punch" style={{ flex: 1, background: K.accent, borderRadius: 12, boxShadow: cardShadow, padding: "34px 32px 26px", display: "flex", flexDirection: "column" }}>
            <Lines fit={plan.after.label} color="#FFFFFF" />
            <div style={{ flex: 1, display: "flex", alignItems: "center" }}><Lines fit={plan.after.text} color="#FFFFFF" /></div>
          </In>
        </div>
      </div>
      {plan.points.length ? (
        <div style={{ height: plan.pointsH, display: "flex", gap: GAP }}>
          {plan.points.map((f, i) => (
            <In key={i} t={t} at={stepAt(i + 2, n, sec)} kind="rise" style={{ flex: 1, background: K.accentBg, borderLeft: `6px solid ${K.accent}`, borderRadius: 8, display: "flex", alignItems: "center", padding: "0 20px", boxSizing: "border-box" }}>
              <Lines fit={f} color={K.ink} />
            </In>
          ))}
        </div>
      ) : null}
    </div>
  );
};

const NumberScene: React.FC<DrawProps<"number">> = ({ plan, box, t, sec }) => {
  const K = useKit();
  const S = plan.size;
  const start = plan.from ? 0.6 : 0.15;
  const run = Math.min(2.2, Math.max(0.6, sec * 0.3));
  const v = plan.count ? mix(tween(t, start, run, ease.power2Out), plan.count[0], plan.count[1]) : 0;
  const shown = plan.count ? v.toLocaleString("en-US", { minimumFractionDigits: plan.decimals, maximumFractionDigits: plan.decimals }) : String(plan.value);
  return (
    <div style={{ width: box.w, height: box.h, background: K.deep, borderRadius: 12, boxShadow: cardShadow, boxSizing: "border-box", padding: "0 48px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, fontFamily: look.font, color: K.onDeep }}>
      <div style={{ display: "flex", alignItems: "baseline", fontSize: S, fontWeight: 800, lineHeight: 1.05, letterSpacing: "-0.03em", whiteSpace: "pre", fontVariantNumeric: "tabular-nums" }}>
        {plan.from ? (
          <>
            <In t={t} at={0.12} style={{ fontSize: S * 0.5, color: K.onDeepMuted }}>{plan.from}</In>
            <svg data-audit="ignore" width={S * 0.44} height={S * 0.36} viewBox="0 0 52 40" style={{ margin: `0 ${S * 0.18}px`, clipPath: `inset(0 ${(1 - tween(t, 0.4, 0.35, ease.power2Out)) * 100}% 0 0)` }}>
              <path d="M2 20H46M30 5L46 20L30 35" fill="none" stroke={K.bright} strokeWidth={6} />
            </svg>
          </>
        ) : null}
        <In t={t} at={start} kind="punch" style={{ color: K.bright }}>{shown}</In>
        {plan.unit ? <In t={t} at={start} kind="punch" style={{ fontSize: S * 0.34, marginLeft: S * 0.1, letterSpacing: 0 }}>{plan.unit}</In> : null}
      </div>
      <div data-audit="ignore" style={{ width: Math.min(box.w - 96, 520) * tween(t, start, run, ease.power2Out), height: 8, background: K.bright, borderRadius: 4 }} />
      <Lines fit={plan.label} color={K.onDeep} align="center" t={t} at={Math.max(start + run * 0.6, stepAt(1, 2, sec) * 0.8)} step={0.2} />
    </div>
  );
};

const List: React.FC<DrawProps<"list">> = ({ plan, box, t, sec }) => {
  const K = useKit();
  const n = plan.items.length;
  const col = plan.mode === "columns";
  return (
    <div style={{ width: box.w, height: box.h, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22 }}>
      {plan.title ? <Lines fit={plan.title} color={K.ink} t={t} at={0.05} /> : null}
      <div style={{ display: "grid", gap: plan.mode === "rows" ? 14 : GAP, gridTemplateColumns: col ? `repeat(${n}, 1fr)` : plan.mode === "grid" ? "1fr 1fr" : "1fr", gridAutoRows: plan.itemH }}>
        {plan.items.map((f, i) => {
          const at = stepAt(i, n, sec, 0.2);
          const on = t >= at;
          const badge = col ? 76 : 52;
          return (
            <div key={i} style={{ borderRadius: 12, boxSizing: "border-box", border: `2px ${on ? "solid" : "dashed"} ${on ? K.accentEdge : K.border}`, background: on ? K.card : "transparent", boxShadow: on ? cardShadow : "none", display: "flex", flexDirection: col ? "column" : "row", alignItems: col ? "flex-start" : "center", gap: col ? 28 : 22, padding: col ? "28px 30px" : "0 22px" }}>
              <div style={{ flexShrink: 0, width: badge, height: badge, borderRadius: col ? 14 : 10, background: on ? K.accent : K.accentBg, color: on ? "#FFFFFF" : K.muted, transform: `scale(${on ? punchScale(t, at) : 1})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: look.font, fontWeight: 800, fontSize: badge * 0.55 }}>{i + 1}</div>
              <Lines fit={f} color={K.ink} t={t} at={at + 0.1} step={0.12} />
            </div>
          );
        })}
      </div>
    </div>
  );
};

const Log: React.FC<DrawProps<"log">> = ({ plan, box, from, sec }) => {
  const n = plan.lines.length;
  const every = Math.max(1, Math.round(((stepAt(1, 2, sec) - 0.15) * FPS) / Math.max(1, n - 1)));
  return (
    <div style={{ position: "relative", width: box.w, height: box.h }}>
      <LogWindow lines={plan.lines} title="" from={from + 4} every={every} opacity={1} win={plan.win} fontSize={plan.size} font={look.mono} padRight={26} />
      <WinTitle win={plan.win} text={plan.title} />
    </div>
  );
};

const Live: React.FC<DrawProps<"live">> = ({ plan, box, from, to, shots, t, sec }) => {
  const K = useKit();
  const { win, note } = plan;
  return (
    <div style={{ position: "relative", width: box.w, height: box.h }}>
      <BrowserWindow x={win.x} y={win.y} w={win.w} h={win.h} title="" />
      <LiveShot file={shots!} shot={plan.shot} from={from} hold={to - from} opacity={1} win={win} />
      <WinTitle win={win} text={plan.url} />
      {note ? (
        <div style={plan.beside
          ? { position: "absolute", right: 0, top: 0, width: 300, height: box.h, display: "flex", alignItems: "center" }
          : { position: "absolute", left: 0, top: win.y + win.h + 16, width: box.w, height: 84, display: "flex", justifyContent: "center" }}>
          <In t={t} at={Math.min(0.8, sec * 0.25)} kind="rise" style={{ background: K.deep, borderLeft: `8px solid ${K.bright}`, borderRadius: 8, padding: plan.beside ? "28px 20px" : "0 24px", display: "flex", alignItems: "center", boxSizing: "border-box", minHeight: plan.beside ? undefined : 72, height: plan.beside ? undefined : 84 }}>
            <Lines fit={note} color={K.onDeep} />
          </In>
        </div>
      ) : null}
    </div>
  );
};

const Effect: React.FC<DrawProps<"effect"> & { box: Box }> = ({ plan, box, from, to, sec }) => {
  const K = useKit();
  const s = (1280 / 1920) * plan.zoom;
  const { effect, data, rule } = plan;
  const at = Math.max(0.8, Math.min(sec * 0.6, sec - 1.3));
  return (
    <MotionInsert
      effect={effect}
      data={data}
      from={from}
      dur={to - from}
      accent={K.bright}
      plate={0}
      base={K.deeper}
      zoom={plan.zoom}
      area={{ x: 0, y: 0, w: box.w, h: box.h + (rule.trim ?? 0) * s }}
      land={{ at, build: rule.build(data) }}
    />
  );
};

const Split: React.FC<DrawProps<"split">> = ({ plan, box, from, to, shots, t, sec }) => {
  const lag = Math.min(1.6, sec * 0.22);
  return (
    <div style={{ width: box.w, height: box.h, display: "flex", flexDirection: plan.row ? "row" : "column", justifyContent: "space-between" }}>
      {plan.panes.map((pane, i) => {
        const d = i === 0 ? 0 : lag;
        const start = from + Math.round(d * FPS);
        return (
          <div key={i} style={{ width: pane.box.w, height: pane.box.h, visibility: t < d ? "hidden" : undefined }}>
            <Draw plan={pane.plan} box={pane.box} from={start} to={to} shots={shots} t={t - d} sec={sec - d} />
          </div>
        );
      })}
    </div>
  );
};

const Draw: React.FC<{ plan: Plan; box: Box; from: number; to: number; shots?: ShotsFile; t: number; sec: number }> = ({ plan, ...rest }) => {
  switch (plan.kind) {
    case "statement": return <Statement plan={plan} {...rest} />;
    case "compare": return <Compare plan={plan} {...rest} />;
    case "number": return <NumberScene plan={plan} {...rest} />;
    case "list": return <List plan={plan} {...rest} />;
    case "log": return <Log plan={plan} {...rest} />;
    case "live": return <Live plan={plan} {...rest} />;
    case "effect": return <Effect plan={plan} {...rest} />;
    case "split": return <Split plan={plan} {...rest} />;
  }
};

const at = (r: Rect): React.CSSProperties => ({ position: "absolute", left: r.x, top: r.y, width: r.w, height: r.h, boxSizing: "border-box", overflow: "hidden" });

const Progress: React.FC<{ beats: BeatPlan[]; frame: number; on: string; off: string; h?: number }> = ({ beats, frame, on, off, h = 8 }) => (
  <div data-audit="ignore" style={{ display: "flex", gap: 8, width: "100%" }}>
    {beats.map((b) => (
      <div key={b.beat} style={{ flex: b.to - b.from, height: h, borderRadius: h / 2, background: off, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${Math.max(0, Math.min(1, (frame - b.from) / (b.to - b.from))) * 100}%`, background: on }} />
      </div>
    ))}
  </div>
);

/** Inter and Plex Mono are ready before anything is drawn or measured. */
const useFonts = () => {
  const [ready, setReady] = React.useState(false);
  const [handle] = React.useState(() => delayRender("scene-kit: fonts"));
  React.useEffect(() => {
    const opts = { subsets: ["latin", "latin-ext"] as ("latin" | "latin-ext")[] };
    Promise.all([
      loadInter("normal", { weights: ["400", "500", "600", "700", "800", "900"], ...opts }).waitUntilDone(),
      loadPlexMono("normal", { weights: ["400", "500"], ...opts }).waitUntilDone(),
    ]).then(() => setReady(true));
  }, []);
  // Released only after the clip itself is mounted: its recording has asked for its own delay by
  // then. Released earlier, the first frame of every render tab could be shot without the video.
  React.useEffect(() => {
    if (ready) continueRender(handle);
  }, [ready, handle]);
  return ready;
};

export const SceneClip: React.FC<{ spec: SceneSpec; shots?: ShotsFile; vo: VoFile }> = ({ spec, shots, vo }) => {
  const frame = useCurrentFrame();
  const { width } = useVideoConfig();
  const ready = useFonts();
  const clip = React.useMemo(() => planClip(spec, vo, shots), [spec, vo, shots]);
  if (clip.problems.length) throw new Error(`scene-kit: ${spec.id}.scene.json is not valid (run tools/check-scene.cjs ${spec.id}):\n${clip.problems.join("\n")}`);
  const K = React.useMemo(() => kitColors(clip.mood), [clip.mood]);
  if (!ready) return null;
  const { layout, beats } = clip;
  const S = SLOTS[layout];
  const cur = beats.find((b) => frame < b.to) ?? beats[beats.length - 1];
  const index = beats.indexOf(cur);
  const t = (frame - cur.from) / FPS;
  const sec = (cur.to - cur.from) / FPS;
  const rail = isRail(layout);
  const hero = layout === "hero";
  const railBg = layout === "rail" ? K.deep : K.accent;
  const railMuted = layout === "rail" ? K.onDeepMuted : "#FFFFFF";
  const isEffect = cur.plan.kind === "effect";
  const box = isEffect ? S.stage : stageInner(layout);
  const claim = <Lines fit={cur.claim} color={rail || hero || layout === "band" ? K.onDeep : K.ink} align={hero ? "center" : "left"} t={t + (index === 0 ? 1 : 0)} at={0.02} step={0.08} />;
  const plate = (
    <>
      <Lines fit={clip.name} color={rail || hero ? "#FFFFFF" : K.ink} />
      {rail ? null : <div data-audit="ignore" style={{ width: 3, height: 26, background: hero ? K.bright : K.accent }} />}
      <Lines fit={clip.gloss} color={rail ? railMuted : hero ? K.onDeepMuted : K.muted} />
    </>
  );
  return (
    <PaletteProvider value={K}>
      <KitCtx.Provider value={K}>
        <AbsoluteFill style={{ background: hero ? K.deep : `linear-gradient(165deg, ${K.bgTop}, ${K.bgBottom})`, fontFamily: look.font, transform: width === 1280 ? undefined : `scale(${width / 1280})`, transformOrigin: "0 0" }}>
          <div data-slot="header" style={{ ...at(S.header), background: rail ? railBg : hero ? undefined : K.card, display: "flex", flexDirection: rail ? "column" : "row", alignItems: rail ? "flex-start" : "center", justifyContent: rail ? "flex-end" : hero ? "center" : "flex-start", gap: rail ? 8 : 18, padding: rail ? "32px 28px 24px" : hero ? "10px 40px 0" : "0 40px" }}>{plate}</div>

          <div data-slot="stage" style={{ ...at(S.stage), display: "flex", alignItems: "center", justifyContent: "center", borderRadius: hero ? 14 : 0, background: isEffect ? K.deeper : hero ? `linear-gradient(165deg, ${K.bgTop}, ${K.bgBottom})` : undefined }}>
            <div key={cur.beat} style={{ position: "relative", width: box.w, height: box.h }}>
              <Draw plan={cur.plan} box={box} from={cur.from} to={cur.to} shots={shots} t={t} sec={sec} />
            </div>
          </div>

          {rail ? (
            <div data-slot="side" style={{ ...at(S.side!), background: railBg, padding: "28px 28px 36px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <div data-audit="ignore" style={{ width: 64, height: 8, background: layout === "rail" ? K.bright : "#FFFFFF", marginBottom: 26 }} />
                {claim}
              </div>
              <Progress beats={beats} frame={frame} on={layout === "rail" ? K.bright : "#FFFFFF"} off="rgba(255,255,255,0.28)" />
            </div>
          ) : null}
          {hero ? (
            <>
              <div data-slot="side" style={{ ...at(S.side!), display: "flex", alignItems: "center", justifyContent: "center" }}>{claim}</div>
              <div data-slot="footer" style={{ ...at(S.footer!), padding: "8px 40px" }}><Progress beats={beats} frame={frame} on={K.bright} off="rgba(255,255,255,0.22)" h={6} /></div>
            </>
          ) : null}
          {layout === "band" ? (
            <div data-slot="footer" style={{ ...at(S.footer!), background: K.deep, padding: "0 40px", display: "flex", flexDirection: "column", justifyContent: "center", gap: 14 }}>
              {claim}
              <Progress beats={beats} frame={frame} on={K.bright} off="rgba(255,255,255,0.22)" />
            </div>
          ) : null}
        </AbsoluteFill>
      </KitCtx.Provider>
    </PaletteProvider>
  );
};
