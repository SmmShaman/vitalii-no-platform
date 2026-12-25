// FeatureAfterTestComesBackB123 — feature b123 — 1280x720, 995 frames @ 30fps, VOICE-SYNCED.
// archetype 0 split duel, mood violet. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row and commits ab63e59 / 1197d4e / e48ba2e):
// b1 15-218   "the same three mistakes — his daily set drilled everything equally"
//             cornerTags over the feature's own page (backdrop): the claim + the
//             three mistake types. A small Boytasks plate names the product (wave D).
// b2 227-342  "hand-retyping a sheet every time wasn't sustainable"
//             keywordCaption, same page backdrop, lower down.
// b3 351-578  "a Cloudflare Workers function builds drills from just what he missed"
//             pipelineFlow (drawn — no second verified URL tonight): test result ->
//             resolveRepairPlan() -> fixed slots -> drill cards; the one tech name
//             (Cloudflare Workers) carries its gloss on the pipeline frame.
// b4 587-742  "two tries per card, a hint after the first miss, the answer after the second"
//             handoffExplain (drawn): no feedback loop -> two-try coaching.
// b5 751-950  "the nightly check grades that work on its own — still clears 60 percent"
//             percentRing (drawn, no feature page/hub backdrop): holds to the end.
//
// Persistent element: the split-duel lower third (archetype 0) — a tug-of-war marker
// between "drilled everything equally" and "just what he missed", crossing poles the
// moment the fix (b3) lands. Confined to the y>=600 safe-bottom band, b1 through b5.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, mix, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b123.json";

const B1 = 15;
const B2 = 227;
const B3 = 351;
const B4 = 587;
const B5 = 751;
const END = 995;

/** Accent tuned for the dark stage (violet's native #5B37D4 reads flat on a near-black plate). */
const ACCENT = "#8B6FEA";
const STAGE = "#1B1733";

// Lower third geometry (1280x720, below the effects' safe bottom at y~587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const LABEL_W = 240;
const TRACK_X = LT.x + LABEL_W;
const TRACK_W = LT.w - LABEL_W * 2;
const TRACK_Y = LT.y + LT.h / 2;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const LowerThird: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  // the marker sits on the "chaos" pole until the fix (b3) lands, then crosses to "order".
  const hand = tween(sec(frame, B3 + 30, fps), 0, 0.6, ease.power3InOut);
  const markerP = mix(hand, 0.1, 0.9);
  const won = frame >= B3 + 30;
  const tone = won ? P.success : P.danger;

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
        <div style={{ position: "absolute", left: LT.x + 22, top: LT.y + 16, width: LABEL_W - 36 }}>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.danger }}>EVERYTHING, EQUALLY</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: P.ink, marginTop: 3, lineHeight: 1.2 }}>
            the old morning set
          </div>
        </div>
        <div style={{ position: "absolute", right: LT.x + 22, top: LT.y + 16, width: LABEL_W - 36, textAlign: "right" }}>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.success }}>JUST WHAT HE MISSED</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: P.ink, marginTop: 3, lineHeight: 1.2 }}>
            ten repair drills
          </div>
        </div>
        <div style={{ position: "absolute", left: TRACK_X, top: TRACK_Y - 1, width: TRACK_W, height: 2, background: P.border }} />
        <div
          style={{
            position: "absolute",
            left: TRACK_X + markerP * TRACK_W - 8,
            top: TRACK_Y - 8,
            width: 16,
            height: 16,
            borderRadius: 8,
            background: tone,
            transform: `scale(${punchScale(sec(frame, B3 + 30, fps), 0)})`,
          }}
        />
      </Arrive>
    </div>
  );
};

/** Small product plate naming Boytasks, b1 only — the viewer-test "name it in beat 1" rule. */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1 || frame >= B2) return null;
  const box = { x: 40, y: 606 - 118, w: 420, h: 100 };
  return (
    <Arrive at={B1 + 10} kind="rise" box={box}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          background: P.card,
          border: `2px solid ${P.accentEdge}`,
          borderRadius: 6,
          padding: "14px 18px",
          fontFamily,
          boxShadow: "4px 4px 0 rgba(0,0,0,0.4)",
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 800, color: P.accent, letterSpacing: 0.5 }}>Boytasks</div>
        <div style={{ fontSize: 12, fontWeight: 600, color: P.muted, marginTop: 4, lineHeight: 1.35 }}>
          Screen time gated by school and chore tasks, run on Cloudflare Workers
        </div>
      </div>
    </Arrive>
  );
};

/** b3/b4/b5 are "drawn only" MotionInserts whose own compacted diagrams leave wide
 * flat margins on this STAGE plate (measured frame-fill well under threshold). Each
 * beat gets a top title plus two side facts pulled straight from that same beat's
 * MotionInsert `data` — no new claims, just the margins filled with what's already
 * being said. */
const MarginFacts: React.FC<{ from: number; to: number; title: string; left: string; right: string }> = ({
  from,
  to,
  title,
  left,
  right,
}) => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < from || frame >= to) return null;
  return (
    <>
      <Arrive at={from + 6} kind="rise" box={{ x: 40, y: 44, w: 1200, h: 56 }}>
        <div style={{ position: "absolute", left: 40, top: 44, fontSize: 27, fontWeight: 800, color: P.ink, fontFamily, letterSpacing: 0.3 }}>
          {title}
        </div>
      </Arrive>
      <Arrive at={from + 18} kind="rise" box={{ x: 40, y: 260, w: 220, h: 160 }}>
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 260,
            width: 220,
            padding: "16px 16px",
            background: P.card,
            border: `2px solid ${P.accentEdge}`,
            borderRadius: 6,
            fontFamily,
            boxShadow: "4px 4px 0 rgba(0,0,0,0.4)",
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: P.ink, lineHeight: 1.35 }}>{left}</div>
        </div>
      </Arrive>
      <Arrive at={from + 30} kind="rise" box={{ x: 1020, y: 260, w: 220, h: 160 }}>
        <div
          style={{
            position: "absolute",
            left: 1020,
            top: 260,
            width: 220,
            padding: "16px 16px",
            background: P.card,
            border: `2px solid ${P.accentEdge}`,
            borderRadius: 6,
            fontFamily,
            boxShadow: "4px 4px 0 rgba(0,0,0,0.4)",
            textAlign: "right",
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 700, color: P.ink, lineHeight: 1.35 }}>{right}</div>
        </div>
      </Arrive>
    </>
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
          statement: "His daily set drilled everything equally",
          tags: ["Order of operations", "Area grids", "Decimal conversions"],
        }}
      />
      <ProductPlate />

      {/* b2 — the unsustainable manual workaround, same page lower down */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="keywordCaption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          line1: "Hand-retyping a sheet after every test wasn't sustainable",
          keywords: ["Hand-retyping", "wasn't", "sustainable"],
        }}
      />

      {/* b3 — the mechanism (drawn: no second verified URL tonight) */}
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.72}
        base={STAGE}
        data={{
          steps: ["Test result", "resolveRepairPlan()", "Fixed slots", "Drill cards"],
          result: "Just what he missed",
          system: "Cloudflare Workers (runs the nightly job)",
        }}
      />
      <MarginFacts
        from={B3}
        to={B4}
        title="Cloudflare Workers builds it, every night"
        left="resolveRepairPlan() reads the test result"
        right="Output: fixed slots → drill cards"
      />

      {/* b4 — the two-try coaching loop (drawn) */}
      <MotionInsert
        effect="handoffExplain"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.72}
        base={STAGE}
        data={{
          from: "No feedback loop",
          to: "Two tries, then the why",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["Chips, grid or arrows per shape", "Hint after the first miss", "Right answer after the second"],
        }}
      />
      <MarginFacts
        from={B4}
        to={B5}
        title="Two tries, then the why"
        left="Hint shown after the first miss"
        right="Right answer shown after the second"
      />

      {/* b5 — the result, holds to the end (no feature page/hub backdrop) */}
      <MotionInsert
        effect="percentRing"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.72}
        base={STAGE}
        data={{
          value: 60,
          label: "normal bar his repair plan still clears",
          threshold: 60,
          notes: ["Repair skills scored apart from the week's ordinary share"],
        }}
      />
      <MarginFacts
        from={B5}
        to={END}
        title="Still clears the normal bar"
        left="60% is the threshold"
        right="Scored apart from the week's ordinary share"
      />

      <LowerThird />
    </AbsoluteFill>
  );
};

export const FeatureAfterTestComesBackB123: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
