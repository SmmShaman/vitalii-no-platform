// FeatureHoldAnswerListeningGateB30 — feature b30 — 1280x720, 973 frames @ 30fps, VOICE-SYNCED.
// archetype 6 sidebar narrative, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row; shots/b30.json records the feature's
// own page — Boytasks has no public demo page of its own):
// b1 15-216    "my son just tapped through the review rounds, never listening"
//              titleTakeover over the feature's own page (backdrop "page").
// b2 216-396   "mechanical tapping defeated the point" — pure analogy, drawn only,
//              keywordCaption, no recording (metaphor beats stay drawn, STEP 0c).
// b3 396-559   "every wrong word must be held before it counts"
//              handoffExplain (tap → hold) over the page, scrolled to the solution
//              paragraph (backdrop "solution").
// b4 559-774   "Zvukogram speaks the word out loud, in Ukrainian for English words"
//              pipelineFlow hold → speak → translate, over the page scrolled further
//              (backdrop "mechanism"); the one tech name sits on the pipeline frame
//              with its own gloss ("text-to-speech voice").
// b5 774-973   "every repeat now takes a real two-second hold"
//              statusFocus verdict card, drawn only — the result, never the feature's
//              own page or the hub (gate 2); holds to the final frame.
//
// Persistent element (archetype 6): a fixed 320px left column that carries the
// product plate and the running one-line claim for whichever beat is on screen;
// the big stage on the right is the full-bleed effect + recording underneath it.

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import shotsFile from "./shots/b30.json";

const B1 = 15;
const B2 = 216;
const B3 = 396;
const B4 = 559;
const B5 = 774;
const END = 973;

/** Brighter mint tuned for readability on the dark plate (mint's own accent is too dark). */
const ACCENT = "#2BD9A0";
const STAGE = "#0B1613";

const COL_W = 320;

type Claim = { from: number; to: number; step: string; text: string; sub: string };

const CLAIMS: Claim[] = [
  { from: B1, to: B2, step: "1 / 5", text: "The problem", sub: "Tapped through, never listened" },
  { from: B2, to: B3, step: "2 / 5", text: "Why it failed", sub: "A tap isn't the same as hearing it" },
  { from: B3, to: B4, step: "3 / 5", text: "The fix", sub: "Hold it — or it doesn't count" },
  { from: B4, to: B5, step: "4 / 5", text: "How it works", sub: "The word is spoken while you hold" },
  { from: B5, to: END, step: "5 / 5", text: "The result", sub: "A real 2-second hold, every time" },
];

/**
 * WAVE D fix: every MotionInsert effect is authored to center itself across the FULL
 * current frame width (1280), with no awareness of the fixed 320px Sidebar painted on
 * top of it — that is what cropped the b1 title ("...PPED, NOT HEARD") and the b3 "NOW"
 * card ("...quired") under the Sidebar. RightStage re-maps the effect's own 1280×720
 * render into the region to the right of the Sidebar (COL_W..1280) via a single
 * scale+translate, so the effect's own centering lands inside what is actually visible.
 */
const RightStage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const k = (1280 - COL_W) / 1280;
  const dy = (720 - 720 * k) / 2;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: 1280,
        height: 720,
        transform: `translate(${COL_W}px, ${dy}px) scale(${k})`,
        transformOrigin: "0 0",
      }}
    >
      {children}
    </div>
  );
};

/**
 * WAVE D fix: the viewer could follow that "every wrong word must be held" but never
 * saw the hold itself happen — the fill animation was only described in dimmed backdrop
 * text. This is a drawn, looping 2-second ring (the exact duration the narration states),
 * not a fabricated log or number.
 */
const HOLD_LOOP = 60;
const HoldProgressDemo: React.FC<{ from: number; dur: number }> = ({ from, dur }) => {
  const frame = useCurrentFrame();
  const t = frame - from;
  if (t < 0 || t >= dur) return null;
  const cyclePos = t % HOLD_LOOP;
  const progress = Math.min(1, cyclePos / HOLD_LOOP);
  const complete = progress >= 0.97;
  const size = 108;
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const filled = c * progress;
  return (
    <div
      style={{
        position: "absolute",
        right: 56,
        bottom: 64,
        display: "flex",
        alignItems: "center",
        gap: 16,
        background: "rgba(0,0,0,0.6)",
        border: `1.5px solid ${ACCENT}`,
        borderRadius: 16,
        padding: "14px 20px",
      }}
    >
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,0.18)" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={complete ? ACCENT : "#fff"}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={`${filled} ${c - filled}`}
          strokeLinecap="round"
        />
      </svg>
      <div>
        <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 1, color: "#fff" }}>HOLD · 2.0s</div>
        <div style={{ fontSize: 13, fontWeight: 600, color: complete ? ACCENT : "#C9C9C9", marginTop: 4 }}>
          {complete ? "Counted" : "Filling…"}
        </div>
      </div>
    </div>
  );
};

/** The archetype element: a fixed left column, the only thing that survives every beat. */
const Sidebar: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;
  const active = CLAIMS.find((c) => frame >= c.from && frame < c.to) ?? CLAIMS[CLAIMS.length - 1];

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: COL_W,
        height: 720,
        background: P.card,
        borderRight: `2px solid ${P.border}`,
        fontFamily,
        boxShadow: "6px 0 0 rgba(0,0,0,0.25)",
      }}
    >
      <Arrive at={B1 + 2} kind="wipe" box={{ x: 0, y: 0, w: COL_W, h: 128 }} dur={0.4}>
        <div style={{ position: "absolute", left: 28, top: 36, width: COL_W - 56 }}>
          <div style={{ fontSize: 22, fontWeight: 800, color: P.accent }}>🎧 BOYTASKS</div>
          <div style={{ fontSize: 14, fontWeight: 600, color: P.muted, marginTop: 8, lineHeight: 1.35 }}>
            Screen time gated by finishing school &amp; chore tasks first
          </div>
        </div>
      </Arrive>

      <div style={{ position: "absolute", left: 28, top: 170, width: COL_W - 56, height: 180 }}>
        {CLAIMS.map((c) => {
          const on = cut(frame, c.from, c.to) === 1;
          if (!on) return null;
          return (
            <Arrive key={c.step} at={c.from + 4} kind="wipe" box={{ x: 28, y: 170, w: COL_W - 56, h: 180 }} dur={0.4}>
              <div
                style={{
                  display: "inline-block",
                  fontSize: 13,
                  fontWeight: 800,
                  letterSpacing: 1.6,
                  color: P.accent,
                  background: P.accentBg,
                  border: `1.5px solid ${P.accentEdge}`,
                  borderRadius: 20,
                  padding: "4px 12px",
                }}
              >
                STEP {c.step}
              </div>
              <div style={{ fontSize: 26, fontWeight: 800, color: P.ink, marginTop: 14, lineHeight: 1.2 }}>{c.text}</div>
              <div style={{ fontSize: 16, fontWeight: 600, color: P.muted, marginTop: 10, lineHeight: 1.4 }}>{c.sub}</div>
            </Arrive>
          );
        })}
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <RightStage>
        <MotionInsert
          effect="titleTakeover"
          from={B1}
          dur={B2 - B1}
          accent={ACCENT}
          base={STAGE}
          data={{ title: "Tapped, not heard", kicker: "Boytasks — extra rounds built so wrong words get reviewed" }}
        />
      </RightStage>

      {/* b2 — pure analogy, drawn only (metaphor beats stay drawn, STEP 0c) */}
      <RightStage>
        <MotionInsert
          effect="keywordCaption"
          from={B2}
          dur={B3 - B2}
          accent={ACCENT}
          base={STAGE}
          data={{ line1: "Mechanical tapping", line2: "defeated the whole point", keywords: ["tapping", "point"] }}
        />
      </RightStage>

      {/* b3 — the fix, over the page scrolled to the solution paragraph */}
      {cut(frame, B3, B4) === 1 && (
        <LiveBackdrop file={shotsFile} shot="solution" from={B3} hold={B4 - B3} focus={{ x: 0.5, y: 0.3 }} />
      )}
      {/* WAVE D fix: name the evidence directly instead of relying on the dimmed,
          small backdrop article text underneath (same pattern as the k10 fix). */}
      {cut(frame, B3, B4) === 1 && (
        <div
          style={{
            position: "absolute",
            left: COL_W,
            top: 0,
            width: 1280 - COL_W,
            height: 48,
            display: "flex",
            alignItems: "center",
            padding: "0 36px",
            background: "rgba(0,0,0,0.5)",
            borderBottom: `2px solid ${ACCENT}`,
            zIndex: 1,
          }}
        >
          <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: 0.6, color: "#EDEDED" }}>
            Live on Boytasks' own page — the review-round screen behind this demo
          </div>
        </div>
      )}
      <RightStage>
        <MotionInsert
          effect="handoffExplain"
          from={B3}
          dur={B4 - B3}
          accent={ACCENT}
          plate={0.55}
          data={{
            from: "Any tap counts as reviewed",
            to: "A real hold is required",
            fromLabel: "BEFORE",
            toLabel: "NOW",
            points: ["No hold, no credit", "Checked on every wrong word"],
          }}
        />
      </RightStage>
      {cut(frame, B3, B4) === 1 && <HoldProgressDemo from={B3} dur={B4 - B3} />}

      {/* b4 — how it works, over the page scrolled further (the mechanism) */}
      {cut(frame, B4, B5) === 1 && (
        <LiveBackdrop file={shotsFile} shot="mechanism" from={B4} hold={B5 - B4} focus={{ x: 0.5, y: 0.3 }} />
      )}
      <RightStage>
        <MotionInsert
          effect="pipelineFlow"
          from={B4}
          dur={B5 - B4}
          accent={ACCENT}
          plate={0.55}
          data={{
            steps: ["Hold begins", "Zvukogram speaks the word", "Ukrainian spoken for English words"],
            result: "Heard, not just seen",
            system: "Zvukogram = text-to-speech voice",
          }}
        />
      </RightStage>

      {/* b5 — the result: drawn only, never the feature page or the hub (gate 2); holds to END */}
      {frame >= B5 && (
        <RightStage>
          <MotionInsert
            effect="statusFocus"
            from={B5}
            dur={END - B5}
            accent={ACCENT}
            base={STAGE}
            data={{
              title: "Every repeat, checked",
              claims: [
                { text: "Instant tap counts", verdict: "no" },
                { text: "2-second hold required", verdict: "yes" },
              ],
            }}
          />
        </RightStage>
      )}
      {/* WAVE C fix: statusFocus's own footprint leaves the right column of the stage
          (beyond the fixed sidebar) mostly empty — these bands restate the same claims
          already passed above, across the empty top/bottom strip. */}
      {frame >= B5 && (
        <>
          <div
            style={{
              position: "absolute",
              left: COL_W,
              top: 0,
              width: 1280 - COL_W,
              height: 56,
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              background: "rgba(0,0,0,0.4)",
              borderBottom: `2px solid ${ACCENT}`,
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 2, color: "#fff" }}>EVERY REPEAT, CHECKED</div>
          </div>
          <div
            style={{
              position: "absolute",
              left: COL_W,
              top: 664,
              width: 1280 - COL_W,
              height: 48,
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              background: "rgba(0,0,0,0.4)",
              borderTop: `2px solid ${ACCENT}`,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.6, color: "#EDEDED" }}>
              instant tap no longer counts — a 2-second hold is required
            </div>
          </div>
        </>
      )}

      <Sidebar />
    </AbsoluteFill>
  );
};

export const FeatureHoldAnswerListeningGateB30: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
