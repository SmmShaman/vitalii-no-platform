// FeatureClickingSendOneFirmK27 — feature k27 — 1280x720, 870 frames @ 30fps, VOICE-SYNCED.
// archetype 4 flow-map, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row; the three given commits belong to a
// different feature's files (cabinet.mjs/chat.mjs) and are never shown as evidence here —
// the mechanism is drawn instead, naming the real k27 files conveyor.mjs/letter.mjs/outbox.mjs):
// b1 15-181   "Every firm I approved just sat there, I still had to click myself"
//             cornerTags over the feature's own page. Lower third: token idles at node 0.
// b2 181-328  "The whole queue depended on me staying in the loop"
//             drawn only — no catalog effect, just the archetype holding its idle state —
//             over the features hub as backdrop (many tiles = the pile waiting on a click).
// b3 328-474  "Now a small Node.js conveyor takes that click for me"
//             handoffExplain, dark base (no commit matches this feature). Lower third:
//             the token moves node 0 -> node 1, which lights up.
// b4 474-651  "Approve one, and if the next clears the bar, it starts on its own"
//             pipelineFlow over the feature's own page again. Token moves node 1 -> node 2.
// b5 651-870  "Up to three more firms get handled before it pauses"
//             ratioBars, dark base, holds to the end, no fade. Token moves node 2 -> node 3;
//             all three automatic nodes end lit, stamped "x3 firms, no click".
//
// Persistent element: the flow-map lower third (archetype 4), b1 through b5 — never the
// feature's own page or the hub (gate 2 only concerns the LAST beat's backdrop, which here
// is null/dark, so the lower third's stamped result is what the viewer reads at the end).

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, mix } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k27.json";

const B1 = 15;
const B2 = 181;
const B3 = 328;
const B4 = 474;
const B5 = 651;
const END = 870;

/** Accent tuned for the dark stage (mint's own #0B7A5A reads flat on a dark plate). */
const ACCENT = "#34D399";
const STAGE = "#0C1713";

// Lower third geometry (1280x720, below the effects' safe bottom at y~587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const LINE_Y = LT.y + 50;
const NODE_W = 150;
const NODE_H = 64;
const NODE_PITCH = 214;
const ROUTE_X0 = 268;
const N0 = ROUTE_X0;
const N1 = ROUTE_X0 + NODE_PITCH;
const N2 = ROUTE_X0 + NODE_PITCH * 2;
const N3 = ROUTE_X0 + NODE_PITCH * 3;
const CENTER = (x: number) => x + NODE_W / 2;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const LowerThird: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  // b3: node 0 -> node 1
  const move1At = B3 + 30;
  const move1 = tween(sec(frame, move1At, fps), 0, 0.6, ease.power3InOut);
  const n1Lit = frame >= move1At + 18;
  // b4: node 1 -> node 2
  const move2At = B4 + 30;
  const move2 = tween(sec(frame, move2At, fps), 0, 0.6, ease.power3InOut);
  const n2Lit = frame >= move2At + 18;
  // b5: node 2 -> node 3
  const move3At = B5 + 40;
  const move3 = tween(sec(frame, move3At, fps), 0, 0.6, ease.power3InOut);
  const n3Lit = frame >= move3At + 18;

  let tokenX = CENTER(N0);
  if (frame >= move1At && frame < move1At + 18) tokenX = mix(move1, CENTER(N0), CENTER(N1));
  else if (frame >= move1At + 18 && frame < move2At) tokenX = CENTER(N1);
  else if (frame >= move2At && frame < move2At + 18) tokenX = mix(move2, CENTER(N1), CENTER(N2));
  else if (frame >= move2At + 18 && frame < move3At) tokenX = CENTER(N2);
  else if (frame >= move3At && frame < move3At + 18) tokenX = mix(move3, CENTER(N2), CENTER(N3));
  else if (frame >= move3At + 18) tokenX = CENTER(N3);

  const nodeBox = (x: number, lit: boolean, titleOn: string, titleOff: string, subOn: string, subOff: string) => (
    <div
      style={{
        position: "absolute",
        left: x,
        top: LT.y + 14,
        width: NODE_W,
        height: NODE_H,
        borderRadius: 4,
        background: lit ? P.successBg : P.card,
        border: lit ? `2px solid ${P.successEdge}` : `2px dashed ${P.muted}`,
        boxSizing: "border-box",
        padding: "8px 10px",
      }}
    >
      <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: lit ? P.success : P.muted }}>
        {lit ? titleOn : titleOff}
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, color: P.ink, marginTop: 4 }}>{lit ? subOn : subOff}</div>
    </div>
  );

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <Arrive at={B1 + 4} kind="wipe" box={LT} dur={0.45}>
        <div
          style={{
            position: "absolute",
            left: LT.x,
            top: LT.y,
            width: LT.w,
            height: LT.h,
            background: P.card,
            borderRadius: 4,
            boxShadow: "6px 6px 0 rgba(0,0,0,0.55)",
          }}
        />
        <div style={{ position: "absolute", left: LT.x + 22, top: LT.y + 16, width: 190 }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.4, color: P.accent }}>THE CONVEYOR</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: P.ink, marginTop: 4, lineHeight: 1.2 }}>
            conveyor.mjs
            <br />
            firm pipeline
          </div>
        </div>
        {/* route line */}
        <div style={{ position: "absolute", left: N0 - 22, top: LINE_Y - 1, width: N3 + NODE_W - N0 + 30, height: 2, background: P.border }} />
        <div style={{ position: "absolute", left: N0 - 30, top: LINE_Y - 8, width: 16, height: 16, borderRadius: 8, background: P.ink }} />
      </Arrive>

      <Arrive at={B1 + 20} kind="rise" box={{ x: N0, y: LT.y + 14, w: NODE_W, h: NODE_H }}>
        {nodeBox(N0, true, "APPROVED", "APPROVED", "by me (click)", "by me (click)")}
      </Arrive>

      <Arrive at={B1 + 34} kind="rise" box={{ x: N1, y: LT.y + 14, w: NODE_W, h: NODE_H }}>
        {nodeBox(N1, n1Lit, "AUTO-STARTED", "QUEUED", "next firm", "waiting")}
      </Arrive>
      <Arrive at={B1 + 40} kind="rise" box={{ x: N2, y: LT.y + 14, w: NODE_W, h: NODE_H }}>
        {nodeBox(N2, n2Lit, "AUTO-STARTED", "QUEUED", "then this one", "waiting")}
      </Arrive>
      <Arrive at={B1 + 46} kind="rise" box={{ x: N3, y: LT.y + 14, w: NODE_W, h: NODE_H }}>
        {nodeBox(N3, n3Lit, "AUTO-STARTED", "QUEUED", "then this one", "waiting")}
      </Arrive>

      {/* the travelling token */}
      <div
        style={{
          position: "absolute",
          left: tokenX - 9,
          top: LINE_Y - 9,
          width: 18,
          height: 18,
          borderRadius: 9,
          background: n3Lit ? P.success : P.ink,
        }}
      />

      {/* b5: the result stamp, holds to the end */}
      {frame >= B5 + 70 && (
        <div
          style={{
            position: "absolute",
            left: 1075,
            top: LT.y + 18,
            width: 145,
            height: 56,
            borderRadius: 4,
            background: P.ink,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            fontSize: 16,
            fontWeight: 800,
            lineHeight: 1.2,
            transform: `scale(${tween(sec(frame, B5 + 70, fps), 0, 0.3, ease.power3Out)})`,
          }}
        >
          3 firms,
          <br />
          no click
        </div>
      )}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Approved, then stuck",
          tags: ["I had to click myself", "One firm at a time", "No start without me"],
        }}
      />

      {/* b2 — the queue depends on me, over the features hub (many tiles, one at a time) */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}

      {/* b3 — the fix: a small conveyor takes the click. No matching commit for this feature, so the mechanism is drawn, not recorded. */}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.78}
        base={STAGE}
        data={{
          from: "Manual click, firm by firm",
          to: "conveyor.mjs starts the next one",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["letter.mjs drafts the first letter", "outbox.mjs queues it, provider-independent"],
        }}
      />
      {frame >= B3 + 10 && frame < B3 + 70 && (
        <>
          <Arrive at={B3 + 10} kind="wipe" box={{ x: 560, y: 220, w: 620, h: 90 }}>
            <div
              style={{
                position: "absolute",
                left: 560,
                top: 220,
                width: 620,
                height: 90,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                padding: "0 24px",
                background: "rgba(255,255,255,0.95)",
                border: `1px solid ${ACCENT}`,
                borderRadius: 10,
                fontFamily,
                fontSize: 22,
                fontWeight: 700,
                color: STAGE,
              }}
            >
              letter.mjs drafts the first letter
            </div>
          </Arrive>
          <Arrive at={B3 + 20} kind="wipe" box={{ x: 560, y: 330, w: 620, h: 90 }}>
            <div
              style={{
                position: "absolute",
                left: 560,
                top: 330,
                width: 620,
                height: 90,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                padding: "0 24px",
                background: "rgba(255,255,255,0.95)",
                border: `1px solid ${ACCENT}`,
                borderRadius: 10,
                fontFamily,
                fontSize: 22,
                fontWeight: 700,
                color: STAGE,
              }}
            >
              outbox.mjs queues it, provider-independent
            </div>
          </Arrive>
        </>
      )}

      {/* b4 — how it works stage by stage, over the feature's own page again */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Approve one firm", "Next firm clears the fit bar", "Its analysis starts itself"],
          result: "Queue keeps moving",
          system: "conveyor.mjs (Node.js)",
        }}
      />

      {/* b5 — the result, dark stage (never the own page or hub), holds to the end */}
      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{
          title: "Firms analysed without me",
          a: { label: "Before: one at a time", value: 1 },
          b: { label: "Now: up to three", value: 3 },
          unit: "firms",
          caption: "Then the conveyor pauses for a look",
        }}
      />
      {frame >= B5 && frame < END && (
        <>
          {[0, 1, 2].map((i) => (
            <Arrive key={i} at={B5 + 10 + i * 10} kind="rise" box={{ x: 270 + i * 260, y: 40, w: 220, h: 160 }}>
              <div
                style={{
                  position: "absolute",
                  left: 270 + i * 260,
                  top: 40,
                  width: 220,
                  height: 160,
                  boxSizing: "border-box",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 10,
                  background: "rgba(255,255,255,0.08)",
                  border: `2px solid ${ACCENT}`,
                  borderRadius: 14,
                  fontFamily,
                }}
              >
                <div style={{ fontSize: 40 }}>🏢</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: ACCENT, textAlign: "center" }}>Firm {i + 1}</div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#fff", textAlign: "center" }}>auto-started</div>
              </div>
            </Arrive>
          ))}
        </>
      )}

      <LowerThird />
    </AbsoluteFill>
  );
};

export const FeatureClickingSendOneFirmK27: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
