/** stage-kit/util: tracks (state = f(frame)), light, geometry. No React state, no randomness. */
import React from "react";
import { ease, mix, type Ease } from "../../../components/effects/motion/grammar";
import type { MoodName } from "../bright-theme";

export const FPS = 30;
export const W = 1280;
export const H = 720;
/** Feet of the cast. Actors live on the front lane, floor props on the back lane. */
export const FRONT = 622;
export const BACK = 578;
export const FLOOR_X: Record<string, number> = { f1: 180, f2: 410, f3: 640, f4: 870, f5: 1100 };
export const WALL_X: Record<string, number> = { w1: 262, w2: 525, w3: 985 };
export const WALL_Y = 124;
/** Bottom strip kept for captions: the camera frames its target above it. */
export const CAPTION_Y = 640;

export type Pt = { x: number; y: number };
export type Box = { x: number; y: number; w: number; h: number };
export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const smooth = (p: number) => { const t = clamp(p); return t * t * (3 - 2 * t); };
export const lerpPt = (p: number, a: Pt, b: Pt): Pt => ({ x: mix(p, a.x, b.x), y: mix(p, a.y, b.y) });
/** Stable pseudo-random 0..1 from an integer. */
export const hash = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

/* ── tracks ── */
export type EaseName = "io" | "out" | "in" | "lin" | "walk";
const walkEase: Ease = (t) => {
  // constant speed with a short start and stop, so the feet stay glued to the floor
  const a = 0.16;
  const v = 1 / (1 - a);
  if (t < a) return (v * t * t) / (2 * a);
  if (t > 1 - a) return 1 - (v * (1 - t) * (1 - t)) / (2 * a);
  return v * (t - a / 2);
};
export const EASE: Record<EaseName, Ease> = { io: ease.sineInOut, out: ease.power2Out, in: (t) => t * t, lin: ease.linear, walk: walkEase };
/** From frame f, over d frames, the value moves to v. */
export type Key = { f: number; d: number; v: number; e?: EaseName };
export type Step<T> = { f: number; v: T };

export const prog = (k: { f: number; d: number; e?: EaseName }, f: number) => (f < k.f ? 0 : k.d <= 0 ? 1 : EASE[k.e ?? "io"](clamp((f - k.f) / k.d)));
export function num(keys: Key[], f: number, upto = keys.length): number {
  for (let i = upto - 1; i > 0; i--) {
    const k = keys[i];
    if (f < k.f) continue;
    const p = prog(k, f);
    return p >= 1 ? k.v : mix(p, num(keys, k.f, i), k.v);
  }
  return keys[0].v;
}
export function step<T>(keys: Step<T>[], f: number): { v: T; prev: T | undefined; since: number; i: number } {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].f <= f) i++;
  return { v: keys[i].v, prev: i ? keys[i - 1].v : undefined, since: i ? f - keys[i].f : 1e6, i };
}

/* ── colour and light ── */
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c: number[]) => "#" + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const blend = (a: string, b: string, p: number) => { const [x, y] = [rgb(a), rgb(b)]; return hex(x.map((v, i) => mix(clamp(p), v, y[i]))); };
export const mult = (a: string, t: string) => { const [x, y] = [rgb(a), rgb(t)]; return hex(x.map((v, i) => (v * y[i]) / 255)); };
export const dark = (c: string, p: number) => blend(c, "#2A1B2E", p);
export const light = (c: string, p: number) => blend(c, "#FFFFFF", p);

const ramp = (stops: [number, string][]) => (min: number) => {
  const h = (((min / 60) % 24) + 24) % 24;
  let a = stops[stops.length - 1];
  a = [a[0] - 24, a[1]];
  for (const b of stops) {
    if (h <= b[0]) return blend(a[1], b[1], (h - a[0]) / (b[0] - a[0] || 1));
    a = b;
  }
  return blend(a[1], stops[0][1], (h - a[0]) / (stops[0][0] + 24 - a[0]));
};
/** Tint of everything that is not a light source. Night is blue but still clear. */
export const ambient = ramp([[0, "#8A9DEE"], [5, "#8A9DEE"], [7, "#FFDCC6"], [9, "#FFFFFF"], [16, "#FFFFFF"], [18.5, "#FFE9CF"], [21, "#F6D9BE"], [22.5, "#A9AAEC"]]);
export const skyTop = ramp([[0, "#1B2559"], [4.5, "#222C66"], [7, "#8FB6EA"], [10, "#6EB6F2"], [16, "#6EB6F2"], [18.5, "#6F86CF"], [20, "#3C4288"], [22, "#1F2A62"]]);
export const skyLow = ramp([[0, "#33418A"], [4.5, "#48509A"], [7, "#FFC9A0"], [10, "#CFEBFB"], [16, "#D8EEF9"], [18.5, "#FFB98A"], [20, "#A8709E"], [22, "#3B4691"]]);
/** 1 when lamps are on. */
export const lampOn = (min: number) => { const h = (((min / 60) % 24) + 24) % 24; return h > 12 ? smooth((h - 17) / 1.2) * (1 - smooth((h - 22) / 1)) : 0; };
export const starsOn = (min: number) => { const h = (((min / 60) % 24) + 24) % 24; return h > 12 ? smooth((h - 19.5) / 1.5) : 1 - smooth((h - 5) / 1.2); };

export type Tones = { wall: string; wall2: string; trim: string; floor: string; floor2: string; rug: string; rug2: string; fabric: string; wood: string; accent: string; curtain: string };
export const TONES: Record<MoodName, Tones> = {
  dawn: { wall: "#CFE0F2", wall2: "#B4CCE6", trim: "#F7FAFE", floor: "#DDB48A", floor2: "#CD9F73", rug: "#F2C95C", rug2: "#E8B03C", fabric: "#4F7FC4", wood: "#B9794A", accent: "#2563EB", curtain: "#F6D98A" },
  sand: { wall: "#F5DDB8", wall2: "#E9C795", trim: "#FFF7E8", floor: "#C98F5F", floor2: "#B87D4E", rug: "#D96F4A", rug2: "#C25A38", fabric: "#3F8A85", wood: "#8E5632", accent: "#B4531F", curtain: "#E58B63" },
  slate: { wall: "#CFDDDD", wall2: "#B2C8CA", trim: "#F6FBFA", floor: "#C9A582", floor2: "#B8926D", rug: "#EE9B72", rug2: "#DD8258", fabric: "#D9784F", wood: "#8A6248", accent: "#0E7490", curtain: "#7FB5B5" },
  mint: { wall: "#CDE8D3", wall2: "#AFD6BA", trim: "#F8FDF6", floor: "#DDB98C", floor2: "#CDA574", rug: "#F5B95F", rug2: "#E7A141", fabric: "#D8694F", wood: "#9C683F", accent: "#0F7A53", curtain: "#F3E2A9" },
  violet: { wall: "#DED2F0", wall2: "#C7B6E4", trim: "#FCF9FF", floor: "#D3A585", floor2: "#C29170", rug: "#7C6AC7", rug2: "#6754B4", fabric: "#E0885F", wood: "#8B5A4A", accent: "#6D3FD0", curtain: "#F0B7A6" },
};

/** What a drawing needs to know besides its own state. */
export type Scene = {
  /** frame of the clip (idle motion, blinking); `f` in state functions is the world's frame */
  clock: number;
  min: number;
  /** tint for the set / for people and things (milder) */
  L: (c: string) => string;
  A: (c: string) => string;
  T: Tones;
  zoom: number;
  uid: string;
};
export const SceneCtx = React.createContext<Scene | null>(null);
export const useScene = () => React.useContext(SceneCtx)!;

/* ── shapes ── */
export const poly = (pts: Pt[]) => pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("") + "Z";
/** A tapered limb through its joints: capsules of one fill, so the joints are seamless. */
export const Limb: React.FC<{ pts: Pt[]; r: number[]; fill: string }> = ({ pts, r, fill }) => {
  let d = "";
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const n = { x: -(b.y - a.y) / len, y: (b.x - a.x) / len };
    d += poly([{ x: a.x + n.x * r[i], y: a.y + n.y * r[i] }, { x: b.x + n.x * r[i + 1], y: b.y + n.y * r[i + 1] }, { x: b.x - n.x * r[i + 1], y: b.y - n.y * r[i + 1] }, { x: a.x - n.x * r[i], y: a.y - n.y * r[i] }]);
  }
  return (
    <g fill={fill}>
      <path d={d} />
      {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={r[i]} />)}
    </g>
  );
};
/** Two bones from a to b: returns the middle joint and the reached end. side = which way it bends. */
export function ik(a: Pt, b: Pt, l1: number, l2: number, side: number): { mid: Pt; end: Pt } {
  let dx = b.x - a.x;
  let dy = b.y - a.y;
  let d = Math.hypot(dx, dy) || 0.001;
  const max = (l1 + l2) * 0.995;
  const min = Math.abs(l1 - l2) + 6;
  const k = d > max ? max / d : d < min ? min / d : 1;
  dx *= k; dy *= k; d *= k;
  const c = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d);
  const ang = Math.atan2(dy, dx) + side * Math.acos(clamp(c, -1, 1));
  return { mid: { x: a.x + Math.cos(ang) * l1, y: a.y + Math.sin(ang) * l1 }, end: { x: a.x + dx, y: a.y + dy } };
}
export const Shadow: React.FC<{ x: number; y: number; w: number; o?: number }> = ({ x, y, w, o = 0.26 }) => {
  const { uid } = useScene();
  return <ellipse cx={x} cy={y} rx={w} ry={Math.max(7, w * 0.13)} fill={`url(#${uid}-shadow)`} opacity={o / 0.26} />;
};
/** Defs shared by the whole picture. */
export const Defs: React.FC<{ uid: string }> = ({ uid }) => (
  <defs>
    <radialGradient id={`${uid}-shadow`}>
      <stop offset="0" stopColor="#2A1530" stopOpacity={0.42} />
      <stop offset="0.6" stopColor="#2A1530" stopOpacity={0.24} />
      <stop offset="1" stopColor="#2A1530" stopOpacity={0} />
    </radialGradient>
    <radialGradient id={`${uid}-warm`}>
      <stop offset="0" stopColor="#FFD98A" stopOpacity={0.75} />
      <stop offset="0.5" stopColor="#FFC873" stopOpacity={0.28} />
      <stop offset="1" stopColor="#FFC873" stopOpacity={0} />
    </radialGradient>
    <radialGradient id={`${uid}-cool`}>
      <stop offset="0" stopColor="#BFE6FF" stopOpacity={0.8} />
      <stop offset="0.5" stopColor="#9FD2FF" stopOpacity={0.3} />
      <stop offset="1" stopColor="#9FD2FF" stopOpacity={0} />
    </radialGradient>
    <radialGradient id={`${uid}-red`}>
      <stop offset="0" stopColor="#FF6B57" stopOpacity={0.6} />
      <stop offset="1" stopColor="#FF6B57" stopOpacity={0} />
    </radialGradient>
  </defs>
);
/** Depth of the night, 0 all evening while lamps are on, 1 around midnight. */
export const nightOn = (min: number) => { const h = (((min / 60) % 24) + 24) % 24; return h > 12 ? smooth((h - 21.3) / 1.4) : 1 - smooth((h - 5) / 1.2); };
