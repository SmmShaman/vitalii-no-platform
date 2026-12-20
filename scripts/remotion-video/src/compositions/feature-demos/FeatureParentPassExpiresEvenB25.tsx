// FeatureParentPassExpiresEvenB25 — feature b25 — 1280x720, 963 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline ribbon, mood slate. Motion direction v2 (feature-motion skill, 2026-10-07).
// RE-SHOOT 2026-12-20: narration and beat windows unchanged; picture rebuilt from
// archetype 3 (card deck) to archetype 1 (timeline ribbon).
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
// Persistent element (archetype 1, timeline ribbon): a single horizontal time band that
// survives every beat — only what rides on it changes. b1: the band draws an open scale
// 0-12H with tick stamps at 3H/6H/9H/12H, and a token rides off the solid scale into a
// fading, boundary-less tail — the uncapped pass. b2: the token parks at the far edge of
// that tail, pulsing — the parking-meter metaphor, no stop in sight. b3: a hard CUT —
// the old scale and tail fly up and out, replaced by a short band ending in a locked
// "60 MIN" stamp. b4: two signal stamps ("presence", "heartbeat") ride the short band and
// land together on the lock — the two-signal relock check, with the tech credit beneath.
// b5: the band becomes two stacked bars anchored at the same left edge — a long struck-
// through "BEFORE · 12H" bar above a bright, much shorter "NOW · 60 MIN" bar below, with
// "×12" marking the shrink — the clip's own labelled before/after result, holding to the end.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, mix, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b25.json";

const B1 = 15;
const B2 = 310;
const B3 = 420;
const B4 = 605;
const B5 = 811;
const END = 963;

const ACCENT = "#2FA3C7";
const STAGE = "#0F1B26";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// Ribbon geometry — a wide band low in the frame, large enough to dominate the lower
// third (archetype's drawn object must be the biggest, longest-lived thing on screen).
const RIBBON = { x: 40, y: 470, w: 1200, h: 220 };
const TRACK_X0 = RIBBON.x + 80; // 120
const TRACK_X1 = RIBBON.x + RIBBON.w - 20; // 1220
const TRACK_LEN = TRACK_X1 - TRACK_X0; // 1100
const SOLID_LEN = Math.round(TRACK_LEN * 0.74); // ~814, represents 0-12h
const TRACK_Y = RIBBON.y + 150;
const GUIDE_TOP = 320; // guide lines rise from the track up toward the open stage
const SHORT_LEN = 260; // the post-burn 60-minute scale

const HOUR_TICKS = [
  { h: 3, label: "3H" },
  { h: 6, label: "6H" },
  { h: 9, label: "9H" },
  { h: 12, label: "12H" },
];

const HEADLINES: Record<number, { kicker: string; text: string }> = {
  1: { kicker: "UNCAPPED", text: "No automatic end" },
  2: { kicker: "NO STOP IN SIGHT", text: "Still running, still unguarded" },
  3: { kicker: "HARD CAP", text: "60 minutes, then it burns" },
  4: { kicker: "TWO-SIGNAL RELOCK", text: "Both checks must agree" },
  5: { kicker: "RESULT", text: "12 hours shrank to 60 minutes" },
};

const TimelineRibbon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const beat = frame < B2 ? 1 : frame < B3 ? 2 : frame < B4 ? 3 : frame < B5 ? 4 : 5;

  // b1: the token rides off the solid scale into the open tail.
  const rideT = beat === 1 ? tween(sec(frame, B1 + 16, fps), 0, (B2 - B1 - 30) / fps, ease.linear) : 1;
  const tokenX = TRACK_X0 + Math.min(1.08, rideT) * TRACK_LEN;
  // b3: the burn — old scale flies off, short band and lock stamp fly in.
  const burnT = beat >= 3 ? tween(sec(frame, B3, fps), 0, 0.32, ease.power3In) : 0;
  // b5: the band resolves into two stacked bars.
  const gridT = beat >= 5 ? tween(sec(frame, B5, fps), 0, 0.5, ease.power3InOut) : 0;

  const h = HEADLINES[beat];

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      {/* persistent band — arrives once, survives every beat */}
      <Arrive at={B1 + 4} kind="wipe" box={RIBBON} dur={0.45}>
        <div
          style={{
            position: "absolute",
            left: RIBBON.x,
            top: RIBBON.y,
            width: RIBBON.w,
            height: RIBBON.h,
            background: P.card,
            borderRadius: 6,
            boxShadow: "7px 7px 0 rgba(0,0,0,0.5)",
          }}
        />
      </Arrive>

      {/* headline — bottom-left of the frame, small, not centered (archetype 1 rule) */}
      <div style={{ position: "absolute", left: RIBBON.x + 24, top: RIBBON.y + 14, maxWidth: 460 }}>
        <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 2, color: P.accent }}>{h.kicker}</div>
        <div style={{ fontSize: 20, fontWeight: 700, color: P.ink, marginTop: 5, lineHeight: 1.25 }}>{h.text}</div>
      </div>

      {/* beats 1-4: one evolving time track */}
      {beat <= 4 && (
        <>
          {/* b1-b2: the long open scale, fading out as it burns away in b3 */}
          {beat <= 2 && (
            <div style={{ opacity: 1 - burnT, transform: `translateY(${-22 * burnT}px)` }}>
              <div style={{ position: "absolute", left: TRACK_X0, top: TRACK_Y, width: SOLID_LEN, height: 8, background: P.border, borderRadius: 4 }} />
              <div
                style={{
                  position: "absolute",
                  left: TRACK_X0 + SOLID_LEN,
                  top: TRACK_Y,
                  width: TRACK_LEN - SOLID_LEN,
                  height: 8,
                  background: `linear-gradient(90deg, ${P.border}, transparent)`,
                }}
              />
              {HOUR_TICKS.map((tick) => {
                const x = TRACK_X0 + (tick.h / 12) * SOLID_LEN;
                return (
                  <React.Fragment key={tick.label}>
                    <div style={{ position: "absolute", left: x - 1, top: GUIDE_TOP, width: 2, height: TRACK_Y - GUIDE_TOP, background: P.border, opacity: 0.22 }} />
                    <div style={{ position: "absolute", left: x - 1, top: TRACK_Y - 13, width: 2, height: 30, background: P.muted }} />
                    <div style={{ position: "absolute", left: x - 18, top: TRACK_Y + 22, width: 36, textAlign: "center", fontSize: 16, fontWeight: 700, color: P.muted }}>{tick.label}</div>
                  </React.Fragment>
                );
              })}
              <div style={{ position: "absolute", left: TRACK_X1 - 12, top: TRACK_Y - 56, fontSize: 26, fontWeight: 800, color: P.danger, opacity: beat === 2 ? 0.6 + 0.4 * Math.sin(frame / 6) : 0.75 }}>?</div>
              {/* the token riding the scale, past 12H into the open tail */}
              <div
                style={{
                  position: "absolute",
                  left: Math.min(tokenX, TRACK_X1 - 6) - 10,
                  top: TRACK_Y - 10,
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  background: P.danger,
                  boxShadow: "3px 3px 0 rgba(0,0,0,0.4)",
                  opacity: beat === 2 ? 0.75 + 0.25 * Math.sin(frame / 5) : 1,
                }}
              />
              {beat === 2 && (
                <div
                  style={{
                    position: "absolute",
                    left: Math.min(tokenX, TRACK_X1 - 6) - 24,
                    top: TRACK_Y - 24,
                    width: 56,
                    height: 56,
                    borderRadius: 28,
                    border: `2px solid ${P.danger}`,
                    opacity: 0.35 + 0.25 * Math.sin(frame / 5),
                  }}
                />
              )}
            </div>
          )}

          {/* b3-b4: the short, capped track that replaces the burned scale */}
          {beat >= 3 && (
            <div style={{ opacity: beat === 3 ? burnT : 1 }}>
              <div style={{ position: "absolute", left: TRACK_X0, top: GUIDE_TOP, width: 2, height: TRACK_Y - GUIDE_TOP, background: P.accent, opacity: 0.3 }} />
              <div style={{ position: "absolute", left: TRACK_X0, top: TRACK_Y, width: SHORT_LEN, height: 8, background: P.accentBg, borderRadius: 4 }} />
              <div style={{ position: "absolute", left: TRACK_X0 + SHORT_LEN, top: GUIDE_TOP, width: 2, height: TRACK_Y - GUIDE_TOP, background: P.accent, opacity: 0.55 }} />
              <div
                style={{
                  position: "absolute",
                  left: TRACK_X0 + SHORT_LEN - 20,
                  top: TRACK_Y - 30,
                  fontSize: 30,
                  transform: `scale(${punchScale(sec(frame, B3 + 60, fps), 0)})`,
                }}
              >
                🔒
              </div>
              <div style={{ position: "absolute", left: TRACK_X0 + SHORT_LEN - 56, top: TRACK_Y + 24, width: 140, fontSize: 16, fontWeight: 800, color: P.accent }}>60 MIN CAP</div>

              {/* b4: two signal stamps ride the short track and land on the lock, stacked */}
              {beat === 4 &&
                ["presence", "heartbeat"].map((sig, i) => {
                  const at = B4 + 20 + i * 70;
                  if (frame < at) return null;
                  const p = Math.min(1, tween(sec(frame, at, fps), 0, 1.0, ease.power2Out));
                  const x = TRACK_X0 + p * SHORT_LEN;
                  return (
                    <div
                      key={sig}
                      style={{
                        position: "absolute",
                        left: x - 46,
                        top: TRACK_Y - 56 - i * 38,
                        width: 92,
                        height: 30,
                        background: P.successBg,
                        border: `2px solid ${P.successEdge}`,
                        borderRadius: 15,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 13,
                        fontWeight: 700,
                        color: P.success,
                      }}
                    >
                      {sig}
                    </div>
                  );
                })}
              {beat === 4 && (
                <div style={{ position: "absolute", left: TRACK_X0, top: TRACK_Y + 56, fontSize: 14, fontWeight: 700, color: P.muted, letterSpacing: 0.5 }}>
                  workers/youtube-gate/index.js
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* b5: the ribbon resolves into two stacked, length-proportional bars */}
      {beat === 5 && (
        <>
          {[0.25, 0.5, 0.75, 1].map((f) => (
            <div
              key={f}
              style={{
                position: "absolute",
                left: TRACK_X0 + f * SOLID_LEN - 1,
                top: GUIDE_TOP,
                width: 2,
                height: RIBBON.y + 46 - GUIDE_TOP,
                background: P.border,
                opacity: 0.16 * mix(gridT, 0, 1),
              }}
            />
          ))}
          <div
            style={{
              position: "absolute",
              left: TRACK_X0,
              top: RIBBON.y + 30,
              width: mix(gridT, 0, SOLID_LEN),
              height: 46,
              background: P.chipBg,
              border: `2px solid ${P.border}`,
              borderRadius: 6,
              opacity: mix(gridT, 0, 1),
            }}
          />
          <div style={{ position: "absolute", left: TRACK_X0, top: RIBBON.y + 6, fontSize: 15, fontWeight: 800, color: P.muted, opacity: mix(gridT, 0, 1), textDecoration: "line-through" }}>
            BEFORE · 12H
          </div>
          <div
            style={{
              position: "absolute",
              left: TRACK_X0,
              top: RIBBON.y + 100,
              width: mix(gridT, 0, Math.round(SOLID_LEN / 12)),
              height: 46,
              background: P.accent,
              borderRadius: 6,
              boxShadow: "4px 4px 0 rgba(0,0,0,0.4)",
              opacity: mix(gridT, 0, 1),
            }}
          />
          <div style={{ position: "absolute", left: TRACK_X0, top: RIBBON.y + 76, fontSize: 15, fontWeight: 800, color: P.accent, opacity: mix(gridT, 0, 1) }}>NOW · 60 MIN</div>
          {frame >= B5 + 55 && (
            <div
              style={{
                position: "absolute",
                left: TRACK_X0 + SOLID_LEN + 40,
                top: RIBBON.y + 46,
                fontSize: 56,
                fontWeight: 800,
                color: P.ink,
                transform: `scale(${punchScale(sec(frame, B5 + 55, fps), 0)})`,
              }}
            >
              ×12
            </div>
          )}
        </>
      )}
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

      <TimelineRibbon />
    </AbsoluteFill>
  );
};

export const FeatureParentPassExpiresEvenB25: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
