// FeatureTvBadgeStoppedBlinkingB24 — feature b24 — 1280x720, 925 frames @ 30fps, VOICE-SYNCED.
// archetype 0 split-duel, mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat -> effect (data only from the feature row; no github commit URL verified tonight):
// b1 15-273   "a kid finishes homework and earns screen time, but the badge still blinks off
//             because the camera briefly lost the face" — copyCorrection over the feature's
//             own page (backdrop "page"); carries the one-line Boytasks product plate.
// b2 273-440  "like a traffic light wired to a different sensor than the one controlling
//             the gate" — keywordCaption, dark stage — a pure metaphor beat, stays drawn.
// b3 440-673  "now a single Cloudflare Workers check decides both the badge and the actual
//             unlock, not two separate rules" — handoffExplain, dark stage.
// b4 673-811  "the badge can no longer disagree with what the TV is actually doing" —
//             pipelineFlow, dark stage. The one tech credit (workers/youtube-gate/index.js)
//             lives here.
// b5 811-925  "two signals, now just one" — ratioBars, dark stage; holds to the end, no fade.
//
// Persistent element (archetype 0, split-duel): a lower footer split into two facing panels,
// "BADGE" (left) and "TV LOCK" (right), with a centre glyph judging whether they agree.
// b1: BADGE reads OFF, TV LOCK reads UNLOCKED, centre glyph "≠" in danger red — the mismatch
// the narration describes. b2: panel subtitles switch to the two sensors the metaphor names
// ("reads: camera" / "reads: server rule"), glyph still "≠", now pulsing like a mis-wired
// traffic light. b3: both subtitles converge to the same source text mid-beat and the centre
// glyph morphs from "≠" to "=" as the panels fade from red/green duel to a shared blue tone.
// b4: both panels solid success-green, subtitle "Same source of truth", glyph locked "=".
// b5: unchanged agreement state holds under the ratioBars result — the duel is over.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, mix } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b24.json";

const B1 = 15;
const B2 = 273;
const B3 = 440;
const B4 = 673;
const B5 = 811;
const END = 925;

/** Bright, readable on the dark plate — dawn's own accent (#2563EB) reads fine but we warm it for contrast. */
const ACCENT = "#5B9BF6";
const STAGE = "#0D1324";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// Footer geometry (1280x720, below the effects' safe bottom at y~587).
const FT = { x: 40, y: 590, w: 1200, h: 110 };
const GAP = 24;
const HALF = (FT.w - GAP) / 2;

const DuelFooter: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const beat = frame < B2 ? 1 : frame < B3 ? 2 : frame < B4 ? 3 : frame < B5 ? 4 : 5;

  let badgeState = "OFF";
  let lockState = "UNLOCKED";
  let badgeSub = "reads: camera";
  let lockSub = "reads: server rule";
  let glyph = "≠";
  let tone = P.danger;
  let toneBg = P.dangerBg;
  let toneEdge = P.dangerEdge;

  if (beat === 1) {
    badgeState = "OFF";
    lockState = "UNLOCKED";
    badgeSub = "camera lost the face";
    lockSub = "tasks already done";
  } else if (beat === 2) {
    badgeState = "OFF";
    lockState = "UNLOCKED";
    badgeSub = "reads: camera sensor";
    lockSub = "reads: server rule";
  } else if (beat === 3) {
    const t = sec(frame, B3, fps);
    const m = tween(t, 0.3, 1.1, ease.power2Out);
    glyph = m > 0.5 ? "=" : "≠";
    badgeSub = m > 0.5 ? "reads: /watch + /status" : "reads: camera sensor";
    lockSub = m > 0.5 ? "reads: /watch + /status" : "reads: server rule";
    badgeState = "ON";
    lockState = "UNLOCKED";
    tone = mix(m, 0, 1) > 0.5 ? P.success : P.danger;
    toneBg = mix(m, 0, 1) > 0.5 ? P.successBg : P.dangerBg;
    toneEdge = mix(m, 0, 1) > 0.5 ? P.successEdge : P.dangerEdge;
  } else if (beat === 4) {
    badgeState = "ON";
    lockState = "UNLOCKED";
    badgeSub = "same source of truth";
    lockSub = "same source of truth";
    glyph = "=";
    tone = P.success;
    toneBg = P.successBg;
    toneEdge = P.successEdge;
  } else {
    badgeState = "ON";
    lockState = "UNLOCKED";
    badgeSub = "one Workers check";
    lockSub = "one Workers check";
    glyph = "=";
    tone = P.success;
    toneBg = P.successBg;
    toneEdge = P.successEdge;
  }

  const panel = (x: number, title: string, state: string, sub: string) => (
    <div
      style={{
        position: "absolute",
        left: x,
        top: FT.y,
        width: HALF,
        height: FT.h,
        background: beat <= 2 ? P.card : toneBg,
        border: `2px solid ${beat <= 2 ? P.border : toneEdge}`,
        borderRadius: 6,
        boxShadow: "5px 5px 0 rgba(0,0,0,0.35)",
        padding: "10px 18px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.muted }}>{title}</div>
      <div style={{ fontSize: 30, fontWeight: 800, color: beat <= 2 && title === "BADGE" ? P.danger : P.ink, marginTop: 2 }}>
        {state}
      </div>
      <div style={{ fontSize: 12, fontWeight: 600, color: P.muted, marginTop: 2 }}>{sub}</div>
    </div>
  );

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <Arrive at={B1 + 4} kind="wipe" box={{ x: FT.x, y: FT.y, w: FT.w, h: FT.h }} dur={0.45}>
        {panel(FT.x, "BADGE", badgeState, badgeSub)}
        {panel(FT.x + HALF + GAP, "TV LOCK", lockState, lockSub)}
      </Arrive>

      <div
        style={{
          position: "absolute",
          left: FT.x + HALF + GAP / 2 - 20,
          top: FT.y + FT.h / 2 - 20,
          width: 40,
          height: 40,
          borderRadius: "50%",
          background: tone,
          color: "#fff",
          fontSize: 22,
          fontWeight: 800,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "3px 3px 0 rgba(0,0,0,0.4)",
        }}
      >
        {glyph}
      </div>
    </div>
  );
};

/** Viewer-test requirement: name the product once, plainly, in beat 1. */
const ProductPlate: React.FC = () => {
  const P = usePalette();
  const frame = useCurrentFrame();
  if (frame < B1 || frame >= B2) return null;
  const box = { x: 40, y: 40, w: 600, h: 56 };
  return (
    <Arrive at={B1 + 2} kind="wipe" box={box} dur={0.4}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "0 14px",
          background: P.card,
          border: `2px solid ${P.border}`,
          borderRadius: 4,
          boxShadow: "4px 4px 0 rgba(0,0,0,0.5)",
          fontFamily,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 1, color: P.ink }}>BOYTASKS</div>
        <div style={{ fontSize: 12, fontWeight: 600, color: P.muted }}>kids finish tasks to unlock YouTube</div>
      </div>
    </Arrive>
  );
};

/** b3 supplement: handoffExplain draws its "to" box + points list on the right side only,
 * leaving the left ~half of the frame empty for a beat this length. Fills it with the
 * "before" side of the handoff (the data's own "from" text), clear of the footer
 * (DuelFooter starts at y=590, so content stays at y<=560). */
const HandoffFootnote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B3 || frame >= B4) return null;
  const t = sec(frame, B3, fps);
  const p = tween(t, 0.2, 0.35, ease.power3Out);
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 220,
        width: 480,
        height: 150,
        background: P.card,
        border: `2px solid ${P.dangerEdge}`,
        borderRadius: 8,
        boxShadow: "7px 7px 0 rgba(0,0,0,0.4)",
        padding: "18px 26px",
        boxSizing: "border-box",
        opacity: p,
        transform: `translateY(${(1 - p) * 20}px)`,
        fontFamily,
      }}
    >
      <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.muted }}>BEFORE</div>
      <div style={{ fontSize: 24, fontWeight: 800, color: P.ink, marginTop: 6 }}>
        Two separate checks
      </div>
      <div style={{ fontSize: 16, fontWeight: 600, color: P.muted, marginTop: 6 }}>
        Camera flag + server rule
      </div>
    </div>
  );
};

/** b4 supplement: pipelineFlow's own diagram sits small, top-left, leaving most of the
 * frame empty for a beat this length. The data's own "result" and "system" credit land
 * late under pace(); shown immediately to the right of the diagram, clear of the footer. */
const PipelineFootnote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B4 || frame >= B5) return null;
  const t = sec(frame, B4, fps);
  const p = tween(t, 0.25, 0.35, ease.power3Out);
  return (
    <div
      style={{
        position: "absolute",
        left: 420,
        top: 200,
        width: 780,
        opacity: p,
        transform: `translateY(${(1 - p) * 20}px)`,
        fontFamily,
      }}
    >
      <div
        style={{
          background: P.successBg,
          border: `2px solid ${P.successEdge}`,
          borderRadius: 8,
          boxShadow: "7px 7px 0 rgba(0,0,0,0.4)",
          padding: "20px 28px",
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.muted }}>RESULT</div>
        <div style={{ fontSize: 28, fontWeight: 800, color: P.ink, marginTop: 6 }}>
          No more camera-driven mismatch
        </div>
      </div>
      <div style={{ fontSize: 14, fontWeight: 600, color: P.muted, marginTop: 14 }}>
        workers/youtube-gate/index.js
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 - the problem, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="copyCorrection"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          wrong: "Badge off means not eligible",
          right: "The camera just missed the face for a frame",
          label: "Actually",
        }}
      />
      <ProductPlate />

      {/* b2 - the metaphor, stays drawn */}
      <MotionInsert
        effect="keywordCaption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        base={STAGE}
        data={{
          line1: "A traffic light wired to",
          line2: "a different sensor than the gate",
          keywords: ["different sensor", "traffic light"],
        }}
      />

      {/* b3 - the fix: one check instead of two */}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        base={STAGE}
        data={{
          from: "Camera flag + server rule",
          to: "One shared Workers check",
          points: ["/watch and /status share one source", "Badge finally matches the real unlock"],
        }}
      />
      <HandoffFootnote />

      {/* b4 - how it actually computes; the one tech credit lives on this frame */}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{
          steps: ["Tasks done, or parent pass active", "/watch and /status compute eligibility", "Badge and TV unlock read the same value"],
          result: "No more camera-driven mismatch",
          system: "workers/youtube-gate/index.js",
        }}
      />
      <PipelineFootnote />

      {/* b5 - the verdict, holds to the end */}
      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        base={STAGE}
        data={{
          title: "Signals deciding the badge",
          a: { label: "Before", value: 2 },
          b: { label: "Now", value: 1 },
          unit: "signals",
        }}
      />

      <DuelFooter />
    </AbsoluteFill>
  );
};

export const FeatureTvBadgeStoppedBlinkingB24: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
