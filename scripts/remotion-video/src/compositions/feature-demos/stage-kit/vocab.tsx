/**
 * stage-kit/vocab: every prop kind and act as data. The planner, the checker and SKILL.md follow this file:
 * a new kind = one entry here + one drawing in props.tsx; a new verb = one entry in `verbs`.
 */
import type { Box, EaseName, Pt } from "./util";
import { WEARS } from "./people";

/** Argument types: the checker validates by them. */
export type Arg =
  | { t: "num"; min: number; max: number; req?: boolean }
  | { t: "text"; max: number; req?: boolean }
  | { t: "view"; req?: boolean }
  | { t: "ref"; of: ("cast" | "prop" | "floor" | "side" | "surface" | "seat" | "none")[]; req?: boolean }
  | { t: "one"; of: string[]; req?: boolean }
  | { t: "time"; req?: boolean };
export type Add = {
  f: number;
  /** frames the act lasts (from `until`, else its default) */
  d: number;
  num: (key: string, to: number, o?: { f?: number; d?: number; e?: EaseName; from?: number }) => void;
  set: (key: string, v: unknown, f?: number) => void;
  get: (key: string) => number;
};
export type Verb = { args?: Record<string, Arg>; dur: number; lasts?: boolean; does: string; run: (a: Add, args: Record<string, any>) => void };
export type Place = "floor" | "wall" | "hand" | "top";
export type PropDef = {
  where: Place[];
  /** half width and height in stage px, origin = bottom centre */
  hw: number;
  h: number;
  tall?: boolean;
  /** other props may stand on it: height of its top and half its width */
  top?: { y: number; hw: number };
  seat?: { y: number; slots: number[] };
  /** what the camera frames, relative to the origin; default the whole prop */
  focus?: Box;
  /** where a hand touches it when the actor stands on side s (-1 left, 1 right) */
  touch?: (s: number) => Pt;
  /** distance from its middle at which somebody using it stands; default half width + body */
  stand?: number;
  /** `put` drops a thing into it: the filling grows by one */
  takes?: boolean;
  /** opening values the spec may give in `state` */
  state?: Record<string, Arg>;
  nums?: Record<string, number>;
  verbs: Record<string, Verb>;
  does: string;
};

const N = (min: number, max: number, req = true): Arg => ({ t: "num", min, max, req });
const X = (max: number, req = true): Arg => ({ t: "text", max, req });
const O = (of: string[], req = false): Arg => ({ t: "one", of, req });

/* ── screens ── */
export type View = { type: string; [k: string]: unknown };
export const VIEWS: Record<string, { args: Record<string, { max: number; n?: number; req?: boolean }>; fills?: boolean; does: string }> = {
  off: { args: {}, does: "the picture collapses, black glass" },
  locked: { args: {}, does: "a steel shutter with a big red padlock slams down" },
  video: { args: {}, does: "a bright cartoon plays and lights the room" },
  empty: { args: {}, does: "a white page with nothing on it" },
  loading: { args: {}, does: "a turning ring" },
  timer: { args: {}, does: "a big countdown ring (set it with `timer`, run it with `count`)" },
  ok: { args: { text: { max: 16 } }, does: "green, a big tick" },
  error: { args: { text: { max: 16 } }, does: "red, a big cross" },
  message: { args: { title: { max: 14 }, text: { max: 36, req: true } }, does: "one message bubble pops up" },
  chat: { args: { lines: { max: 22, n: 4, req: true } }, fills: true, does: "bubbles left and right, in turn" },
  list: { args: { title: { max: 16 }, rows: { max: 18, n: 5, req: true } }, fills: true, does: "rows, ticked off as it fills" },
  form: { args: { title: { max: 16 }, fields: { max: 14, n: 4, req: true } }, fills: true, does: "fields that fill themselves in" },
  chart: { args: { title: { max: 16 } }, fills: true, does: "a curve draws itself" },
  calendar: { args: { title: { max: 12 } }, fills: true, does: "a month whose days fill up" },
  number: { args: { value: { max: 6, req: true }, label: { max: 16 } }, does: "one huge number" },
};
const countRun = (a: Add, x: Record<string, any>) => { a.set("counting", { from: a.get("live"), to: x.to }); a.num("live", x.to, { d: a.d, e: "lin" }); };
const COUNT: Verb = { args: { to: N(0, 999) }, dur: 2.5, lasts: true, does: "the number runs down (or up) to `to`; with unit min or h the clock and the daylight run along", run: countRun };
const SCREEN: Record<string, Verb> = {
  show: {
    args: { view: { t: "view", req: true }, fill: N(0, 1, false) }, dur: 1.4, lasts: true, does: "changes the picture; chat, list, form, chart, calendar fill in until `until` (up to `fill`)",
    run: (a, x) => { a.set("view", x.view); a.num("dim", 0, { d: 4 }); if (VIEWS[x.view.type]?.fills) a.num("fill", x.fill ?? 1, { f: a.f + 6, d: Math.max(20, a.d - 6), e: "lin", from: 0 }); },
  },
  lock: { dur: 0.5, does: "same as showing `locked`", run: (a) => { a.set("view", { type: "locked" }); a.num("dim", 0, { d: 4 }); } },
  off: { dur: 0.6, does: "same as showing `off`", run: (a) => { a.set("view", { type: "off" }); a.num("dim", 0, { d: 1, f: a.f + 16 }); } },
  fill: { args: { to: N(0, 1) }, dur: 1.4, lasts: true, does: "moves the filling of the current view on", run: (a, x) => a.num("fill", x.to, { d: a.d, e: "lin" }) },
  timer: { args: { value: N(0, 999), unit: X(5, false) }, dur: 0.5, does: "a countdown ring appears in the corner of whatever is playing", run: (a, x) => { a.set("ring", { value: x.value, unit: x.unit ?? "min" }); a.num("live", x.value, { d: 0 }); } },
  dim: { args: { to: N(0, 1, false) }, dur: 1.2, lasts: true, does: "the picture and its light fade towards dark (`to` 1 = nearly black), the ring stays bright", run: (a, x) => a.num("dim", x.to ?? 0.7, { d: a.d }) },
  untimer: { dur: 0.3, does: "the ring goes away", run: (a) => a.set("ring", null) },
  count: COUNT,
};
const SN = { fill: 1, live: 0, dim: 0 };
const SS: Record<string, Arg> = { view: { t: "view" }, timer: N(0, 999, false) };
const ITEM = O(["parcel", "book", "film", "letter", "dish"]);
const fillVerbs = (max: number): Record<string, Verb> => ({
  fill: { args: { to: N(0, max) }, dur: 1.2, lasts: true, does: `things drop in (or are taken out) until it holds \`to\`, 0-${max}`, run: (a, x) => a.num("n", x.to, { d: a.d, e: "lin" }) },
  empty: { dur: 0.7, does: "nothing is left inside", run: (a) => a.num("n", 0, { d: a.d, e: "in" }) },
});
const MODE = ["ok", "busy", "fail"];

export const PROPS: Record<string, PropDef> = {
  tv: {
    where: ["floor"], hw: 152, h: 262, top: { y: 262, hw: 130 }, focus: { x: -152, y: -262, w: 304, h: 184 }, touch: (s) => ({ x: s * 136, y: -176 }),
    state: SS, nums: SN, verbs: SCREEN, does: "big TV on a low cabinet; small things can stand on it",
  },
  laptop: { where: ["top"], hw: 82, h: 112, touch: (s) => ({ x: s * 44, y: -8 }), state: SS, nums: SN, verbs: SCREEN, does: "open laptop on a desk or table" },
  tablet: { where: ["hand", "top"], hw: 62, h: 88, touch: (s) => ({ x: s * 30, y: -34 }), state: SS, nums: SN, verbs: SCREEN, does: "tablet, landscape" },
  phone: { where: ["hand", "top"], hw: 27, h: 98, touch: (s) => ({ x: s * 14, y: -40 }), state: SS, nums: SN, verbs: SCREEN, does: "phone, a little larger than life" },
  clock: {
    where: ["wall", "top"], hw: 56, h: 112, verbs: {
      spin: { args: { to: { t: "time", req: true } }, dur: 2.5, lasts: true, does: "hands race forward to `to`; the daylight of the whole set follows", run: () => undefined },
    }, does: "always shows the time of the stage",
  },
  calendar: {
    where: ["wall"], hw: 56, h: 116, state: { day: N(1, 31, false), month: X(3, false) }, nums: { day: 1, mark: 0 }, verbs: {
      flip: { args: { to: N(1, 31) }, dur: 1.4, lasts: true, does: "leaves fly off (or back on) to day `to`", run: (a, x) => a.num("day", x.to, { d: a.d, e: "lin" }) },
      mark: { dur: 0.5, does: "a red ring is drawn round the day", run: (a) => a.num("mark", 1, { d: a.d }) },
    }, does: "tear-off calendar with a big day number",
  },
  ticket: {
    where: ["hand", "top", "wall"], hw: 62, h: 84, touch: (s) => ({ x: s * 40, y: -30 }), state: { value: X(3, false), unit: X(5, false) }, nums: { live: 0, burn: 0, tear: 0 }, verbs: {
      stamp: { args: { value: N(0, 999), unit: X(5, false) }, dur: 0.5, does: "a stamp slams a number onto it", run: (a, x) => { a.set("face", { value: x.value, unit: x.unit ?? "min" }); a.num("live", x.value, { d: 0 }); } },
      count: COUNT,
      burn: { dur: 1.5, does: "flames eat it, nothing is left", run: (a) => { a.num("burn", 1, { d: a.d, e: "lin" }); a.num("vis", 0, { f: a.f + a.d, d: 1 }); } },
      tear: { dur: 0.9, does: "rips in two and falls", run: (a) => { a.num("tear", 1, { d: a.d, e: "in" }); a.num("vis", 0, { f: a.f + a.d, d: 1 }); } },
    }, does: "a pass; `value` is a number or \"∞\"",
  },
  door: {
    where: ["floor"], hw: 76, h: 384, tall: true, stand: 104, takes: true, touch: () => ({ x: 22, y: -214 }), state: { open: N(0, 1, false), handle: O(["yes", "no"]), number: X(3, false) }, nums: { open: 0, bolt: 0 }, verbs: {
      open: { dur: 0.6, does: "swings open, warm light behind", run: (a) => { a.num("bolt", 0, { d: 4 }); a.num("open", 1, { d: a.d }); } },
      close: { dur: 0.5, does: "swings shut", run: (a) => a.num("open", 0, { d: a.d, e: "in" }) },
      rattle: { dur: 0.9, does: "shakes in its frame and stays shut", run: (a) => a.set("shake", a.d) },
      bolt: { dur: 0.4, does: "a heavy bar slides across", run: (a) => a.num("bolt", 1, { d: a.d, e: "out" }) },
    }, does: "`handle` \"no\" is a blank door nobody can open",
  },
  camera: {
    where: ["wall"], hw: 58, h: 84, state: { awake: N(0, 1, false) }, nums: { scan: 0, awake: 1 }, verbs: {
      scan: { args: { target: { t: "ref", of: ["cast", "prop", "none"], req: true } }, dur: 2, lasts: true, does: "opens its eye, a beam finds `target` and frames it; \"none\" sweeps the empty room", run: (a, x) => { a.num("awake", 1, { d: 5 }); a.set("target", x.target); a.num("scan", 1, { d: a.d, e: "lin", from: 0 }); a.set("target", null, a.f + a.d + 10); } },
      wake: { dur: 0.5, does: "its eyelid opens, it looks around", run: (a) => a.num("awake", 1, { d: 8 }) },
      doze: { dur: 0.5, does: "its eyelid drops: it notices nobody", run: (a) => a.num("awake", 0, { d: 10 }) },
    }, does: "an eyelid and a beam; `awake` 0 = asleep",
  },
  book: {
    where: ["top", "hand"], hw: 92, h: 96, touch: (s) => ({ x: s * 48, y: -26 }), state: { lines: N(0, 8, false), label: X(12, false) }, nums: { lines: 0, flips: 0 }, verbs: {
      openAt: { args: { label: X(12), lines: N(0, 8) }, dur: 1.4, lasts: true, does: "pages fly over to the page `label`, which holds `lines` lines (0 = blank)", run: (a, x) => { const g = a.f + Math.round(a.d * 0.8); a.num("flips", a.get("flips") + 6, { d: a.d }); a.set("label", x.label, g); a.num("lines", x.lines, { f: g, d: 1 }); } },
      write: { args: { lines: N(0, 8) }, dur: 1.6, lasts: true, does: "lines of ink appear one after another", run: (a, x) => a.num("lines", x.lines, { d: a.d, e: "lin" }) },
      vanish: { dur: 0.8, lasts: true, does: "the ink fades, the page is blank", run: (a) => a.num("lines", 0, { d: a.d }) },
    }, does: "big open logbook, facing us",
  },
  box: { where: ["floor", "top", "hand"], hw: 80, h: 92, takes: true, touch: (s) => ({ x: s * 48, y: -70 }), state: { n: N(0, 6, false), item: ITEM }, nums: { n: 0 }, verbs: fillVerbs(6), does: "open cardboard box; `item` says what is in it" },
  jar: { where: ["top", "floor"], hw: 42, h: 104, touch: (s) => ({ x: s * 26, y: -80 }), state: { n: N(0, 10, false) }, nums: { n: 0 }, verbs: fillVerbs(10), does: "glass jar of coins" },
  shelf: { where: ["floor"], hw: 88, h: 372, takes: true, tall: true, touch: (s) => ({ x: s * 60, y: -210 }), state: { n: N(0, 12, false), item: ITEM }, nums: { n: 0 }, verbs: fillVerbs(12), does: "tall rack with 12 places; `item` says for what" },
  queue: {
    where: ["floor"], hw: 40, h: 84, state: { n: N(0, 6, false), odd: O(["yes", "no"]) }, nums: { n: 0, out: 0, aside: 0 }, verbs: {
      add: { args: { n: N(1, 6) }, dur: 1.4, lasts: true, does: "`n` more letters trot in at the back", run: (a, x) => a.num("n", a.get("n") + x.n, { d: a.d, e: "lin" }) },
      advance: { args: { n: N(1, 6, false) }, dur: 1.2, lasts: true, does: "`n` letters at the front walk off to the right (through a door at the next anchor), the rest move up", run: (a, x) => a.num("out", a.get("out") + (x.n ?? 1), { d: a.d, e: "lin" }) },
      aside: { args: { to: { t: "ref", of: ["prop"], req: true } }, dur: 1.1, lasts: true, does: "the first letter jumps out of line, over the others, to the prop `to` (`fill` a box as it lands); the rest move up", run: (a, x) => { a.set("asideTo", x.to); a.num("aside", 1, { d: a.d, e: "lin", from: 0 }); } },
      stuck: { dur: 1.2, does: "the letters bump into each other and frown", run: (a) => a.set("stuck", true) },
      go: { dur: 0.4, does: "the letters cheer up", run: (a) => a.set("stuck", false) },
    }, does: "up to 6 letters on legs in line; the first at the anchor, the rest to its left; `odd` \"yes\": the first one is grey with a question mark, it has nowhere to go",
  },
  gauge: {
    where: ["wall", "floor"], hw: 66, h: 132, state: { value: N(0, 1, false), limit: N(0, 1, false), label: X(6, false), good: O(["below", "above"]) }, nums: { value: 0, limit: 0.7 }, verbs: {
      set: { args: { to: N(0, 1) }, dur: 1.2, lasts: true, does: "the needle moves", run: (a, x) => a.num("value", x.to, { d: a.d }) },
      limit: { args: { to: N(0, 1) }, dur: 0.8, does: "the border between green and red moves", run: (a, x) => a.num("limit", x.to, { d: a.d }) },
    }, does: "dial, green on the `good` side of `limit`, red on the other",
  },
  lamp: {
    where: ["floor", "top"], hw: 40, h: 150, touch: (s) => ({ x: s * 10, y: -60 }), state: { on: N(0, 1, false) }, nums: { on: 0 }, verbs: {
      on: { dur: 0.3, does: "a warm pool of light", run: (a) => a.num("on", 1, { d: 6 }) },
      off: { dur: 0.3, does: "goes dark", run: (a) => a.num("on", 0, { d: 6 }) },
    }, does: "small lamp",
  },
  bag: { where: ["floor", "hand", "top"], hw: 58, h: 96, takes: true, touch: (s) => ({ x: s * 20, y: -84 }), state: { n: N(0, 4, false) }, nums: { n: 0 }, verbs: fillVerbs(4), does: "things stick out as it fills" },
  mailbox: {
    where: ["floor"], hw: 54, h: 236, takes: true, touch: (s) => ({ x: s * 30, y: -170 }), state: { n: N(0, 5, false) }, nums: { n: 0, flag: 0 }, verbs: {
      deliver: { args: { n: N(1, 5, false) }, dur: 1, does: "a letter flies in and the flag goes up", run: (a, x) => { a.num("n", Math.min(5, a.get("n") + (x.n ?? 1)), { d: a.d }); a.num("flag", 1, { f: a.f + a.d - 8, d: 8, e: "out" }); } },
      empty: { dur: 0.5, does: "nothing inside, the flag drops", run: (a) => { a.num("n", 0, { d: a.d }); a.num("flag", 0, { d: a.d, e: "in" }); } },
    }, does: "letter box on a post",
  },
  sign: { where: ["wall", "floor"], hw: 76, h: 84, state: { text: X(16, false) }, verbs: { say: { args: { text: X(16) }, dur: 0.6, does: "the board flips to new words", run: (a, x) => a.set("text", x.text) } }, does: "a board with one or two words" },
  server: { where: ["floor"], hw: 72, h: 300, tall: true, touch: (s) => ({ x: s * 50, y: -170 }), state: { mode: O(MODE) }, verbs: { set: { args: { mode: O(MODE, true) }, dur: 0.5, does: "green and calm, blinking fast, or red and smoking", run: (a, x) => a.set("mode", x.mode) } }, does: "a rack with lights" },
  pump: {
    where: ["hand", "top"], hw: 40, h: 62, touch: (s) => ({ x: s * 20, y: -24 }), state: { mode: O(["idle", "send", "alert"]) }, verbs: {
      send: { dur: 1.6, lasts: true, does: "radio waves leave it", run: (a) => { a.set("mode", "send"); a.set("mode", "idle", a.f + a.d); } },
      alert: { dur: 0.4, does: "its lamp blinks until `calm`", run: (a) => a.set("mode", "alert") },
      calm: { dur: 0.3, does: "quiet again", run: (a) => a.set("mode", "idle") },
    }, does: "small medical device, shows no reading",
  },
  sink: {
    where: ["floor"], hw: 106, h: 196, stand: 100, touch: (s) => ({ x: s * 40, y: -140 }), state: { on: N(0, 1, false), n: N(0, 6, false) }, nums: { on: 0, n: 0 }, verbs: {
      on: { dur: 0.3, does: "water runs, foam rises", run: (a) => a.num("on", 1, { d: 8 }) },
      off: { dur: 0.3, does: "the tap is shut", run: (a) => a.num("on", 0, { d: 8 }) },
      fill: { args: { to: N(0, 6) }, dur: 1.2, lasts: true, does: "the pile of dirty dishes changes to `to`", run: (a, x) => a.num("n", x.to, { d: a.d, e: "lin" }) },
    }, does: "kitchen corner with a pile of `n` dishes",
  },
  plant: {
    where: ["floor", "top"], hw: 48, h: 150, touch: (s) => ({ x: s * 24, y: -50 }), state: { droop: N(0, 1, false), size: N(0.4, 1.4, false) }, nums: { droop: 0, size: 1 }, verbs: {
      droop: { args: { to: N(0, 1, false) }, dur: 1.6, lasts: true, does: "leaves sink and turn yellow", run: (a, x) => a.num("droop", x.to ?? 1, { d: a.d }) },
      grow: { args: { to: N(0.4, 1.4, false) }, dur: 1.4, lasts: true, does: "stands up again and grows; from 1.2 it flowers", run: (a, x) => { a.num("droop", 0, { d: a.d }); a.num("size", x.to ?? 1.2, { d: a.d }); } },
    }, does: "something cared for or forgotten",
  },
  letter: {
    where: ["hand", "top"], hw: 44, h: 60, touch: (s) => ({ x: s * 22, y: -20 }), state: { lines: N(0, 6, false), sealed: N(0, 1, false) }, nums: { lines: 0, sealed: 0 }, verbs: {
      write: { args: { lines: N(1, 6) }, dur: 1.6, lasts: true, does: "handwriting appears", run: (a, x) => a.num("lines", x.lines, { d: a.d, e: "lin" }) },
      seal: { dur: 0.6, does: "folds into an envelope with a red seal", run: (a) => a.num("sealed", 1, { d: a.d }) },
      open: { dur: 0.6, does: "unfolds into a sheet", run: (a) => a.num("sealed", 0, { d: a.d }) },
    }, does: "a sheet of paper; `sealed` 1 is an envelope",
  },
  towel: { where: ["hand", "top"], hw: 28, h: 60, verbs: {}, does: "a tea towel" },
  film: { where: ["hand", "top"], hw: 34, h: 68, verbs: {}, does: "a film reel" },
  key: { where: ["hand", "top", "wall"], hw: 24, h: 60, verbs: {}, does: "a big brass key" },
  parcel: { where: ["hand", "top", "floor"], hw: 44, h: 62, verbs: {}, does: "a tied parcel" },
  mug: { where: ["hand", "top"], hw: 30, h: 40, verbs: {}, does: "a steaming mug" },
  sofa: { where: ["floor"], hw: 158, h: 150, seat: { y: 88, slots: [-62, 62] }, verbs: {}, does: "two seats" },
  chair: { where: ["floor"], hw: 52, h: 178, seat: { y: 88, slots: [0] }, verbs: {}, does: "one seat, pulled up to the desk beside it" },
  desk: { where: ["floor"], hw: 150, h: 128, top: { y: 128, hw: 148 }, verbs: {}, does: "holds two or three things" },
  table: { where: ["floor"], hw: 84, h: 104, top: { y: 102, hw: 84 }, verbs: {}, does: "small round table, one or two small things" },
};
export const SCREEN_KINDS = ["tv", "laptop", "tablet", "phone"];

/** Every prop understands these too. */
export const COMMON: Record<string, Verb> = {
  appear: { dur: 0.4, does: "pops into the scene (give it `\"hidden\": true` first)", run: (a) => a.num("vis", 1, { d: a.d, e: "out" }) },
  leave: { dur: 0.35, does: "is gone from the scene", run: (a) => a.num("vis", 0, { d: a.d, e: "in" }) },
  shake: { dur: 0.7, does: "trembles", run: (a) => a.set("shake", a.d) },
  glow: { dur: 1.6, lasts: true, does: "a ring of light marks it", run: (a) => a.set("glow", a.d) },
};

/* ── cast acts ── */
export type CastAct = { args?: Record<string, Arg>; dur: number; body: boolean; lasts?: boolean; does: string };
const PACE = O(["slow", "fast"]);
const SPOT: Arg = { t: "ref", of: ["floor", "prop", "cast"], req: true };
export const ICONS = ["question", "clock", "tv", "letter", "heart", "book", "phone", "lock", "check", "cross", "sleep", "money"];
export const CAST_ACTS: Record<string, CastAct> = {
  enter: { args: { from: { t: "ref", of: ["side"], req: true }, to: SPOT, pace: PACE }, dur: 0, body: true, does: "walks in from \"left\" or \"right\"" },
  exit: { args: { to: { t: "ref", of: ["side"], req: true }, pace: PACE }, dur: 0, body: true, does: "walks out of the picture" },
  walk: { args: { to: SPOT, pace: PACE }, dur: 0, body: true, does: "to an anchor, or beside a prop or person, within reach" },
  sit: { args: { at: { t: "ref", of: ["seat"], req: true } }, dur: 0.7, body: true, does: "on a sofa or chair it stands beside (`walk` first)" },
  stand: { dur: 0.6, body: true, does: "gets up" },
  take: { args: { prop: { t: "ref", of: ["prop"], req: true } }, dur: 0.8, body: true, does: "picks up something within reach" },
  put: { args: { at: { t: "ref", of: ["surface", "floor"], req: true }, prop: { t: "ref", of: ["prop"] } }, dur: 0.8, body: true, does: "what it holds: on a desk, table, tv or the floor, into a box, bag, shelf, mailbox or open door" },
  give: { args: { to: { t: "ref", of: ["cast"], req: true }, prop: { t: "ref", of: ["prop"] } }, dur: 0.9, body: true, does: "hands it to somebody within reach" },
  tap: { args: { prop: { t: "ref", of: ["prop"], req: true } }, dur: 0.6, body: true, does: "touches a prop within reach or in its own hand" },
  work: { args: { at: { t: "ref", of: ["prop"], req: true } }, dur: 2, body: true, lasts: true, does: "both hands busy at it: washing, typing, packing, repairing" },
  dry: { dur: 1.6, body: true, lasts: true, does: "rubs its hands (with a towel if it holds one)" },
  point: { args: { at: { t: "ref", of: ["cast", "prop"], req: true } }, dur: 1.4, body: true, lasts: true, does: "arm out towards it" },
  wave: { dur: 1.2, body: true, lasts: true, does: "hand up, waving" },
  shrug: { dur: 1.1, body: true, lasts: true, does: "both palms up" },
  read: { dur: 1.6, body: true, lasts: true, does: "lifts what it holds to its eyes" },
  look: { args: { at: { t: "ref", of: ["cast", "prop", "side"], req: true } }, dur: 0.3, body: false, does: "turns and looks" },
  feel: { args: { mood: O(["neutral", "happy", "worried", "puzzled", "relieved", "tired", "surprised", "sad", "proud"], true) }, dur: 0.3, body: false, does: "face and posture change, and stay" },
  say: { args: { text: X(28) }, dur: 2, body: false, lasts: true, does: "speech bubble" },
  think: { args: { icon: O(ICONS, true) }, dur: 1.8, body: false, lasts: true, does: "thought cloud with a drawing" },
  sleep: { dur: 0.5, body: false, does: "eyes shut, head down, until the next `feel`" },
  dress: { args: { wear: O([...WEARS], true) }, dur: 0, body: false, does: "changes clothes; only while out of the picture" },
};
/** `who` is left out for these. */
export const WORLD_ACTS = ["cam", "time", "rewind"];
