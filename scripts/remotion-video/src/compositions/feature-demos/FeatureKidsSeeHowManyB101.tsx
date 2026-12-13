// FeatureKidsSeeHowManyB101 — feature b101 — 1280x720, 810 frames @ 30fps, VOICE-SYNCED.
//
// archetype 4 flow-map, mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
// NEW FILE (2026-11-22): no prior composition existed for b101.
//
// b1 (15-207)  titleTakeover over LiveBackdrop "page"  — names the product, "asking felt like a coin flip"
// b2 (207-353) pipelineFlow, drawn                      — record -> send -> wait -> find out it failed
// b3 (353-568) drawn: LogWindow "explain capacity" over LiveBackdrop "page2" — the real status line, numbers read out
// b4 (568-810, LAST beat) cardCounter, drawn, no backdrop — four numbers fold into one line, holds to the final frame
//
// Persistent element (archetype 4, flow-map): a lower-third route, y>=580, a
// token crawling from an "ASK" node toward an unlit "UNKNOWN STATUS" block
// through b1-b2 (a "turn wasted" stamp punches in above it for b2), the block
// hands off into a lit "CAPACITY FEED" node right at b3 and four facts branch
// off it one by one in step with the LogWindow readout (THIS WEEK / RIGHT NOW /
// NEXT SLOT / RESET), and in b4 those four branches converge into one "TOTAL"
// node with a "4 NUMBERS -> 1 LINE" banner, the four branch values struck
// through — the route folding into a single line.
//
// Single tech name in the whole clip: Claude (the family's subscription the
// capacity line reads from) — named once, in the LogWindow.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { LogWindow } from "./live-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut, PLATE } from "./motion-primitives";
import { tween, ease, mix, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b101.json";

const B1 = 15;
const B2 = 207;
const B3 = 353;
const B4 = 568;
const END = 810;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// Flow-map geometry, 2026-12-13 gate fix: the machinery band (BLOCK/CHIPS/CONVERGE) still
// sits low (y>=580, clear of the LogWindow box used at b3), but the route itself now runs
// the FULL height of the canvas — a perimeter trace from the ASK node at the top, down both
// edge columns, into the bottom band — instead of living only in a lower-third strip.
const LT = { x: 40, y: 580, w: 1200, h: 130 };
const LINE_Y = LT.y + 60;
const START_X = LT.x;
const ROUTE_X = START_X + 20; // left edge of the perimeter route
const RIGHT_X = 1250; // right edge of the perimeter route, clear of the converge node
const TOP_Y = 90; // top edge of the perimeter route — where ASK sits
const BLOCK_X = LT.x + 110;
const BLOCK_W_OLD = 300;
const BLOCK_W_NEW = 150;
const BLOCK_Y = LT.y + 14;
const ROW_H = 84; // block/chip/converge height — taller than the old 64 so the band itself reads thicker
const NODE_W = 150;
const NODE_GAP = 16;
const NODE_X_OLD = BLOCK_X + BLOCK_W_OLD + 30;
const NODE_X_NEW = BLOCK_X + BLOCK_W_NEW + 30;
const FLIP_STEP = 20;
// waypoints along the two vertical legs of the route (row centres between top and bottom)
const WAYPOINTS_Y = [180, 300, 420, 540];

const CHIPS = [
  { label: "THIS WEEK", good: "2 left" },
  { label: "RIGHT NOW", good: "free" },
  { label: "NEXT SLOT", good: "18:40" },
  { label: "RESET", good: "Mon" },
];

const FlowMap: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  // b1-b2: the token crawls from ASK toward the unlit status block — the coin flip.
  const crawl = tween(sec(frame, B1 + 15, fps), 0, Math.max(1, B2 - 15 - (B1 + 15)) / fps, ease.linear);
  // b3: the hand-off lights the block and pulls the branch zone in behind it.
  const hand = tween(sec(frame, B3, fps), 0, 0.5, ease.power3InOut);
  const lit = frame >= B3;
  const blockW = mix(hand, BLOCK_W_OLD, BLOCK_W_NEW);
  const nodeX = mix(hand, NODE_X_OLD, NODE_X_NEW);
  const tokenX = lit ? BLOCK_X - 12 : ROUTE_X + crawl * (BLOCK_X - ROUTE_X - 8);
  const tone = lit ? P.success : P.danger;

  const convergeX = nodeX + 4 * (NODE_W + NODE_GAP) + 20;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      {/* the route — bottom leg, left to right into the machinery band */}
      <div style={{ position: "absolute", left: ROUTE_X, top: LINE_Y - 2, width: RIGHT_X - ROUTE_X, height: 4, background: P.border }} />
      {/* the route — top leg, ASK's question travelling the width of the frame before it drops */}
      <div style={{ position: "absolute", left: ROUTE_X, top: TOP_Y - 2, width: RIGHT_X - ROUTE_X, height: 4, background: P.border }} />
      {/* the route — left leg, down the full height of the frame */}
      <div style={{ position: "absolute", left: ROUTE_X - 2, top: TOP_Y, width: 4, height: LINE_Y - TOP_Y, background: P.border }} />
      {/* the route — right leg, mirrors the left down to the machinery band */}
      <div style={{ position: "absolute", left: RIGHT_X - 2, top: TOP_Y, width: 4, height: LINE_Y - TOP_Y, background: P.border }} />
      {/* waypoints along both vertical legs — the route reads as a route, not a hairline, at every row */}
      {WAYPOINTS_Y.map((y) => (
        <React.Fragment key={y}>
          <div style={{ position: "absolute", left: ROUTE_X - 7, top: y - 7, width: 14, height: 14, borderRadius: 7, background: P.border }} />
          <div style={{ position: "absolute", left: RIGHT_X - 7, top: y - 7, width: 14, height: 14, borderRadius: 7, background: P.border }} />
        </React.Fragment>
      ))}

      {/* b4: the result banner, top-centre of the band */}
      {frame >= B4 && (
        <Arrive at={B4} kind="punch" box={{ x: LT.x + LT.w / 2 - 190, y: LT.y - 20, w: 380, h: 26 }}>
          <div
            style={{
              position: "absolute",
              left: LT.x + LT.w / 2 - 190,
              top: LT.y - 20,
              width: 380,
              height: 26,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: P.successBg,
              border: `1px solid ${P.successEdge}`,
              borderRadius: 999,
              color: P.success,
              fontSize: 15,
              fontWeight: 700,
              letterSpacing: 0.3,
            }}
          >
            4 NUMBERS &rarr; 1 LINE
          </div>
        </Arrive>
      )}

      {/* ASK node — top of the frame, start of the route: the question drops the full height before it crawls in */}
      <div
        style={{
          position: "absolute",
          left: ROUTE_X - 18,
          top: TOP_Y - 18,
          width: 36,
          height: 36,
          borderRadius: 18,
          background: P.ink,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 11,
          fontWeight: 800,
        }}
      >
        ASK
      </div>

      {/* b2: turn-wasted stamp, punched above the status block */}
      {cut(frame, B2, B3) === 1 && (
        <Arrive at={B2} kind="punch" box={{ x: BLOCK_X + BLOCK_W_OLD / 2 - 65, y: LT.y - 20, w: 130, h: 26 }}>
          <div
            style={{
              position: "absolute",
              left: BLOCK_X + BLOCK_W_OLD / 2 - 65,
              top: LT.y - 20,
              width: 130,
              height: 26,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: P.dangerBg,
              border: `1px solid ${P.dangerEdge}`,
              borderRadius: 999,
              color: P.danger,
              fontSize: 13,
              fontWeight: 700,
            }}
          >
            ✗ turn wasted
          </div>
        </Arrive>
      )}

      {/* the status block: unknown (old) -> lit capacity feed (new), token travelling toward it */}
      <Arrive at={B1 + 10} kind="wipe" box={{ x: BLOCK_X, y: BLOCK_Y, w: BLOCK_W_OLD, h: ROW_H }} dur={0.5}>
        <div
          style={{
            position: "absolute",
            left: BLOCK_X,
            top: BLOCK_Y,
            width: blockW,
            height: ROW_H,
            background: lit ? P.successBg : P.dangerBg,
            border: `2px solid ${lit ? P.successEdge : P.dangerEdge}`,
            borderRadius: 4,
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", left: 12, top: 8, fontSize: 12, fontWeight: 800, letterSpacing: 1.4, color: tone, whiteSpace: "nowrap" }}>
            {lit ? "CAPACITY FEED" : "NO CAPACITY SHOWN"}
          </div>
          {!lit && (
            <div style={{ position: "absolute", left: 12, top: 28, fontSize: 10, fontWeight: 600, letterSpacing: 0.4, color: tone, whiteSpace: "nowrap" }}>
              (before this feature)
            </div>
          )}
        </div>
        {!lit && <div style={{ position: "absolute", left: tokenX - 8, top: LINE_Y - 8, width: 16, height: 16, borderRadius: 8, background: tone }} />}
      </Arrive>

      {/* b3: four facts branch off the lit block, one by one, in step with the LogWindow readout */}
      {CHIPS.map((chip, i) => {
        const at = B3 + FLIP_STEP + i * FLIP_STEP;
        if (frame < at) return null;
        const x = nodeX + i * (NODE_W + NODE_GAP);
        const sc = punchScale(sec(frame, at, fps), 0);
        return (
          <div
            key={chip.label}
            style={{
              position: "absolute",
              left: x,
              top: BLOCK_Y,
              width: NODE_W,
              height: ROW_H,
              borderRadius: 4,
              background: P.successBg,
              border: `2px solid ${P.successEdge}`,
              padding: "8px 10px",
              boxSizing: "border-box",
              transform: `scale(${sc})`,
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: P.muted }}>{chip.label}</div>
            <div
              style={{
                marginTop: 4,
                fontSize: 20,
                fontWeight: 800,
                color: P.success,
                textDecoration: frame >= B4 ? "line-through" : "none",
              }}
            >
              {chip.good}
            </div>
          </div>
        );
      })}

      {/* b4: the four branches converge into one total node */}
      {frame >= B4 + 10 && (
        <Arrive at={B4 + 10} kind="rise" box={{ x: convergeX, y: BLOCK_Y, w: 220, h: ROW_H }}>
          <div
            style={{
              position: "absolute",
              left: convergeX,
              top: BLOCK_Y,
              width: 220,
              height: ROW_H,
              borderRadius: 4,
              background: P.success,
              color: "#fff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
              fontWeight: 800,
              transform: `scale(${punchScale(sec(frame, B4 + 10, fps), 0)})`,
            }}
          >
            4 &rarr; 1 line
          </div>
        </Arrive>
      )}
    </div>
  );
};

const LOG_WIN = { x: 140, y: 120, w: 1000, h: 430 };

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();

  return (
    <AbsoluteFill style={{ background: "#0E1420" }}>
      {/* b1 */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile as any} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="titleTakeover"
        from={B1}
        dur={B2 - B1}
        accent={P.accent}
        plate={0.82}
        data={{ title: "Ber — Family Network", kicker: "Asking felt like a coin flip" }}
      />

      {/* b2 — drawn, no backdrop */}
      <MotionInsert
        effect="pipelineFlow"
        from={B2}
        dur={B3 - B2}
        accent={P.accent}
        base="#0E1420"
        data={{ steps: ["Record the question", "Send it", "Wait", "Find out it failed"], result: "Turn already spent", system: "routes/explain.js" }}
      />

      {/* b3 — drawn: live screenshot + plate + LogWindow, no catalog effect */}
      {cut(frame, B3, B4) === 1 && (
        <>
          <LiveBackdrop file={shotsFile as any} shot="page2" from={B3} hold={B4 - B3} />
          <AbsoluteFill style={{ background: `rgba(8,8,8,${PLATE * 0.6})` }} />
          <LogWindow
            title="explain capacity"
            from={B3}
            every={20}
            opacity={1}
            fontSize={22}
            win={LOG_WIN}
            lines={[
              { t: "ask", text: "checking family Claude plan…", tone: "muted" },
              { t: "week", text: "this week: 2 explainers left", tone: "ink" },
              { t: "now", text: "subscription: free right now", tone: "success" },
              { t: "slot", text: "next slot: 18:40 if busy", tone: "muted" },
              { t: "reset", text: "weekly count resets Monday", tone: "muted" },
              { t: "shown", text: "status line shown before recording", tone: "success" },
            ]}
          />
        </>
      )}

      {/* b4 — LAST beat, drawn, no backdrop, holds to END */}
      <MotionInsert
        effect="cardCounter"
        from={B4}
        dur={END - B4}
        accent={P.accent}
        base="#0E1420"
        data={{
          cards: [
            { label: "this week", value: 1 },
            { label: "right now", value: 1 },
            { label: "next slot", value: 1 },
            { label: "reset", value: 1 },
          ],
          totalLabel: "folded into one line",
          countLabel: "facts",
          summary: "2 left · free · 18:40 · Mon — now one line",
        }}
      />

      <FlowMap />
    </AbsoluteFill>
  );
};

export const FeatureKidsSeeHowManyB101: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
