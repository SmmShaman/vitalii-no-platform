/** stage-kit/sets: the places. Each draws its back wall and floor, leaves the anchors free, and fills the wall anchors nobody uses. */
import React from "react";
import { FLOOR_X, WALL_X, WALL_Y, blend, dark, hash, lampOn, light, skyLow, skyTop, starsOn, useScene } from "./util";

export type SetName = "livingroom" | "study" | "street" | "workshop";
/** `tall` = floor anchors where a tall prop (door, shelf, server) does not hide the set's window or bookcase. */
export const SETS: Record<SetName, { tall: string[]; has: string }> = {
  livingroom: { tall: ["f1", "f2", "f5"], has: "a big window, a rug, a ceiling lamp" },
  study: { tall: ["f1", "f5"], has: "a wall of books, a small window" },
  street: { tall: ["f1", "f2", "f3", "f4", "f5"], has: "five house fronts, one behind each floor anchor, open sky" },
  workshop: { tall: ["f1", "f5"], has: "a board of tools, a factory window, crates" },
};
type P = { used: Set<string> };
const FLOOR_Y = 540;

/** Sky seen through any opening, drawn in its own clip. */
const Sky: React.FC<{ x: number; y: number; w: number; h: number; id: string; land?: boolean }> = ({ x, y, w, h, id, land = true }) => {
  const { min, uid, L } = useScene();
  const day = ((min / 60) % 24 + 24) % 24;
  const stars = starsOn(min);
  // sun from 5 to 21, moon from 18 to 6
  const sun = (day - 5) / 16;
  const moon = (((day - 18) % 24) + 24) % 24 / 12;
  const arc = (p: number) => ({ cx: x + w * (0.05 + 0.9 * p), cy: y + h * (0.95 - 0.78 * Math.sin(Math.PI * p)) });
  const g = `${uid}-sky-${id}`;
  return (
    <g>
      <defs>
        <linearGradient id={g} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={skyTop(min)} /><stop offset="1" stopColor={skyLow(min)} /></linearGradient>
        <clipPath id={`${g}-c`}><rect x={x} y={y} width={w} height={h} /></clipPath>
      </defs>
      <g clipPath={`url(#${g}-c)`}>
        <rect x={x} y={y} width={w} height={h} fill={`url(#${g})`} />
        {stars > 0.02 ? Array.from({ length: Math.round((w * h) / 2600) }, (_, i) => <circle key={i} cx={x + hash(i) * w} cy={y + hash(i + 50) * h * 0.75} r={1.3 + hash(i + 9) * 1.4} fill="#FFF6D8" opacity={stars * 0.9} />) : null}
        {sun > -0.05 && sun < 1.05 ? <><circle {...arc(sun)} r={Math.min(w, h) * 0.24} fill="#FFE9A8" opacity={0.35} /><circle {...arc(sun)} r={Math.min(w, h) * 0.145} fill="#FFD75E" /></> : null}
        {stars > 0.3 && moon >= 0 && moon <= 1.02 ? <g><circle {...arc(moon)} r={Math.min(w, h) * 0.12} fill="#FFF3CE" /><circle cx={arc(moon).cx + Math.min(w, h) * 0.055} cy={arc(moon).cy - Math.min(w, h) * 0.03} r={Math.min(w, h) * 0.1} fill={blend(skyTop(min), skyLow(min), 0.4)} /></g> : null}
        {land ? (
          <>
            <path d={`M${x} ${y + h * 0.78} Q${x + w * 0.25} ${y + h * 0.56} ${x + w * 0.55} ${y + h * 0.76} T${x + w} ${y + h * 0.66} V${y + h} H${x}Z`} fill={L("#8DBFA0")} />
            <path d={`M${x} ${y + h * 0.9} Q${x + w * 0.4} ${y + h * 0.74} ${x + w} ${y + h * 0.9} V${y + h} H${x}Z`} fill={L("#6FA97F")} />
          </>
        ) : null}
      </g>
    </g>
  );
};

const Window: React.FC<{ x: number; y: number; w: number; h: number; id: string; curtain?: string; bars?: number; frame?: string }> = ({ x, y, w, h, id, curtain, bars = 2, frame = "#FFFDF7" }) => {
  const { L } = useScene();
  const fr = L(frame);
  return (
    <g>
      <rect x={x - 12} y={y - 12} width={w + 24} height={h + 24} rx={5} fill={L(dark(frame, 0.14))} />
      <rect x={x - 9} y={y - 12} width={w + 18} height={h + 20} rx={4} fill={fr} />
      <Sky x={x} y={y} w={w} h={h} id={id} />
      {Array.from({ length: bars - 1 }, (_, i) => <rect key={i} x={x + (w * (i + 1)) / bars - 4} y={y} width={8} height={h} fill={fr} />)}
      <rect x={x} y={y + h * 0.42} width={w} height={7} fill={fr} />
      <path d={`M${x + w * 0.08} ${y + h * 0.36} L${x + w * 0.24} ${y + 8} L${x + w * 0.32} ${y + 8} L${x + w * 0.14} ${y + h * 0.36}Z`} fill="#FFFFFF" opacity={0.22} />
      <rect x={x - 22} y={y + h + 8} width={w + 44} height={13} rx={4} fill={fr} />
      <rect x={x - 22} y={y + h + 17} width={w + 44} height={5} rx={2} fill={L(dark(frame, 0.2))} />
      {curtain ? (
        <>
          {[-1, 1].map((s) => {
            const cx = s < 0 ? x - 16 : x + w + 16;
            return (
              <g key={s}>
                <path d={`M${cx - s * 6 * -1} ${y - 26} L${cx - s * 52} ${y - 26} Q${cx - s * 50} ${y + h * 0.5} ${cx - s * 24} ${y + h * 0.66} Q${cx - s * 26} ${y + h * 0.9} ${cx - s * 34} ${y + h + 44} L${cx + s * 14} ${y + h + 44} Z`} fill={L(curtain)} />
                <path d={`M${cx - s * 34} ${y - 26} Q${cx - s * 30} ${y + h * 0.5} ${cx - s * 8} ${y + h * 0.66} L${cx - s * 6} ${y + h + 44} M${cx - s * 12} ${y - 26} Q${cx - s * 10} ${y + h * 0.4} ${cx + s * 2} ${y + h * 0.66}`} stroke={L(dark(curtain, 0.16))} strokeWidth={5} fill="none" opacity={0.7} />
              </g>
            );
          })}
          <rect x={x - 48} y={y - 34} width={w + 96} height={8} rx={4} fill={L("#8C5B3C")} />
          <circle cx={x - 50} cy={y - 30} r={8} fill={L("#8C5B3C")} /><circle cx={x + w + 50} cy={y - 30} r={8} fill={L("#8C5B3C")} />
        </>
      ) : null}
    </g>
  );
};

/** Wall with a gradient, a lower panel and a plank floor in perspective. */
const Room: React.FC<{ panel?: boolean; wall: string; wall2: string; trim: string; floor: string; floor2: string; planks?: boolean; stripes?: boolean }> = ({ panel, wall, wall2, trim, floor, floor2, planks = true, stripes }) => {
  const { L, uid } = useScene();
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-wall`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={L(blend(wall, wall2, 0.45))} /><stop offset="0.6" stopColor={L(wall)} /><stop offset="1" stopColor={L(wall)} /></linearGradient>
        <linearGradient id={`${uid}-floor`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={L(floor2)} /><stop offset="0.5" stopColor={L(floor)} /><stop offset="1" stopColor={L(light(floor, 0.06))} /></linearGradient>
      </defs>
      <rect x={-60} y={-40} width={1400} height={FLOOR_Y + 40} fill={`url(#${uid}-wall)`} />
      {stripes ? Array.from({ length: 24 }, (_, i) => <rect key={i} x={-40 + i * 57} y={-40} width={26} height={FLOOR_Y + 40} fill={L(wall2)} opacity={0.28} />) : null}
      {panel ? (
        <g>
          <rect x={-60} y={392} width={1400} height={148} fill={L(blend(wall2, trim, 0.25))} />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-34 + i * 114} y={412} width={92} height={100} rx={4} fill="none" stroke={L(blend(wall2, trim, 0.72))} strokeWidth={4} />)}
          <rect x={-60} y={384} width={1400} height={11} fill={L(trim)} />
        </g>
      ) : null}
      <rect x={-60} y={FLOOR_Y} width={1400} height={240} fill={`url(#${uid}-floor)`} />
      {planks ? (
        <g stroke={L(dark(floor2, 0.12))} strokeWidth={2} opacity={0.55}>
          {[556, 580, 614, 660, 720].map((y) => <path key={y} d={`M-60 ${y} H1340`} />)}
          {Array.from({ length: 5 }, (_, r) => {
            const ys = [540, 556, 580, 614, 660, 720];
            return Array.from({ length: 6 }, (_, i) => {
              const u = (i + (r % 2) * 0.5 + 0.2 * hash(r)) / 5.5 - 0.5;
              const X = (y: number) => 640 + u * (1300 + (y - 540) * 3.2);
              return <path key={`${r}-${i}`} d={`M${X(ys[r])} ${ys[r]} L${X(ys[r + 1])} ${ys[r + 1]}`} />;
            });
          })}
        </g>
      ) : null}
      <rect x={-60} y={FLOOR_Y - 13} width={1400} height={15} fill={L(trim)} />
      <rect x={-60} y={FLOOR_Y + 2} width={1400} height={7} fill={L(dark(floor2, 0.3))} opacity={0.45} />
    </g>
  );
};

const Plant: React.FC<{ x: number; y: number; s?: number; c?: string }> = ({ x, y, s = 1, c = "#D8694F" }) => {
  const { L, clock } = useScene();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-62, -36, -12, 14, 38, 60].map((a, i) => (
        <g key={a} transform={`translate(0 -58) rotate(${a + Math.sin(clock / 40 + i) * 1.3})`}>
          <path d={`M0 0 C-22 -44 -16 ${-100 - (i % 3) * 18} 0 ${-128 - (i % 3) * 20} C16 ${-100 - (i % 3) * 18} 22 -44 0 0Z`} fill={L(i % 2 ? "#4E9A66" : "#3C8157")} />
          <path d={`M0 -4 L0 ${-108 - (i % 3) * 18}`} stroke={L("#2F6B47")} strokeWidth={2.5} opacity={0.6} />
        </g>
      ))}
      <path d="M-34 -62 L34 -62 L26 0 L-26 0Z" fill={L(c)} />
      <rect x={-38} y={-70} width={76} height={15} rx={4} fill={L(light(c, 0.15))} />
    </g>
  );
};

/** Something for a wall anchor that no prop uses. */
const Picture: React.FC<{ x: number; k: number }> = ({ x, k }) => {
  const { L, T } = useScene();
  const [w, h] = k % 2 ? [86, 104] : [112, 84];
  const y = WALL_Y - 4;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-w / 2 + 4} y={-h / 2 + 7} width={w} height={h} rx={3} fill={L(dark(T.wall2, 0.35))} opacity={0.4} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={3} fill={L(T.wood)} />
      <rect x={-w / 2 + 8} y={-h / 2 + 8} width={w - 16} height={h - 16} fill={L("#FFF8E8")} />
      {k % 3 === 0 ? (
        <><path d={`M${-w / 2 + 8} ${h / 2 - 8} L-12 -8 L8 14 L20 2 L${w / 2 - 8} ${h / 2 - 8}Z`} fill={L("#7FAE9A")} /><circle cx={20} cy={-14} r={8} fill={L("#F2B441")} /></>
      ) : k % 3 === 1 ? (
        <><path d="M0 30 L0 -8" stroke={L("#4E9A66")} strokeWidth={4} /><path d="M0 6 Q-22 2 -20 -14 Q-4 -12 0 6Z M0 14 Q22 8 20 -8 Q4 -6 0 14Z" fill={L("#4E9A66")} /><circle cy={-18} r={13} fill={L("#E2694F")} /><circle cy={-18} r={5} fill={L("#F2C95C")} /></>
      ) : (
        <><circle cx={-12} cy={2} r={19} fill={L(T.rug)} /><path d="M-4 24 A20 20 0 0 1 36 24Z" fill={L(T.accent)} opacity={0.8} /></>
      )}
    </g>
  );
};
const FreeWalls: React.FC<P> = ({ used }) => <>{Object.entries(WALL_X).map(([a, x], i) => (used.has(a) ? null : <Picture key={a} x={x} k={i} />))}</>;

const Pendant: React.FC<{ x: number; c: string }> = ({ x, c }) => {
  const { L, min, uid } = useScene();
  const on = lampOn(min);
  return (
    <g>
      <path d={`M${x} -40 V34`} stroke={L("#5B4638")} strokeWidth={4} />
      <path d={`M${x - 50} 84 C${x - 48} 48 ${x - 22} 32 ${x} 32 C${x + 22} 32 ${x + 48} 48 ${x + 50} 84Z`} fill={on > 0.1 ? blend(L(c), light(c, 0.25), on) : L(c)} />
      <ellipse cx={x} cy={84} rx={50} ry={8} fill={on > 0.1 ? "#FFF0BC" : L(dark(c, 0.3))} />
      {on > 0.02 ? <ellipse cx={x} cy={150} rx={330} ry={250} fill={`url(#${uid}-warm)`} opacity={on * 0.55} /> : null}
    </g>
  );
};

const Living: React.FC<P> = ({ used }) => {
  const { L, T } = useScene();
  return (
    <g>
      <Room {...T} panel />
      <Window x={652} y={58} w={206} h={222} id="lw" curtain={T.curtain} />
      <Pendant x={410} c={T.accent} />
      <FreeWalls used={used} />
      {used.has("plant") ? null : <Plant x={1226} y={574} s={1.05} c={T.fabric} />}
      <ellipse cx={640} cy={634} rx={470} ry={50} fill={L(T.rug2)} />
      <ellipse cx={640} cy={631} rx={462} ry={47} fill={L(T.rug)} />
      <ellipse cx={640} cy={631} rx={410} ry={39} fill="none" stroke={L(light(T.rug, 0.45))} strokeWidth={5} strokeDasharray="26 12" />
    </g>
  );
};

const BOOKC = ["#D4603A", "#3F8A85", "#EFB02E", "#4F6FB4", "#8E4A86", "#F3E3C3", "#5C9A4B", "#B4493F"];
const Bookcase: React.FC<{ x: number; y: number; w: number; h: number; rows: number }> = ({ x, y, w, h, rows }) => {
  const { L, T } = useScene();
  const rh = (h - 14) / rows;
  return (
    <g>
      <rect x={x - 12} y={y - 12} width={w + 24} height={h + 12} rx={4} fill={L(T.wood)} />
      {Array.from({ length: rows }, (_, r) => {
        const top = y + r * rh;
        const books: React.ReactNode[] = [];
        let bx = x + 6;
        for (let i = 0; bx < x + w - 22; i++) {
          const k = hash(r * 31 + i);
          if (k > 0.9) { bx += 26; continue; }
          const bw = 11 + Math.round(hash(r * 17 + i + 3) * 11);
          const bh = rh * (0.58 + hash(r * 7 + i + 90) * 0.24);
          const c = BOOKC[Math.floor(hash(r * 13 + i * 5) * BOOKC.length)];
          books.push(<g key={i}><rect x={bx} y={top + rh - 9 - bh} width={bw} height={bh} rx={2} fill={L(blend(c, T.wall2, 0.28))} /><rect x={bx} y={top + rh - 9 - bh * 0.8} width={bw} height={5} fill={L(light(c, 0.55))} opacity={0.6} /></g>);
          bx += bw + 1.5;
        }
        return <g key={r}><rect x={x} y={top} width={w} height={rh - 9} fill={L(dark(T.wood, 0.42))} />{books}</g>;
      })}
    </g>
  );
};

const Study: React.FC<P> = ({ used }) => {
  const { L, T } = useScene();
  return (
    <g>
      <Room {...T} stripes />
      <Bookcase x={640} y={48} w={232} h={486} rows={5} />
      <Window x={352} y={58} w={88} h={176} id="sw" bars={2} />
      <FreeWalls used={used} />
      {used.has("plant") ? null : <Plant x={1226} y={574} s={0.95} c={T.rug} />}
      <ellipse cx={640} cy={636} rx={430} ry={46} fill={L(T.rug2)} />
      <ellipse cx={640} cy={633} rx={422} ry={43} fill={L(T.rug)} />
      <ellipse cx={640} cy={633} rx={350} ry={34} fill={L(light(T.rug, 0.18))} />
    </g>
  );
};

const FRONTS = ["#F2B28C", "#F6D58B", "#A9CDB8", "#E99B87", "#B9C6E6", "#F2B28C", "#F6D58B"];
const Street: React.FC<P> = ({ used }) => {
  const { L, T, min, uid } = useScene();
  const on = Math.max(lampOn(min), 0);
  return (
    <g>
      <Sky x={-60} y={-40} w={1400} h={600} id="st" land={false} />
      <path d="M-60 250 Q200 120 460 230 T1000 200 T1340 240 V560 H-60Z" fill={L("#9CC4AE")} />
      {[-50, ...Object.values(FLOOR_X), 1330].map((cx, i) => {
        const f = `f${i}`;
        const c = blend(FRONTS[i], T.wall, 0.22);
        const top = [96, 78, 100, 70, 92, 80, 96][i];
        const x = cx - 115;
        const lit = i % 2 === 0 ? on : on * 0.35;
        const glass = (g: number) => blend(L("#7FA8C4"), "#FFE3A0", g);
        return (
          <g key={i}>
            <path d={`M${x - 6} ${top + 4} L${cx} ${top - 72} L${x + 236} ${top + 4}Z`} fill={L(i % 2 ? "#A9513C" : "#6D5A6E")} />
            <path d={`M${x + 30} ${top + 6} L${cx} ${top - 48} L${x + 200} ${top + 6}Z`} fill={L(light(c, 0.12))} />
            <rect x={x} y={top} width={230} height={550 - top} fill={L(c)} />
            <rect x={x} y={top} width={230} height={8} fill={L(dark(c, 0.16))} />
            <rect x={x} y={top + 8} width={5} height={550 - top} fill={L(dark(c, 0.2))} opacity={0.6} />
            {Array.from({ length: 9 }, (_, k) => <path key={k} d={`M${x + 5} ${top + 46 + k * 48} H${x + 230}`} stroke={L(dark(c, 0.12))} strokeWidth={2} opacity={0.5} />)}
            {/* upper windows, clear of the wall anchors and of a door */}
            {[-34, 34].map((dx) => (
              <g key={dx}>
                <rect x={cx + dx - 25} y={top + 20} width={50} height={62} rx={3} fill={L("#FFFDF5")} />
                <rect x={cx + dx - 20} y={top + 25} width={40} height={52} fill={glass(lit)} />
                <path d={`M${cx + dx} ${top + 25} v52 M${cx + dx - 20} ${top + 48} h40`} stroke={L("#FFFDF5")} strokeWidth={4} />
              </g>
            ))}
            {used.has(`tall:${f}`) ? null : (
              <g>
                <rect x={cx - 66} y={262} width={132} height={136} rx={4} fill={L("#FFFDF5")} />
                <rect x={cx - 58} y={270} width={116} height={120} fill={glass(on)} />
                <path d={`M${cx} 270 v120 M${cx - 58} 316 h116`} stroke={L("#FFFDF5")} strokeWidth={6} />
                <path d={`M${cx - 50} 306 L${cx - 28} 274 L${cx - 14} 274 L${cx - 42} 312Z`} fill="#FFFFFF" opacity={0.25} />
                <rect x={cx - 74} y={398} width={148} height={24} rx={4} fill={L(T.wood)} />
                {[-54, -28, 0, 28, 54].map((d, k) => <g key={d}><circle cx={cx + d} cy={392} r={13} fill={L("#5C9A63")} /><circle cx={cx + d} cy={386} r={6.5} fill={L(k % 2 ? "#F2C95C" : "#E2694F")} /></g>)}
              </g>
            )}
            <rect x={x} y={516} width={230} height={34} fill={L(dark(c, 0.26))} />
          </g>
        );
      })}
      <defs><linearGradient id={`${uid}-pave`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={L("#C9BBB0")} /><stop offset="1" stopColor={L("#E2D7CB")} /></linearGradient></defs>
      <rect x={-60} y={548} width={1400} height={104} fill={`url(#${uid}-pave)`} />
      <g stroke={L("#AE9F95")} strokeWidth={2.5} opacity={0.6}>
        <path d="M-60 590 H1340" />
        {Array.from({ length: 13 }, (_, i) => { const u = i / 12 - 0.5; return <path key={i} d={`M${640 + u * 1300} 548 L${640 + u * 1640} 652`} />; })}
      </g>
      <rect x={-60} y={650} width={1400} height={12} fill={L("#F5EDE2")} />
      <rect x={-60} y={662} width={1400} height={130} fill={L("#6B6775")} />
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-20 + i * 180} y={700} width={90} height={8} rx={3} fill={L("#F1E7CF")} opacity={0.8} />)}
    </g>
  );
};

const Workshop: React.FC<P> = ({ used }) => {
  const { L, T } = useScene();
  const steel = L("#7C8797");
  const steelD = L("#5A6474");
  const grip = L("#D9543F");
  return (
    <g>
      <Room {...T} wall={blend(T.wall, "#D9B79A", 0.45)} wall2={blend(T.wall2, "#C79A7A", 0.45)} floor="#B9ADA6" floor2="#A89B95" trim="#8A7468" />
      <g stroke={L(blend(T.wall2, "#A9785C", 0.5))} strokeWidth={2.5} opacity={0.45}>
        {Array.from({ length: 13 }, (_, r) => <path key={r} d={`M-60 ${r * 41} H1340`} />)}
        {Array.from({ length: 13 }, (_, r) => Array.from({ length: 13 }, (_, i) => <path key={`${r}-${i}`} d={`M${-40 + i * 112 + (r % 2) * 56} ${r * 41} v41`} />))}
      </g>
      <Window x={352} y={58} w={88} h={176} id="ww" bars={2} frame="#5E5A66" />
      {/* tool board */}
      <rect x={640} y={64} width={232} height={236} rx={8} fill={L("#8A5F42")} />
      <rect x={648} y={72} width={216} height={220} rx={5} fill={L("#D9AE7C")} />
      {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={664 + (i % 10) * 20.5} cy={88 + Math.floor(i / 10) * 31} r={2} fill={L("#A97F55")} />)}
      <g>
        <path d="M676 100 h42 v18 h-14 v82 h-13 v-82 h-15Z" fill={steel} /><rect x={689} y={150} width={17} height={66} rx={6} fill={grip} />
        <g transform="translate(756 98)"><path d="M-16 0 Q-22 24 -6 32 L-7 104 Q0 112 7 104 L6 32 Q22 24 16 0 L8 0 L8 16 L-8 16 L-8 0Z" fill={steelD} /></g>
        <path d="M800 104 L850 104 L846 176 L800 122Z" fill={steel} /><rect x={792} y={92} width={44} height={22} rx={8} fill={L("#EFB02E")} />
        <rect x={804} y={196} width={9} height={52} rx={3} fill={steel} /><rect x={799} y={236} width={19} height={42} rx={7} fill={L("#3F8A85")} />
        <rect x={834} y={196} width={9} height={46} rx={3} fill={steel} /><rect x={829} y={230} width={19} height={42} rx={7} fill={grip} />
        <circle cx={736} cy={252} r={24} fill="none" stroke={L("#3F6FA0")} strokeWidth={9} />
      </g>
      <FreeWalls used={used} />
      {/* crates at the edge */}
      {[[1186, 480, 108], [1204, 386, 92]].map(([x, y, s], i) => (
        <g key={i}><rect x={x} y={y} width={s} height={s * 0.9} fill={L("#B98455")} /><rect x={x + 7} y={y + 7} width={s - 14} height={s * 0.9 - 14} fill={L("#CF9B68")} /><path d={`M${x + 7} ${y + 7} L${x + s - 7} ${y + s * 0.9 - 7}`} stroke={L("#B98455")} strokeWidth={9} /></g>
      ))}
      <ellipse cx={640} cy={638} rx={520} ry={44} fill={L("#C9BEB6")} opacity={0.7} />
    </g>
  );
};

const DRAW: Record<SetName, React.FC<P>> = { livingroom: Living, study: Study, street: Street, workshop: Workshop };
/** `used`: wall anchors with a prop on them, and "tall:f3" for floor anchors with a tall prop. */
export const SetView: React.FC<{ set: SetName; used: Set<string> }> = ({ set, used }) => {
  const D = DRAW[set];
  return <D used={used} />;
};
