/**
 * stage-kit/plan: the spec becomes tracks. Runs the acts in time order through a small simulation (who is where, who
 * holds what, what is within reach) and writes keyframes; sampling a frame needs only the plan. Pure: node and browser.
 */
import { Fitter, emWidth, type Fit } from "../scene-kit";
import { mix } from "../../../components/effects/motion/grammar";
import { MOODS, type MoodName } from "../bright-theme";
import {
  BACK, CAPTION_Y, FLOOR_X, FPS, FRONT, H, W, WALL_X, WALL_Y, clamp, num, prog, smooth, step,
  type Box, type EaseName, type Key, type Pt, type Step,
} from "./util";
import { CAST_KINDS, DIMS, HAIRS, LOOK_DEFAULT, MOODS_LIST, MOODV, SKINS, TOPS, WEARS, heightOf, joints, reachOf, strideOf, type Body, type CastKind, type HandGoal, type Look, type Mood } from "./people";
import { CAST_ACTS, COMMON, PROPS, VIEWS, WORLD_ACTS, type Arg, type CastAct, type Verb, type View } from "./vocab";
import { fitSize, viewTextSize, type PState } from "./screens";
import { SETS, type SetName } from "./sets";

/* ── spec ── */
export type StageAct = { on?: string; t?: number; who?: string; act: string; until?: string | number; [arg: string]: unknown };
export type StageSpec = {
  id: string; episode: string; product: { name: string; gloss: string }; set: string; mood: string; time?: string;
  cast: { id: string; kind: string; at?: string; look?: Look; mood?: string; face?: string }[];
  props: { id: string; kind: string; at: string; state?: Record<string, unknown>; hidden?: boolean }[];
  beats: { beat: string; time?: string; caption?: string; do: StageAct[] }[];
};
export type StageVo = { timeline: { beat: string; start_f: number; end_f: number; text?: string }[]; durationInFrames: number };

/* ── plan ── */
type Loc = { t: "at"; x: number; y: number; on?: string; hung?: boolean } | { t: "hand"; who: string; h: "a" | "b" };
type HandKey = { f: number; d: number; g: HandGoal };
type ActorTr = { x: Key[]; turn: Key[]; pitch: Key[]; lean: Key[]; sit: Key[]; seatY: Step<number>[]; here: Step<boolean>[]; mood: { f: number; d: number; v: Mood }[]; a: HandKey[]; b: HandKey[]; wear: Step<string>[] };
type PropTr = { loc: Step<Loc>[]; n: Record<string, Key[]>; s: Record<string, Step<any>[]> };
export type Bubble = { who: string; from: number; to: number; text?: Fit; icon?: string; side: number };
type Epoch = { from: number; roll: number; actors: Record<string, ActorTr>; props: Record<string, PropTr>; min: Key[]; kept: string[] };
type CamKey = { f: number; d: number; to: string[] | null };
export type BeatWin = { beat: string; from: number; to: number };
export type StagePlan = {
  problems: string[]; mood: MoodName; set: SetName; episode: Fit; name: Fit; gloss: Fit; titleTo: number;
  cast: { id: string; kind: CastKind; look: Required<Look> }[]; props: { id: string; kind: string }[];
  epochs: Epoch[]; cam: CamKey[]; bubbles: Bubble[]; captions: { from: number; to: number; fit: Fit }[]; beats: BeatWin[]; frames: number;
};

/** Which epoch draws frame f, and which of its frames: while the world rewinds, the last epoch plays backwards. */
function when(plan: Pick<StagePlan, "epochs">, f: number) {
  let i = 0;
  while (i + 1 < plan.epochs.length && plan.epochs[i + 1].from <= f) i++;
  const e = plan.epochs[i];
  if (i && f < e.from + e.roll) {
    const p = plan.epochs[i - 1];
    return { e: p, f: mix(smooth((f - e.from) / e.roll), e.from, p.from + p.roll), kept: e.kept, keptAt: e.from, rolling: true };
  }
  return { e, f, kept: [] as string[], keptAt: f, rolling: false };
}
export const isRolling = (plan: StagePlan, f: number) => when(plan, f).rolling;
export const minuteAt = (plan: Pick<StagePlan, "epochs">, f: number) => { const w = when(plan, f); return num(w.e.min, w.f); };

const handAt = (keys: HandKey[], f: number) => {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].f <= f) i++;
  return { from: i ? keys[i - 1].g : keys[0].g, to: keys[i].g, p: i ? prog(keys[i], f) : 1 };
};
function bodyOf(kind: CastKind, t: ActorTr, f: number, clock: number): Body {
  let i = 0;
  while (i + 1 < t.x.length && t.x[i + 1].f <= f) i++;
  const k = t.x[i];
  const x = num(t.x, f);
  const stride = strideOf(kind);
  let [phase, walk] = [0, 0];
  if (i && k.e === "walk") {
    const x0 = num(t.x, k.f, i);
    const [done, left] = [Math.abs(x - x0), Math.abs(k.v - x)];
    phase = done / stride;
    walk = Math.min(1, done / (stride * 0.2), left / (stride * 0.2));
  }
  let m = 0;
  while (m + 1 < t.mood.length && t.mood[m + 1].f <= f) m++;
  const mv = MOODV[t.mood[m].v];
  const mood = m ? mv.map((v, j) => mix(prog(t.mood[m], f), MOODV[t.mood[m - 1].v][j], v)) : mv;
  return { kind, x, gy: FRONT, turn: num(t.turn, f), pitch: num(t.pitch, f), lean: num(t.lean, f), sit: num(t.sit, f), seatY: step(t.seatY, f).v, phase, walk, mood, clock, a: handAt(t.a, f), b: handAt(t.b, f) };
}
export function actorAt(plan: Pick<StagePlan, "epochs" | "cast">, id: string, f: number): { body: Body; here: boolean; wear: string } {
  const w = when(plan, f);
  const t = w.e.actors[id];
  const c = plan.cast.find((x) => x.id === id)!;
  return { body: bodyOf(c.kind, t, w.f, f), here: step(t.here, w.f).v, wear: step(t.wear, w.f).v };
}
/** How a held prop hangs from the hand: its origin (bottom centre) relative to the palm. */
const GRIP: Record<string, Pt> = { phone: { x: 17, y: 34 }, tablet: { x: 54, y: 26 }, book: { x: 80, y: 30 }, box: { x: 26, y: 40 }, bag: { x: 0, y: 92 }, towel: { x: 0, y: 48 }, letter: { x: 34, y: 22 }, ticket: { x: 50, y: 26 }, parcel: { x: 20, y: 26 }, pump: { x: 6, y: 22 }, mug: { x: 6, y: 16 }, film: { x: 0, y: 30 }, key: { x: 0, y: 6 } };
export function propAt(plan: Pick<StagePlan, "epochs" | "cast" | "props">, id: string, f: number): { x: number; y: number; loc: Loc; st: Omit<PState, "scale">; vis: number } {
  const w = when(plan, f);
  const at = w.kept.includes(id) ? w.keptAt : w.f;
  const t = w.e.props[id];
  const kind = plan.props.find((p) => p.id === id)!.kind;
  const l = step(t.loc, at);
  const pos = (loc: Loc): Pt => {
    if (loc.t === "at") return loc;
    const { body } = actorAt(plan, loc.who, f);
    const J = joints(body);
    const h = loc.h === "a" ? J.haA : J.haB;
    const g = GRIP[kind] ?? { x: 0, y: 20 };
    return { x: h.x + J.dir * g.x, y: h.y + g.y };
  };
  let p = pos(l.v);
  if (l.prev && l.since < 7) { const q = pos(l.prev); const u = smooth(l.since / 7); p = { x: mix(u, q.x, p.x), y: mix(u, q.y, p.y) }; }
  const n: Record<string, number> = {};
  for (const k in t.n) n[k] = num(t.n[k], at);
  const s: PState["s"] = {};
  for (const k in t.s) s[k] = step(t.s[k], at);
  // where a letter that steps out of line has to land, seen from the head of the line
  if (kind === "queue" && s.asideTo?.v) { const q = propAt(plan, String(s.asideTo.v), f); n.dx = q.x - p.x; n.dy = q.y - 58 - p.y; }
  const sh = s.shake;
  if (sh?.v && sh.since < sh.v) p = { x: p.x + Math.sin(sh.since * 1.9) * 7 * (1 - sh.since / sh.v), y: p.y };
  return { ...p, loc: l.v, st: { n, s, hung: l.v.t === "at" && !!l.v.hung }, vis: n.vis };
}

/* ── the camera ── */
export type Cam = { x: number; y: number; z: number };
export function boxOf(plan: Pick<StagePlan, "epochs" | "cast" | "props">, id: string, f: number): Box {
  const p = plan.props.find((q) => q.id === id);
  if (p) {
    const d = PROPS[p.kind];
    const at = propAt(plan, id, f);
    const b = d.focus ?? { x: -d.hw, y: -d.h, w: d.hw * 2, h: d.h };
    if (p.kind === "queue") return { x: at.x - 45 - 72 * Math.max(1, Math.min(5, at.st.n.n - at.st.n.out - at.st.n.aside - 1)), y: at.y - 110, w: 90 + 72 * Math.max(1, Math.min(5, at.st.n.n - at.st.n.out - at.st.n.aside - 1)), h: 116 };
    return { x: at.x + b.x, y: at.y + b.y, w: b.w, h: b.h };
  }
  const { body } = actorAt(plan, id, f);
  const D = DIMS[body.kind];
  const J = joints(body);
  const top = J.head.y - D.ry - 16;
  return { x: J.chest.x - 95, y: top, w: 190, h: J.hip.y - top + 24 };
}
function frameOf(plan: Pick<StagePlan, "epochs" | "cast" | "props">, to: string[] | null, f: number): Cam {
  if (!to) return { x: W / 2, y: H / 2, z: 1 };
  const bs = to.map((id) => boxOf(plan, id, f));
  const x0 = Math.min(...bs.map((b) => b.x));
  const y0 = Math.min(...bs.map((b) => b.y));
  const [w, h] = [Math.max(...bs.map((b) => b.x + b.w)) - x0, Math.max(...bs.map((b) => b.y + b.h)) - y0];
  const kinds = to.map((id) => plan.props.find((p) => p.id === id)?.kind);
  const max = to.length > 1 ? 2.4 : !kinds[0] ? 2 : kinds[0] === "tv" ? 2.7 : 4.6;
  const z = clamp(Math.min((W * 0.82) / w, (CAPTION_Y * (kinds.every(Boolean) ? 0.72 : 0.86)) / h), 1, max);
  return { x: x0 + w / 2, y: y0 + h / 2 + (H - CAPTION_Y) / 2 / z, z };
}
const held = (c: Cam): Cam => ({ z: c.z, x: clamp(c.x, W / 2 / c.z, W - W / 2 / c.z), y: clamp(c.y, H / 2 / c.z, H - H / 2 / c.z) });
export function camAt(plan: Pick<StagePlan, "epochs" | "cast" | "props" | "cam">, f: number): Cam {
  let i = 0;
  while (i + 1 < plan.cam.length && plan.cam[i + 1].f <= f) i++;
  const k = plan.cam[i];
  // a hold keeps creeping in, so the picture never dies
  const k0 = (c: Cam) => c.z < 1.01;
  const creep = (c: Cam, since: number): Cam => ({ ...c, z: c.z * (1 + (k0(c) ? 0.012 : 0.035) * smooth(since / 210)) });
  const to = held(creep(frameOf(plan, k.to, f), f - k.f));
  if (!i) return to;
  const p = prog({ f: k.f, d: k.d, e: "io" }, f);
  if (p >= 1) return to;
  const b = plan.cam[i - 1];
  const from = held(creep(frameOf(plan, b.to, f), f - b.f));
  const z = Math.exp(mix(p, Math.log(from.z), Math.log(to.z)));
  // the point moves so that the zoom seems to pull it straight
  const q = Math.abs(to.z - from.z) < 0.02 ? p : (1 / from.z - 1 / z) / (1 / from.z - 1 / to.z);
  return held({ z, x: mix(q, from.x, to.x), y: mix(q, from.y, to.y) });
}
export const toScreen = (c: Cam, p: Pt): Pt => ({ x: (p.x - c.x) * c.z + W / 2, y: (p.y - c.y) * c.z + H / 2 });

/* ── the planner ── */
const OUT_L = -110;
const OUT_R = W + 110;
const sec = (f: number) => (f / FPS).toFixed(1);
const clockMin = (s: unknown) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s ?? "")); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null; };
const list = (o: Iterable<string>) => [...o].join(", ");
/** A view as it is stored, and the size of its smallest words. */
const said = (kind: string, v: any) => { const view: View = typeof v === "string" ? { type: v } : v; return { v: view, size: viewTextSize(kind, view) }; };
/** Words as the narration has them: lower case, no punctuation. */
const norm = (s: string) => s.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, " ").trim();

/** Acts that change nothing one can see happen to an object or a person. */
const QUIET = new Set(["look", "say", "think", "glow", "shake", "cam", "time"]);
export const MAX_STILL_S = 4;
export const MAX_WORDS = 8;
const TITLE_S = 3;

export function planStage(spec: StageSpec, vo: StageVo): StagePlan {
  const fit = new Fitter();
  const problems = fit.problems;
  const bad = (at: string, msg: string) => problems.push(`${at}: ${msg}`);
  const S = (spec && typeof spec === "object" ? spec : {}) as StageSpec;
  const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? v.filter((x) => x && typeof x === "object") : []) as T[];
  const mood = (MOODS as any)[S.mood] ? (S.mood as MoodName) : (bad("mood", `use one of ${list(Object.keys(MOODS))}`), "sand" as MoodName);
  const set = (SETS as any)[S.set] ? (S.set as SetName) : (bad("set", `use one of ${list(Object.keys(SETS))}`), "livingroom" as SetName);
  const unknown = (at: string, o: object, known: string[]) => { for (const k of Object.keys(o)) if (!known.includes(k)) bad(`${at}.${k}`, `unknown field, use only ${known.join(", ")}`); };
  unknown("stage", S, ["id", "episode", "product", "set", "mood", "time", "cast", "props", "beats"]);
  if (!S.episode || String(S.episode).length > 34) bad("episode", "needs a title of at most 34 characters");
  if (!S.product?.name || !S.product?.gloss) bad("product", 'needs "name" and "gloss"');
  const open = clockMin(S.time ?? "12:00") ?? (bad("time", 'write the hour as "19:00"'), 720);

  const frames = vo.durationInFrames;
  const beats: BeatWin[] = vo.timeline.map((b, i) => ({ beat: b.beat, from: b.start_f, to: vo.timeline[i + 1]?.start_f ?? frames }));

  /* cast and props */
  const plan: StagePlan = {
    problems, mood, set, beats, frames, titleTo: Math.round(TITLE_S * FPS), cast: [], props: [], epochs: [], cam: [{ f: 0, d: 0, to: null }], bubbles: [], captions: [],
    episode: fit.text("episode", S.episode, { w: 580, h: 48, max: 36, min: 28, weight: 800, maxLines: 1 }),
    name: fit.text("product.name", S.product?.name, { w: 260, h: 34, max: 24, min: 22, weight: 800 }),
    gloss: fit.text("product.gloss", S.product?.gloss, { w: 560, h: 28, max: 21, min: 20, weight: 600, maxLines: 1 }),
  };
  const ids = new Set<string>(["wide", "left", "right", "none", ...Object.keys(FLOOR_X), ...Object.keys(WALL_X)]);
  const claim = (at: string, id: unknown) => {
    if (typeof id !== "string" || !/^[a-z][a-z0-9]*$/i.test(id)) return bad(at, "needs an id of letters and digits"), false;
    if (ids.has(id)) return bad(at, `the id "${id}" is taken, use another one`), false;
    ids.add(id);
    return true;
  };
  const castIn = arr<StageSpec["cast"][0]>(S.cast).filter((c, i) => {
    unknown(`cast[${i}]`, c, ["id", "kind", "at", "look", "mood", "face"]);
    if (!claim(`cast[${i}].id`, c.id)) return false;
    if (!CAST_KINDS.includes(c.kind as CastKind)) return bad(`cast ${c.id}.kind`, `use one of ${list(CAST_KINDS)}`), false;
    const L: Record<string, string[]> = { top: Object.keys(TOPS), hair: Object.keys(HAIRS), skin: Object.keys(SKINS), wear: [...WEARS] };
    for (const [k, v] of Object.entries(c.look ?? {})) if (!L[k]?.includes(String(v))) bad(`cast ${c.id}.look.${k}`, L[k] ? `use one of ${list(L[k])}` : `unknown, use ${list(Object.keys(L))}`);
    if (c.mood && !MOODS_LIST.includes(c.mood as Mood)) bad(`cast ${c.id}.mood`, `use one of ${list(MOODS_LIST)}`);
    const okLook = Object.fromEntries(Object.entries(c.look ?? {}).filter(([k, v]) => L[k]?.includes(String(v))));
    plan.cast.push({ id: c.id, kind: c.kind as CastKind, look: { ...LOOK_DEFAULT[c.kind as CastKind], ...okLook } });
    return true;
  });
  if (!plan.cast.length) bad("cast", "nobody is on the stage, an episode needs at least one person");
  if (plan.cast.length > 4) bad("cast", "at most 4 people");
  const propIn = arr<StageSpec["props"][0]>(S.props).filter((p, i) => {
    unknown(`props[${i}]`, p, ["id", "kind", "at", "state", "hidden"]);
    if (!claim(`props[${i}].id`, p.id)) return false;
    if (!PROPS[p.kind]) return bad(`props ${p.id}.kind`, `there is no "${p.kind}", use one of ${list(Object.keys(PROPS))}`), false;
    plan.props.push({ id: p.id, kind: p.kind });
    return true;
  });
  const castKind = (id: string) => plan.cast.find((c) => c.id === id)?.kind;
  const defOf = (id: string) => PROPS[plan.props.find((p) => p.id === id)?.kind ?? ""];
  const kindOf = (id: string) => plan.props.find((p) => p.id === id)!.kind;

  /* argument checking */
  const viewOk = (at: string, v: any): View | null => {
    if (typeof v === "string") v = { type: v };
    const d: (typeof VIEWS)[string] | undefined = v ? VIEWS[v.type] : undefined;
    if (!d) return bad(`${at}.view`, `needs {"type": …} with one of ${list(Object.keys(VIEWS))}`), null;
    for (const k of Object.keys(v)) if (k !== "type" && !d.args[k]) bad(`${at}.view.${k}`, `"${v.type}" has no such field, use ${list(Object.keys(d.args)) || "none"}`);
    for (const [k, r] of Object.entries(d.args)) {
      const x = v[k];
      if (x === undefined) { if (r.req) bad(`${at}.view.${k}`, `"${v.type}" needs it`); continue; }
      if (r.n) {
        if (!Array.isArray(x) || !x.length || x.length > r.n) { bad(`${at}.view.${k}`, `needs a list of 1 to ${r.n} texts`); v = { ...v, [k]: Array.isArray(x) ? x.slice(0, r.n) : [] }; }
        (Array.isArray(x) ? x : []).forEach((s, i) => String(s).length > r.max && bad(`${at}.view.${k}[${i}]`, `"${s}" is too long, at most ${r.max} characters`));
      } else if (String(x).length > r.max) bad(`${at}.view.${k}`, `"${x}" is too long, at most ${r.max} characters`);
    }
    return v;
  };
  const argOk = (at: string, k: string, a: Arg, v: any): boolean => {
    if (v === undefined) return a.req ? (bad(`${at}.${k}`, "is missing"), false) : true;
    switch (a.t) {
      case "num": return typeof v === "number" && v >= a.min && v <= a.max ? true : (bad(`${at}.${k}`, `needs a number from ${a.min} to ${a.max}`), false);
      case "text": return String(v).length <= a.max && String(v).trim() ? true : (bad(`${at}.${k}`, `"${v}" must have 1 to ${a.max} characters`), false);
      case "one": return a.of.includes(v) ? true : (bad(`${at}.${k}`, `use one of ${list(a.of)}`), false);
      case "time": return clockMin(v) !== null ? true : (bad(`${at}.${k}`, 'write the hour as "19:00"'), false);
      case "view": return !!viewOk(at, v);
      case "ref": {
        const ok = a.of.some((o) => o === "cast" ? !!castKind(v) : o === "prop" ? !!defOf(v) : o === "floor" ? v in FLOOR_X : o === "side" ? v === "left" || v === "right" : o === "surface" ? !!(defOf(v)?.top || defOf(v)?.takes) : o === "seat" ? !!defOf(v)?.seat : v === "none");
        const name: Record<string, string> = { cast: "a cast id", prop: "a prop id", floor: "f1..f5", side: '"left" or "right"', surface: "a tv, desk, table, box, bag, shelf, mailbox or door", seat: "a sofa or chair", none: '"none"' };
        return ok || (bad(`${at}.${k}`, `"${v}" is not possible here, use ${a.of.map((o) => name[o]).join(" or ")}`), false);
      }
    }
  };

  /* opening state */
  let E: Epoch;
  const cur = { epochs: plan.epochs, cast: plan.cast, props: plan.props, cam: plan.cam };
  const bodyNow = (id: string, f: number) => bodyOf(castKind(id)!, E.actors[id], f, 0);
  const busy: Record<string, number> = {};
  const lastTime = { f: 0 };
  const T0 = (v: number): Key[] => [{ f: -1, d: 0, v }];
  const holds = (who: string, f: number, h?: "a" | "b") => plan.props.filter((p) => { const l = step(E.props[p.id].loc, f).v; return l.t === "hand" && l.who === who && (!h || l.h === h) && num(E.props[p.id].n.vis, f) > 0; }).map((p) => p.id);
  const isHere = (id: string, f: number) => !!E.actors[id] && step(E.actors[id].here, f).v;
  const visible = (id: string, f: number) => num(E.props[id].n.vis, f) > 0.5;

  /** A free place on a surface for a thing of half width hw; null = full. */
  const slotOn = (on: string, id: string, f: number, near?: number): number | null => {
    const top = defOf(on).top!;
    const base = (step(E.props[on].loc, f).v as any).x as number;
    const hw = defOf(id).hw;
    const taken = plan.props.filter((p) => { const l = E.props[p.id] && step(E.props[p.id].loc, f).v; return p.id !== id && l && l.t === "at" && l.on === on; }).map((p) => ({ x: (step(E.props[p.id].loc, f).v as any).x as number, hw: defOf(p.id).hw }));
    const room = Math.max(0, top.hw - hw + 12);
    const c: number[] = [];
    for (let i = 0; i <= 12; i++) c.push(base - room + (room * 2 * i) / 12);
    const want = near ?? base;
    return c.filter((x) => taken.every((t) => Math.abs(t.x - x) >= t.hw + hw - 14)).sort((p, q) => Math.abs(p - want) - Math.abs(q - want))[0] ?? null;
  };
  /** Where somebody who comes to `ref` stops. */
  const spot = (who: string, ref: string, from: number, f: number): number | null => {
    if (ref in FLOOR_X) return FLOOR_X[ref];
    if (castKind(ref)) {
      const x = bodyNow(ref, f).x;
      const gap = Math.min(190, (reachOf(castKind(who)!) + reachOf(castKind(ref)!)) * 0.86);
      return from <= x ? x - gap : x + gap;
    }
    const l = step(E.props[ref].loc, f).v;
    if (l.t === "hand") return l.who === who ? null : spot(who, l.who, from, f);
    const seat = defOf(ref).seat;
    if (seat) {
      const taken = plan.cast.filter((c) => c.id !== who && isHere(c.id, f)).map((c) => bodyNow(c.id, f).x);
      return seat.slots.map((s) => l.x + s).filter((x) => taken.every((t) => Math.abs(t - x) > 70)).sort((a, b) => Math.abs(a - from) - Math.abs(b - from))[0] ?? l.x;
    }
    const base = l.on ?? ref;
    const d = defOf(base);
    const bx = (step(E.props[base].loc, f).v as any).x as number;
    const off = l.hung ? 74 : d.stand ?? d.hw + (heightOf(castKind(who)!) > 300 ? 46 : 38);
    const free = (x: number) => x > 50 && x < W - 50 && plan.props.every((p) => { const q = E.props[p.id] && step(E.props[p.id].loc, f).v; return p.id === base || !q || q.t !== "at" || q.on || q.hung || defOf(p.id).seat || !visible(p.id, f) || Math.abs(q.x - x) > defOf(p.id).hw + 24; }) && plan.cast.every((c) => c.id === who || !isHere(c.id, f) || Math.abs(num(E.actors[c.id].x, f + 1) - x) > 92);
    // a thing at one end of a desk is reached from that end, whichever way the actor comes
    const near = l.on && Math.abs(l.x - bx) > 30 ? l.x : from;
    const sides = near <= bx ? [bx - off, bx + off] : [bx + off, bx - off];
    return sides.find(free) ?? sides.find((x) => x > 50 && x < W - 50) ?? sides[0];
  };

  function opening(from: number, roll: number, keep: string[]): Epoch {
    const prev = E;
    const e: Epoch = { from, roll, actors: {}, props: {}, min: T0(open), kept: keep };
    E = e;
    for (const p of propIn) {
      const d = PROPS[p.kind];
      const at = `props ${p.id}`;
      const first = !prev;
      if (keep.includes(p.id) && prev) {
        const o = propAt(cur, p.id, from);
        const tr: PropTr = { loc: [{ f: -1, v: o.loc.t === "at" ? o.loc : { t: "at", x: o.x, y: o.y } }], n: {}, s: {} };
        for (const k in o.st.n) tr.n[k] = T0(o.st.n[k]);
        for (const k in o.st.s) if (!["target", "shake", "glow"].includes(k)) tr.s[k] = [{ f: -1, v: o.st.s[k]!.v }];
        e.props[p.id] = tr;
        continue;
      }
      let loc: Loc = { t: "at", x: FLOOR_X.f3, y: BACK };
      const a = String(p.at ?? "");
      const m = /^(hand|on):(.+)$/.exec(a);
      const need = (w: string) => d.where.includes(w as any) || (first && bad(`${at}.at`, `a ${p.kind} cannot be ${{ floor: "on the floor", wall: "on a wall", hand: "in a hand", top: "on something" }[w]}, use ${d.where.map((q) => ({ floor: "f1..f5", wall: "w1..w3", hand: "hand:<cast id>", top: "on:<desk, table or tv>" }[q])).join(" or ")}`));
      if (a in FLOOR_X) { need("floor"); loc = { t: "at", x: FLOOR_X[a], y: p.kind === "queue" ? FRONT : BACK }; if (first && p.kind === "queue" && a === "f1") bad(`${at}.at`, "the line grows to the left and would stand outside the picture, use f2..f5"); if (first && d.tall && !SETS[set].tall.includes(a)) bad(`${at}.at`, `a ${p.kind} is tall and would hide ${SETS[set].has.split(",")[0]} of the ${set}, use ${SETS[set].tall.join(", ")}`); }
      else if (a in WALL_X) { need("wall"); loc = { t: "at", x: WALL_X[a], y: WALL_Y + d.h / 2, hung: true }; }
      else if (m && m[1] === "hand" && castKind(m[2])) { need("hand"); loc = { t: "hand", who: m[2], h: holds0(e, m[2]) ? "b" : "a" }; }
      else if (m && m[1] === "on" && defOf(m[2])?.top && e.props[m[2]]) {
        need("top");
        // the things that open the scene here share the width, in the order they are listed
        const mates = propIn.filter((q) => q.at === p.at && PROPS[q.kind].where.includes("top"));
        const wide = mates.map((q) => PROPS[q.kind].hw * 2 - 10);
        const sum = wide.reduce((s, v) => s + v, 0);
        const k = mates.indexOf(p);
        const bx = (step(e.props[m[2]].loc, -1).v as any).x as number;
        const x = sum <= defOf(m[2]).top!.hw * 2 + 24 ? bx - sum / 2 + wide.slice(0, k).reduce((s, v) => s + v, 0) + wide[k] / 2 : null;
        if (x === null && first) bad(`${at}.at`, `there is no room left on ${m[2]}`);
        const b = step(e.props[m[2]].loc, -1).v as any;
        loc = { t: "at", x: x ?? b.x, y: b.y - defOf(m[2]).top!.y, on: m[2] };
      } else if (first) bad(`${at}.at`, m ? `"${m[2]}" must be a ${m[1] === "hand" ? "cast id" : "tv, desk or table that stands earlier in props"}` : 'needs f1..f5, w1..w3, "hand:<cast id>" or "on:<prop id>"');
      const tr: PropTr = { loc: [{ f: -1, v: loc }], n: { vis: T0(p.hidden ? 0 : 1) }, s: { shake: [{ f: -1, v: 0 }], glow: [{ f: -1, v: 0 }] } };
      for (const [k, v] of Object.entries(d.nums ?? {})) tr.n[k] = T0(v);
      for (const [k, v] of Object.entries(p.state ?? {})) {
        const arg = d.state?.[k];
        if (!arg) { if (first) bad(`${at}.state.${k}`, `a ${p.kind} has no such state, use ${list(Object.keys(d.state ?? {})) || "none"}`); continue; }
        if (first ? !argOk(`${at}.state`, k, arg, v) : false) continue;
        if (k === "view") tr.s.view = [{ f: -1, v: typeof v === "string" ? { type: v } : v }];
        else if (k === "timer") { tr.s.ring = [{ f: -1, v: { value: v, unit: "min" } }]; tr.n.live = T0(v as number); }
        else if (d.nums && k in d.nums) tr.n[k] = T0(v as number);
        else tr.s[k] = [{ f: -1, v }];
      }
      if (p.kind === "ticket") {
        const st = (p.state ?? {}) as any;
        const n = Number(st.value);
        const v = st.value === undefined ? "" : Number.isFinite(n) && String(st.value).trim() ? n : st.value;
        tr.s.face = [{ f: -1, v: { value: v, unit: st.unit ?? "min" } }];
        if (typeof v === "number") tr.n.live = T0(v);
      }
      e.props[p.id] = tr;
    }
    for (const c of castIn) {
      const kind = c.kind as CastKind;
      const a = String(c.at ?? "off");
      let [x, sit, seatY, here] = [OUT_L, 0, BACK - 88, true];
      e.actors[c.id] = { x: T0(x), turn: T0(0.75), pitch: T0(0), lean: T0(0), sit: T0(0), seatY: [{ f: -1, v: seatY }], here: [{ f: -1, v: false }], mood: [{ f: -1, d: 0, v: (MOODS_LIST.includes(c.mood as Mood) ? c.mood : "neutral") as Mood }], a: [{ f: -1, d: 0, g: { k: "rest" } }], b: [{ f: -1, d: 0, g: { k: "rest" } }], wear: [{ f: -1, v: plan.cast.find((q) => q.id === c.id)!.look.wear }] };
      if (a in FLOOR_X) x = FLOOR_X[a];
      else if (defOf(a)?.seat) { x = spot(c.id, a, FLOOR_X.f3, -1)!; sit = 1; }
      else if (defOf(a)) x = spot(c.id, a, 0, -1) ?? 640;
      else { here = false; if (a !== "off" && !prev) bad(`cast ${c.id}.at`, `needs f1..f5, a prop id to stand beside (or sit on), or "off"`); }
      const facing = c.face === "left" ? -1 : c.face === "right" ? 1 : defOf(a) && !defOf(a).seat ? Math.sign((step(e.props[a].loc, -1).v as any).x - x) || 1 : x > 640 ? -1 : 1;
      const t = e.actors[c.id];
      t.x = T0(x); t.sit = T0(sit); t.here = [{ f: -1, v: here }]; t.turn = T0(0.75 * facing);
      const own = plan.props.filter((p) => { const l = step(e.props[p.id].loc, -1).v; return l.t === "hand" && l.who === c.id; });
      if (own[0]) t.a = [{ f: -1, d: 0, g: { k: "hold" } }];
      if (own[1]) t.b = [{ f: -1, d: 0, g: { k: "hold" } }];
      if (own.length > 2 && !prev) bad(`cast ${c.id}`, "has two hands, it cannot hold three things");
      if (own.length && !here && !prev) t.here = [{ f: -1, v: false }];
      void kind;
      busy[c.id] = 0;
    }
    return e;
  }
  function holds0(e: Epoch, who: string) { return Object.values(e.props).some((p) => { const l = p.loc[0].v; return l.t === "hand" && l.who === who && l.h === "a"; }); }
  E = undefined as any;
  plan.epochs.push(opening(0, 0, []));
  // a chair beside a desk or table is pulled up to it
  const tuck = (e: Epoch) => plan.props.filter((p) => p.kind === "chair").forEach((p) => {
    const l = e.props[p.id].loc[0].v as any;
    const t = plan.props.filter((q) => (q.kind === "desk" || q.kind === "table")).map((q) => ({ x: (e.props[q.id].loc[0].v as any).x as number, hw: defOf(q.id).hw })).find((q) => Math.abs(q.x - l.x) < 260 && Math.abs(q.x - l.x) > 100);
    if (!t) return;
    const s = Math.sign(t.x - l.x);
    const x = t.x - s * (t.hw + 34);
    plan.cast.forEach((c) => { const a = e.actors[c.id]; if (a.sit[0].v && Math.abs(a.x[0].v - l.x) < 5) { a.x = T0(x); a.turn = T0(0.75 * s); } });
    e.props[p.id].loc = [{ f: -1, v: { ...l, x } }];
    e.props[p.id].s.flip = [{ f: -1, v: s }];
  });
  tuck(E);

  /* two things in one place, before anything moves */
  const cover = (f: number, at: string, seen: Set<string>) => {
    const vis = plan.props.filter((p) => visible(p.id, f)).map((p) => ({ ...p, l: step(E.props[p.id].loc, f).v })).filter((p) => p.l.t === "at" && !p.l.on) as { id: string; kind: string; l: any }[];
    for (let i = 0; i < vis.length; i++) for (let j = i + 1; j < vis.length; j++) {
      const [a, b] = [vis[i], vis[j]];
      if (!!a.l.hung !== !!b.l.hung) continue;
      const need = PROPS[a.kind].hw + PROPS[b.kind].hw - 8;
      const gap = Math.abs(a.l.x - b.l.x);
      if (gap >= need || seen.has(a.id + b.id)) continue;
      if ([a.kind, b.kind].includes("chair") && gap > 60) continue;
      seen.add(a.id + b.id);
      bad(at, `${a.id} and ${b.id} stand in the same place, move one of them ${a.l.hung ? "to another wall anchor" : `at least ${Math.ceil((need - 1) / 230)} anchor(s) away`}`);
    }
  };
  const seenPairs = new Set<string>();
  cover(0, "props", seenPairs);

  /* ── acts ── */
  const setNum = (id: string, key: string, k: Key) => { const n = E.props[id].n; (n[key] = n[key] ?? T0(0)).push(k); n[key].sort((a, b) => a.f - b.f); };
  const setStep = (id: string, key: string, v: unknown, f: number) => { const s = E.props[id].s; const l = (s[key] = s[key] ?? [{ f: -1, v: undefined }]); l.push({ f, v }); l.sort((a, b) => a.f - b.f); };
  const place = (id: string, l: Loc, f: number) => E.props[id].loc.push({ f, v: l });
  const key = (ks: Key[], f: number, d: number, v: number, e?: EaseName) => { ks.push({ f, d, v, e }); };
  const face = (who: string, dir: number, f: number, amount = 0.75) => { const t = E.actors[who].turn; if (Math.abs(t[t.length - 1].v - dir * amount) > 0.01) key(t, f, 8, dir * amount); };
  const hand = (who: string, h: "a" | "b", g: HandGoal, f: number, d = 9) => E.actors[who][h].push({ f, d, g });
  const freeHand = (who: string, f: number): "a" | "b" | null => (!holds(who, f, "a").length ? "a" : !holds(who, f, "b").length ? "b" : null);
  const idle = (who: string, h: "a" | "b", f: number, d = 10) => hand(who, h, { k: holds(who, f, h).length ? "hold" : "rest" }, f, d);
  const boxNow = (id: string, f: number): Pt => {
    if (castKind(id)) { const J = joints(bodyNow(id, f)); return J.head; }
    const l = step(E.props[id].loc, f).v;
    const d = defOf(id);
    if (l.t === "hand") { const J = joints(bodyNow(l.who, f)); return l.h === "a" ? J.haA : J.haB; }
    const b = d.focus ?? { x: -d.hw, y: -d.h, w: 2 * d.hw, h: d.h };
    return { x: l.x + b.x + b.w / 2, y: l.y + b.y + b.h / 2 };
  };
  const lookAt = (who: string, id: string, f: number) => {
    if (id === "left" || id === "right") { face(who, id === "left" ? -1 : 1, f); key(E.actors[who].pitch, f, 8, 0); return; }
    const l = E.props[id] && step(E.props[id].loc, f).v;
    const J = joints(bodyNow(who, f));
    if (l && l.t === "hand" && l.who === who) return key(E.actors[who].pitch, f, 8, -0.8);
    const p = boxNow(id, f);
    face(who, p.x >= num(E.actors[who].x, f + 1e4) ? 1 : -1, f);
    key(E.actors[who].pitch, f, 8, clamp((J.head.y - p.y) / 170, -1, 1));
  };
  /** The world point where `who` touches `id`, and whether the arm gets there. */
  const touch = (who: string, id: string, f: number) => {
    const b = bodyNow(who, f);
    const J = joints({ ...b, lean: 0 });
    const l = step(E.props[id].loc, f).v;
    const d = defOf(id);
    let p: Pt;
    if (l.t === "at") { const s = b.x <= l.x ? -1 : 1; const q = d.touch?.(s) ?? { x: s * d.hw * 0.6, y: -d.h * 0.5 }; p = { x: l.x + q.x, y: l.y + q.y }; }
    else p = boxNow(id, f);
    const dir = p.x >= b.x ? 1 : -1;
    const sh = { x: b.x + dir * 6, y: J.shA.y };
    const dist = Math.hypot(p.x - sh.x, p.y - sh.y);
    const R = reachOf(b.kind);
    return { p, dir, dist, ok: dist <= R + 62, lean: clamp((dist - R * 0.94) / 130, 0, 0.42), x: l.t === "at" ? l.x : p.x };
  };
  const reach = (at: string, who: string, id: string, f: number, verb: string) => {
    if (!visible(id, f)) return bad(at, `${id} is not in the scene at this moment, let it \`appear\` before`), null;
    const l = step(E.props[id].loc, f).v;
    if (l.t === "at" && l.hung) return bad(at, `${id} hangs too high to ${verb}, nobody can reach a wall anchor`), null;
    const t = touch(who, id, f);
    if (!t.ok) return bad(at, `${who} is ${Math.round(Math.abs(t.x - bodyNow(who, f).x))} px away and cannot reach ${id}, add {"who":"${who}","act":"walk","to":"${l.t === "hand" ? l.who : id}"} before`), null;
    return t;
  };
  const leanTo = (who: string, v: number, f0: number, f1: number) => { if (v > 0.01) { key(E.actors[who].lean, f0, 9, v); key(E.actors[who].lean, f1, 9, 0); } };

  type Covered = { from: number; to: number; loud: boolean };
  const runCast = (at: string, a: StageAct, f0: number, until: number | null, win: BeatWin): Covered | null => {
    const who = a.who!;
    const def = CAST_ACTS[a.act];
    const kind = castKind(who)!;
    const tr = E.actors[who];
    let f = f0;
    const here = step(tr.here, f0).v || (busy[who] > f0 && step(tr.here, busy[who]).v);
    if (def.body) {
      const wait = busy[who] - f;
      if (wait > 0) { f = busy[who]; if (wait > 20) bad(at, `${who} is still busy for ${sec(wait)} s when this starts, begin it later (or drop something)`); }
    }
    if (a.act === "enter" ? here : a.act === "dress" ? here : !here)
      return bad(at, a.act === "enter" ? `${who} is already in the picture` : a.act === "dress" ? `${who} changes clothes in view, do it after \`exit\` and before \`enter\`` : `${who} is not in the picture, let them \`enter\` first`), null;
    const d = until !== null ? Math.max(8, until - f) : Math.round(def.dur * FPS);
    let end = f + d;
    const done = () => { if (def.body) busy[who] = end; if (end > win.to + 24) bad(at, `ends ${sec(end - win.to)} s after the beat is over, start it earlier${["walk", "enter", "exit"].includes(a.act) ? ' or give it "pace":"fast"' : ""}`); return { from: f0, to: end, loud: !QUIET.has(a.act) }; };
    const sitting = num(tr.sit, f + 1e4) > 0.5;
    if (def.body && sitting && ["walk", "exit"].includes(a.act)) { key(tr.sit, f, 14, 0); f += 12; }
    const speed = (heightOf(kind) > 300 ? 330 : 300) * (a.pace === "slow" ? 0.55 : a.pace === "fast" ? 1.6 : 1);
    const goto = (x: number, faceTo?: string) => {
      const x0 = num(tr.x, f + 1e4);
      const dir = x >= x0 ? 1 : -1;
      const dd = Math.max(8, Math.round((Math.abs(x - x0) / speed) * FPS));
      if (Math.abs(x - x0) < 6) { end = f + 6; if (faceTo) lookAt(who, faceTo, f); return; }
      face(who, dir, f, 1);
      key(tr.pitch, f, 8, 0);
      key(tr.x, f + 3, dd, x, "walk");
      end = f + 3 + dd;
      if (faceTo) lookAt(who, faceTo, end - 5); else face(who, dir, end - 5);
    };
    switch (a.act) {
      case "enter": {
        tr.here.push({ f, v: true });
        const from = a.from === "left" ? OUT_L : OUT_R;
        key(tr.x, f, 0, from);
        const x = spot(who, String(a.to), from, f);
        goto(x ?? 640, String(a.to) in FLOOR_X ? undefined : String(a.to));
        return done();
      }
      case "walk": {
        const to = String(a.to);
        const x = spot(who, to, num(tr.x, f + 1e4), f);
        if (x === null) return bad(`${at}.to`, `${who} holds ${to} already`), null;
        goto(x, to in FLOOR_X ? undefined : to);
        return done();
      }
      case "exit": goto(a.to === "left" ? OUT_L : OUT_R); tr.here.push({ f: end, v: false }); return done();
      case "sit": {
        const s = defOf(String(a.at));
        const l = step(E.props[String(a.at)].loc, f).v as any;
        const x0 = num(tr.x, f + 1e4);
        const x = spot(who, String(a.at), x0, f)!;
        if (Math.abs(x - x0) > 100) return bad(at, `${who} is not at ${a.at}, add {"who":"${who}","act":"walk","to":"${a.at}"} before`), null;
        tr.seatY.push({ f, v: l.y - s.seat!.y });
        key(tr.x, f, 10, x);
        key(tr.sit, f + 3, 16, 1);
        const flip = step(E.props[String(a.at)].s.flip ?? [{ f: -1, v: 0 }], f).v;
        if (flip) face(who, flip, f);
        end = f + 21;
        return done();
      }
      case "stand": if (!sitting) return bad(at, `${who} is not sitting`), null; key(tr.sit, f, 16, 0); end = f + 18; return done();
      case "take": {
        const id = String(a.prop);
        if (holds(who, f).includes(id)) return bad(at, `${who} holds ${id} already`), null;
        if (!defOf(id).where.includes("hand")) return bad(at, `a ${kindOf(id)} cannot be carried`), null;
        const h = freeHand(who, f);
        if (!h) return bad(at, `both hands of ${who} are full, \`put\` something down first`), null;
        const t = reach(at, who, id, f, "take");
        if (!t) return null;
        face(who, t.dir, f); hand(who, h, { k: "at", ...t.p }, f); leanTo(who, t.lean, f, f + 14);
        place(id, { t: "hand", who, h }, f + 11); hand(who, h, { k: "hold" }, f + 13, 11);
        end = f + 24;
        return done();
      }
      case "put": case "give": {
        const own = holds(who, f);
        const id = a.prop ? String(a.prop) : own[0];
        if (!id || !own.includes(id)) return bad(at, a.prop ? `${who} does not hold ${a.prop}` : `${who} holds nothing`), null;
        const h = (step(E.props[id].loc, f).v as any).h as "a" | "b";
        if (a.act === "give") {
          const to = String(a.to);
          if (to === who || !step(E.actors[to].here, f).v) return bad(at, `${to} is not there to take it`), null;
          const [b0, b1] = [bodyNow(who, f), bodyNow(to, f)];
          const x1 = num(E.actors[to].x, f + 1e4);
          const gap = Math.abs(b0.x - x1);
          if (gap > (reachOf(kind) + reachOf(castKind(to)!)) * 1.02 + 30) return bad(at, `${who} and ${to} stand ${Math.round(gap)} px apart, add {"who":"${who}","act":"walk","to":"${to}"} before`), null;
          const h2 = freeHand(to, f);
          if (!h2) return bad(at, `both hands of ${to} are full`), null;
          const dir = x1 >= b0.x ? 1 : -1;
          const m: Pt = { x: mix(reachOf(kind) / (reachOf(kind) + reachOf(castKind(to)!)), b0.x, x1), y: (joints(b0).chest.y + joints(b1).chest.y) / 2 + 40 };
          face(who, dir, f); face(to, -dir, f);
          hand(who, h, { k: "at", ...m }, f, 11); hand(to, h2, { k: "at", ...m }, f + 4, 11); leanTo(who, 0.12, f, f + 22); leanTo(to, 0.12, f + 4, f + 22);
          place(id, { t: "hand", who: to, h: h2 }, f + 17); hand(to, h2, { k: "hold" }, f + 20, 11); hand(who, h, { k: "rest" }, f + 21, 10);
          busy[to] = Math.max(busy[to], f + 30);
          end = f + 30;
          return done();
        }
        const to = String(a.at);
        const d = defOf(to);
        let p: Pt; let l: Loc;
        const into = !!d?.takes;
        if (to in FLOOR_X) {
          if (!defOf(id).where.includes("floor")) return bad(at, `a ${kindOf(id)} does not stand on the floor, put it on a desk, table or tv`), null;
          p = { x: FLOOR_X[to], y: BACK };
          if (Math.abs(p.x - bodyNow(who, f).x) > 260) return bad(at, `${to} is too far from ${who}, walk to the anchor next to it`), null;
          l = { t: "at", ...p };
          p = { x: p.x, y: BACK - defOf(id).h * 0.7 };
        } else {
          if (!reach(at, who, to, f, "use")) return null;
          if (into) {
            if (kindOf(to) === "door" && num(E.props[to].n.open, f + 1) < 0.5) return bad(at, `${to} is shut, \`open\` it first`), null;
            const c = step(E.props[to].loc, f).v as any;
            l = { t: "at", x: c.x, y: c.y - (kindOf(to) === "door" ? 130 : defOf(to).h * 0.55), on: to };
            p = touch(who, to, f).p;
          } else {
            if (!defOf(id).where.includes("top")) return bad(at, `a ${kindOf(id)} cannot stand on ${to}`), null;
            const x = slotOn(to, id, f, bodyNow(who, f).x);
            if (x === null) return bad(at, `there is no room left on ${to}`), null;
            const c = step(E.props[to].loc, f).v as any;
            l = { t: "at", x, y: c.y - d.top!.y, on: to };
            p = { x, y: l.y - 20 };
          }
        }
        const dir = p.x >= bodyNow(who, f).x ? 1 : -1;
        face(who, dir, f); hand(who, h, { k: "at", ...p }, f, 11); leanTo(who, 0.16, f, f + 16);
        place(id, l, f + 12); hand(who, h, { k: "rest" }, f + 16, 10);
        if (into) { setNum(id, "vis", { f: f + 15, d: 6, v: 0 }); const n = E.props[to].n.n; if (n) setNum(to, "n", { f: f + 16, d: 8, v: Math.floor(num(n, f + 16) + 1), e: "lin" }); }
        end = f + 26;
        return done();
      }
      case "tap": {
        const id = String(a.prop);
        const own = holds(who, f).includes(id);
        if (own) {
          const h = (step(E.props[id].loc, f).v as any).h === "a" ? "b" : "a";
          hand(who, h, { k: "read" }, f, 8); idle(who, h, f + 16);
          end = f + 24;
          return done();
        }
        const t = reach(at, who, id, f, "touch");
        if (!t) return null;
        const h = freeHand(who, f) ?? "a";
        face(who, t.dir, f); hand(who, h, { k: "at", ...t.p }, Math.max(0, f - 4), 9); leanTo(who, t.lean, Math.max(0, f - 4), f + 12); idle(who, h, f + 13);
        end = f + 22;
        return done();
      }
      case "work": {
        const id = String(a.at);
        const t = holds(who, f).includes(id) ? null : reach(at, who, id, f, "work at");
        if (!t) { if (!holds(who, f).includes(id)) return null; hand(who, "a", { k: "rub" }, f); hand(who, "b", { k: "rub" }, f); }
        else { const p = { x: t.p.x + t.dir * 8, y: t.p.y - (kindOf(id) === "sink" ? 6 : 4) }; face(who, t.dir, f); key(tr.pitch, f, 8, -0.6); leanTo(who, Math.max(0.1, t.lean), f, end - 8); for (const h of ["a", "b"] as const) if (!holds(who, f, h).length) hand(who, h, { k: "scrub", ...p }, f); }
        idle(who, "a", end - 8); idle(who, "b", end - 8);
        if (t) key(tr.pitch, end - 8, 8, 0);
        return done();
      }
      case "dry": hand(who, "a", { k: "rub" }, f); hand(who, "b", { k: "rub" }, f); idle(who, "a", end - 9); idle(who, "b", end - 9); return done();
      case "point": {
        const id = String(a.at);
        if (E.props[id] && !visible(id, f)) return bad(at, `${id} is not in the scene at this moment`), null;
        lookAt(who, id, f);
        const h = freeHand(who, f) ?? "a";
        hand(who, h, { k: "aim", ...boxNow(id, f) }, f); idle(who, h, end - 9);
        return done();
      }
      case "wave": { const h = freeHand(who, f) ?? "a"; hand(who, h, { k: "wave" }, f); idle(who, h, end - 9); return done(); }
      case "shrug": hand(who, "a", { k: "shrug" }, f); hand(who, "b", { k: "shrug" }, f); idle(who, "a", end - 9); idle(who, "b", end - 9); return done();
      case "read": {
        const own = holds(who, f)[0];
        if (!own) return bad(at, `${who} holds nothing to read, \`take\` it first`), null;
        const h = (step(E.props[own].loc, f).v as any).h as "a" | "b";
        hand(who, h, { k: "read" }, f); key(tr.pitch, f, 9, -0.75); hand(who, h, { k: "hold" }, end - 9); key(tr.pitch, end - 9, 9, 0);
        return done();
      }
      case "look": lookAt(who, String(a.at), f); return done();
      case "feel": tr.mood.push({ f, d: 7, v: a.mood as Mood }); return done();
      case "sleep": tr.mood.push({ f, d: 12, v: "asleep" }); return done();
      case "dress": tr.wear.push({ f, v: String(a.wear) }); return { from: f, to: f, loud: false };
      case "say": case "think": {
        const until2 = Math.max(end, f + 36);
        const text = a.act === "say" ? bubbleFit(fit, at, String(a.text)) : undefined;
        plan.bubbles.filter((b) => b.to > f && b.from < until2).forEach((b) => { if (b.who === who) b.to = f; else bad(at, `${b.who}'s bubble is still up, one bubble at a time: begin ${sec(b.to - f)} s later`); });
        plan.bubbles.push({ who, from: f, to: until2, text, icon: a.icon as string, side: 0 });
        end = until2;
        return done();
      }
    }
    return null;
  };

  const runTime = (at: string, to: number, f: number, d: number) => {
    if (f < lastTime.f) return bad(at, `the clock is still moving for ${sec(lastTime.f - f)} s, one time change at a time`);
    const now = num(E.min, f + 1e4);
    let v = to;
    while (v < now - 0.5) v += 1440;
    key(E.min, f, d, v, d > 40 ? "io" : "lin");
    lastTime.f = f + d;
  };
  const runProp = (at: string, a: StageAct, f: number, until: number | null, win: BeatWin): Covered | null => {
    const id = a.who!;
    const kind = kindOf(id);
    const verb: Verb = PROPS[kind].verbs[a.act] ?? COMMON[a.act];
    if (a.act !== "appear" && !visible(id, f)) return bad(at, `${id} is not in the scene at this moment, let it \`appear\` before`), null;
    if (a.act === "appear" && visible(id, f)) return bad(at, `${id} is already there, give it "hidden": true in props or drop this act`), null;
    const d = until !== null ? Math.max(8, until - f) : Math.round(verb.dur * FPS);
    if (f + d > win.to + 24 && a.act !== "appear") bad(at, `ends ${sec(f + d - win.to)} s after the beat is over, start it earlier`);
    const x: Record<string, any> = { ...a };
    if (x.view) x.view = typeof x.view === "string" ? { type: x.view } : x.view;
    if (a.act === "spin") runTime(at, clockMin(a.to)!, f, d);
    if (a.act === "count") {
      const src = kind === "ticket" ? step(E.props[id].s.face, f).v : step(E.props[id].s.ring ?? [{ f: -1, v: null }], f).v;
      if (!src || typeof src.value !== "number") return bad(at, kind === "ticket" ? `${id} has no number yet, \`stamp\` one first` : `${id} has no countdown yet, use \`timer\` first`), null;
      const from = num(E.props[id].n.live, f);
      const per = /^min/.test(src.unit) ? 1 : /^h/.test(src.unit) ? 60 : 0;
      if (per && f >= lastTime.f) runTime(at, (num(E.min, f + 1e4) + Math.abs(from - (a.to as number)) * per) % 1440, f, d);
    }
    if (a.act === "scan" && a.target !== "none") {
      const t = String(a.target);
      if (castKind(t) && !step(E.actors[t].here, f + Math.round(d * 0.6)).v) bad(at, `${t} is not in the picture when the camera scans, use "target": "none" for an empty room`);
    }
    verb.run({ f, d, num: (k, to, o = {}) => { if (o.from !== undefined) setNum(id, k, { f: o.f ?? f, d: 0, v: o.from }); setNum(id, k, { f: (o.f ?? f) + (o.from !== undefined ? 0.01 : 0), d: o.d ?? d, v: to, e: o.e }); }, set: (k, v, g = f) => setStep(id, k, v, g), get: (k) => num(E.props[id].n[k] ?? T0(0), f + 1e5) }, x);
    if (x.view) texts.push({ at, id, f, key: "view", ...said(kind, x.view) });
    if (kind === "book" && a.act === "openAt") texts.push({ at, id, f, size: fitSize(String(a.label), 70, 12), key: "label", v: a.label });
    return { from: f, to: f + d, loud: !QUIET.has(a.act) };
  };
  type Said = { at: string; id: string; f: number; size: number; key: string; v: unknown };
  const texts: Said[] = propIn.filter((p) => (p.state as any)?.view).map((p) => ({ at: `props ${p.id}.state`, id: p.id, f: 0, key: "view", ...said(p.kind, (p.state as any).view) }));
  propIn.forEach((p) => { const l = p.kind === "book" && (p.state as any)?.label; if (l) texts.push({ at: `props ${p.id}.state.label`, id: p.id, f: 0, size: fitSize(String(l), 70, 12), key: "label", v: l }); });

  /* ── the beats ── */
  const specBeats = arr<StageSpec["beats"][0]>(S.beats);
  const names = specBeats.map((b) => b.beat);
  beats.forEach((b) => { if (!names.includes(b.beat)) bad("beats", `beat "${b.beat}" of the narration is missing`); });
  specBeats.forEach((b) => {
    const i = beats.findIndex((w) => w.beat === b.beat);
    if (i < 0) return bad(`beats.${b.beat}`, `the narration has no such beat, it has ${list(beats.map((w) => w.beat))}`);
  });
  for (const win of beats) {
    const b = specBeats.find((q) => q.beat === win.beat);
    if (!b) continue;
    const tl = vo.timeline.find((q) => q.beat === win.beat)!;
    unknown(win.beat, b, ["beat", "time", "caption", "do"]);
    const say = ` ${norm(tl.text ?? "")} `;
    /** A moment of the beat: a word of its narration (the frame it is spoken) or 0..1 of its length. */
    const moment = (at: string, v: unknown): number | null => {
      if (typeof v === "number") return v >= 0 && v <= 1 ? Math.round(mix(v, win.from, win.to)) : (bad(at, "a number must be 0 to 1, a share of the beat"), null);
      const [w, nth] = String(v ?? "").split("#");
      const word = norm(w);
      let p = -1;
      for (let k = 0; k < (Number(nth) || 1); k++) { p = say.indexOf(` ${word} `, p + 1); if (p < 0) break; }
      if (!word || p < 0) return bad(at, `"${v}" is not in this beat's narration: "${tl.text ?? ""}"`), null;
      return Math.round(mix(p / Math.max(1, say.length - 1), tl.start_f, tl.end_f));
    };
    if (b.caption !== undefined) {
      if (String(b.caption).length > 40) bad(`${win.beat}.caption`, "at most 40 characters");
      const from = Math.max(win.from + 4, win === beats[0] ? plan.titleTo + 8 : 0);
      if (plan.captions.length) bad(`${win.beat}.caption`, "one caption in the whole film: the voice tells, the picture shows. Keep the one that holds a fact nobody can see");
      if (win.to - from < 45) bad(`${win.beat}.caption`, "the beat is too short for it, leave it out");
      plan.captions.push({ from, to: win.to - 5, fit: fit.text(`${win.beat}.caption`, b.caption, { w: 900, h: 44, max: 32, min: 26, weight: 700, maxLines: 1 }) });
    }
    if (b.time !== undefined) { const m = clockMin(b.time); if (m === null) bad(`${win.beat}.time`, 'write the hour as "19:00"'); else if (Math.abs(((num(E.min, win.from) % 1440) + 1440) % 1440 - m) > 1) runTime(`${win.beat}.time`, m, win.from, 30); }
    type Q = { a: StageAct; at: string; f: number; until: number | null; i: number };
    const queue: Q[] = [];
    arr<StageAct>(b.do).forEach((a, i) => {
      const at = `${win.beat}.do[${i}] ${a.who ?? ""} ${a.act ?? "?"}`.replace("  ", " ");
      const world = WORLD_ACTS.includes(a.act);
      const isCast = !!castKind(String(a.who));
      const isProp = !!defOf(String(a.who));
      if (!world && !isCast && !isProp) return bad(at, `"who" must be a cast or prop id: ${list([...plan.cast, ...plan.props].map((q) => q.id))}`);
      const kind = isProp ? kindOf(a.who!) : "";
      const def: CastAct | Verb | undefined = world ? undefined : isCast ? CAST_ACTS[a.act] : PROPS[kind].verbs[a.act] ?? COMMON[a.act];
      if (!world && !def) return bad(at, isCast ? `people cannot "${a.act}", use ${list(Object.keys(CAST_ACTS))}` : `a ${kind} cannot "${a.act}", use ${list([...Object.keys(PROPS[kind].verbs), ...Object.keys(COMMON)])}`);
      if ((a.on === undefined) === (a.t === undefined)) return bad(at, 'needs either "on" (a word of the narration) or "t" (0..1)');
      const f = moment(`${at}${a.on !== undefined ? ".on" : ".t"}`, a.on ?? a.t);
      let until: number | null = null;
      if (a.until !== undefined) {
        if (!world && !def!.lasts) return bad(`${at}.until`, `"${a.act}" has its own length, leave "until" out`);
        until = moment(`${at}.until`, a.until);
        if (until !== null && f !== null && until <= f + 6) return bad(`${at}.until`, "is not after the start");
      }
      const args = world ? {} : def!.args ?? {};
      unknown(at, a, ["on", "t", "who", "act", "until", ...(a.act === "cam" || a.act === "time" ? ["to"] : a.act === "rewind" ? ["keep"] : []), ...Object.keys(args)]);
      const ok = Object.entries(args).map(([k, r]) => argOk(at, k, r, a[k])).every(Boolean);
      if (f !== null && ok && !(a.until !== undefined && until === null)) queue.push({ a, at, f, until, i });
    });
    queue.sort((p, q) => p.f - q.f || p.i - q.i);
    const covered: Covered[] = [];
    for (const { a, at, f: q0, until } of queue) {
      if (a.act === "cam") {
        const f = q0;
        const raw = a.to === "wide" ? null : Array.isArray(a.to) ? a.to.map(String) : [String(a.to)];
        const wrong = raw?.find((id) => !castKind(id) && !defOf(id));
        if (wrong !== undefined || raw?.length === 0) { bad(`${at}.to`, `"${wrong ?? ""}" is unknown, use "wide", an id or a list of ids`); continue; }
        const gone = raw?.find((id) => (castKind(id) ? !step(E.actors[id].here, f + 20).v : !visible(id, f + 14)));
        if (gone) { bad(`${at}.to`, `${gone} is not in the picture at this moment`); continue; }
        const last = plan.cam[plan.cam.length - 1];
        let g = f;
        if (last.f + last.d > g) { if (last.f + last.d - g > 14) bad(at, `the camera is still moving for ${sec(last.f + last.d - g)} s, leave it at least 1 s between moves`); g = last.f + last.d; }
        if (JSON.stringify(last.to) === JSON.stringify(raw)) { bad(at, "the camera is there already, drop this move"); continue; }
        plan.cam.push({ f: g, d: 27, to: raw });
        covered.push({ from: f, to: g + 27, loud: false });
      } else if (a.act === "time") {
        const f = q0;
        const m = clockMin(a.to);
        if (m === null) { bad(`${at}.to`, 'write the hour as "19:00"'); continue; }
        runTime(at, m, f, until !== null ? until - f : 45);
        covered.push({ from: f, to: until ?? f + 45, loud: false });
      } else if (a.act === "rewind") {
        const keep = Array.isArray(a.keep) ? a.keep.map(String) : [];
        const wrong = keep.find((id) => !defOf(id));
        if (wrong) { bad(`${at}.keep`, `"${wrong}" is not a prop`); continue; }
        const late = plan.cast.find((c) => busy[c.id] > q0 + 20);
        const f = Math.max(q0, ...plan.cast.map((c) => Math.min(busy[c.id], q0 + 20)));
        if (late) bad(at, `${late.id} is still busy for ${sec(busy[late.id] - f)} s, rewind later`);
        const lost = keep.find((id) => step(E.props[id].loc, f).v.t === "hand");
        if (lost) bad(`${at}.keep`, `${lost} is in somebody's hand, \`put\` it down before the rewind`);
        const roll = 46;
        if (plan.cam[plan.cam.length - 1].to) plan.cam.push({ f, d: 27, to: null });
        plan.bubbles.forEach((q) => { q.to = Math.min(q.to, f); });
        const e = opening(f, roll, keep);
        tuck(e);
        plan.epochs.push(e);
        plan.cast.forEach((c) => { busy[c.id] = f + roll; });
        lastTime.f = f + roll;
        covered.push({ from: f, to: f + roll, loud: true });
      } else {
        const f = q0;
        const ep = plan.epochs[plan.epochs.length - 1];
        if (ep.roll && f < ep.from + ep.roll - 2) { bad(at, `the world is still rewinding, begin ${sec(ep.from + ep.roll - f)} s later`); continue; }
        const c = castKind(a.who!) ? runCast(at, a, f, until, win) : runProp(at, a, f, until, win);
        if (c) covered.push(c);
      }
    }
    if (!covered.some((c) => c.loud)) bad(win.beat, "nothing visibly happens to an object or a person, add an act that changes one (looking, talking and camera moves do not count)");
    // a stretch without anything new
    let edge = win.from;
    for (const c of [...covered].sort((p, q) => p.from - q.from).concat({ from: win.to, to: win.to, loud: false })) {
      if (c.from - edge > MAX_STILL_S * FPS + 8) bad(win.beat, `nothing new for ${sec(c.from - edge)} s (from t ${((edge - win.from) / (win.to - win.from)).toFixed(2)} to ${((c.from - win.from) / (win.to - win.from)).toFixed(2)}), add an act or a camera move there`);
      edge = Math.max(edge, c.to);
    }
    const words = [b.caption, ...arr<StageAct>(b.do).filter((a) => a.act === "say").map((a) => a.text), ...arr<StageAct>(b.do).filter((a) => a.act === "say" && defOf(String(a.who))).map(() => "")].filter(Boolean).join(" ").split(/\s+/).filter(Boolean).length;
    if (words > MAX_WORDS) bad(win.beat, `${words} words on screen, at most ${MAX_WORDS}: caption, bubbles and signs together`);
    // who stands where once the beat has settled
    const seen = new Set<string>();
    for (let f = win.from + 10; f < win.to; f += 12) {
      if (isRolling(plan, f)) continue;
      const on = plan.cast.filter((c) => actorAt(plan, c.id, f).here).map((c) => ({ ...c, b: actorAt(plan, c.id, f).body, b2: actorAt(plan, c.id, Math.min(f + 20, frames - 1)).body }));
      const still = on.filter((c) => Math.abs(c.b.x - c.b2.x) < 1 && c.b.walk < 0.05);
      for (const [i, c] of still.entries()) {
        for (const o of still.slice(i + 1)) if (Math.abs(o.b.x - c.b.x) < 88 && !seen.has(c.id + o.id)) { seen.add(c.id + o.id); bad(win.beat, `${c.id} and ${o.id} stand in the same place, send one of them to another anchor`); }
        if (c.b.sit > 0.5) continue;
        for (const p of plan.props) {
          const q = propAt(plan, p.id, f);
          if (q.vis < 0.5 || q.loc.t !== "at" || q.loc.hung || q.loc.on || PROPS[p.kind].seat || p.kind === "queue") continue;
          if (Math.abs(q.x - c.b.x) < PROPS[p.kind].hw * 0.86 + 6 && !seen.has(c.id + p.id)) { seen.add(c.id + p.id); bad(win.beat, `${c.id} stands in front of ${p.id} and hides it, use {"act":"walk","to":"${p.id}"} (stops beside it) or another anchor`); }
        }
      }
    }
    if (!isRolling(plan, win.to - 1)) cover(win.to - 1, win.beat, seenPairs);
  }

  /* words on a device that the camera never makes readable */
  if (!problems.length) for (const t of texts) {
    const { size } = t;
    if (!Number.isFinite(size)) continue;
    let n = 0;
    let best = 0;
    let seen = false;
    for (let f = t.f; f < frames; f += 5) {
      const p = propAt(plan, t.id, f);
      const same = JSON.stringify(p.st.s[t.key]?.v) === JSON.stringify(t.v);
      if (!same) { if (seen) break; else continue; }
      seen = true;
      const c = camAt(plan, f);
      const b = boxOf(plan, t.id, f);
      const q = toScreen(c, { x: b.x + b.w / 2, y: b.y + b.h / 2 });
      if (q.x < 60 || q.x > W - 60 || q.y < 40 || q.y > H - 40) continue;
      best = Math.max(best, c.z);
      if (c.z * size >= 20) n++;
    }
    if (n < 6) bad(t.at, `the words on ${t.id} are never readable, move the camera there: {"act":"cam","to":"${t.id}"}, or use a view without words${best * size > 14 ? ", or shorten them" : ""}`);
  }
  /* which side of the head a bubble goes */
  for (const b of plan.bubbles) {
    const f = Math.min(b.from + 12, frames - 1);
    const c = camAt(plan, f);
    const at = bubbleBox(plan, b, f, c, 1);
    const cost = (side: number) => {
      const x = bubbleBox(plan, b, f, c, side);
      const boxes = [...plan.props.filter((p) => propAt(plan, p.id, f).vis > 0.5).map((p) => boxOf(plan, p.id, f)), ...plan.cast.filter((q) => q.id !== b.who && actorAt(plan, q.id, f).here).map((q) => boxOf(plan, q.id, f))];
      const hit = boxes.map((q) => { const p = toScreen(c, q); return Math.max(0, Math.min(p.x + q.w * c.z, x.x + x.w) - Math.max(p.x, x.x)) * Math.max(0, Math.min(p.y + q.h * c.z, x.y + x.h) - Math.max(p.y, x.y)); }).reduce((s, v) => s + v, 0);
      return hit + x.pushed * 60 + (side * actorAt(plan, b.who, f).body.turn < 0 ? 400 : 0);
    };
    void at;
    b.side = cost(1) <= cost(-1) ? 1 : -1;
  }
  return plan;
}

const bubbleFit = (fit: Fitter, at: string, text: string) => { const one = emWidth(text) * 30 < 300; return fit.text(`${at}.text`, text, { w: one ? 320 : 250, h: 84, max: 30, min: 26, weight: 700, maxLines: 2, lh: 1.2 }); };
/** Bubble in frame pixels, beside and above the head, kept inside the frame and above the captions. */
export function bubbleBox(plan: StagePlan, b: Bubble, f: number, c: Cam, side = b.side): Box & { tip: Pt; pushed: number } {
  const { body } = actorAt(plan, b.who, f);
  const D = DIMS[body.kind];
  const J = joints(body);
  const head = toScreen(c, J.head);
  const r = D.rx * c.z;
  const w = b.text ? Math.max(...b.text.lines.map((l) => emWidth(l))) * b.text.size + 52 : 148;
  const h = b.text ? b.text.lines.length * b.text.size * b.text.lh + 34 : 116;
  const x0 = side > 0 ? head.x + r * 0.95 : head.x - r * 0.95 - w;
  const y0 = head.y - D.ry * c.z * 0.7 - h;
  const x = clamp(x0, 20, W - 20 - w);
  const y = clamp(y0, 18, CAPTION_Y - h - 60);
  return { x, y, w, h, tip: { x: head.x + side * r * 1.05, y: head.y - D.ry * c.z * 0.35 }, pushed: Math.abs(x - x0) };
}
export { type PState };
