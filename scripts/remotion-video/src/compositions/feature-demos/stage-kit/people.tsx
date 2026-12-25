/** stage-kit/people: puppets. joints() is pure and shared by the drawing and by whatever a hand holds. */
import React from "react";
import { mix } from "../../../components/effects/motion/grammar";
import { type Pt, Limb, Shadow, blend, clamp, dark, ik, light, smooth, useScene } from "./util";

export type CastKind = "man" | "woman" | "boy" | "girl" | "robot";
export const CAST_KINDS: CastKind[] = ["man", "woman", "boy", "girl", "robot"];
export type Look = { top?: string; hair?: string; skin?: string; wear?: string };
export const TOPS: Record<string, string> = { rust: "#D4603A", teal: "#24938C", mustard: "#EFB02E", navy: "#3A4F8F", plum: "#8E4A86", green: "#5C9A4B", red: "#D9443F", sky: "#58A6DC", cream: "#F3E3C3", grey: "#8A93A3" };
export const HAIRS: Record<string, string> = { brown: "#6B4028", dark: "#38262B", blond: "#E2B35C", ginger: "#C9622E", grey: "#A9A5A8" };
export const SKINS: Record<string, string> = { light: "#F9CDA9", tan: "#E3A578", brown: "#A66A45", dark: "#734632" };
export const WEARS = ["none", "beard", "glasses", "cap", "apron", "postman", "pajamas"] as const;

type Dims = { hip: number; sh: number; head: number; rx: number; ry: number; sw: number; hw: number; th: number; shn: number; an: number; ua: number; fa: number; ar: [number, number, number]; lr: [number, number, number] };
export const DIMS: Record<CastKind, Dims> = {
  man: { hip: 166, sh: 280, head: 326, rx: 38, ry: 42, sw: 45, hw: 34, th: 82, shn: 76, an: 13, ua: 62, fa: 58, ar: [16, 13, 10], lr: [22, 17, 13] },
  woman: { hip: 164, sh: 268, head: 312, rx: 36, ry: 40, sw: 37, hw: 34, th: 80, shn: 75, an: 13, ua: 58, fa: 54, ar: [13, 11, 9], lr: [20, 15, 11] },
  boy: { hip: 100, sh: 176, head: 219, rx: 37, ry: 38, sw: 32, hw: 26, th: 48, shn: 44, an: 12, ua: 42, fa: 38, ar: [13, 11, 9], lr: [17, 14, 11] },
  girl: { hip: 98, sh: 170, head: 212, rx: 36, ry: 38, sw: 29, hw: 26, th: 47, shn: 43, an: 12, ua: 40, fa: 38, ar: [12, 10, 9], lr: [15, 12, 10] },
  robot: { hip: 92, sh: 214, head: 276, rx: 50, ry: 39, sw: 52, hw: 42, th: 44, shn: 42, an: 14, ua: 58, fa: 54, ar: [10, 10, 9], lr: [12, 12, 11] },
};
export const heightOf = (k: CastKind) => DIMS[k].head + DIMS[k].ry + 8;
export const reachOf = (k: CastKind) => DIMS[k].ua + DIMS[k].fa;

/* ── moods as numbers, so faces blend ── */
export type Mood = "neutral" | "happy" | "worried" | "puzzled" | "relieved" | "tired" | "surprised" | "sad" | "proud" | "asleep";
/** [brow height, brow slant (+ = worried), brow asymmetry, mouth curve, mouth open, eyes closed, slump, mouth width] */
export const MOODV: Record<Mood, number[]> = {
  neutral: [0, 0, 0, 0.35, 0, 0, 0, 0.8],
  happy: [0.5, 0, 0, 1, 0.55, 0, 0, 1.1],
  worried: [0.25, 1, 0, -0.8, 0, -0.1, 0.35, 0.8],
  puzzled: [0.3, 0.1, 1, -0.3, 0, 0.05, 0, 0.6],
  relieved: [0.35, 0.3, 0, 0.9, 0, 0.78, 0.2, 1],
  tired: [-0.1, 0.5, 0, -0.35, 0, 0.5, 0.9, 0.7],
  surprised: [1, 0.15, 0, 0, 0.95, -0.25, -0.1, 0.45],
  sad: [0.1, 0.9, 0, -1, 0, 0.25, 0.8, 0.8],
  proud: [0.4, -0.2, 0, 1, 0, 0.55, -0.35, 1.1],
  asleep: [0, 0.2, 0, 0.1, 0.12, 1, 1, 0.5],
};
export const MOODS_LIST = Object.keys(MOODV) as Mood[];

/** A hand's goal; resolved against the body at drawing time so a moving body keeps its gesture. */
export type HandGoal = { k: "rest" } | { k: "hold" } | { k: "read" } | { k: "wave" } | { k: "shrug" } | { k: "chin" } | { k: "rub" } | { k: "scrub"; x: number; y: number } | { k: "at"; x: number; y: number } | { k: "aim"; x: number; y: number };

export type Body = {
  kind: CastKind; x: number; gy: number; turn: number; pitch: number; lean: number;
  sit: number; seatY: number; phase: number; walk: number; mood: number[]; clock: number;
  a: { from: HandGoal; to: HandGoal; p: number };
  b: { from: HandGoal; to: HandGoal; p: number };
};
export type Joints = { hip: Pt; chest: Pt; head: Pt; tilt: number; shA: Pt; shB: Pt; elA: Pt; elB: Pt; haA: Pt; haB: Pt; hipA: Pt; hipB: Pt; knA: Pt; knB: Pt; ftA: Pt; ftB: Pt; pitchA: number; pitchB: number; dir: number };

/** One foot of a walk: x relative to the hip in strides, lift 0..1, toe pitch. */
const foot = (ph: number) => {
  const u = ph - Math.floor(ph);
  if (u < 0.5) return { x: 0.5 - u * 2, lift: 0, toe: u < 0.08 ? -0.25 * (1 - u / 0.08) : u > 0.42 ? ((u - 0.42) / 0.08) * 0.35 : 0 };
  const s = (u - 0.5) * 2;
  return { x: -0.5 + smooth(s), lift: Math.sin(Math.PI * s), toe: mix(s, 0.5, -0.25) };
};
/** Distance covered by a full cycle (two steps). */
export const strideOf = (k: CastKind) => DIMS[k].hip * 1.36;

export function joints(b: Body): Joints {
  const D = DIMS[b.kind];
  const dir = b.turn >= 0 ? 1 : -1;
  const slump = b.mood[6];
  const breathe = Math.sin(b.clock / 21 + D.hip) * 1.1;
  const half = strideOf(b.kind) / 2;
  const [fa, fb] = [foot(b.phase), foot(b.phase + 0.5)];
  // hip drops when the legs are apart
  const spread = Math.abs(fa.x) * half * b.walk;
  const leg = D.th + D.shn;
  const stand = b.gy - D.an - Math.sqrt(Math.max(1, leg * leg - spread * spread)) * 0.994;
  const hip: Pt = { x: b.x - dir * 14 * b.sit, y: mix(b.sit, stand, b.seatY) };
  const lean = dir * (b.lean + 0.05 * b.walk + 0.07 * slump - 0.06 * b.sit);
  const torso = D.sh - D.hip - slump * 5;
  const chest: Pt = { x: hip.x + Math.sin(lean) * torso, y: hip.y - Math.cos(lean) * torso + breathe };
  const hl = lean + dir * (0.1 * slump);
  const neck = D.head - D.sh;
  const head: Pt = { x: chest.x + Math.sin(hl) * neck + b.turn * 5, y: chest.y - Math.cos(hl) * neck + slump * 5 };
  const shA: Pt = { x: chest.x + b.turn * D.sw * 0.18 - dir * D.sw * 0.42, y: chest.y + 14 };
  const shB: Pt = { x: chest.x + b.turn * D.sw * 0.95, y: chest.y + 12 };
  const swing = (ph: number) => Math.sin(ph * Math.PI * 2) * b.walk;
  const R = D.ua + D.fa;
  const goal = (g: HandGoal, sh: Pt, near: boolean): Pt => {
    const s = swing(b.phase + (near ? 0.25 : 0.75));
    switch (g.k) {
      case "rest": {
        const up: Pt = { x: sh.x + dir * (near ? 2 : 8) + dir * s * R * 0.36, y: sh.y + R * (0.965 - 0.05 * Math.abs(s)) };
        const down: Pt = { x: hip.x + dir * D.th * (near ? 0.55 : 0.72), y: hip.y - D.lr[0] - 4 };
        return { x: mix(b.sit, up.x, down.x), y: mix(b.sit, up.y, down.y) };
      }
      case "hold": return { x: chest.x + b.turn * (D.sw + R * 0.3) + s * 2, y: chest.y + R * 0.52 };
      case "read": return { x: chest.x + b.turn * (D.sw + R * 0.2) + (near ? 0 : dir * 14), y: chest.y + R * 0.34 };
      case "wave": return { x: sh.x + dir * (R * 0.72 + Math.sin(b.clock / 3.4) * R * 0.15), y: sh.y - R * 0.58 };
      case "shrug": return { x: chest.x + (near ? -1 : 1) * dir * (D.sw + R * 0.42), y: chest.y + R * 0.3 };
      case "chin": return { x: head.x + b.turn * D.rx * 0.55, y: head.y + D.ry * 0.95 };
      case "rub": { const c = Math.sin(b.clock / 3.2) * 8 * (near ? 1 : -1); return { x: chest.x + b.turn * (D.sw * 0.55 + R * 0.24) + (near ? 0 : dir * 9), y: chest.y + R * 0.56 + c }; }
      case "scrub": return { x: g.x + Math.cos(b.clock / 4 + (near ? 0 : 2.4)) * 11 + (near ? -7 : 9) * dir, y: g.y + Math.sin(b.clock / 4 + (near ? 0 : 2.4)) * 6 };
      case "at": return { x: g.x, y: g.y };
      case "aim": { const dx = g.x - sh.x; const dy = g.y - sh.y; const d = Math.hypot(dx, dy) || 1; const r = Math.min(d, R * 0.97); return { x: sh.x + (dx / d) * r, y: sh.y + (dy / d) * r }; }
    }
  };
  const hand = (t: Body["a"], sh: Pt, near: boolean): Pt => {
    const [p0, p1] = [goal(t.from, sh, near), goal(t.to, sh, near)];
    const arc = Math.sin(Math.PI * t.p) * Math.hypot(p1.x - p0.x, p1.y - p0.y) * 0.12;
    return { x: mix(t.p, p0.x, p1.x) + dir * arc, y: mix(t.p, p0.y, p1.y) };
  };
  // the elbow hangs below the arm, whichever side the hand is on
  const arm = (sh: Pt, h: Pt) => ik(sh, h, D.ua, D.fa, (h.x - sh.x) * dir > -10 ? dir : -dir);
  const armA = arm(shA, hand(b.a, shA, true));
  const armB = arm(shB, hand(b.b, shB, false));
  const hipA: Pt = { x: hip.x - dir * D.hw * 0.42, y: hip.y };
  const hipB: Pt = { x: hip.x + dir * D.hw * 0.42, y: hip.y };
  const ankle = (h: Pt, ft: ReturnType<typeof foot>, near: boolean): Pt => {
    const w: Pt = { x: h.x + dir * ft.x * half * b.walk + (near ? -1 : 1) * 3 * (1 - b.walk) * dir, y: b.gy - D.an - ft.lift * D.shn * 0.32 * b.walk };
    const s: Pt = { x: h.x + dir * (D.th * 0.86 + (near ? 4 : 0)), y: Math.min(b.gy - D.an, h.y + D.shn + 6) };
    return { x: mix(b.sit, w.x, s.x), y: mix(b.sit, w.y, s.y) };
  };
  const lA = ik(hipA, ankle(hipA, fa, true), D.th, D.shn, -dir);
  const lB = ik(hipB, ankle(hipB, fb, false), D.th, D.shn, -dir);
  return { hip, chest, head, tilt: hl * 0.6 + dir * (0.13 * slump - b.pitch * 0.16), shA, shB, elA: armA.mid, elB: armB.mid, haA: armA.end, haB: armB.end, hipA, hipB, knA: lA.mid, knB: lB.mid, ftA: lA.end, ftB: lB.end, pitchA: fa.toe * b.walk, pitchB: fb.toe * b.walk, dir };
}

const Shoe: React.FC<{ at: Pt; dir: number; pitch: number; s: number; c: string }> = ({ at, dir, pitch, s, c }) => {
  const { A } = useScene();
  return (
    <g transform={`translate(${at.x} ${at.y}) scale(${dir * s} ${s}) rotate(${(pitch * 180) / Math.PI})`}>
      <path d="M-13 -9 C-15 0 -15 7 -14 13 L33 13 C35 4 27 -1 18 -3 C13 -5 12 -9 10 -12 Z" fill={A(c)} />
      <path d="M-15 9 L34 9 C35 12 34 14 32 14 L-13 14 C-15 14 -16 12 -15 9Z" fill={A(light(c, 0.78))} />
    </g>
  );
};
const Hand: React.FC<{ at: Pt; from: Pt; r: number; c: string }> = ({ at, from, r, c }) => {
  const a = Math.atan2(at.y - from.y, at.x - from.x);
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${(a * 180) / Math.PI})`}>
      <ellipse cx={r * 0.35} cy={0} rx={r * 1.12} ry={r * 0.92} fill={c} />
      <ellipse cx={r * 0.5} cy={-r * 0.82} rx={r * 0.62} ry={r * 0.36} fill={c} transform={`rotate(-28 ${r * 0.5} ${-r * 0.82})`} />
    </g>
  );
};

export const LOOK_DEFAULT: Record<CastKind, Required<Look>> = {
  man: { top: "rust", hair: "brown", skin: "light", wear: "beard" },
  woman: { top: "plum", hair: "dark", skin: "light", wear: "none" },
  boy: { top: "mustard", hair: "brown", skin: "light", wear: "none" },
  girl: { top: "teal", hair: "ginger", skin: "light", wear: "none" },
  robot: { top: "sky", hair: "brown", skin: "light", wear: "none" },
};

/** The parts are separate, so a held prop can be drawn between the body and the near arm. */
export const Person: React.FC<{ id: string; body: Body; look: Required<Look>; held?: React.ReactNode; heldB?: React.ReactNode }> = ({ id, body, look, held, heldB }) => {
  const { A, uid, clock } = useScene();
  const D = DIMS[body.kind];
  const J = joints(body);
  if (body.kind === "robot") return <Robot body={body} J={J} look={look} held={held} heldB={heldB} />;
  const t = body.turn;
  const { dir } = J;
  const kid = body.kind === "boy" || body.kind === "girl";
  const top = A(TOPS[look.top]);
  const topD = A(dark(TOPS[look.top], 0.2));
  const skin = A(SKINS[look.skin]);
  const skinD = A(dark(SKINS[look.skin], 0.13));
  const pantsRaw = { man: "#3E4C6D", woman: "#4B4360", boy: "#4A7096", girl: "#6A5590", robot: "#000000" }[body.kind];
  const pj = look.wear === "pajamas";
  const pantsC = pj ? light(TOPS[look.top], 0.1) : pantsRaw;
  const [pants, pantsD] = [A(pantsC), A(dark(pantsC, 0.2))];
  const shoe = look.wear === "pajamas" ? "#F3E3C3" : { man: "#7A4A32", woman: "#B4493F", boy: "#E2574C", girl: "#F2B441", robot: "#000000" }[body.kind];
  const fs = kid ? 0.86 : 1;
  const g = `${uid}-t-${id}`;
  // torso in its own frame: origin at the hip, y up to the chest
  const ang = Math.atan2(J.chest.x - J.hip.x, J.hip.y - J.chest.y);
  const h = Math.hypot(J.chest.x - J.hip.x, J.hip.y - J.chest.y);
  const [s, w] = [D.sw * (0.94 + 0.06 * (1 - Math.abs(t))), D.hw];
  const skirt = body.kind === "woman" || body.kind === "girl";
  const belly = body.kind === "man" ? 5 : kid ? 3 : 0;
  const torso = `M${-s * 0.55} ${-h - 7} C${-s * 0.95} ${-h - 3} ${-s * 1.06} ${-h + 12} ${-s * 1.02} ${-h + 34} L${-w - 3} ${12} Q0 ${20} ${w + 3} ${12} L${s * 1.0 + belly * (dir > 0 ? 1 : 0.4)} ${-h * 0.45} L${s * 1.02} ${-h + 34} C${s * 1.06} ${-h + 12} ${s * 0.95} ${-h - 3} ${s * 0.55} ${-h - 7} Q0 ${-h - 13} ${-s * 0.55} ${-h - 7}Z`;
  return (
    <g>
      <Shadow x={J.hip.x + dir * 4} y={body.gy + 2} w={D.sw * 1.75} o={0.26 * (1 - body.sit)} />
      {/* far arm and leg */}
      <Limb pts={[J.shB, J.elB]} r={[D.ar[0], D.ar[1]]} fill={topD} />
      <Limb pts={[J.elB, { x: mix(0.86, J.elB.x, J.haB.x), y: mix(0.86, J.elB.y, J.haB.y) }]} r={[D.ar[1], D.ar[2]]} fill={topD} />
      {heldB}
      <Hand at={J.haB} from={J.elB} r={D.ar[2] + 1} c={skinD} />
      <Limb pts={[J.hipB, J.knB, J.ftB]} r={D.lr} fill={pantsD} />
      <Shoe at={J.ftB} dir={dir} pitch={J.pitchB} s={fs} c={dark(shoe, 0.2)} />
      <Limb pts={[J.hipA, J.knA, J.ftA]} r={D.lr} fill={pants} />
      <Shoe at={J.ftA} dir={dir} pitch={J.pitchA} s={fs} c={shoe} />
      {/* neck */}
      <Limb pts={[{ x: J.chest.x, y: J.chest.y + 4 }, { x: J.head.x - t * 5, y: J.head.y + D.ry * 0.6 }]} r={[D.rx * 0.36, D.rx * 0.34]} fill={skinD} />
      {/* torso */}
      <defs>
        <linearGradient id={g} x1={dir > 0 ? 0 : 1} x2={dir > 0 ? 1 : 0} y1="0" y2="0.25">
          <stop offset="0" stopColor={topD} />
          <stop offset="0.42" stopColor={top} />
          <stop offset="1" stopColor={A(light(TOPS[look.top], 0.1))} />
        </linearGradient>
      </defs>
      <g transform={`translate(${J.hip.x} ${J.hip.y}) rotate(${(ang * 180) / Math.PI})`}>
        {skirt ? <path d={`M${-w - 1} -4 L${-w - 14} ${D.th * 0.62} Q0 ${D.th * 0.75} ${w + 14} ${D.th * 0.62} L${w + 1} -4Z`} fill={pants} opacity={1 - body.sit} /> : null}
        <path d={torso} fill={`url(#${g})`} />
        <path d={`M${-w - 2.5} 5 Q0 13 ${w + 2.5} 5 L${w + 3} 12 Q0 20 ${-w - 3} 12Z`} fill={topD} />
        {/* collar */}
        <path d={`M${-s * 0.42 + t * 6} ${-h - 9} Q${t * 8} ${-h + 9} ${s * 0.42 + t * 6} ${-h - 9}`} fill="none" stroke={topD} strokeWidth={kid ? 5 : 6} strokeLinecap="round" />
        {pj ? [0.14, 0.34, 0.54, 0.74].map((q) => <path key={q} d={`M${-s * 0.98} ${-h * (1 - q) - 2} Q0 ${-h * (1 - q) + 6} ${s * 0.98} ${-h * (1 - q) - 2}`} fill="none" stroke={A("#FFF6E2")} strokeWidth={5} opacity={0.75} />) : null}
        {kid && look.wear !== "apron" && !pj ? <path d={`M${-s * 1.0} ${-h * 0.52} Q0 ${-h * 0.44} ${s * 1.0} ${-h * 0.52} L${s * 0.98} ${-h * 0.34} Q0 ${-h * 0.26} ${-s * 0.98} ${-h * 0.34}Z`} fill={A(light(TOPS[look.top], 0.62))} /> : null}
        {look.wear === "apron" ? <path d={`M${-s * 0.45 + t * 8} ${-h * 0.82} L${s * 0.45 + t * 8} ${-h * 0.82} L${w + 6} ${-h * 0.3} L${w + 8} ${D.th * 0.5} L${-w - 2} ${D.th * 0.5} L${-w} ${-h * 0.3}Z`} fill={A("#F4E8D2")} /> : null}
        {look.wear === "postman" ? <path d={`M${-s * 0.8 * dir} ${-h + 2} L${w * dir} ${6}`} stroke={A("#7A4A32")} strokeWidth={9} /> : null}
      </g>
      <Head kind={body.kind} at={J.head} tilt={J.tilt} t={t} pitch={body.pitch} mood={body.mood} look={look} clock={clock} id={id} />
      {held}
      {/* near arm */}
      <Limb pts={[J.shA, J.elA]} r={[D.ar[0] + 1, D.ar[1]]} fill={blend(top, topD, 0.35)} />
      <Limb pts={[J.elA, { x: mix(0.84, J.elA.x, J.haA.x), y: mix(0.84, J.elA.y, J.haA.y) }]} r={[D.ar[1], D.ar[2]]} fill={blend(top, topD, 0.12)} />
      <Hand at={J.haA} from={J.elA} r={D.ar[2] + 1.5} c={skin} />
    </g>
  );
};

const blinkAt = (clock: number, seed: number) => {
  const u = (clock + seed * 37) % (96 + (seed % 5) * 11);
  return u < 6 ? Math.sin((Math.PI * u) / 6) : 0;
};
const seedOf = (id: string) => [...id].reduce((a, c) => a * 7 + c.charCodeAt(0), 3) % 97;

const Head: React.FC<{ kind: CastKind; at: Pt; tilt: number; t: number; pitch: number; mood: number[]; look: Required<Look>; clock: number; id: string }> = ({ kind, at, tilt, t, pitch, mood, look, clock, id }) => {
  const { A } = useScene();
  const { rx, ry } = DIMS[kind];
  const kid = kind === "boy" || kind === "girl";
  const [bh, slant, asym, curve, open, closed, , mw] = mood;
  const skin = A(SKINS[look.skin]);
  const skinD = A(dark(SKINS[look.skin], 0.13));
  const hairRaw = HAIRS[look.hair];
  const [hair, hairD, hairL] = [A(hairRaw), A(dark(hairRaw, 0.25)), A(light(hairRaw, 0.14))];
  const dir = t >= 0 ? 1 : -1;
  const fx = t * rx * 0.34;
  const ey = -pitch * 6 + (kid ? 7 : 2);
  const lid = clamp(closed + blinkAt(clock, seedOf(id)) * (closed > 0.6 ? 0 : 1), -0.3, 1);
  const gap = rx * 0.4;
  const far = 1 - Math.abs(t) * 0.24;
  // far eye sits closer to the nose
  const eye = (side: number) => ({ x: fx + side * gap * (side * t > 0 ? far : 1), w: side * t > 0 ? 0.88 : 1 });
  const er = kid ? 5.9 : 5.2;
  const ink = "#33232E";
  const drawEye = (side: number) => {
    const e = eye(side);
    const o = 1 - lid;
    return (
      <g key={`eye${side}`} transform={`translate(${e.x} ${ey})`}>
        {o > 0.28 ? (
          <>
            <ellipse rx={er * e.w} ry={er * 1.24 * Math.min(1.25, o)} fill={ink} />
            <circle cx={er * 0.32} cy={-er * 0.42 * o} r={er * 0.34} fill="#FFFFFF" />
          </>
        ) : (
          <path d={`M${-er * 1.15} 0 Q0 ${er * 0.9} ${er * 1.15} 0`} fill="none" stroke={ink} strokeWidth={3} strokeLinecap="round" />
        )}
      </g>
    );
  };
  const brow = (side: number) => {
    const e = eye(side);
    const y = ey - er * 1.24 - 8 - bh * 5 - (asym && side * dir > 0 ? asym * 7 : 0);
    const inner = -slant * 5.5 + 1;
    const outer = slant * 3.5;
    const l = er * 1.5 * e.w;
    return <path key={`brow${side}`} d={`M${e.x - side * l} ${y + inner} Q${e.x} ${y - 3} ${e.x + side * l} ${y + outer}`} fill="none" stroke={hairD} strokeWidth={kid ? 3.6 : 4.4} strokeLinecap="round" />;
  };
  const my = ey + ry * (kid ? 0.44 : 0.5);
  const mx = fx * 1.12;
  const m = rx * 0.3 * mw;
  const jaw = kid ? 0.98 : 0.9;
  const face = `M${-rx} ${-ry * 0.12} C${-rx} ${-ry * 0.78} ${-rx * 0.6} ${-ry} 0 ${-ry} C${rx * 0.6} ${-ry} ${rx} ${-ry * 0.78} ${rx} ${-ry * 0.12} C${rx} ${ry * 0.5} ${rx * 0.62 * jaw + t * 4} ${ry} ${t * 5} ${ry} C${-rx * 0.62 * jaw + t * 4} ${ry} ${-rx} ${ry * 0.5} ${-rx} ${-ry * 0.12}Z`;
  const ear = -dir * rx * (0.98 - 0.12 * Math.abs(t));
  const mouth = open > 0.12 && Math.abs(curve) < 0.25
    ? <ellipse cx={mx} cy={my + 4} rx={m * 0.95} ry={11 * open} fill="#8C2F3A" />
    : open > 0.12
    ? <path d={`M${mx - m} ${my - curve * 2} Q${mx} ${my + curve * 3} ${mx + m} ${my - curve * 2} Q${mx + m * 0.72} ${my + 15 * open + 2} ${mx} ${my + 17 * open + 2} Q${mx - m * 0.72} ${my + 15 * open + 2} ${mx - m} ${my - curve * 2}Z`} fill="#8C2F3A" />
    : <path d={`M${mx - m} ${my - curve * 3.6} Q${mx} ${my + curve * 7} ${mx + m} ${my - curve * 3.6}`} fill="none" stroke={kid ? "#8C3A3A" : "#7A3230"} strokeWidth={3.4} strokeLinecap="round" />;
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${(tilt * 180) / Math.PI})`}>
      {/* hair behind */}
      {kind === "woman" ? <path d={`M${-rx * 1.12} ${-ry * 0.2} C${-rx * 1.3} ${-ry * 1.25} ${rx * 1.3} ${-ry * 1.25} ${rx * 1.12} ${-ry * 0.2} C${rx * 1.2} ${ry * 0.6} ${rx * 1.15 - t * 8} ${ry * 1.15} ${rx * 0.8 - t * 12} ${ry * 1.28} L${-rx * 0.8 - t * 12} ${ry * 1.28} C${-rx * 1.15 - t * 8} ${ry * 1.15} ${-rx * 1.2} ${ry * 0.6} ${-rx * 1.12} ${-ry * 0.2}Z`} fill={hairD} /> : null}
      {kind === "girl" ? (
        <g transform={`translate(${-dir * rx * 0.92} ${-ry * 0.5}) rotate(${dir * (18 + Math.sin(clock / 17) * 2.5)})`}>
          <path d={`M0 0 C${-dir * 34} ${-14} ${-dir * 42} 30 ${-dir * 20} 62 C${-dir * 8} 46 ${dir * 8} 26 0 0Z`} fill={hairD} />
          <circle r={7} fill={A("#F2B441")} />
        </g>
      ) : null}
      <path d={face} fill={skin} />
      <ellipse cx={ear} cy={ey + 5} rx={8} ry={10.5} fill={skinD} />
      <ellipse cx={ear} cy={ey + 5} rx={4} ry={6} fill={skin} opacity={0.6} />
      {/* cheeks */}
      <ellipse cx={fx - gap * 1.25} cy={ey + ry * 0.33} rx={8} ry={5.4} fill="#F0785F" opacity={0.34} />
      <ellipse cx={fx + gap * 1.25 * far} cy={ey + ry * 0.33} rx={8 * far} ry={5.4} fill="#F0785F" opacity={0.34} />
      {look.wear === "beard" ? (
        <path d={`M${-rx * 1.0} ${ry * 0.02} C${-rx * 1.02} ${ry * 0.75} ${-rx * 0.5 + t * 4} ${ry * 1.16} ${t * 5} ${ry * 1.16} C${rx * 0.5 + t * 4} ${ry * 1.16} ${rx * 1.02} ${ry * 0.75} ${rx * 1.0} ${ry * 0.02} C${rx * 0.86} ${ry * 0.34} ${rx * 0.7 + t * 3} ${ry * 0.3} ${mx + m * 1.5} ${my - 9} Q${mx} ${my - 17} ${mx - m * 1.5} ${my - 9} C${-rx * 0.7 + t * 3} ${ry * 0.3} ${-rx * 0.86} ${ry * 0.34} ${-rx * 1.0} ${ry * 0.02}Z`} fill={hair} />
      ) : null}
      {look.wear === "beard" ? <ellipse cx={mx} cy={my + 1 + open * 5} rx={m * 1.22} ry={6 + open * 8} fill={skinD} /> : null}
      {mouth}
      {/* nose */}
      <path d={`M${fx * 1.25 - dir * 1} ${ey + ry * 0.1} q${dir * (kid ? 7 : 10)} ${kid ? 7 : 11} ${-dir * 2} ${kid ? 8 : 13}`} fill="none" stroke={skinD} strokeWidth={kid ? 3.6 : 4.4} strokeLinecap="round" strokeLinejoin="round" />
      {drawEye(-1)}
      {drawEye(1)}
      {brow(-1)}
      {brow(1)}
      {look.wear === "glasses" ? (
        <g fill="none" stroke={A("#3B3140")} strokeWidth={3}>
          <circle cx={eye(-1).x} cy={ey} r={12} /><circle cx={eye(1).x} cy={ey} r={12} />
          <path d={`M${eye(-1).x + 12} ${ey} L${eye(1).x - 12} ${ey}`} />
        </g>
      ) : null}
      {/* hair in front */}
      {kind === "man" ? (
        <>
          <path d={`M${-rx * 1.06} ${-ry * 0.02} C${-rx * 1.22} ${-ry * 0.9} ${-rx * 0.7} ${-ry * 1.24} ${dir * rx * 0.1} ${-ry * 1.24} C${rx * 0.75} ${-ry * 1.24} ${rx * 1.2} ${-ry * 0.9} ${rx * 1.06} ${-ry * 0.02} L${rx * 0.92} ${-ry * 0.3} C${rx * 0.86} ${-ry * 0.62} ${rx * 0.4} ${-ry * 0.64} ${dir * rx * 0.25} ${-ry * 0.6} C${-rx * 0.35} ${-ry * 0.56} ${-rx * 0.86} ${-ry * 0.68} ${-rx * 0.92} ${-ry * 0.3}Z`} fill={hair} />
          <path d={`M${dir * rx * 0.55} ${-ry * 1.12} Q${-dir * rx * 0.2} ${-ry * 1.05} ${-dir * rx * 0.62} ${-ry * 0.78}`} fill="none" stroke={hairL} strokeWidth={4} strokeLinecap="round" />
        </>
      ) : null}
      {kind === "boy" ? (
        <path d={`M${-rx * 1.05} ${-ry * 0.05} C${-rx * 1.2} ${-ry * 0.7} ${-rx * 1.0} ${-ry * 1.05} ${-rx * 0.6} ${-ry * 1.12} L${-rx * 0.5} ${-ry * 1.34} L${-rx * 0.18} ${-ry * 1.2} L${rx * 0.1} ${-ry * 1.42} L${rx * 0.32} ${-ry * 1.19} L${rx * 0.66} ${-ry * 1.28} L${rx * 0.72} ${-ry * 1.0} C${rx * 1.1} ${-ry * 0.8} ${rx * 1.14} ${-ry * 0.4} ${rx * 1.05} ${-ry * 0.05} L${rx * 0.92} ${-ry * 0.4} L${rx * 0.6 + t * 5} ${-ry * 0.74} L${rx * 0.3 + t * 5} ${-ry * 0.58} L${t * 5} ${-ry * 0.8} L${-rx * 0.34 + t * 5} ${-ry * 0.58} L${-rx * 0.64 + t * 5} ${-ry * 0.74} L${-rx * 0.92} ${-ry * 0.4}Z`} fill={hair} strokeLinejoin="round" stroke={hair} strokeWidth={4} />
      ) : null}
      {kind === "girl" || kind === "woman" ? (
        <path d={`M${-rx * 1.08} ${ry * (kind === "woman" ? 0.35 : 0.0)} C${-rx * 1.24} ${-ry * 0.9} ${-rx * 0.7} ${-ry * 1.2} 0 ${-ry * 1.2} C${rx * 0.7} ${-ry * 1.2} ${rx * 1.24} ${-ry * 0.9} ${rx * 1.08} ${ry * (kind === "woman" ? 0.35 : 0.0)} C${rx * 0.98} ${-ry * 0.3} ${rx * 0.7} ${-ry * 0.5} ${dir * rx * 0.2} ${-ry * 0.66} C${-rx * 0.4} ${-ry * 0.48} ${-rx * 0.96} ${-ry * 0.3} ${-rx * 1.08} ${ry * (kind === "woman" ? 0.35 : 0.0)}Z`} fill={hair} />
      ) : null}
      {look.wear === "cap" || look.wear === "postman" ? (
        <g>
          <path d={`M${-rx * 1.1} ${-ry * 0.42} C${-rx * 1.16} ${-ry * 1.4} ${rx * 1.16} ${-ry * 1.4} ${rx * 1.1} ${-ry * 0.42}Z`} fill={A(look.wear === "cap" ? "#D9443F" : "#2F4C8C")} />
          <path d={`M${dir * rx * 0.1} ${-ry * 0.5} L${dir * rx * 1.75} ${-ry * 0.42} Q${dir * rx * 1.75} ${-ry * 0.24} ${dir * rx * 0.9} ${-ry * 0.3} L${-dir * rx * 1.08} ${-ry * 0.36} L${-dir * rx * 1.08} ${-ry * 0.52}Z`} fill={A(look.wear === "cap" ? "#B83230" : "#22386B")} />
        </g>
      ) : null}
    </g>
  );
};

const Robot: React.FC<{ body: Body; J: Joints; look: Required<Look>; held?: React.ReactNode; heldB?: React.ReactNode }> = ({ body, J, look, held, heldB }) => {
  const { A, uid, clock } = useScene();
  const D = DIMS.robot;
  const { dir } = J;
  const t = body.turn;
  const c = TOPS[look.top];
  const [base, sh, hi] = [A(c), A(dark(c, 0.22)), A(light(c, 0.35))];
  const metal = A("#5C6680");
  const metalD = A("#454D66");
  const [bh, slant, asym, curve, open, closed] = body.mood;
  const lid = clamp(closed + blinkAt(clock, 11) * (closed > 0.6 ? 0 : 1), -0.2, 1);
  const h = J.hip.y - J.chest.y;
  const glow = "#8DF3E4";
  const fx = t * 11;
  const grip = (at: Pt, from: Pt, col: string) => {
    const a = (Math.atan2(at.y - from.y, at.x - from.x) * 180) / Math.PI;
    return <path transform={`translate(${at.x} ${at.y}) rotate(${a})`} d="M-10 -8 L2 -12 Q18 -13 17 -5 L6 -4 L6 4 L17 5 Q18 13 2 12 L-10 8Z" fill={col} />;
  };
  const ft = (p: Pt, pitch: number, col: string) => (
    <path transform={`translate(${p.x} ${p.y}) scale(${dir} 1) rotate(${(pitch * 180) / Math.PI})`} d="M-18 14 L-16 0 Q-14 -8 -4 -8 L10 -8 Q27 -6 29 14Z" fill={col} />
  );
  const ang = (Math.atan2(J.chest.x - J.hip.x, J.hip.y - J.chest.y) * 180) / Math.PI;
  const eye = (side: number) => {
    const x = fx + side * 17;
    const o = Math.max(0.12, 1 - lid);
    return (
      <g key={side}>
        <rect x={x - 6.5} y={-4 - 9 * o - (asym && side * dir > 0 ? 4 : 0)} width={13} height={18 * o} rx={6} fill={glow} />
        {Math.abs(slant) > 0.3 ? <path d={`M${x - side * 9} ${-19 - slant * 4 - bh * 2} L${x + side * 9} ${-17 + slant * 3}`} stroke={glow} strokeWidth={3.4} strokeLinecap="round" /> : null}
      </g>
    );
  };
  return (
    <g>
      <Shadow x={J.hip.x} y={body.gy + 2} w={D.sw * 1.7} />
      <Limb pts={[J.shB, J.elB, J.haB]} r={D.ar} fill={metalD} />
      {heldB}
      {grip(J.haB, J.elB, sh)}
      <Limb pts={[J.hipB, J.knB, J.ftB]} r={D.lr} fill={metalD} />
      {ft(J.ftB, J.pitchB, sh)}
      <Limb pts={[J.hipA, J.knA, J.ftA]} r={D.lr} fill={metal} />
      {ft(J.ftA, J.pitchA, base)}
      <Limb pts={[{ x: J.chest.x, y: J.chest.y }, { x: J.head.x, y: J.head.y + 30 }]} r={[14, 12]} fill={metalD} />
      <defs>
        <linearGradient id={`${uid}-robo`} x1={dir > 0 ? 0 : 1} x2={dir > 0 ? 1 : 0}>
          <stop offset="0" stopColor={sh} /><stop offset="0.45" stopColor={base} /><stop offset="1" stopColor={hi} />
        </linearGradient>
      </defs>
      <g transform={`translate(${J.hip.x} ${J.hip.y}) rotate(${ang})`}>
        <rect x={-D.sw} y={-h - 6} width={D.sw * 2} height={h + 24} rx={24} fill={`url(#${uid}-robo)`} />
        <rect x={-24 + t * 9} y={-h + 26} width={48} height={34} rx={8} fill={A("#F6F3EA")} />
        <circle cx={-10 + t * 9} cy={-h + 43} r={5} fill="#F2A33C" />
        <circle cx={8 + t * 9} cy={-h + 43} r={5} fill={Math.floor(clock / 14) % 2 ? "#6BD69A" : A("#A9D9BC")} />
        {look.wear === "postman" ? <path d={`M${-D.sw * 0.7 * dir} ${-h - 4} L${D.sw * 0.95 * dir} 2`} stroke={A("#8A5234")} strokeWidth={10} /> : null}
      </g>
      {look.wear === "postman" ? (
        <g transform={`translate(${J.hip.x - dir * 50} ${J.hip.y - 22})`}>
          <rect x={-31} y={-6} width={62} height={52} rx={9} fill={A("#A5663F")} />
          <path d="M-31 0 Q-31 -8 -22 -8 L22 -8 Q31 -8 31 0 L31 14 Q0 30 -31 14Z" fill={A("#8A5234")} />
          <rect x={-6} y={14} width={12} height={12} rx={3} fill={A("#F0C25A")} />
        </g>
      ) : null}
      <g transform={`translate(${J.head.x} ${J.head.y}) rotate(${(J.tilt * 180) / Math.PI})`}>
        {look.wear !== "postman" ? <><path d="M0 -36 L0 -54" stroke={metal} strokeWidth={5} /><circle cy={-57} r={7.5} fill={A("#F2A33C")} /></> : null}
        <rect x={-dir * 54 - 7} y={-12} width={14} height={26} rx={6} fill={metal} />
        <rect x={-D.rx} y={-D.ry} width={D.rx * 2} height={D.ry * 2} rx={25} fill={`url(#${uid}-robo)`} />
        <rect x={-37 + t * 7} y={-26} width={74} height={51} rx={17} fill="#28304E" />
        {eye(-1)}{eye(1)}
        {open > 0.2
          ? <ellipse cx={fx} cy={14} rx={8} ry={6 * open + 1} fill={glow} />
          : <path d={`M${fx - 9} ${14 - curve * 2} Q${fx} ${14 + curve * 7} ${fx + 9} ${14 - curve * 2}`} fill="none" stroke={glow} strokeWidth={3.4} strokeLinecap="round" />}
        {look.wear === "postman" || look.wear === "cap" ? (
          <g>
            <path d="M-50 -27 C-56 -66 56 -66 50 -27Z" fill={A("#2F4C8C")} />
            <path d={`M${-dir * 50} -36 L${dir * 48} -34 Q${dir * 78} -30 ${dir * 76} -20 L${dir * 40} -24 L${-dir * 50} -26Z`} fill={A("#22386B")} />
            <rect x={t * 14 - 10} y={-52} width={20} height={13} rx={3} fill={A("#F0C25A")} />
          </g>
        ) : null}
      </g>
      {held}
      <Limb pts={[J.shA, J.elA, J.haA]} r={D.ar} fill={metal} />
      <circle cx={J.shA.x} cy={J.shA.y} r={15} fill={sh} />
      {grip(J.haA, J.elA, base)}
    </g>
  );
};
