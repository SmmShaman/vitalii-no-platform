// FeatureLettersFollowHisOwnB90 — feature b90 — 1280x720, 968 frames @ 30fps, VOICE-SYNCED.
//
// archetype 4 flow map, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
// REBUILT (2026-12-14): the previous draft staged this as archetype 3 (card-deck) by
// mistake, and left the planned keywordCaption effect unstaged. Fixed: the persistent
// element is now a route map spanning the whole 1280x720 canvas — one branch node on
// the left, a WRONG route arcing to the top-right ("+15 ahead", stays red) and a RIGHT
// route arcing to the bottom-right through the nightly-sync fix, with a token traveling
// each route in turn. b3 now plays the planned keywordCaption.
//
// b1 (15-211)   timelineNodes over LiveBackdrop "page" — the app's fixed calendar, +2 letters/week from day 1
// b2 (211-371)  handoffExplain, drawn — app assumed week 1, real classroom starts week 42
// b3 (371-529)  keywordCaption, drawn over LiveBackdrop "page2" (+ plate) — "Quizzing him on
//               letters his class hasn't reached yet / By November"
// b4 (529-734)  drawn: LogWindow "school-sync nightly" — the real Cloudflare Workers fix, no catalog effect
// b5 (734-968, LAST beat) cardCounter, drawn, no backdrop — gap folds from 15 to 0, holds to the final frame
//
// Persistent element (archetype 4, flow map): a branch node on the left ("App's
// calendar") feeds two routes that use the whole frame. The WRONG route arcs to the
// top-right and dead-ends at "+15 letters ahead" (red) — drawn and lit during b1-b3. The
// RIGHT route arcs to the bottom-right through "Real class: week 42" and "Workers:
// nightly re-sync" before reaching "Known list ✓" — it is revealed muted in b2, then
// solidifies green and carries its own token to the end once the fix lands in b4-b5,
// while the wrong route dims. The map is the biggest, most central, longest-lived thing
// on screen throughout.
//
// Single tech name in the whole clip: Cloudflare Workers (the nightly job that fixes
// the order) — named once, in the LogWindow.

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily, seg } from "./bright-primitives";
import { LogWindow } from "./live-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut, PLATE } from "./motion-primitives";
import shotsFile from "./shots/b90.json";

const B1 = 15;
const B2 = 211;
const B3 = 371;
const B4 = 529;
const B5 = 734;
const END = 968;

type Pt = { x: number; y: number };

const BRANCH: Pt = { x: 150, y: 370 };
const MID_T: Pt = { x: 560, y: 110 };
const END_T: Pt = { x: 1000, y: 110 };
const MID_B: Pt = { x: 560, y: 630 };
const SYNC_B: Pt = { x: 850, y: 630 };
const END_B: Pt = { x: 1130, y: 370 };

const ROUTE_TOP: Pt[] = [BRANCH, MID_T, END_T];
const ROUTE_BOTTOM: Pt[] = [BRANCH, MID_B, SYNC_B, END_B];

const polylineD = (pts: Pt[]) => pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

const segLens = (pts: Pt[]) => pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));

/** Point at fraction `t` (0..1) along a multi-segment polyline's total length. */
const pointAt = (pts: Pt[], t: number): Pt => {
  const lens = segLens(pts);
  const total = lens.reduce((a, l) => a + l, 0) || 1;
  let remain = Math.max(0, Math.min(1, t)) * total;
  for (let i = 0; i < lens.length; i++) {
    const len = lens[i] || 1;
    if (remain <= len || i === lens.length - 1) {
      const r = Math.max(0, Math.min(1, remain / len));
      const a = pts[i];
      const b = pts[i + 1];
      return { x: a.x + (b.x - a.x) * r, y: a.y + (b.y - a.y) * r };
    }
    remain -= len;
  }
  return pts[pts.length - 1];
};

/** Route drawn on with `progress` 0..1, dims/colors by `opacity`/`color`. */
const RoutePath: React.FC<{ pts: Pt[]; progress: number; color: string; opacity?: number }> = ({
  pts,
  progress,
  color,
  opacity = 1,
}) => {
  if (progress <= 0.004 || opacity <= 0.004) return null;
  return (
    <path
      d={polylineD(pts)}
      fill="none"
      stroke={color}
      strokeWidth={6}
      strokeLinecap="round"
      strokeLinejoin="round"
      pathLength={1}
      strokeDasharray={1}
      strokeDashoffset={1 - Math.max(0, Math.min(1, progress))}
      opacity={opacity}
    />
  );
};

const Token: React.FC<{ pts: Pt[]; t: number; color: string }> = ({ pts, t, color }) => {
  if (t <= 0 || t >= 1) return null;
  const p = pointAt(pts, t);
  return (
    <div
      style={{
        position: "absolute",
        left: p.x - 9,
        top: p.y - 9,
        width: 18,
        height: 18,
        borderRadius: "50%",
        background: color,
        boxShadow: `0 0 16px ${color}`,
      }}
    />
  );
};

const NODE_W = 230;
const NODE_H = 58;

const NodePill: React.FC<{ pt: Pt; label: string; color: string; bg: string; border: string; show: number }> = ({
  pt,
  label,
  color,
  bg,
  border,
  show,
}) => {
  if (show <= 0.004) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: pt.x - NODE_W / 2,
        top: pt.y - NODE_H / 2,
        width: NODE_W,
        height: NODE_H,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "0 14px",
        background: bg,
        border: `2px solid ${border}`,
        borderRadius: 12,
        color,
        fontFamily,
        fontSize: 17,
        fontWeight: 700,
        lineHeight: 1.15,
        boxShadow: "0 8px 20px rgba(0,0,0,0.28)",
        opacity: show,
        transform: `scale(${0.85 + 0.15 * show})`,
      }}
    >
      {label}
    </div>
  );
};

/** archetype 4, flow map: one branch feeding a wrong route and a right route, each
 * carrying its own token, spanning the whole 1280x720 canvas for the whole clip. */
const FlowMap: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();

  const branchShow = seg(frame, B1 + 4, B1 + 20);
  const topDraw = seg(frame, B1 + 16, B1 + 90);
  const midTShow = seg(frame, B1 + 60, B1 + 80);
  const endTShow = seg(frame, B1 + 110, B1 + 140);
  const topToken = seg(frame, B1 + 16, B1 + 150);

  const bottomDraw = seg(frame, B2 + 10, B2 + 75);
  const midBShow = seg(frame, B2 + 20, B2 + 45);
  const mutedReveal = seg(frame, B2 + 30, B2 + 60);
  const mutedShow = frame < B4 ? mutedReveal : 0;
  const bottomDim = frame < B4 ? 0.4 : 1;
  const syncShow = seg(frame, B4, B4 + 30);
  const bottomActivate = seg(frame, B4, B4 + 60);
  const endBShow = seg(frame, B5 - 90, B5 - 60);
  const bottomToken = seg(frame, B4 + 20, B5 - 20);

  const topFade = 1 - seg(frame, B4 + 20, B5 - 40) * 0.75;

  const wrongColor = P.danger;
  const rightActiveColor = P.success;

  return (
    <>
      <svg width={1280} height={720} style={{ position: "absolute", left: 0, top: 0 }}>
        <RoutePath pts={ROUTE_TOP} progress={topDraw} color={wrongColor} opacity={topFade} />
        <RoutePath pts={ROUTE_BOTTOM} progress={bottomDraw} color={P.border} opacity={Math.max(0.001, bottomDim * (1 - bottomActivate))} />
        <RoutePath pts={ROUTE_BOTTOM} progress={bottomDraw} color={rightActiveColor} opacity={bottomActivate} />
        <Token pts={ROUTE_TOP} t={topToken} color={wrongColor} />
        <Token pts={ROUTE_BOTTOM} t={bottomToken} color={rightActiveColor} />
      </svg>

      <NodePill pt={BRANCH} label="App's calendar: +2/week" color={P.ink} bg={P.card} border={P.border} show={branchShow} />
      <NodePill pt={MID_T} label="Assumed start: week 1" color={P.danger} bg={P.dangerBg} border={P.dangerEdge} show={midTShow} />
      <NodePill pt={END_T} label="+15 letters ahead" color={P.danger} bg={P.dangerBg} border={P.dangerEdge} show={endTShow * topFade} />
      <NodePill pt={MID_B} label="Real class: week 42" color={P.ink} bg={P.card} border={P.border} show={midBShow} />
      <NodePill pt={SYNC_B} label="Workers: nightly re-sync" color={P.ink} bg={P.card} border={P.border} show={mutedShow} />
      <NodePill pt={END_B} label="Known list" color={P.ink} bg={P.card} border={P.border} show={mutedShow} />
      <NodePill pt={SYNC_B} label="Workers: nightly re-sync" color={P.success} bg={P.successBg} border={P.successEdge} show={syncShow} />
      <NodePill
        pt={END_B}
        label="Known list ✓"
        color={P.success}
        bg={P.successBg}
        border={P.successEdge}
        show={endBShow}
      />

      {frame >= B5 && (
        <Arrive at={B5} kind="punch" box={{ x: END_B.x - 70, y: END_B.y - 70, w: 140, h: 34 }}>
          <div
            style={{
              position: "absolute",
              left: END_B.x - 70,
              top: END_B.y - 70,
              width: 140,
              height: 34,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: P.successBg,
              border: `1px solid ${P.successEdge}`,
              borderRadius: 999,
              color: P.success,
              fontSize: 15,
              fontWeight: 800,
              letterSpacing: 0.3,
              fontFamily,
            }}
          >
            15 CLOSED
          </div>
        </Arrive>
      )}
    </>
  );
};

const LOG_WIN = { x: 60, y: 140, w: 860, h: 420 };

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();

  return (
    <AbsoluteFill style={{ background: "#0E1420" }}>
      {/* b1 */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile as any} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="timelineNodes"
        from={B1}
        dur={B2 - B1}
        accent={P.accent}
        data={{
          nodes: [
            { date: "Day 1", label: "App starts: +2 letters/week" },
            { date: "Week 1", label: "+2 letters (fixed)" },
            { date: "Week 2", label: "+2 letters (fixed)" },
          ],
          activeIndex: 2,
        }}
      />
      {cut(frame, B1, B2) === 1 && (
        <Arrive at={B1} kind="rise" box={{ x: 40, y: 630, w: 440, h: 50 }}>
          <div
            style={{
              position: "absolute",
              left: 40,
              top: 630,
              width: 440,
              height: 50,
              display: "flex",
              alignItems: "center",
              paddingLeft: 16,
              background: "rgba(255,255,255,0.95)",
              border: `1px solid ${P.border}`,
              borderRadius: 12,
              fontFamily,
              fontSize: 20,
              fontWeight: 700,
              color: P.ink,
              boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
            }}
          >
            Boytasks — letters by calendar
          </div>
        </Arrive>
      )}

      {/* b2 — drawn, no backdrop */}
      <MotionInsert
        effect="handoffExplain"
        from={B2}
        dur={B3 - B2}
        accent={P.accent}
        base="#0E1420"
        data={{
          from: "App assumes class starts week 1",
          to: "Real classroom starts week 42",
          fromLabel: "APP",
          toLabel: "CLASS",
          points: ["Real classroom starts week 42", "Taught in its own order", "App never asked the class"],
        }}
      />

      {/* b3 — live screenshot + plate + keywordCaption (planned effect, now staged) */}
      {cut(frame, B3, B4) === 1 && (
        <>
          <LiveBackdrop file={shotsFile as any} shot="page2" from={B3} hold={B4 - B3} />
          <AbsoluteFill style={{ background: `rgba(8,8,8,${PLATE})` }} />
        </>
      )}
      <MotionInsert
        effect="keywordCaption"
        from={B3}
        dur={B4 - B3}
        accent={P.accent}
        data={{
          line1: "Quizzing him on letters his class hasn't reached yet",
          line2: "By November",
          keywords: ["hasn't", "reached"],
        }}
      />

      {/* b4 — drawn: LogWindow only, no catalog effect */}
      {cut(frame, B4, B5) === 1 && (
        <LogWindow
          title="school-sync nightly"
          from={B4}
          every={20}
          opacity={1}
          fontSize={22}
          win={LOG_WIN}
          lines={[
            { t: "cron", text: "Cloudflare Workers daily-cron: reading weekly plan…", tone: "muted" },
            { t: "slot", text: "re-align untouched sets this slot", tone: "ink" },
            { t: "fire", text: "2 fires per slot, cap 14", tone: "accent" },
            { t: "order", text: "publishing class's real letter order", tone: "success" },
            { t: "sync", text: "Boytasks list updated nightly", tone: "success" },
            { t: "done", text: "known-letters now follows class", tone: "success" },
          ]}
        />
      )}

      {/* b5 — LAST beat, drawn, no backdrop, holds to END */}
      <MotionInsert
        effect="cardCounter"
        from={B5}
        dur={END - B5}
        accent={P.accent}
        base="#0E1420"
        data={{
          cards: [
            { label: "before fix", value: 15 },
            { label: "after fix", value: 0 },
          ],
          totalLabel: "list now matches the class",
        }}
      />

      <FlowMap />
    </AbsoluteFill>
  );
};

export const FeatureLettersFollowHisOwnB90: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
