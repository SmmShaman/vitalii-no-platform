/** stage-kit/props: drawings. Origin = bottom centre of the prop, up is negative. State comes in, nothing is remembered. */
import React from "react";
import { ease, mix, tween } from "../../../components/effects/motion/grammar";
import { blend, clamp, dark, hash, light, smooth, useScene } from "./util";
import { Glass, Words, curve, viewOf, type PState } from "./screens";

type D = React.FC<{ st: PState; id: string }>;
const Tv: D = ({ st, id }) => {
  const { A, T, clock } = useScene();
  const type = viewOf(st);
  const locked = type === "locked";
  return (
    <g>
      <path d="M-128 -72 H128 V-8 H-128Z" fill={A(T.wood)} />
      <rect x={-134} y={-78} width={268} height={11} rx={3} fill={A(light(T.wood, 0.14))} />
      {[-84, 0, 84].map((x) => <g key={x}><rect x={x - 38} y={-60} width={76} height={42} rx={3} fill={A(dark(T.wood, 0.14))} /><rect x={x - 11} y={-43} width={22} height={5} rx={2.5} fill={A("#F0C25A")} /></g>)}
      <path d="M-112 -8 l6 8 h8 l2 -8Z M98 -8 l2 8 h8 l6 -8Z" fill={A(dark(T.wood, 0.35))} />
      <path d="M-34 -84 L34 -84 L42 -76 L-42 -76Z" fill={A("#2A2E42")} />
      <rect x={-152} y={-262} width={304} height={180} rx={9} fill={locked ? "#B9302B" : A("#2A2E42")} />
      <g transform="translate(0 -172)"><Glass st={st} w={286} h={162} id={id} /></g>
      <circle cx={138} cy={-86} r={3} fill={locked ? "#FF5A4E" : type !== "off" ? "#6BE28F" : "#6A6F86"} opacity={0.7 + 0.3 * Math.sin(clock / 9)} />
    </g>
  );
};
const Laptop: D = ({ st, id }) => {
  const { A } = useScene();
  return (
    <g>
      <rect x={-74} y={-110} width={148} height={100} rx={7} fill={A("#4B5468")} /><g transform="translate(0 -60)"><Glass st={st} w={136} h={86} id={id} r={3} /></g>
      <path d="M-74 -11 H74 L82 -2 Q82 1 78 1 H-78 Q-82 1 -82 -2Z" fill={A("#C9CFDB")} /><path d="M-18 -11 H18 L20 -7 H-20Z" fill={A("#9BA4B5")} />
    </g>
  );
};
const Tablet: D = ({ st, id }) => { const { A } = useScene(); return <g><rect x={-62} y={-88} width={124} height={88} rx={8} fill={A("#3B4256")} /><g transform="translate(0 -44)"><Glass st={st} w={110} h={74} id={id} r={3} /></g></g>; };
const Phone: D = ({ st, id }) => { const { A } = useScene(); return <g><rect x={-27} y={-98} width={54} height={98} rx={9} fill={A("#2E3448")} /><g transform="translate(0 -49)"><Glass st={st} w={47} h={86} id={id} r={5} /></g><rect x={-7} y={-94} width={14} height={2.6} rx={1.3} fill="#6A728A" /></g>; };

const Clock: D = () => {
  const { min, A, T } = useScene();
  return (
    <g transform="translate(0 -56)">
      <circle cx={4} cy={6} r={55} fill="#2A1530" opacity={0.16} /><circle r={55} fill={A(T.accent)} /><circle r={45} fill={light(A("#FFFDF5"), 0.3)} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} transform={`rotate(${i * 30})`} x={-2} y={-41} width={4} height={i % 3 ? 6 : 11} rx={2} fill="#4A3B4A" />)}
      <rect transform={`rotate(${((min / 60) % 12) * 30})`} x={-4} y={-26} width={8} height={32} rx={4} fill="#33232E" /><rect transform={`rotate(${(min % 60) * 6})`} x={-2.8} y={-38} width={5.6} height={45} rx={2.8} fill="#33232E" /><circle r={5.5} fill="#E2574C" />
    </g>
  );
};
const Calendar: D = ({ st }) => {
  const { A } = useScene();
  const { day: d, mark } = st.n;
  const fr = d - Math.floor(d);
  return (
    <g>
      <rect x={-52} y={-112} width={112} height={114} rx={6} fill="#2A1530" opacity={0.16} /><rect x={-56} y={-116} width={112} height={114} rx={6} fill={A("#FFFDF5")} />
      <path d="M-56 -86 V-110 Q-56 -116 -50 -116 H50 Q56 -116 56 -110 V-86Z" fill={A("#C93A36")} />{[-28, 28].map((x) => <rect key={x} x={x - 3} y={-122} width={6} height={16} rx={3} fill={A("#5C6680")} />)}
      <Words x={0} y={-93} w={80} size={21} text={String(st.s.month?.v ?? "")} fill="#FFFFFF" scale={st.scale} anchor="middle" weight={800} />
      <Words x={0} y={-24} w={90} size={62} text={String(fr > 0.02 ? Math.ceil(d) : Math.round(d))} fill="#33232E" scale={st.scale} anchor="middle" weight={900} />
      {mark > 0 ? <ellipse cy={-46} rx={47} ry={35} fill="none" stroke="#D9443F" strokeWidth={6} pathLength={1} strokeDasharray={`${mark} 2`} transform="rotate(-8 0 -46)" strokeLinecap="round" /> : null}
      {fr > 0.02 && fr < 0.98 ? <g transform={`translate(${fr * 26} ${fr * 78}) rotate(${fr * 24} 0 -40)`} opacity={clamp((1 - fr) * 2.5)}><rect x={-54} y={-86} width={108} height={82} rx={4} fill={A("#FFFDF5")} stroke={A("#D8CDBD")} strokeWidth={2} /><Words x={0} y={-24} w={90} size={62} text={String(Math.floor(d))} fill="#33232E" scale={st.scale} anchor="middle" weight={900} /></g> : null}
    </g>
  );
};

const Flame: React.FC<{ x: number; y: number; s: number; k: number }> = ({ x, y, s, k }) => {
  const { clock } = useScene();
  const l = Math.sin(clock / 3.3 + k) * 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * (1 + 0.22 * Math.sin(clock / 2.1 + k * 2.3))})`}>
      <path d={`M0 6 C-17 4 -19 -12 -9 -24 C-8 -16 -4 -16 -3 -20 C-3 -34 ${l} -40 ${3 + l} -48 C6 -34 19 -22 16 -6 C14 4 7 7 0 6Z`} fill="#F4712C" />
      <path d={`M0 5 C-9 3 -11 -8 -4 -16 C-1 -13 1 -18 ${2 + l * 0.4} -28 C5 -18 11 -10 9 -2 C8 4 4 6 0 5Z`} fill="#FFD54A" />
    </g>
  );
};
const Ticket: D = ({ st, id }) => {
  const { A, uid } = useScene();
  const face = st.s.face;
  const raw = face?.v?.value ?? "";
  const numeric = typeof raw === "number";
  const { live, burn, tear } = st.n;
  const share = numeric ? clamp(live / Math.max(1, raw)) : 1;
  const stamp = face && face.prev !== undefined && face.since < 14 ? mix(tween(face.since / 30, 0, 0.2, ease.expoOut), 1.9, 1) : 1;
  const low = numeric && share < 0.2;
  const c = `${uid}-tk-${id}`;
  const edge = mix(burn, 68, -68);
  const rag = Array.from({ length: 9 }, (_, i) => `L${edge + (i % 2 ? 7 : -5) * (0.6 + hash(i))} ${-86 + i * 11}`).join("");
  const body = (
    <g>
      <path d="M-62 -84 H62 V-54 A12 12 0 0 0 62 -30 V0 H-62 V-30 A12 12 0 0 0 -62 -54Z" fill={A(low ? "#FFD9CC" : "#FFE9A8")} />
      <path d="M-54 -58 V-76 H54 V-58 M-54 -26 V-8 H54 V-26" fill="none" stroke={A(low ? "#D9443F" : "#E0A32E")} strokeWidth={3} />
      {raw === "∞"
        ? <path d="M0 -42 C-10 -60 -36 -60 -36 -42 C-36 -24 -10 -24 0 -42 C10 -60 36 -60 36 -42 C36 -24 10 -24 0 -42Z" fill="none" stroke="#33232E" strokeWidth={9} />
        : <g transform={`translate(0 -42) scale(${stamp})`}><Words x={0} y={numeric ? 9 : 16} w={92} size={46} text={numeric ? String(Math.ceil(live - 0.001)) : String(raw)} fill={low ? "#A81F2A" : "#33232E"} scale={st.scale} anchor="middle" weight={900} /></g>}
      {numeric ? <><rect x={-44} y={-22} width={88} height={8} rx={4} fill="#33232E" opacity={0.16} /><rect x={-44} y={-22} width={88 * share} height={8} rx={4} fill={low ? "#D9443F" : "#2F9A62"} /></> : null}
    </g>
  );
  if (tear > 0)
    return <g opacity={1 - clamp((tear - 0.7) / 0.3)}>{[-1, 1].map((s) => <g key={s}><clipPath id={`${c}${s}`}><path d={s < 0 ? "M-70 -90 H4 L-6 -70 L6 -50 L-6 -30 L5 0 H-70Z" : "M70 -90 H4 L-6 -70 L6 -50 L-6 -30 L5 0 H70Z"} /></clipPath><g transform={`translate(${s * tear * 46} ${tear * tear * 90}) rotate(${s * tear * 38})`}><g clipPath={`url(#${c}${s})`}>{body}</g></g></g>)}</g>;
  if (burn <= 0) return body;
  return (
    <g>
      <clipPath id={c}><path d={`M-70 -92 L${edge} -92 ${rag} L${edge} 6 L-70 6Z`} /></clipPath>
      <g clipPath={`url(#${c})`}>{body}<rect x={edge - 16} y={-92} width={30} height={100} fill="#4A2A1C" opacity={0.75} /></g>
      <path d={`M${edge} -92 ${rag}`} fill="none" stroke="#FF8A2B" strokeWidth={5} opacity={0.9} />
      {[-70, -46, -22, 0].map((y, i) => <Flame key={y} x={clamp(edge, -58, 58) + (i % 2 ? 7 : -5)} y={y + 6} s={Math.max(0.1, 0.95 + 0.25 * (i % 2) - Math.max(0, burn - 0.86) * 5)} k={i} />)}
      {[0, 1, 2, 3, 4].map((i) => { const u = (burn * 3 + i * 0.21) % 1; return <circle key={i} cx={edge + (hash(i) - 0.5) * 50 + u * 22} cy={-80 - u * 90} r={3.5 * (1 - u)} fill="#FFB347" opacity={1 - u} />; })}
    </g>
  );
};

const DOORC = ["#C8553D", "#2F7F79", "#D79A2B", "#4C62A6", "#7E4A7C"];
const Door: D = ({ st, id }) => {
  const { A, uid, L } = useScene();
  const { open, bolt } = st.n;
  const blank = st.s.handle?.v === "no";
  const col = blank ? "#7D7789" : DOORC[[...id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % DOORC.length];
  const [w, h] = [124, 352];
  const g = `${uid}-d-${id}`;
  return (
    <g>
      <rect x={-76} y={-384} width={152} height={384} rx={4} fill={A("#FFF8EA")} /><rect x={-76} y={-384} width={152} height={8} rx={3} fill={A("#E3D5BF")} />
      <defs><linearGradient id={g} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#FFE9B0" /><stop offset="1" stopColor="#F2B45E" /></linearGradient></defs>
      <rect x={-w / 2} y={-h - 8} width={w} height={h + 8} fill={`url(#${g})`} />
      {/* hinge on the right, handle on the left */}
      <g transform={`translate(${w / 2} 0) skewY(${open * 7}) scale(${mix(open, 1, 0.24)} 1)`}>
        <rect x={-w} y={-h - 8} width={w} height={h + 8} fill={A(dark(col, 0.14 * open))} />
        {blank ? null : [[-h + 8, 128], [-h + 156, 74], [-100, 80]].map(([y, b], i) => <rect key={i} x={-w + 14} y={y} width={96} height={b} rx={4} fill={i === 0 ? A("#BFE0EE") : A(dark(col, 0.13))} stroke={A(dark(col, 0.25))} strokeWidth={3} />)}
        {blank ? <><rect x={-w + 8} y={-h} width={w - 16} height={h - 10} fill="none" stroke={A(dark(col, 0.18))} strokeWidth={4} />{[-h + 14, -24].map((y) => [-w + 18, -18].map((x) => <circle key={`${x}/${y}`} cx={x} cy={y} r={4} fill={A(dark(col, 0.3))} />))}</> : <><circle cx={-w + 18} cy={-168} r={11} fill={A("#B98324")} /><circle cx={-w + 17} cy={-170} r={8} fill={A("#FFD36B")} /></>}
        {st.s.number?.v && open < 0.3 ? <g><rect x={-w / 2 - 24} y={-h + 44} width={48} height={38} rx={6} fill={A("#FFFDF5")} /><Words x={-w / 2} y={-h + 72} w={40} size={26} text={String(st.s.number.v)} fill="#33232E" scale={st.scale} anchor="middle" weight={800} /></g> : null}
      </g>
      {bolt > 0.01 ? <g><rect x={-92} y={-232} width={22} height={44} rx={4} fill={A("#4A4F63")} /><rect x={70} y={-232} width={22} height={44} rx={4} fill={A("#4A4F63")} /><rect x={mix(bolt, -260, -96)} y={-222} width={192} height={24} rx={5} fill={A("#8791A6")} opacity={clamp(bolt * 3)} /><rect x={mix(bolt, -260, -96)} y={-222} width={192} height={7} rx={3} fill={A("#B4BCCB")} opacity={clamp(bolt * 3)} /></g> : null}
      <rect x={-88} y={-6} width={176} height={12} rx={3} fill={L("#D9CBB8")} />
    </g>
  );
};

const Cam: D = ({ st, id }) => {
  const { A, clock, uid } = useScene();
  const on = !!st.s.target?.v;
  const { awake, aim = 0 } = st.n;
  const c = `${uid}-cam-${id}`;
  return (
    <g transform="translate(0 -84) scale(1.4)">
      <path d="M-14 0 H14 L9 18 H-9Z" fill={A("#C3CAD8")} /><rect x={-5} y={14} width={10} height={14} fill={A("#8A93A8")} />
      {awake > 0.5 ? <circle cy={58} r={44} fill={`url(#${uid}-cool)`} opacity={(awake - 0.5) * 1.1} /> : null}
      <g transform={`translate(0 34) rotate(${aim * awake + (1 - awake) * 8})`}>
        <rect x={-27} y={-21} width={54} height={56} rx={17} fill={A("#F8F8F4")} /><path d="M-27 -4 V-6 Q-27 -21 -10 -21 H10 Q27 -21 27 -6 V-4Z" fill={A("#D3D9E4")} />
        <circle cy={28} r={21} fill={A("#39405A")} /><circle cy={30} r={14} fill={awake > 0.5 ? (on ? "#7FE3FF" : "#4FB4E6") : "#1C2136"} /><circle cy={30} r={6} fill="#14182A" /><circle cx={-5} cy={25} r={4.5} fill="#FFFFFF" opacity={0.85} />
        <clipPath id={c}><circle cy={28} r={21.5} /></clipPath>
        <g clipPath={`url(#${c})`}><rect x={-24} y={mix(awake, 5, -42)} width={48} height={34} fill={A("#C3CAD8")} /><rect x={-24} y={mix(awake, 36, -11)} width={48} height={4} fill={A("#8A93A8")} /></g>
        <circle cx={15} cy={-10} r={5} fill={awake < 0.5 ? "#7A8296" : on ? (Math.floor(clock / 8) % 2 ? "#FF5A4E" : "#FFB3AB") : "#59D98A"} />
      </g>
    </g>
  );
};

const Book: D = ({ st }) => {
  const { A } = useScene();
  const { lines, flips } = st.n;
  const fr = flips - Math.floor(flips);
  const page = (s: number) => `M0 -90 Q${s * 40} -104 ${s * 86} -92 L${s * 86} -10 Q${s * 40} -22 0 -6Z`;
  const up = Math.sin(Math.PI * fr);
  return (
    <g>
      <path d="M-92 -94 L-92 -2 Q-40 -12 0 2 Q40 -12 92 -2 L92 -94 Q40 -106 0 -90 Q-40 -106 -92 -94Z" fill={A("#A8452F")} />
      <path d={page(-1)} fill={A("#FFFBEF")} /><path d={page(1)} fill={A("#FFF7E4")} /><path d="M0 -90 V-6" stroke={A("#D9CDB2")} strokeWidth={3} />
      {/* faint ruling: a blank page is seen to be blank */}
      {[-1, 1].map((s) => [0, 1, 2, 3].map((i) => <path key={`${s}/${i}`} d={`M${s * 10} ${-61 + i * 14} Q${s * 42} ${-70 + i * 14} ${s * 78} ${-63 + i * 14}`} stroke="#E4DAC2" strokeWidth={1.6} fill="none" />))}
      {st.s.label?.v && !(fr > 0.05 && fr < 0.95) ? <Words x={-44} y={-79} w={70} size={12} text={String(st.s.label.v)} fill="#8E3A28" scale={st.scale} anchor="middle" weight={800} /> : null}
      {Array.from({ length: 8 }, (_, i) => {
        const q = clamp(lines - i);
        if (q <= 0) return null;
        const s = i < 4 ? -1 : 1;
        const y = -62 + (i % 4) * 14;
        const x0 = s < 0 ? -78 : 10;
        const len = 68 * (0.7 + 0.3 * hash(i + 2)) * q;
        return <path key={i} d={Array.from({ length: 17 }, (_, k) => `${k ? "L" : "M"}${(x0 + (len * k) / 16).toFixed(1)} ${(y - 3 - 4.5 * Math.sin(k * 1.1 + i * 2) * (i % 2 ? 0.5 : 1)).toFixed(1)}`).join("")} stroke={i % 3 === 1 ? "#D9643F" : "#3B5BA5"} strokeWidth={3.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
      })}
      {fr > 0.02 && fr < 0.98 ? <path d={`M0 -90 Q${mix(fr, 40, -40)} ${-104 - 26 * up} ${mix(fr, 86, -86)} ${-92 - 30 * up} L${mix(fr, 86, -86)} ${-10 - 30 * up} Q${mix(fr, 40, -40)} ${-22 - 26 * up} 0 -6Z`} fill={A("#F4EAD0")} stroke={A("#D9CDB2")} strokeWidth={1.5} /> : null}
    </g>
  );
};

/** Item i of a filling container: falls in from above while its number comes up. */
const drop = (n: number, i: number) => { const q = clamp(n - i); return { q, dy: -(1 - q * q) * 120, o: clamp(q * 4) }; };
const PARC = ["#E08A4B", "#5B93C6", "#E9BB4F", "#7FB089", "#C9665A", "#9A7AB8"];
export const Item: React.FC<{ kind: string; i: number; w: number; h: number }> = ({ kind, i, w, h }) => {
  const { A } = useScene();
  const c = PARC[i % 6];
  if (kind === "film") return <g transform={`translate(0 ${-w * 0.5})`}><circle r={w * 0.5} fill={A(dark(c, 0.25))} /><circle r={w * 0.42} fill={A(c)} />{[0, 72, 144, 216, 288].map((a) => <circle key={a} transform={`rotate(${a})`} cy={-w * 0.25} r={w * 0.105} fill={A("#33232E")} />)}<circle r={w * 0.08} fill={A("#33232E")} /></g>;
  if (kind === "letter") return <Envelope w={w} h={h * 0.7} />;
  if (kind === "book") return <g>{[0, 1, 2].map((k) => <rect key={k} x={-w / 2 + (k * w) / 3} y={-h * (0.84 + 0.08 * ((k + i) % 3))} width={w / 3 - 1.5} height={h * (0.84 + 0.08 * ((k + i) % 3))} rx={2} fill={A(PARC[(i + k) % 6])} />)}</g>;
  if (kind === "dish") return <g><ellipse cy={-6} rx={w * 0.62} ry={8} fill={A("#D8E3EE")} /><ellipse cy={-9} rx={w * 0.62} ry={7} fill={A("#FBFDFF")} /><ellipse cy={-9} rx={w * 0.38} ry={3.6} fill={A("#C9D8E6")} /></g>;
  return <g><rect x={-w / 2} y={-h} width={w} height={h} rx={4} fill={A(c)} /><rect x={-w * 0.09} y={-h} width={w * 0.18} height={h} fill="#FFFFFF" opacity={0.42} /></g>;
};
const Envelope: React.FC<{ w: number; h: number; c?: string }> = ({ w, h, c = "#FFF6E0" }) => { const { A } = useScene(); return <g><rect x={-w / 2} y={-h} width={w} height={h} rx={5} fill={A(c)} stroke={A(dark(c, 0.22))} strokeWidth={2} /><path d={`M${-w / 2 + 1} ${-h + 3} L0 ${-h * 0.4} L${w / 2 - 1} ${-h + 3}`} fill="none" stroke={A(dark(c, 0.26))} strokeWidth={3} strokeLinejoin="round" /></g>; };

const Box: D = ({ st }) => {
  const { A } = useScene();
  const kind = st.s.item?.v ?? "parcel";
  return (
    <g>
      <path d="M-62 -72 H62 L52 -84 H-52Z" fill={A("#8E6238")} />
      {[5, 4, 3, 2, 1, 0].map((i) => { const d = drop(st.n.n, i); if (!d.q) return null; return <g key={i} opacity={d.o} transform={`translate(${[-36, 4, 38, -20, 24, 0][i]} ${[-52, -48, -52, -74, -72, -92][i] + d.dy}) rotate(${(hash(i) - 0.5) * 20})`}><Item kind={kind} i={i} w={42} h={40} /></g>; })}
      <rect x={-62} y={-72} width={124} height={72} rx={3} fill={A("#D2A06A")} /><rect x={-10} y={-72} width={20} height={72} fill={A("#E6BE8D")} /><path d="M-62 -72 L-86 -52 L-78 -48 L-56 -66Z M62 -72 L86 -52 L78 -48 L56 -66Z" fill={A("#BD8A55")} />
    </g>
  );
};
const Jar: D = ({ st }) => {
  const { A } = useScene();
  const body = "M-36 -84 Q-42 -78 -42 -66 V-12 Q-42 0 -30 0 H30 Q42 0 42 -12 V-66 Q42 -78 36 -84Z";
  return (
    <g>
      <path d={body} fill={A("#DCEFF3")} opacity={0.75} />
      {Array.from({ length: 10 }, (_, i) => { const d = drop(st.n.n, i); if (!d.q) return null; const [x, y] = [[-22, 2, 22][i % 3], -9 - Math.floor(i / 3) * 17 - (i % 3 === 1 ? 5 : 0)]; return <g key={i} opacity={d.o} transform={`translate(${x} ${y + d.dy})`}><ellipse rx={15} ry={7.5} fill={A("#C98A1E")} /><ellipse cy={-4} rx={15} ry={7.5} fill={A("#FFCE4F")} /></g>; })}
      <path d={body} fill="none" stroke={A("#A9CAD3")} strokeWidth={3.5} /><path d="M-31 -66 V-22" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.8} /><rect x={-38} y={-96} width={76} height={13} rx={5} fill={A("#C9D6DD")} />
    </g>
  );
};
const Shelf: D = ({ st }) => {
  const { A, T } = useScene();
  const kind = st.s.item?.v ?? "parcel";
  return (
    <g>
      <rect x={-88} y={-372} width={176} height={372} rx={4} fill={A(dark(T.wood, 0.36))} />
      {Array.from({ length: 12 }, (_, i) => { const d = drop(st.n.n, i); if (!d.q) return null; return <g key={i} opacity={d.o} transform={`translate(${-51 + (i % 3) * 51} ${-14 - Math.floor(i / 3) * 89 + d.dy * 0.35})`}><Item kind={kind} i={i} w={44} h={52 + (i % 2) * 8} /></g>; })}
      {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-88} y={i === 4 ? -14 : -372 + i * 89} width={176} height={14} fill={A(T.wood)} />)}<rect x={-88} y={-372} width={12} height={372} fill={A(T.wood)} /><rect x={76} y={-372} width={12} height={372} fill={A(T.wood)} />
    </g>
  );
};
const Queue: D = ({ st }) => {
  const { clock, A } = useScene();
  const { n, out, aside = 0, dx = 0, dy = 0 } = st.n;
  const stuck = !!st.s.stuck?.v;
  const odd = st.s.odd?.v === "yes";
  const items = [];
  for (let i = Math.ceil(n) - 1; i >= 0; i--) {
    const come = clamp(n - i);
    const jump = i === 0 ? aside : 0;
    if (jump >= 1) continue;
    const pos = i - (i > 0 ? smooth(clamp(aside * 1.6 - 0.6)) : 0) - (jump > 0 ? 0 : out);
    // who has left is gone: nobody stays standing behind the door
    if (pos <= -1) continue;
    const grey = odd && i === 0;
    const u = smooth(jump);
    const x = pos >= 0 ? -pos * (stuck ? 64 : 74) - (1 - smooth(come)) * 260 + dx * u : -pos * 230;
    const y = jump > 0 ? dy * u - Math.sin(Math.PI * u) * 150 : pos < 0 ? pos * 40 : 0;
    const walking = come < 1 || out % 1 > 0.02 || (i > 0 && aside % 1 > 0.4);
    const step = walking ? Math.sin(clock / 2 + i) : 0;
    const frown = stuck || grey;
    items.push(
      <g key={i} transform={`translate(${x + (stuck ? Math.sin(clock / 3 + i * 1.7) * 1.6 : 0)} ${y - Math.abs(step) * 6}) scale(${1.28 * (1 - 0.3 * u)}) rotate(${-14 * Math.sin(Math.PI * u)})`} opacity={pos < 0 ? clamp((1 + pos) * 5) : jump > 0 ? clamp((1 - jump) * 9) : clamp(come * 3)}>
        {jump > 0 ? null : <ellipse cy={1} rx={30} ry={5} fill="#2A1530" opacity={0.22} />}
        <path d={`M-10 -18 L${-11 + step * 8} -2 h9 M10 -18 L${9 - step * 8} -2 h9`} fill="none" stroke={A("#4A3B4A")} strokeWidth={5} strokeLinecap="round" />
        <g transform={`translate(0 -14) rotate(${stuck ? -5 + (i % 3) * 5 : step * 3})`}>
          <Envelope w={62} h={50} c={grey ? "#B9B6C6" : ["#FFF6E0", "#FBE3C4", "#E4F0F7"][i % 3]} /><circle cx={-3} cy={-19} r={3.8} fill="#33232E" /><circle cx={15} cy={-19} r={3.8} fill="#33232E" />
          <path d={frown ? "M-1 -6 Q6 -13 13 -6 M-9 -28 L1 -25 M21 -28 L11 -25" : "M-1 -11 Q6 -4 13 -11"} stroke="#33232E" strokeWidth={3} fill="none" strokeLinecap="round" />
          {grey ? <g transform="translate(0 -72)"><path d="M-17 -17 H17 V13 H6 L0 21 L-6 13 H-17Z" fill={A("#FFFDF5")} stroke="#C93A36" strokeWidth={3} strokeLinejoin="round" /><path d="M-6 -7 A6.5 6.5 0 1 1 2 -1 Q0 0 0 3 M0 8 V8.5" fill="none" stroke="#C93A36" strokeWidth={4} strokeLinecap="round" /></g> : null}
        </g>
      </g>,
    );
  }
  return <g>{items}</g>;
};
const Gauge: D = ({ st }) => {
  const { A } = useScene();
  const { value: v, limit: lim } = st.n;
  const above = st.s.good?.v === "above";
  const bad = above ? v < lim : v > lim;
  const a = (u: number) => { const t = Math.PI * (1 + u); return `${Math.cos(t) * 42} ${Math.sin(t) * 42}`; };
  const arc = (u0: number, u1: number, c: string) => <path d={`M${a(u0)} A42 42 0 0 1 ${a(u1)}`} fill="none" stroke={c} strokeWidth={14} />;
  const [G, B] = ["#46A86B", "#D93A34"];
  return (
    <g>
      {st.hung ? null : <><rect x={-7} y={-60} width={14} height={60} fill={A("#5C6680")} /><ellipse cy={0} rx={34} ry={8} fill={A("#454D66")} /></>}
      <g transform="translate(0 -66)">
        <circle r={66} fill={bad ? B : G} /><circle r={57} fill={A("#FFFDF5")} />
        <g transform="translate(0 14)">{arc(0, lim, above ? B : G)}{arc(lim, 1, above ? G : B)}<g transform={`rotate(${v * 180 - 90})`}><path d="M-5 0 L0 -46 L5 0Z" fill="#33232E" /></g><circle r={8} fill="#33232E" /></g>
        <Words x={0} y={42} w={72} size={21} text={String(st.s.label?.v ?? "")} fill="#4A3B4A" scale={st.scale} anchor="middle" />
      </g>
    </g>
  );
};
const Lamp: D = ({ st }) => { const { A, uid } = useScene(); const on = st.n.on; return <g>{on > 0.01 ? <ellipse cy={-90} rx={230} ry={190} fill={`url(#${uid}-warm)`} opacity={on * 0.8} /> : null}<ellipse cy={-5} rx={26} ry={7} fill={A("#8A5234")} /><rect x={-4} y={-92} width={8} height={88} fill={A("#8A5234")} /><path d="M-40 -88 L-24 -146 Q0 -154 24 -146 L40 -88 Q0 -80 -40 -88Z" fill={on > 0.5 ? "#FFE08A" : A("#D9A24B")} /></g>; };
const Bag: D = ({ st }) => {
  const { A } = useScene();
  return <g><path d="M-22 -72 C-22 -102 22 -102 22 -72" fill="none" stroke={A("#23406B")} strokeWidth={8} />{Array.from({ length: 4 }, (_, i) => { const d = drop(st.n.n, i); return d.q ? <g key={i} opacity={d.o} transform={`translate(${[-34, -12, 14, 36][i]} ${-58 + d.dy}) rotate(${[-14, -4, 6, 16][i]})`}>{i === 1 ? <g><circle cy={-26} r={19} fill={A("#F4F4F0")} /><path d="M-8 -30 L0 -36 L8 -30 L5 -21 H-5Z" fill={A("#33232E")} /></g> : <rect x={-13} y={-38} width={26} height={50} rx={6} fill={A(PARC[i])} />}</g> : null; })}<path d="M-50 -72 H50 Q58 -72 58 -60 V-10 Q58 0 48 0 H-48 Q-58 0 -58 -10 V-60 Q-58 -72 -50 -72Z" fill={A("#3E6FB0")} /><rect x={-58} y={-50} width={116} height={10} fill={A("#F2B441")} /><path d="M-22 -72 V-16 M22 -72 V-16" stroke={A("#23406B")} strokeWidth={8} /></g>;
};
const Mailbox: D = ({ st }) => {
  const { A } = useScene();
  const { n, flag } = st.n;
  const fr = n - Math.floor(n);
  return <g><rect x={-8} y={-140} width={16} height={140} fill={A("#8A5234")} /><path d="M-54 -140 V-196 Q-54 -236 -14 -236 H14 Q54 -236 54 -196 V-140Z" fill={A("#D9443F")} /><path d="M-54 -140 V-196 Q-54 -236 -26 -236 Q0 -232 0 -196 V-140Z" fill={A("#B83230")} />{Array.from({ length: Math.min(3, Math.floor(n)) }, (_, i) => <rect key={i} x={-45 + i * 3} y={-208 - i * 5} width={34} height={20} rx={2} fill={A("#FFF6E0")} stroke={A("#D9CDB2")} strokeWidth={1.5} />)}<rect x={-48} y={-196} width={42} height={10} rx={4} fill="#33232E" />{fr > 0.02 ? <g transform={`translate(${mix(fr, -150, -28)} ${mix(fr, -270, -190)}) rotate(${mix(fr, -30, 0)}) scale(${mix(fr, 1, 0.5)})`}><Envelope w={60} h={42} /></g> : null}<g transform={`translate(40 -178) rotate(${mix(flag, 90, 0)})`}><rect x={-3} y={-52} width={6} height={54} fill={A("#FFD36B")} /><path d="M3 -52 H32 V-30 H3Z" fill={A("#FFD36B")} /></g></g>;
};
const Sign: D = ({ st }) => {
  const { A, T } = useScene();
  const s = st.s.text;
  const q = s && s.prev !== undefined ? clamp(s.since / 9) : 1;
  const words = String((q < 0.5 ? s?.prev : s?.v) ?? "").split(" ");
  let b = 1;
  const off = (i: number) => Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
  for (let i = 1; i < words.length; i++) if (off(i) < off(b)) b = i;
  const lines = words.length < 2 ? words : [words.slice(0, b).join(" "), words.slice(b).join(" ")];
  return <g>{st.hung ? <path d="M-50 -84 L0 -112 L50 -84" fill="none" stroke={A("#5B4638")} strokeWidth={3} /> : <path d="M-52 -100 L-60 0 M52 -100 L60 0" stroke={A(T.wood)} strokeWidth={9} />}<g transform={`translate(0 ${st.hung ? -42 : -138}) scale(1 ${Math.max(0.02, Math.abs(Math.cos(Math.PI * q)))})`}><rect x={-76} y={-42} width={152} height={84} rx={8} fill={A(T.wood)} /><rect x={-69} y={-35} width={138} height={70} rx={5} fill={A("#FFF8E8")} />{lines.map((l, i) => <Words key={i} x={0} y={lines.length === 1 ? 10 : -5 + i * 29} w={126} size={27} text={l} fill="#33232E" scale={st.scale} anchor="middle" weight={800} />)}</g></g>;
};
const Server: D = ({ st }) => {
  const { A, clock } = useScene();
  const m = st.s.mode?.v ?? "ok";
  return <g>{m === "fail" ? [0, 1, 2].map((i) => { const u = (clock / 60 + i / 3) % 1; return <circle key={i} cx={-20 + i * 20 + Math.sin(u * 5 + i) * 8} cy={-306 - u * 70} r={12 + u * 18} fill="#6A6A78" opacity={0.45 * (1 - u)} />; }) : null}<rect x={-72} y={-300} width={144} height={300} rx={8} fill={A("#3B4360")} />{Array.from({ length: 6 }, (_, i) => { const bad = m === "fail"; const on = m === "busy" ? hash(Math.floor(clock / 4) * 7 + i) > 0.45 : Math.sin(clock / 14 + i) > -0.6; return <g key={i}><rect x={-60} y={-288 + i * 46} width={120} height={38} rx={4} fill={A(bad && i % 2 === 0 ? "#8A4A58" : "#566083")} />{[0, 1, 2].map((k) => <circle key={k} cx={-44 + k * 18} cy={-269 + i * 46} r={6.5} fill={bad ? (Math.floor(clock / 10 + i) % 2 ? "#FF5A4E" : "#8E2F2B") : on || k === 0 ? "#6BE28F" : "#3A5A50"} />)}<path d={`M16 ${-277 + i * 46} H50 M16 ${-269 + i * 46} H50 M16 ${-261 + i * 46} H50`} stroke={A("#3B4360")} strokeWidth={3} /></g>; })}</g>;
};
const Pump: D = ({ st }) => {
  const { A, clock } = useScene();
  const m = st.s.mode?.v ?? "idle";
  const al = m === "alert" && Math.floor(clock / 8) % 2 === 0;
  return <g>{m === "send" ? [0, 1, 2].map((i) => { const u = (clock / 36 + i / 3) % 1; return <circle key={i} cy={-34} r={36 + u * 62} fill="none" stroke="#3FA7E0" strokeWidth={5 * (1 - u) + 1} opacity={1 - u} />; }) : null}{al ? <circle cy={-31} r={52} fill="#FFB347" opacity={0.35} /> : null}<rect x={-40} y={-62} width={80} height={62} rx={16} fill={A("#F4F7FA")} /><rect x={-40} y={-20} width={80} height={20} rx={10} fill={A("#D6DEE8")} /><rect x={-29} y={-52} width={44} height={33} rx={5} fill="#23405F" /><path d={curve(-25, -50, 36, 28, 2)} fill="none" stroke="#7FE3D4" strokeWidth={3} /><circle cx={27} cy={-44} r={6} fill={al ? "#FF8A2B" : A("#58A6DC")} /><circle cx={27} cy={-28} r={5} fill={A("#B9C4D2")} /></g>;
};
const Sink: D = ({ st }) => {
  const { A, T, clock } = useScene();
  const { on, n } = st.n;
  const cab = blend(T.accent, "#6E9FB0", 0.55);
  return (
    <g>
      {/* tiles on the wall, then dishes and foam behind the front edge */}
      <rect x={-112} y={-266} width={224} height={122} fill={A("#F7FBFB")} />
      {Array.from({ length: 24 }, (_, i) => <rect key={i} x={-109 + (i % 8) * 27.6} y={-263 + Math.floor(i / 8) * 40} width={25} height={37} rx={2} fill={A((i + Math.floor(i / 8)) % 3 ? "#E3F0EF" : "#BFDDDB")} />)}
      <path d="M20 -146 V-196 Q20 -214 2 -214 Q-14 -214 -14 -196 V-190" fill="none" stroke={A("#A3AEBB")} strokeWidth={10} strokeLinecap="round" /><rect x={10} y={-160} width={20} height={16} rx={3} fill={A("#7F8B9A")} />
      {on > 0.05 ? <path d="M-14 -184 V-140" stroke="#8FD6F5" strokeWidth={9 * on} strokeLinecap="round" strokeDasharray="14 5" strokeDashoffset={-clock * 4} /> : null}
      {Array.from({ length: 6 }, (_, i) => { const d = drop(n, i); return d.q ? <g key={i} opacity={d.o} transform={`translate(${70 + (i % 2) * 5 - 2} ${-144 - i * 11 + d.dy})`}><Item kind="dish" i={i} w={48} h={20} /></g> : null; })}
      <path d="M-78 -146 H48 V-136 H-78Z" fill={A("#8C98A6")} />
      {on > 0.05 ? [0, 1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={-62 + i * 16} cy={-146 - 5 * on * (1 + Math.sin(clock / 7 + i * 2))} r={11 * on} fill="#FFFFFF" opacity={0.95} />) : null}
      {on > 0.5 ? [0, 1, 2].map((i) => { const u = (clock / 70 + i / 3) % 1; return <circle key={i} cx={-50 + i * 30 + Math.sin(u * 6 + i) * 10} cy={-150 - u * 90} r={5 + i * 2} fill="#DFF4FF" stroke="#9ED4EC" strokeWidth={1.5} opacity={1 - u} />; }) : null}
      <rect x={-112} y={-144} width={224} height={14} rx={4} fill={A("#EFE6DA")} />
      <rect x={-104} y={-130} width={208} height={122} fill={A(cab)} />{[-1, 1].map((s) => <g key={s}><rect x={s < 0 ? -98 : 4} y={-122} width={94} height={104} rx={4} fill={A(light(cab, 0.14))} /><rect x={s < 0 ? -20 : 12} y={-96} width={7} height={34} rx={3.5} fill={A("#F0C25A")} /></g>)}<rect x={-98} y={-10} width={196} height={10} fill={A(dark(cab, 0.4))} />
    </g>
  );
};
const PlantProp: D = ({ st }) => {
  const { A, clock } = useScene();
  const { droop, size } = st.n;
  return <g><g transform={`translate(0 -48) scale(${size})`}>{[-52, -26, 0, 26, 52].map((a, i) => { const s = Math.sign(a) || 1; return <path key={a} transform={`rotate(${a + s * droop * 66 + Math.sin(clock / 36 + i) * 1.5})`} d={`M0 0 C-17 -30 -13 -72 ${s * droop * 16} -100 C13 -72 17 -30 0 0Z`} fill={A(blend(i % 2 ? "#4E9A66" : "#3C8157", "#C9A24A", droop * 0.85))} />; })}{size > 1.1 && droop < 0.2 ? <g transform="translate(4 -100)">{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} transform={`rotate(${a})`} cy={-11} rx={7} ry={11} fill={A("#F08A9B")} />)}<circle r={6} fill={A("#FFD36B")} /></g> : null}</g><path d="M-30 -50 H30 L23 0 H-23Z" fill={A("#D8694F")} /><rect x={-34} y={-56} width={68} height={13} rx={4} fill={A("#E6866D")} /></g>;
};
const Letter: D = ({ st }) => {
  const { A } = useScene();
  const { lines, sealed } = st.n;
  if (sealed > 0.5) return <g><g transform={`scale(1 ${mix((sealed - 0.5) * 2, 0.5, 1)})`}><Envelope w={88} h={58} /></g><circle cy={-24} r={9 * clamp((sealed - 0.7) * 3.4)} fill={A("#D93A34")} /></g>;
  const h = mix(sealed * 2, 82, 40);
  return <g><rect x={-34} y={-h} width={68} height={h} rx={3} fill={A("#FFFDF5")} stroke={A("#D9CDB2")} strokeWidth={2} />{Array.from({ length: 6 }, (_, i) => { const q = clamp(lines - i); return q > 0 && 14 + i * 11 < h ? <path key={i} d={`M-25 ${-h + 14 + i * 11} h${(i === 5 ? 26 : 42 + hash(i) * 8) * q}`} stroke="#3B5BA5" strokeWidth={3.8} strokeLinecap="round" /> : null; })}</g>;
};
const Towel: D = () => { const { A, clock } = useScene(); const s = Math.sin(clock / 11) * 3; return <g transform="translate(0 4)"><path d={`M-26 -60 Q0 -68 26 -60 L${24 + s} 6 Q${s} 12 ${-24 + s} 6Z`} fill={A("#F7F3E8")} /><path d={`M${-25 + s * 0.6} -14 Q0 -8 ${25 + s * 0.6} -14 M${-25 + s * 0.8} -4 Q0 2 ${25 + s * 0.8} -4`} stroke={A("#D9543F")} strokeWidth={5} fill="none" /></g>; };
const Film: D = () => <Item kind="film" i={0} w={68} h={68} />;
const Key: D = () => { const { A } = useScene(); return <g transform="translate(0 -44)"><circle r={15} fill="none" stroke={A("#E3A72F")} strokeWidth={8} /><path d="M0 15 V44 M0 40 H13 M0 29 H10" stroke={A("#E3A72F")} strokeWidth={8} /></g>; };
const Parcel: D = () => { const { A } = useScene(); return <g><rect x={-44} y={-62} width={88} height={62} rx={4} fill={A("#D2A06A")} /><path d="M-44 -34 H44 M0 -62 V0" stroke={A("#C8553D")} strokeWidth={7} /><path d="M0 -62 Q-22 -84 -24 -66 Q-18 -58 0 -62 Q22 -84 24 -66 Q18 -58 0 -62" fill={A("#C8553D")} /></g>; };
const Mug: D = () => { const { A, clock } = useScene(); return <g><path d="M16 -30 Q32 -30 30 -18 Q28 -8 16 -9" fill="none" stroke={A("#E8604A")} strokeWidth={6} /><path d="M-20 -38 H18 V-6 Q18 0 11 0 H-13 Q-20 0 -20 -6Z" fill={A("#E8604A")} />{[-8, 5].map((x, i) => <path key={x} d={`M${x} -44 q${5 * Math.sin(clock / 9 + i)} -10 0 -18`} stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />)}</g>; };
const Sofa: D = () => {
  const { A, T } = useScene();
  const c = T.fabric;
  return <g><path d="M-136 -20 l-6 20 h12 l6 -20Z M124 -20 l6 20 h12 l-6 -20Z" fill={A(dark(T.wood, 0.25))} /><path d="M-140 -26 V-120 Q-140 -152 -110 -152 H110 Q140 -152 140 -120 V-26Z" fill={A(dark(c, 0.16))} />{[-1, 1].map((s) => <rect key={s} x={s < 0 ? -124 : 3} y={-142} width={121} height={74} rx={16} fill={A(c)} />)}{[-1, 1].map((s) => <rect key={s} x={s < 0 ? -126 : 2} y={-80} width={124} height={34} rx={13} fill={A(light(c, 0.14))} />)}<rect x={-140} y={-50} width={280} height={34} rx={8} fill={A(dark(c, 0.08))} />{[-1, 1].map((s) => <rect key={s} x={s < 0 ? -160 : 124} y={-104} width={36} height={90} rx={16} fill={A(light(c, 0.06))} />)}<rect x={72} y={-128} width={50} height={46} rx={10} transform="rotate(12 97 -105)" fill={A(T.rug)} /></g>;
};
const Chair: D = ({ st }) => { const { A, T } = useScene(); return <g transform={`scale(${st.flip ?? 1} 1)`}><path d="M-38 -84 L-44 0 M36 -84 L42 0" stroke={A(dark(T.wood, 0.2))} strokeWidth={10} strokeLinecap="round" /><path d="M-40 -84 L-50 -172" stroke={A(T.wood)} strokeWidth={12} strokeLinecap="round" /><rect x={-62} y={-178} width={20} height={64} rx={8} transform="rotate(-6 -52 -146)" fill={A(T.wood)} /><rect x={-46} y={-94} width={92} height={18} rx={8} fill={A(T.fabric)} /></g>; };
const Desk: D = () => { const { A, T } = useScene(); return <g><path d="M-134 -116 L-140 0 h13 l7 -116Z M134 -116 L140 0 h-13 l-7 -116Z" fill={A(dark(T.wood, 0.22))} /><rect x={-126} y={-116} width={252} height={36} fill={A(dark(T.wood, 0.12))} />{[-61, 61].map((x) => <g key={x}><rect x={x - 54} y={-112} width={108} height={27} rx={3} fill={A(T.wood)} /><circle cx={x} cy={-98} r={4.5} fill={A("#F0C25A")} /></g>)}<rect x={-150} y={-128} width={300} height={14} rx={4} fill={A(light(T.wood, 0.18))} /></g>; };
const Table: D = () => { const { A, T } = useScene(); return <g><path d="M-8 -92 H8 L10 -10 H-10Z" fill={A(dark(T.wood, 0.2))} /><path d="M-40 0 Q0 -26 40 0Z" fill={A(dark(T.wood, 0.28))} /><ellipse cy={-96} rx={84} ry={11} fill={A(dark(T.wood, 0.1))} /><ellipse cy={-101} rx={84} ry={10} fill={A(light(T.wood, 0.18))} /></g>; };

export const DRAW_PROP: Record<string, D> = {
  tv: Tv, laptop: Laptop, tablet: Tablet, phone: Phone, clock: Clock, calendar: Calendar, ticket: Ticket, door: Door, camera: Cam, book: Book, box: Box, jar: Jar, shelf: Shelf, queue: Queue,
  gauge: Gauge, lamp: Lamp, bag: Bag, mailbox: Mailbox, sign: Sign, server: Server, pump: Pump, sink: Sink, plant: PlantProp, letter: Letter, towel: Towel, film: Film, key: Key, parcel: Parcel, mug: Mug,
  sofa: Sofa, chair: Chair, desk: Desk, table: Table,
};
