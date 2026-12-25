/** stage-kit/screens: what a TV, laptop, tablet or phone shows. Words only when they are ≥ 20 px on the frame, bars before. */
import React from "react";
import { emWidth } from "../scene-kit";
import { ease, look, mix, tween } from "../../../components/effects/motion/grammar";
import { clamp, dark, hash, useScene } from "./util";
import { VIEWS, type View } from "./vocab";

export type PState = {
  n: Record<string, number>;
  s: Record<string, { v: any; prev: any; since: number } | undefined>;
  /** size of one stage px on the frame, for text */
  scale: number;
  flip?: number;
  hung?: boolean;
};

const MINPX = 20;
export const fitSize = (s: string, w: number, max: number) => Math.min(max, w / Math.max(1, emWidth(s) * 1.02));
export const Words: React.FC<{ x: number; y: number; w: number; size: number; text: string; fill: string; scale: number; anchor?: "start" | "middle"; weight?: number }> = ({ x, y, w, size, text, fill, scale, anchor = "start", weight = 700 }) => {
  if (!text) return null;
  const fs = fitSize(text, w, size);
  if (fs * scale >= MINPX)
    return <text x={x} y={y} fontSize={fs} fontWeight={weight} fontFamily={look.font} fill={fill} textAnchor={anchor} style={{ whiteSpace: "pre" }}>{text}</text>;
  const bw = Math.min(w, emWidth(text) * fs * 0.96);
  return <rect x={anchor === "middle" ? x - bw / 2 : x} y={y - fs * 0.62} width={bw} height={fs * 0.5} rx={fs * 0.25} fill={fill} opacity={0.5} />;
};
export const Tick: React.FC<{ x: number; y: number; r: number; c: string; w?: number }> = ({ x, y, r, c, w = 0.3 }) => <path d={`M${x - r * 0.55} ${y + r * 0.02} L${x - r * 0.12} ${y + r * 0.45} L${x + r * 0.6} ${y - r * 0.42}`} fill="none" stroke={c} strokeWidth={r * w} strokeLinecap="round" strokeLinejoin="round" />;
export const Padlock: React.FC<{ x: number; y: number; s: number; c?: string }> = ({ x, y, s, c = "#FFC53D" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-20 2 V-20 A20 20 0 0 1 20 -20 V2" fill="none" stroke="#E9EDF5" strokeWidth={11} strokeLinecap="round" />
    <rect x={-34} y={-4} width={68} height={54} rx={10} fill={c} /><rect x={-34} y={34} width={68} height={16} rx={8} fill={dark(c, 0.18)} />
    <circle cy={18} r={8} fill="#5B3A12" /><path d="M-4 20 L-6 36 H6 L4 20Z" fill="#5B3A12" />
  </g>
);

const Cartoon: React.FC<{ w: number; h: number; clock: number }> = ({ w, h, clock }) => {
  const shot = Math.floor(clock / 54) % 3;
  const u = (clock % 54) / 54;
  const land = ["#69C95C", "#F0703C", "#5847BE"][shot];
  const b = Math.abs(Math.sin(clock / 5.2));
  const bx = -w * 0.32 + u * w * 0.62;
  return (
    <g>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={["#4CC3F1", "#FFB43D", "#8E6BE8"][shot]} />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={-w * 0.4 + ((i * 0.42 + 1.4 - u * 0.25) % 1.3) * w * 0.8} cy={-h * (0.3 - 0.07 * i)} rx={w * 0.085} ry={h * 0.065} fill="#FFFFFF" opacity={0.85} />)}
      <path d={`M${-w / 2} ${h * 0.24} Q${-w * 0.2} ${h * (0.06 + 0.02 * shot)} ${w * 0.06} ${h * 0.25} T${w / 2} ${h * 0.16} V${h / 2} H${-w / 2}Z`} fill={land} />
      <rect x={-w / 2} y={h * 0.36} width={w} height={h * 0.14} fill={dark(land, 0.18)} />
      <ellipse cx={bx} cy={h * 0.37} rx={w * 0.075 * (1.2 - b * 0.5)} ry={h * 0.022} fill="#1E1B3A" opacity={0.3} />
      <g transform={`translate(${bx} ${h * 0.24 - b * h * 0.34}) scale(${1 + 0.1 * (1 - b)} ${1 - 0.12 * (1 - b)})`}>
        <path d={`M${-w * 0.05} ${-h * 0.11} L${-w * 0.035} ${-h * 0.25} L${-w * 0.005} ${-h * 0.13} M${w * 0.05} ${-h * 0.11} L${w * 0.035} ${-h * 0.25} L${w * 0.005} ${-h * 0.13}`} fill="#FFF1C9" stroke="#FFF1C9" strokeWidth={w * 0.02} strokeLinejoin="round" />
        <circle r={h * 0.155} fill="#FFF1C9" />
        <circle cx={-w * 0.012} cy={-h * 0.025} r={h * 0.027} fill="#2B2140" /><circle cx={w * 0.052} cy={-h * 0.025} r={h * 0.027} fill="#2B2140" />
        <path d={`M${-w * 0.012} ${h * 0.035} Q${w * 0.02} ${h * 0.12} ${w * 0.052} ${h * 0.035}Z`} fill="#D9443F" />
      </g>
      <g transform={`translate(${w * 0.33} ${-h * 0.05 + Math.sin(clock / 7) * h * 0.05}) rotate(${clock * 3})`}>
        {[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d={`M0 0 L${h * 0.03} ${-h * 0.045} L0 ${-h * 0.13} L${-h * 0.03} ${-h * 0.045}Z`} fill="#FFF16B" />)}
      </g>
    </g>
  );
};

/** Curve of `chart` and of the medical device: calm, no values. */
export const curve = (x: number, y: number, w: number, h: number, k = 0) =>
  Array.from({ length: 25 }, (_, i) => { const u = i / 24; return `${i ? "L" : "M"}${(x + u * w).toFixed(1)} ${(y + h * (0.55 - 0.3 * Math.sin(u * 7 + k) - 0.12 * Math.sin(u * 17 + k * 2))).toFixed(1)}`; }).join("");

/** Countdown ring: what is left of `from`. */
export const Ring: React.FC<{ x: number; y: number; r: number; live: number; from: number; scale: number }> = ({ x, y, r, live, from, scale }) => {
  const p = clamp(live / Math.max(1, from));
  const low = p < 0.2;
  const c = low ? "#FF6A55" : "#FFC53D";
  const a = p * Math.PI * 2 - Math.PI / 2;
  const R = r * 0.8;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill="#1D2236" /><circle r={R} fill="none" stroke="#4A5170" strokeWidth={r * 0.2} />
      {p > 0.999 ? <circle r={R} fill="none" stroke={c} strokeWidth={r * 0.2} /> : p > 0.004 ? <path d={`M0 ${-R} A${R} ${R} 0 ${p > 0.5 ? 1 : 0} 1 ${Math.cos(a) * R} ${Math.sin(a) * R}`} fill="none" stroke={c} strokeWidth={r * 0.2} strokeLinecap="round" /> : null}
      <Words x={0} y={r * 0.27} w={r * 1.2} size={r * 0.78} text={String(Math.ceil(live - 0.001))} fill="#FFFFFF" scale={scale} anchor="middle" weight={900} />
    </g>
  );
};

/** One view, centred on 0,0 in a w × h glass. t = frames since it was shown, p = how far it is filled. */
const ViewDraw: React.FC<{ view: View; w: number; h: number; t: number; p: number; scale: number; id: string; ring?: { live: number; from: number } }> = ({ view, w, h, t, p, scale, id, ring }) => {
  const { clock, uid } = useScene();
  const tall = h > w;
  const u = Math.min(w, h) / 100; // design unit
  const v = view as any;
  const [L, R, TT] = [-w / 2 + 7 * u, w / 2 - 7 * u, -h / 2];
  const iw = R - L;
  const pop = tween(t / 30, 0, 0.35, ease.power3Out);
  const head = (c: string) => (v.title ? <Words x={L} y={TT + 17 * u} w={iw} size={12.5 * u} text={String(v.title)} fill={c} scale={scale} weight={800} /> : null);
  const base = (c: string) => <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={c} />;
  switch (view.type) {
    case "video": return <Cartoon w={w} h={h} clock={clock} />;
    case "locked": {
      const d = tween(t / 30, 0, 0.3, (x) => x * x);
      const k = tween(t / 30, 0.24, 0.22, ease.expoOut);
      const n = 7;
      return (
        <>
          <g transform={`translate(0 ${-(1 - d) * h})`}>
            {Array.from({ length: n }, (_, i) => <g key={i}><rect x={-w / 2} y={-h / 2 + (i * h) / n} width={w} height={h / n + 0.5} fill={i % 2 ? "#4A5170" : "#565E80"} /><rect x={-w / 2} y={-h / 2 + (i * h) / n} width={w} height={2 * u} fill="#7982A6" /><rect x={-w / 2} y={-h / 2 + ((i + 1) * h) / n - 2.4 * u} width={w} height={2.4 * u} fill="#363C57" /></g>)}
            <rect x={-w / 2} y={h / 2 - 6 * u} width={w} height={6 * u} fill="#E0453C" />
          </g>
          {k > 0 ? <g opacity={Math.min(1, k * 2)}><circle r={39 * u * k} fill="#D93A34" /><circle r={39 * u * k} fill="none" stroke="#FFFFFF" strokeWidth={3.4 * u} /><Padlock x={0} y={-5 * u} s={0.68 * u * mix(k, 1.5, 1)} /></g> : null}
        </>
      );
    }
    case "empty": return <>{base("#FDFCF7")}{[0.3, 0.45, 0.6, 0.75].map((y) => <rect key={y} x={L} y={TT + h * y} width={iw} height={1.4 * u} fill="#DDD8CC" />)}</>;
    case "loading": return <>{base("#F4F6FB")}<circle r={20 * u} fill="none" stroke="#D5DCEB" strokeWidth={6 * u} /><path transform={`rotate(${clock * 9})`} d={`M0 ${-20 * u} A${20 * u} ${20 * u} 0 0 1 ${20 * u} 0`} fill="none" stroke="#3E7BE0" strokeWidth={6 * u} strokeLinecap="round" /></>;
    case "timer": return <>{base("#2B3355")}<Ring x={0} y={0} r={42 * u} live={ring?.live ?? 0} from={ring?.from ?? 1} scale={scale} /></>;
    case "ok": case "error": {
      const good = view.type === "ok";
      const y = v.text ? -10 * u : 0;
      const q = 10 * u * pop;
      return (
        <>
          {base(good ? "#DDF5DF" : "#FBE0DC")}<circle cy={y} r={27 * u * pop} fill={good ? "#2FA45A" : "#D93A34"} />
          {good ? <Tick x={0} y={y} r={24 * u * pop} c="#FFFFFF" /> : <path d={`M${-q} ${y - q} L${q} ${y + q} M${q} ${y - q} L${-q} ${y + q}`} stroke="#FFFFFF" strokeWidth={7 * u} strokeLinecap="round" />}
          <Words x={0} y={33 * u} w={iw} size={13 * u} text={v.text ?? ""} fill={good ? "#17633A" : "#8E1F1B"} scale={scale} anchor="middle" weight={800} />
        </>
      );
    }
    case "message": {
      const lines: string[] = [];
      for (const x of String(v.text ?? "").split(" ")) if (lines.length && `${lines[lines.length - 1]} ${x}`.length <= (tall ? 10 : 18)) lines[lines.length - 1] += ` ${x}`; else lines.push(x);
      const lh = (tall ? 15 : 17) * u;
      const bh = lines.length * lh + 12 * u;
      return (
        <>
          {base("#DCE8F8")}<rect x={-w / 2} y={TT} width={w} height={23 * u} fill="#3E7BE0" />{head("#FFFFFF")}
          <g transform={`translate(${L} ${TT + 31 * u}) scale(${pop})`}>
            <path d={`M0 ${9 * u} Q0 0 ${9 * u} 0 H${iw - 9 * u} Q${iw} 0 ${iw} ${9 * u} V${bh - 9 * u} Q${iw} ${bh} ${iw - 9 * u} ${bh} H${14 * u} L${2 * u} ${bh + 7 * u} L${3 * u} ${bh - 2 * u} Q0 ${bh - 4 * u} 0 ${bh - 9 * u}Z`} fill="#FFFFFF" />
            {lines.map((s, i) => <Words key={i} x={7 * u} y={16 * u + i * lh} w={iw - 14 * u} size={12.5 * u} text={s} fill="#1E2A44" scale={scale} />)}
          </g>
        </>
      );
    }
    case "chat": {
      const ls = (v.lines ?? []) as string[];
      const rh = (h - 12 * u) / Math.max(3, ls.length);
      return (
        <>
          {base("#DCE8F8")}
          {ls.map((s, i) => {
            const on = tween(p * ls.length, i, 0.5, ease.power3Out);
            if (on <= 0) return null;
            const me = i % 2 === 1;
            const size = fitSize(s, iw * 0.84 - 10 * u, 11.5 * u);
            const bw = Math.min(iw * 0.88, emWidth(s) * size * 1.02 + 12 * u);
            return <g key={i} transform={`translate(${me ? R - bw * on : L} ${TT + 8 * u + i * rh}) scale(${on})`}><rect width={bw} height={rh * 0.78} rx={6 * u} fill={me ? "#2F69CE" : "#FFFFFF"} /><Words x={6 * u} y={rh * 0.39 + size * 0.36} w={bw - 10 * u} size={size} text={s} fill={me ? "#FFFFFF" : "#1E2A44"} scale={scale} /></g>;
          })}
        </>
      );
    }
    case "list": case "form": {
      const rows = ((view.type === "list" ? v.rows : v.fields) ?? []) as string[];
      const top = TT + (v.title ? 25 * u : 8 * u);
      const rh = (h / 2 - top - 5 * u) / Math.max(rows.length, 3);
      return (
        <>
          {base("#FFFDF7")}{v.title ? <rect x={-w / 2} y={TT} width={w} height={23 * u} fill="#D9E6FA" /> : null}{head("#1E2A44")}
          {rows.map((s, i) => {
            const q = clamp(p * rows.length - i);
            const y = top + i * rh;
            const size = Math.min(11.5 * u, rh * 0.6);
            if (view.type === "list")
              return <g key={i}><circle cx={L + 5 * u} cy={y + rh * 0.45} r={Math.min(6 * u, rh * 0.36)} fill={q > 0.5 ? "#2FA45A" : "#FFFFFF"} stroke={q > 0.5 ? "#2FA45A" : "#B8C0D0"} strokeWidth={1.6 * u} />{q > 0.5 ? <Tick x={L + 5 * u} y={y + rh * 0.45} r={5 * u} c="#FFFFFF" w={0.34} /> : null}<Words x={L + 16 * u} y={y + rh * 0.45 + size * 0.36} w={iw - 18 * u} size={size} text={s} fill={q > 0.5 ? "#17633A" : "#3A4560"} scale={scale} /></g>;
            const lw = iw * (tall ? 0.46 : 0.36);
            return <g key={i}><Words x={L} y={y + rh * 0.45 + size * 0.36} w={lw - 4 * u} size={size * 0.9} text={s} fill="#4A5570" scale={scale} /><rect x={L + lw} y={y + rh * 0.08} width={iw - lw} height={rh * 0.72} rx={2.5 * u} fill={q > 0.05 ? "#DDF2E1" : "#F0F2F7"} stroke={q > 0.05 ? "#6FBF85" : "#C6CDDB"} strokeWidth={1.2 * u} /><rect x={L + lw + 4 * u} y={y + rh * 0.35} width={(iw - lw - 8 * u) * (0.6 + 0.35 * hash(i + 4)) * q} height={rh * 0.2} rx={rh * 0.1} fill="#2C6B45" /></g>;
          })}
        </>
      );
    }
    case "chart": {
      const top = TT + (v.title ? 26 * u : 10 * u);
      const ch = h / 2 - top - 10 * u;
      const c = `${uid}-ch-${id}`;
      return (
        <>
          {base("#FFFDF7")}{head("#1E2A44")}{[0, 0.5, 1].map((g) => <rect key={g} x={L} y={top + ch * g} width={iw} height={1.2 * u} fill="#E2DED2" />)}
          <clipPath id={c}><rect x={L - 5 * u} y={top - 5 * u} width={(iw + 10 * u) * p} height={ch + 10 * u} /></clipPath>
          <g clipPath={`url(#${c})`}><path d={`${curve(L, top, iw, ch)} L${R} ${top + ch} L${L} ${top + ch}Z`} fill="#3E7BE0" opacity={0.16} /><path d={curve(L, top, iw, ch)} fill="none" stroke="#3E7BE0" strokeWidth={4 * u} strokeLinejoin="round" strokeLinecap="round" /></g>
        </>
      );
    }
    case "calendar": {
      const top = TT + (v.title ? 26 * u : 9 * u);
      const [cw, chh] = [iw / 7, (h / 2 - top - 6 * u) / 4];
      return <>{base("#FFFDF7")}{v.title ? <rect x={-w / 2} y={TT} width={w} height={22 * u} fill="#F7D0C8" /> : null}{head("#7A2A22")}{Array.from({ length: 28 }, (_, i) => <rect key={i} x={L + (i % 7) * cw + cw * 0.08} y={top + Math.floor(i / 7) * chh + chh * 0.08} width={cw * 0.84} height={chh * 0.84} rx={2.4 * u} fill={p * 28 > i + 0.5 ? ["#59B27A", "#F2B441", "#5B93E6"][i % 3] : "#ECE8DD"} />)}</>;
    }
    case "number": return <>{base("#FFF0C2")}<Words x={0} y={v.label ? 12 * u : 18 * u} w={iw} size={54 * u} text={String(v.value ?? "")} fill="#1E2A44" scale={scale} anchor="middle" weight={900} /><Words x={0} y={34 * u} w={iw} size={13 * u} text={String(v.label ?? "")} fill="#4A5570" scale={scale} anchor="middle" /></>;
    default: return <>{base("#171B2C")}<path d={`M${-w * 0.3} ${-h / 2} L${-w * 0.05} ${-h / 2} L${-w * 0.35} ${h / 2} L${-w / 2} ${h / 2} L${-w / 2} ${-h * 0.1}Z`} fill="#FFFFFF" opacity={0.07} /></>;
  }
};
export const viewOf = (st: PState): string => st.s.view?.v?.type ?? "off";
export const Glass: React.FC<{ st: PState; w: number; h: number; id: string; r?: number }> = ({ st, w, h, id, r = 4 }) => {
  const { uid } = useScene();
  const cur = st.s.view ?? { v: { type: "off" }, prev: undefined, since: 1e6 };
  const view = (cur.v ?? { type: "off" }) as View;
  const c = `${uid}-g-${id}`;
  const rg = st.s.ring?.v ? { live: st.n.live, from: st.s.ring.v.value as number } : undefined;
  const off = view.type === "off";
  // locked falls over the old picture, off squeezes it to a line, everything else wipes in from the left
  const p = tween(cur.since / 30, 0, 0.22, ease.power2Out);
  const locking = view.type === "locked";
  const old = cur.prev && (off ? cur.since < 16 : locking ? cur.since < 11 : p < 1);
  const sq = off && old ? { x: 1 - tween(cur.since / 30, 0.26, 0.24, ease.power2Out), y: Math.max(0.03, 1 - tween(cur.since / 30, 0, 0.26, ease.sineInOut)) } : { x: 1, y: 1 };
  const draw = (v: View, t: number, fill: number, key: string) => <ViewDraw view={v} w={w} h={h} t={t} p={fill} scale={st.scale} id={`${id}${key}`} ring={rg} />;
  const ru = Math.min(w, h) / 100;
  return (
    <g>
      <defs><clipPath id={c}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={r} /></clipPath><clipPath id={`${c}w`}><rect x={-w / 2} y={-h / 2} width={w * p} height={h} /></clipPath></defs>
      <g clipPath={`url(#${c})`}>
        {old && !off ? draw(cur.prev, 1e4, 1, "o") : null}
        <g clipPath={old && !off && !locking ? `url(#${c}w)` : undefined}>{draw(view, cur.since, st.n.fill ?? 1, "n")}</g>
        {old && off ? <g transform={`scale(${sq.x} ${sq.y})`}>{draw(cur.prev, 1e4, 1, "o")}<rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#FFFFFF" opacity={1 - sq.y} /></g> : null}
        {st.n.dim > 0.01 && !off ? <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#0B0E1C" opacity={st.n.dim * 0.86} /> : null}
        {rg && !off && !locking && view.type !== "timer" ? <Ring x={w / 2 - 25 * ru} y={-h / 2 + 25 * ru} r={20 * ru * tween((st.s.ring?.since ?? 99) / 30, 0, 0.35, ease.power3Out)} live={rg.live} from={rg.from} scale={st.scale} /> : null}
        <path d={`M${w * 0.18} ${-h / 2} L${w * 0.34} ${-h / 2} L${w * 0.02} ${h / 2} L${-w * 0.14} ${h / 2}Z`} fill="#FFFFFF" opacity={0.06} />
      </g>
    </g>
  );
};

const GLASS: Record<string, [number, number]> = { tv: [286, 162], laptop: [136, 86], tablet: [110, 74], phone: [47, 86] };
/** Size in stage px of the smallest words the agent wrote into a view: the camera must bring them to 20 px. */
export const viewTextSize = (kind: string, view: View): number => {
  const g = GLASS[kind];
  if (!g || !VIEWS[view.type]) return Infinity;
  const u = Math.min(g[0], g[1]) / 100;
  const iw = g[0] - 14 * u;
  const tall = g[1] > g[0];
  const v = view as any;
  const s: number[] = [Infinity];
  const add = (t: unknown, w: number, size: number) => { if (t) s.push(fitSize(String(t), w, size)); };
  const each = (l: unknown) => (Array.isArray(l) ? l : []);
  const rh = (n: number) => (g[1] - (v.title ? 30 : 13) * u) / Math.max(n, 3);
  if (view.type === "message") String(v.text).split(" ").forEach((x) => add(x, iw - 14 * u, 12.5 * u));
  each(v.lines).forEach((x) => add(x, iw * 0.84 - 10 * u, 11.5 * u));
  each(v.rows).forEach((x, _, l) => add(x, iw - 18 * u, Math.min(11.5 * u, rh(l.length) * 0.6)));
  each(v.fields).forEach((x, _, l) => add(x, iw * (tall ? 0.46 : 0.36) - 4 * u, Math.min(11.5 * u, rh(l.length) * 0.6) * 0.9));
  if (view.type === "ok" || view.type === "error") add(v.text, iw, 13 * u);
  if (view.type === "number") { add(v.value, iw, 54 * u); add(v.label, iw, 13 * u); }
  add(v.title, iw, 12.5 * u);
  return Math.min(...s);
};
