// FeatureParentPassExpiresEvenB25 — feature b25 — 1280x720, 963 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat -> effect (data only from the feature row; no github commit URL verified tonight):
// b1 15-310   "a parent grants a quick TV pass, could run up to 12h, no guaranteed relock"
//             copyCorrection over the feature's own page (backdrop "page"); carries the
//             one-line Boytasks product plate the viewer test requires.
// b2 310-420  "like a parking meter that never expired after the car left"
//             quoteMarker, dark stage — a pure metaphor beat, stays drawn.
// b3 420-605  "pass now hard-caps at 60 minutes, burns instantly if the kid returns on camera"
//             handoffExplain, dark stage.
// b4 605-811  "a Cloudflare Workers check fires from two signals, relocks even if one misses"
//             pipelineFlow, dark stage. The one tech credit (workers/youtube-gate/index.js)
//             lives here.
// b5 811-963  "parent passes shrank from twelve hours to sixty minutes"
//             ratioBars, dark stage; holds to the end, no fade.
//
// Persistent element (archetype 1, timeline): a lower-third "PARENT PASS" ribbon with a
// single axis track and a moving marker. b1: marker parked at zero. b2: it drifts right with
// no stop in sight (dashed tail, a "?" where a cap should be) — the unbounded 12h window.
// b3: the axis gets a hard "60 MIN CAP" line; the marker climbs toward it, then camera
// detection burns it back to zero mid-beat. b4: the marker climbs again cleanly while two
// signal labels ("presence", "heartbeat") light up above the cap. b5: the marker sits locked
// exactly on the cap line with a padlock — the timeline's own closing result.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, mix } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b25.json";

const B1 = 15;
const B2 = 310;
const B3 = 420;
const B4 = 605;
const B5 = 811;
const END = 963;

/** Bright, readable on the dark plate — sand's own accent (#B4531F) is too dark there. */
const ACCENT = "#F6C177";
const STAGE = "#1C140B";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// Lower-third geometry (1280x720, below the effects' safe bottom at y~587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const CAP_FRAC = 0.74;

const PassTimeline: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const trackX0 = LT.x + 24;
  const trackX1 = LT.x + LT.w - 24;
  const trackW = trackX1 - trackX0;
  const baseY = LT.y + 56;

  const beat = frame < B2 ? 1 : frame < B3 ? 2 : frame < B4 ? 3 : frame < B5 ? 4 : 5;

  let pos = 0;
  let label = "PASS GRANTED";
  let labelTone = P.muted;
  let showCap = false;
  let showSignals = false;
  let locked = false;

  if (beat === 1) {
    pos = 0;
  } else if (beat === 2) {
    const t = sec(frame, B2, fps);
    pos = tween(t, 0, (B3 - B2 - 10) / fps, ease.power2Out) * 0.92;
    label = "NO AUTOMATIC CAP — up to 12h";
    labelTone = P.danger;
  } else if (beat === 3) {
    showCap = true;
    const t = sec(frame, B3, fps);
    const burnAt = 1.5;
    const climbAtBurn = tween(burnAt, 0, 0.9, ease.power2Out);
    const burned = t >= burnAt;
    pos = burned
      ? mix(tween(t, burnAt, 0.15, ease.power3Out), CAP_FRAC * climbAtBurn, 0)
      : CAP_FRAC * tween(t, 0, 0.9, ease.power2Out);
    label = burned ? "BURNED — CHILD ON CAMERA" : "HARD-CAPS AT 60 MIN";
    labelTone = P.danger;
  } else if (beat === 4) {
    showCap = true;
    showSignals = true;
    const t = sec(frame, B4, fps);
    pos = CAP_FRAC * tween(t, 0, 1.6, ease.power2Out);
    label = "TWO SIGNALS CHECK EXPIRY";
    labelTone = P.success;
  } else {
    showCap = true;
    showSignals = true;
    locked = true;
    pos = CAP_FRAC;
    label = "60 MIN — ENFORCED";
    labelTone = P.success;
  }

  const markerX = trackX0 + pos * trackW;
  const capX = trackX0 + CAP_FRAC * trackW;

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
        <div style={{ position: "absolute", left: LT.x + 16, top: LT.y + 8, fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.muted }}>
          PARENT PASS
        </div>
      </Arrive>

      <div style={{ position: "absolute", left: trackX0, top: baseY, width: trackW, height: 4, background: P.border, borderRadius: 2 }} />

      {beat <= 2 && (
        <>
          <div
            style={{
              position: "absolute",
              left: markerX,
              top: baseY - 1,
              width: Math.max(0, trackX1 - markerX),
              height: 4,
              borderTop: `2px dashed ${P.danger}`,
              opacity: 0.6,
            }}
          />
          <div style={{ position: "absolute", left: trackX1 - 14, top: baseY - 22, fontSize: 18, fontWeight: 800, color: P.danger }}>?</div>
        </>
      )}

      {showCap && (
        <>
          <div style={{ position: "absolute", left: capX - 1, top: baseY - 18, width: 2, height: 40, background: P.success }} />
          <div style={{ position: "absolute", left: capX - 30, top: baseY - 38, fontSize: 11, fontWeight: 800, color: P.success }}>60 MIN CAP</div>
        </>
      )}

      {showSignals && (
        <>
          <div style={{ position: "absolute", left: capX - 96, top: baseY - 54, fontSize: 11, fontWeight: 700, color: P.muted }}>presence</div>
          <div style={{ position: "absolute", left: capX - 24, top: baseY - 54, fontSize: 11, fontWeight: 700, color: P.muted }}>heartbeat</div>
        </>
      )}

      <div
        style={{
          position: "absolute",
          left: markerX - 7,
          top: baseY - 7,
          width: 14,
          height: 14,
          borderRadius: "50%",
          background: beat >= 3 ? P.success : P.danger,
          boxShadow: "2px 2px 0 rgba(0,0,0,0.4)",
        }}
      />

      {locked && <div style={{ position: "absolute", left: capX - 10, top: baseY + 16, fontSize: 20 }}>🔒</div>}

      <div style={{ position: "absolute", left: LT.x + 16, top: LT.y + LT.h - 26, fontSize: 12, fontWeight: 800, letterSpacing: 1, color: labelTone }}>
        {label}
      </div>
    </div>
  );
};

/** Viewer-test requirement: name the product once, plainly, in beat 1. */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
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

/** b2 supplement: quoteMarker on its own is a compact centered quote block, leaving most
 * of the frame empty for a beat this length. A wide duration card reinforces the same
 * "no fixed stop" idea below it, clear of the lower-third ribbon (y>=606). */
const MeterFootnote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B2 || frame >= B3) return null;
  const t = sec(frame, B2, fps);
  const p = tween(t, 0.2, 0.35, ease.power3Out);
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 460,
        width: 1200,
        height: 110,
        background: P.card,
        border: `2px solid ${P.dangerEdge}`,
        borderRadius: 8,
        boxShadow: "7px 7px 0 rgba(0,0,0,0.4)",
        display: "flex",
        alignItems: "center",
        gap: 28,
        padding: "0 32px",
        boxSizing: "border-box",
        opacity: p,
        transform: `translateY(${(1 - p) * 20}px)`,
        fontFamily,
      }}
    >
      <div style={{ fontSize: 44, fontWeight: 800, color: P.danger }}>12H+</div>
      <div style={{ fontSize: 20, fontWeight: 700, color: P.ink }}>No fixed stop — could run the whole evening</div>
    </div>
  );
};

/** b3 supplement: handoffExplain's own "points" list lands only after this beat's
 * midpoint once pace() speeds it up for a beat this short. Row sits above the
 * lower-third ribbon (y>=606), full width. */
const B3_POINTS: string[] = ["Burns instantly if the kid returns on camera", "No more unwatched runtime"];

const HandoffPointsRow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B3 || frame >= B4) return null;
  const t = sec(frame, B3, fps);
  const chipW = (1200 - 20) / 2;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      {B3_POINTS.map((text, i) => {
        const p = tween(t, 0.3 + i * 0.2, 0.3, ease.power3Out);
        return (
          <div
            key={text}
            style={{
              position: "absolute",
              left: 40 + i * (chipW + 20),
              top: 480,
              width: chipW,
              height: 106,
              background: P.card,
              border: `2px solid ${P.successEdge}`,
              borderRadius: 6,
              boxShadow: "5px 5px 0 rgba(0,0,0,0.4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "0 22px",
              textAlign: "center",
              opacity: p,
              transform: `translateY(${(1 - p) * 16}px)`,
            }}
          >
            <div style={{ fontSize: 18, fontWeight: 700, color: P.ink }}>{text}</div>
          </div>
        );
      })}
    </div>
  );
};

/** b4 supplement: pipelineFlow's own diagram sits small, top-left, leaving most of the
 * frame empty for a beat this length. Filled to the right of it (x>=420), clear of the
 * lower-third ribbon (y>=606). */
const PIPELINE_STEPS: string[] = ["Presence check", "PC heartbeat", "Cloudflare Worker checks both", "TV relocks"];

const PipelineFootnote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B4 || frame >= B5) return null;
  const t = sec(frame, B4, fps);
  const capP = tween(t, 0.15, 0.3, ease.power3Out);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: 420,
          top: 40,
          width: 780,
          opacity: capP,
          transform: `translateY(${(1 - capP) * -14}px)`,
        }}
      >
        <div
          style={{
            background: "rgba(0,0,0,0.6)",
            padding: "10px 24px",
            borderRadius: 8,
            color: "#fff",
            fontSize: 19,
            fontWeight: 800,
          }}
        >
          Relock fires even if one signal misses it
        </div>
      </div>
      {PIPELINE_STEPS.map((step, i) => {
        const p = tween(t, 0.3 + i * 0.18, 0.3, ease.power3Out);
        return (
          <div
            key={step}
            style={{
              position: "absolute",
              left: 420,
              top: 130 + i * 110,
              width: 780,
              height: 90,
              background: P.card,
              border: `2px solid ${P.successEdge}`,
              borderRadius: 8,
              boxShadow: "6px 6px 0 rgba(0,0,0,0.35)",
              display: "flex",
              alignItems: "center",
              gap: 18,
              padding: "0 28px",
              opacity: p,
              transform: `translateX(${(1 - p) * 24}px)`,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: P.muted, width: 28 }}>{`0${i + 1}`}</div>
            <div style={{ fontSize: 20, fontWeight: 700, color: P.ink }}>{step}</div>
          </div>
        );
      })}
    </div>
  );
};

/** b5 supplement: ratioBars' own "x12.0" callout tweens in late (visible only by the
 * tail), leaving the right side of the frame empty at this beat's midpoint. Shown
 * immediately instead, clear of the lower-third ribbon. */
const RatioFootnote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B5 || frame >= END) return null;
  const t = sec(frame, B5, fps);
  const p = tween(t, 0.2, 0.3, ease.power3Out);
  return (
    <div
      style={{
        position: "absolute",
        left: 980,
        top: 220,
        width: 260,
        opacity: p,
        transform: `translateY(${(1 - p) * 20}px)`,
        fontFamily,
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 72, fontWeight: 800, color: P.accent }}>×12.0</div>
      <div style={{ fontSize: 18, fontWeight: 700, color: P.ink, marginTop: 4 }}>shorter</div>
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
          wrong: "A quick pass ends quickly",
          right: "It could quietly run for up to 12 hours",
          label: "No automatic end",
        }}
      />
      <ProductPlate />

      {/* b2 - the metaphor, stays drawn */}
      <MotionInsert
        effect="quoteMarker"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        base={STAGE}
        data={{
          quote: "Like a parking meter that never expired after the car left.",
          highlight: "never expired",
          source: "The old behavior",
        }}
      />
      <MeterFootnote />

      {/* b3 - the fix: a hard cap and an instant burn */}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        base={STAGE}
        data={{
          from: "Runs up to 12 hours",
          to: "Hard-caps at 60 minutes",
          points: ["Burns instantly if the kid returns on camera", "No more unwatched runtime"],
        }}
      />
      <HandoffPointsRow />

      {/* b4 - how the relock actually fires; the one tech credit lives on this frame */}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{
          steps: ["Presence check", "PC heartbeat", "Cloudflare Worker checks both", "TV relocks"],
          result: "Relock fires even if one signal misses it",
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
          title: "Parent pass duration",
          a: { label: "Before", value: 720 },
          b: { label: "Now", value: 60 },
          unit: "min",
        }}
      />
      <RatioFootnote />

      <PassTimeline />
    </AbsoluteFill>
  );
};

export const FeatureParentPassExpiresEvenB25: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
