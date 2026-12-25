/**
 * stage-kit — a feature clip as an acted scene (2026-12-25).
 *
 * One persistent world for the whole clip: people in a place want something, objects change in their hands. The agent
 * writes only who does what, when (shots/<id>.stage.json); this kit owns every coordinate, size, colour and easing.
 *
 *   spec + voice ──> planStage()  (stage-kit/plan.tsx)   tracks: the state of everything is a function of the frame
 *                       ├──> <StageClip>                 draws a frame
 *                       └──> tools/check-stage.cjs       prints the plan's problems
 *
 * stage-kit/vocab.tsx   every prop kind, verb and act as data        stage-kit/people.tsx  the puppets
 * stage-kit/props.tsx, screens.tsx  drawings of objects              stage-kit/sets.tsx    the places
 * stage-kit/util.tsx    tracks, light by the hour, geometry
 *
 * Time: a `rewind` opens a new epoch; while it runs, the old one is played backwards. Light: every colour of the set and
 * of the people goes through the tint of the hour, screens and lamps do not. Words on a device are drawn only when the
 * camera makes them ≥ 20 px, bars stand for them before that.
 */
import React from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig } from "remotion";
import { measureText } from "@remotion/layout-utils";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { ease, look, mix, tween } from "../../components/effects/motion/grammar";
import { kitColors, type Fit } from "./scene-kit";
import { CAPTION_Y, FRONT, H, W, Defs, SceneCtx, Shadow, TONES, ambient, blend, clamp, light, mult, nightOn, smooth, starsOn, useScene, type Scene } from "./stage-kit/util";
import { Person } from "./stage-kit/people";
import { DRAW_PROP } from "./stage-kit/props";
import { Padlock, Tick, viewOf } from "./stage-kit/screens";
import { PROPS } from "./stage-kit/vocab";
import { SetView } from "./stage-kit/sets";
import { actorAt, boxOf, bubbleBox, camAt, isRolling, minuteAt, planStage, propAt, toScreen, type Bubble, type StagePlan, type StageSpec, type StageVo } from "./stage-kit/plan";

export { planStage, type StageSpec, type StageVo, type StagePlan };

const useFonts = () => {
  const [ready, setReady] = React.useState(false);
  const [handle] = React.useState(() => delayRender("stage-kit: fonts"));
  React.useEffect(() => { loadInter("normal", { weights: ["400", "500", "600", "700", "800", "900"], subsets: ["latin", "latin-ext"] }).waitUntilDone().then(() => setReady(true)); }, []);
  React.useEffect(() => { if (ready) continueRender(handle); }, [ready, handle]);
  return ready;
};
/** Fitted text in frame pixels; a line that is really wider than its box stops the render. */
const Text: React.FC<{ fit: Fit; color: string; align?: "left" | "center" }> = ({ fit, color, align = "left" }) => {
  React.useMemo(() => {
    for (const line of fit.lines) {
      const w = measureText({ text: line, fontFamily: look.font, fontSize: fit.size, fontWeight: fit.weight }).width;
      if (w > fit.w * 1.01 + 1) throw new Error(`stage-kit: "${line}" is ${Math.round(w)} px wide in a ${Math.round(fit.w)} px box`);
    }
  }, [fit]);
  return <div style={{ fontFamily: look.font, fontSize: fit.size, fontWeight: fit.weight, lineHeight: fit.lh, color, textAlign: align, whiteSpace: "pre" }}>{fit.lines.map((l, i) => <div key={i}>{l}</div>)}</div>;
};

/** Light a screen throws into the room. */
const glow = (view: string) => (view === "off" ? null : view === "locked" || view === "error" ? "red" : "cool");

const PropView: React.FC<{ plan: StagePlan; id: string; f: number; zoom: number; aim?: number }> = ({ plan, id, f, zoom, aim }) => {
  const { uid } = useScene();
  const p = propAt(plan, id, f);
  if (p.vis <= 0.01) return null;
  const kind = plan.props.find((q) => q.id === id)!.kind;
  const D = DRAW_PROP[kind];
  const d = PROPS[kind];
  const flip = (p.st.s.flip?.v as number) || 1;
  const g = p.st.s.glow;
  const ring = g?.v && g.since < g.v ? Math.sin(Math.PI * clamp(g.since / g.v)) : 0;
  // words on a thing the camera has pushed half out of the frame turn into bars, never into half a number
  const wb = ["ticket", "gauge", "sign", "calendar"].includes(kind) ? boxOf(plan, id, f) : null;
  const [w0, w1] = wb ? [toScreen(camAt(plan, f), wb), toScreen(camAt(plan, f), { x: wb.x + wb.w, y: wb.y + wb.h })] : [];
  const cut = !!w0 && !!w1 && (w0.x < 0 || w0.y < 0 || w1.x > W || w1.y > H);
  const st = { ...p.st, n: aim === undefined ? p.st.n : { ...p.st.n, aim }, scale: cut ? 0 : zoom * p.vis, flip };
  const s = p.vis * (p.vis < 1 ? 1 + 0.12 * Math.sin(Math.PI * p.vis) : 1);
  const floor = p.loc.t === "at" && !p.loc.on && !p.loc.hung;
  return (
    <g>
      {floor && kind !== "queue" ? <Shadow x={p.x + 5} y={p.y + 1} w={d.hw * 1.12 * p.vis} /> : null}
      {ring > 0 ? <ellipse cx={p.x} cy={p.y - d.h / 2} rx={d.hw * 1.7} ry={d.h * 0.95} fill={`url(#${uid}-warm)`} opacity={ring} /> : null}
      <g transform={`translate(${p.x} ${p.y}) scale(${s})`}><D st={st} id={id} /></g>
    </g>
  );
};

/** The wall camera's beam falls behind people, the brackets that frame its target in front of them. */
const lens = (plan: StagePlan, id: string, f: number) => { const p = propAt(plan, id, f); return { x: p.x, y: p.y + 6 }; };
const beamOf = (plan: StagePlan, id: string, f: number) => {
  const p = propAt(plan, id, f);
  const t = p.st.s.target;
  if (!t?.v) return null;
  const k = p.st.n.scan;
  const l = lens(plan, id, f);
  if (t.v === "none") {
    const x = mix(0.5 - 0.5 * Math.cos(k * Math.PI * 2), 150, 1130);
    return { l, x, y: 560, r: 120, lock: 0, k, box: null };
  }
  const b = boxOf(plan, t.v, f);
  const q = smooth(k / 0.45);
  return { l, x: mix(q, l.x < 640 ? 1150 : 130, b.x + b.w / 2), y: mix(q, 560, b.y + b.h / 2), r: mix(q, 60, Math.max(70, b.w * 0.55)), lock: smooth((k - 0.45) / 0.2), k, box: b };
};
const Beam: React.FC<{ plan: StagePlan; id: string; f: number; frame?: boolean }> = ({ plan, id, f, frame }) => {
  const { uid } = useScene();
  const b = beamOf(plan, id, f);
  if (!b) return null;
  const a = Math.atan2(b.y - b.l.y, b.x - b.l.x);
  const n = { x: -Math.sin(a), y: Math.cos(a) };
  const on = Math.min(1, b.k * 8);
  const c = b.box && { x0: b.box.x + 8, y0: b.box.y - 6, x1: b.box.x + b.box.w - 8, y1: b.box.y + b.box.h * 0.62 };
  return (
    <g opacity={on}>
      {frame ? null : <><defs><linearGradient id={`${uid}-bm-${id}`} gradientUnits="userSpaceOnUse" x1={b.l.x} y1={b.l.y} x2={b.x} y2={b.y}><stop offset="0" stopColor="#8BE8FF" stopOpacity={0.75} /><stop offset="1" stopColor="#8BE8FF" stopOpacity={0.2} /></linearGradient></defs>
      <path d={`M${b.l.x + n.x * 9} ${b.l.y + n.y * 9} L${b.x + n.x * b.r} ${b.y + n.y * b.r} L${b.x - n.x * b.r} ${b.y - n.y * b.r} L${b.l.x - n.x * 9} ${b.l.y - n.y * 9}Z`} fill={`url(#${uid}-bm-${id})`} /></>}
      {frame && c && b.lock > 0 ? (
        <g opacity={b.lock} fill="none" stroke="#FF5A3C" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
          {[[c.x0, c.y0, 1, 1], [c.x1, c.y0, -1, 1], [c.x0, c.y1, 1, -1], [c.x1, c.y1, -1, -1]].map(([x, y, sx, sy], i) => { const o = (1 - b.lock) * 40; return <path key={i} d={`M${x - sx * o} ${y - sy * o + sy * 30} v${-sy * 30} h${sx * 30}`} />; })}
        </g>
      ) : null}
    </g>
  );
};

const ICON: Record<string, React.ReactNode> = {
  question: <path d="M-15 -14 A15 15 0 1 1 4 2 Q0 5 0 12 M0 26 V27" fill="none" stroke="#33232E" strokeWidth={9} strokeLinecap="round" />,
  clock: <g><circle r={27} fill="#FFFFFF" stroke="#33232E" strokeWidth={6} /><path d="M0 -15 V0 L11 8" fill="none" stroke="#33232E" strokeWidth={6} strokeLinecap="round" /></g>,
  tv: <g><rect x={-32} y={-23} width={64} height={42} rx={6} fill="#4CC3F1" stroke="#33232E" strokeWidth={6} /><path d="M-14 28 H14" stroke="#33232E" strokeWidth={6} strokeLinecap="round" /><path d="M-7 -12 L10 -2 L-7 8Z" fill="#FFFFFF" /></g>,
  letter: <g><rect x={-32} y={-21} width={64} height={43} rx={4} fill="#FFF6E0" stroke="#33232E" strokeWidth={5} /><path d="M-30 -18 L0 5 L30 -18" fill="none" stroke="#33232E" strokeWidth={5} /></g>,
  heart: <path d="M0 26 C-46 -4 -24 -34 0 -12 C24 -34 46 -4 0 26Z" fill="#E2574C" />,
  book: <path d="M0 -16 Q-18 -26 -34 -18 V20 Q-18 12 0 22 Q18 12 34 20 V-18 Q18 -26 0 -16 V22" fill="#FFF6E0" stroke="#33232E" strokeWidth={5} strokeLinejoin="round" />,
  phone: <g><rect x={-17} y={-31} width={34} height={62} rx={7} fill="#33232E" /><rect x={-12} y={-24} width={24} height={44} fill="#7FD3F5" /></g>,
  lock: <Padlock x={0} y={-2} s={0.66} />,
  check: <g><circle r={30} fill="#2FA45A" /><Tick x={0} y={0} r={27} c="#FFFFFF" /></g>,
  cross: <g><circle r={30} fill="#D93A34" /><path d="M-11 -11 L11 11 M11 -11 L-11 11" stroke="#FFFFFF" strokeWidth={9} strokeLinecap="round" /></g>,
  sleep: <path d="M-26 -4 H-4 L-26 22 H-4 M6 -28 H24 L6 -8 H24" fill="none" stroke="#33232E" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />,
  money: <g><circle r={29} fill="#FFCE4F" stroke="#B97F1B" strokeWidth={5} /><circle r={17} fill="none" stroke="#B97F1B" strokeWidth={5} /></g>,
};
const BubbleView: React.FC<{ plan: StagePlan; b: Bubble; f: number }> = ({ plan, b, f }) => {
  if (f < b.from || f >= b.to) return null;
  const box = bubbleBox(plan, b, f, camAt(plan, f));
  const p = tween((f - b.from) / 30, 0, 0.22, ease.expoOut) * (1 - tween((f - b.to + 5) / 30, 0, 0.16, ease.sineInOut));
  const { x, y, w, h, tip } = box;
  const bx = clamp(tip.x, x + 26, x + w - 26);
  return (
    <>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0, transform: `scale(${p})`, transformOrigin: `${tip.x}px ${tip.y}px` }}>
        <g fill="#FFFFFF" stroke="#33232E" strokeWidth={4} strokeLinejoin="round">
          {b.text ? <path d={`M${x + 24} ${y} H${x + w - 24} Q${x + w} ${y} ${x + w} ${y + 24} V${y + h - 24} Q${x + w} ${y + h} ${x + w - 24} ${y + h} H${bx + 14} L${mix(0.8, bx, tip.x)} ${mix(0.8, y + h, tip.y)} L${bx - 14} ${y + h} H${x + 24} Q${x} ${y + h} ${x} ${y + h - 24} V${y + 24} Q${x} ${y} ${x + 24} ${y}Z`} />
            : <><circle cx={mix(0.35, bx, tip.x)} cy={mix(0.4, y + h, tip.y)} r={8} /><ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} /></>}
        </g>
        {b.icon ? <g transform={`translate(${x + w / 2} ${y + h / 2})`}>{ICON[b.icon]}</g> : null}
      </svg>
      {b.text && p > 0.95 ? <div style={{ position: "absolute", left: x, top: y, width: w, height: h, display: "flex", alignItems: "center", justifyContent: "center" }}><Text fit={b.text} color="#2A1F2C" align="center" /></div> : null}
    </>
  );
};

const World: React.FC<{ plan: StagePlan; f: number; zoom: number }> = ({ plan, f, zoom }) => {
  const { uid, min } = useScene();
  const here = plan.cast.filter((c) => actorAt(plan, c.id, f).here).map((c) => ({ ...c, ...actorAt(plan, c.id, f) }));
  const ps = plan.props.map((p) => ({ ...p, at: propAt(plan, p.id, f) }));
  const at = (l: (typeof ps)[0]) => l.at.loc;
  const used = new Set<string>();
  // a plant that plays a part must not have a double in the corner
  if (plan.props.some((p) => p.kind === "plant")) used.add("plant");
  for (const p of ps) { const l = at(p); if (l.t !== "at") continue; if (l.hung) used.add(l.x < 400 ? "w1" : l.x < 700 ? "w2" : "w3"); else if (PROPS[p.kind].tall && !l.on) used.add(`tall:f${Math.round((l.x - 180) / 230) + 1}`); }
  const night = starsOn(min);
  const one = (id: string) => {
    const b = plan.props.find((p) => p.id === id)!.kind === "camera" ? beamOf(plan, id, f) : null;
    const aim = b ? clamp((Math.atan2(b.x - b.l.x, b.y - b.l.y) * -180) / Math.PI, -62, 62) : Math.sin(f / 26) * 13;
    return <PropView key={id} plan={plan} id={id} f={f} zoom={zoom} aim={aim} />;
  };
  const inHand = (who: string, h: "a" | "b") => ps.filter((p) => { const l = at(p); return l.t === "hand" && l.who === who && l.h === h; }).map((p) => one(p.id));
  const lit = ps.filter((p) => ["tv", "laptop"].includes(p.kind) && p.at.vis > 0.5 && glow(viewOf({ ...p.at.st, scale: 1 }))).map((p) => ({ p, c: glow(viewOf({ ...p.at.st, scale: 1 })) }));
  return (
    <>
      <SetView set={plan.set} used={used} />
      {/* light of a screen on the wall and the floor: strongest at night */}
      {lit.map(({ p, c }) => <g key={p.id} opacity={(c === "red" ? 0.75 : 0.5 + 0.06 * Math.sin(f / 3) + 0.05 * Math.sin(f / 7.3)) * (0.35 + 0.65 * night) * (1 - 0.8 * (p.at.st.n.dim ?? 0))}><ellipse cx={p.at.x} cy={p.at.y - (p.kind === "tv" ? 172 : 60)} rx={p.kind === "tv" ? 330 : 170} ry={p.kind === "tv" ? 250 : 130} fill={`url(#${uid}-${c})`} />{p.kind === "tv" ? <ellipse cx={p.at.x} cy={FRONT} rx={360} ry={62} fill={`url(#${uid}-${c})`} /> : null}</g>)}
      {ps.filter((p) => { const l = at(p); return l.t === "at" && l.hung; }).map((p) => one(p.id))}
      {ps.filter((p) => { const l = at(p); return l.t === "at" && !l.hung && !l.on && p.kind !== "queue"; }).map((p) => one(p.id))}
      {ps.filter((p) => { const l = at(p); return l.t === "at" && !!l.on; }).map((p) => one(p.id))}
      {ps.filter((p) => p.kind === "queue").map((p) => one(p.id))}
      {ps.filter((p) => p.kind === "camera" && p.at.vis > 0.5).map((p) => <Beam key={p.id} plan={plan} id={p.id} f={f} />)}
      {[...here].sort((a, b) => b.body.sit - a.body.sit).map((c) => <Person key={c.id} id={c.id} body={c.body} look={{ ...c.look, wear: c.wear }} held={inHand(c.id, "a")} heldB={inHand(c.id, "b")} />)}
      {ps.filter((p) => p.kind === "camera" && p.at.vis > 0.5).map((p) => <Beam key={p.id} plan={plan} id={p.id} f={f} frame />)}
    </>
  );
};

export const StageClip: React.FC<{ spec: StageSpec; vo: StageVo }> = ({ spec, vo }) => {
  const f = useCurrentFrame();
  const { width } = useVideoConfig();
  // the plan first: a bad file must stop the render at once, not hide behind a font timeout
  const plan = React.useMemo(() => planStage(spec, vo), [spec, vo]);
  if (plan.problems.length) throw new Error(`stage-kit: ${spec.id}.stage.json is not valid (run tools/check-stage.cjs ${spec.id}):\n${plan.problems.join("\n")}`);
  const ready = useFonts();
  const K = React.useMemo(() => kitColors(plan.mood), [plan.mood]);
  if (!ready) return null;
  const min = minuteAt(plan, f);
  const tint = ambient(min);
  const soft = blend(tint, "#FFF6EE", 0.5);
  const cam = camAt(plan, f);
  const uid = `s${spec.id}`;
  const scene: Scene = { clock: f, min, L: (c) => blend(mult(c, tint), "#2E3F9E", 0.26 * nightOn(min)), A: (c) => mult(c, soft), T: TONES[plan.mood], zoom: cam.z, uid };
  const rolling = isRolling(plan, f);
  const cap = plan.captions.find((c) => f >= c.from && f < c.to);
  const slide = (from: number, to: number) => tween((f - from) / 30, 0, 0.3, ease.power3Out) * (1 - tween((f - to + 6) / 30, 0, 0.2, ease.sineInOut));
  const title = f < plan.titleTo ? 1 - tween((f - plan.titleTo + 8) / 30, 0, 0.26, ease.sineInOut) : 0;
  return (
    <AbsoluteFill style={{ background: scene.L(scene.T.wall), transform: width === W ? undefined : `scale(${width / W})`, transformOrigin: "0 0", width: W, height: H, overflow: "hidden" }}>
      <SceneCtx.Provider value={scene}>
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }}>
          <Defs uid={uid} />
          <g transform={`translate(${W / 2} ${H / 2}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}><World plan={plan} f={f} zoom={cam.z} /></g>
          {rolling ? (
            <g>
              {[90, 236, 418, 575].map((y, i) => <rect key={y} x={0} y={(y + f * (13 + i * 5)) % H} width={W} height={5 + i * 3} fill="#FFFFFF" opacity={0.2} />)}
              <g transform="translate(640 666) scale(0.6)"><circle r={74} fill={K.deep} opacity={0.88} />{[-32, 12].map((x) => <path key={x} transform={`translate(${x - (f % 8) * 0.9} 0)`} d="M20 -32 L-20 0 L20 32Z" fill="#FFFFFF" />)}</g>
            </g>
          ) : null}
        </svg>
        {plan.bubbles.map((b, i) => <BubbleView key={i} plan={plan} b={b} f={f} />)}
      </SceneCtx.Provider>
      {title > 0 ? (
        <div data-slot="title" style={{ position: "absolute", left: 24, top: CAPTION_Y + 6, height: H - CAPTION_Y - 14, display: "flex", alignItems: "center", gap: 20, padding: "0 18px 0 16px", background: K.deep, borderLeft: `10px solid ${K.bright}`, borderRadius: 12, transform: `translateY(${(1 - title) * 90}px)` }}>
          <Text fit={plan.episode} color="#FFFFFF" />
          <div style={{ width: 3, height: 42, background: K.bright, opacity: 0.6 }} />
          <div><Text fit={plan.name} color={K.bright} /><Text fit={plan.gloss} color={K.onDeepMuted} /></div>
        </div>
      ) : null}
      {cap && !rolling ? (
        <div data-slot="caption" style={{ position: "absolute", left: 0, top: CAPTION_Y + 6, width: W, height: H - CAPTION_Y - 16, display: "flex", justifyContent: "center", alignItems: "center", transform: `translateY(${(1 - slide(cap.from, cap.to)) * 100}px)` }}>
          <div style={{ background: "#FFFDF6", border: `3px solid ${light("#33232E", 0.1)}`, borderRadius: 16, padding: "6px 28px" }}><Text fit={cap.fit} color="#2A1F2C" align="center" /></div>
        </div>
      ) : null}
    </AbsoluteFill>
  );
};
