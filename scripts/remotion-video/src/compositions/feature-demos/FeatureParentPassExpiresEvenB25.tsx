// FeatureParentPassExpiresEvenB25 — feature b25 — 1280x720, 963 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline ribbon, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
// RE-SHOOT 2026-12-21: narration and beat windows unchanged from the 2026-12-20 reshoot;
// mood moved slate -> sand and the ribbon's internal staging was redrawn (hourglass token,
// a flame burn instant, converging signal chips, vertical result pillars) rather than recolored.
//
// Beat -> effect (data only from the feature row; three real commits were given tonight, but
// none of their messages proves one specific beat's sentence on its own, so the mechanism stays
// drawn — the file name workers/youtube-gate/index.js is credited as text, no diff is shown):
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
// Persistent element (archetype 1, timeline ribbon): a cream band low in the frame that survives
// every beat — only what rides on it changes. b1: an open 0-12H scale with 4H/8H/12H ticks, an
// hourglass riding off the solid scale into a fading, boundary-less tail next to an "∞" mark —
// the uncapped pass. b2: the hourglass stalls at the tail's far edge, pulsing — the parking-meter
// metaphor, no stop in sight. b3: a hard CUT — a flame sweeps the old scale away and a short band
// ending in a locked "60 MIN" stamp flies in. b4: two signal chips ("presence", "heartbeat") slide
// in side by side and converge on the lock with a joining line — the two-signal relock check, tech
// credit beneath. b5: the band gives way to two vertical pillars sharing one baseline — a tall,
// struck-through "12H" pillar beside a short, bright "60 MIN" pillar, with "÷12" marking the
// shrink — the clip's own labelled before/after result, holding to the end.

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

const ACCENT = "#E2984A"; // warm sand-amber, bright enough on the dark stage beats
const STAGE = "#1B140D"; // warm near-black, keeps the sand mood even where the frame goes dark

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// Ribbon geometry — a wide cream band low in the frame, dominating the lower third.
const RIBBON = { x: 40, y: 486, w: 1200, h: 196 };
const TRACK_X0 = RIBBON.x + 70; // 110
const TRACK_X1 = RIBBON.x + RIBBON.w - 30; // 1210
const TRACK_LEN = TRACK_X1 - TRACK_X0; // 1100
const SOLID_LEN = Math.round(TRACK_LEN * 0.7); // ~770, represents 0-12h
const TRACK_Y = RIBBON.y + 128;
const GUIDE_TOP = 340;
const SHORT_LEN = 230; // the post-burn 60-minute scale

const HOUR_TICKS = [
  { h: 4, label: "4H" },
  { h: 8, label: "8H" },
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

  // b1: the hourglass rides off the solid scale into the open tail.
  const rideT = beat === 1 ? tween(sec(frame, B1 + 16, fps), 0, (B2 - B1 - 30) / fps, ease.linear) : 1;
  const tokenX = TRACK_X0 + Math.min(1.08, rideT) * TRACK_LEN;
  // b3: the burn — old scale sweeps off, short band and lock stamp fly in.
  const burnT = beat >= 3 ? tween(sec(frame, B3, fps), 0, 0.32, ease.power3In) : 0;
  // b5: the band resolves into two vertical pillars.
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
            borderRadius: 10,
            boxShadow: "7px 7px 0 rgba(0,0,0,0.5)",
          }}
        />
      </Arrive>

      {/* headline — a floating pill chip above the band, not centered (archetype 1 rule) */}
      <div
        style={{
          position: "absolute",
          left: RIBBON.x + 24,
          top: RIBBON.y - 58,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "8px 16px",
          background: P.accentBg,
          border: `2px solid ${P.accentEdge}`,
          borderRadius: 999,
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: P.accent }}>{h.kicker}</span>
        <span style={{ fontSize: 17, fontWeight: 700, color: P.ink }}>{h.text}</span>
      </div>

      {/* beats 1-4: one evolving time track */}
      {beat <= 4 && (
        <>
          {/* b1-b2: the long open scale, swept away as it burns in b3 */}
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
              <div
                style={{
                  position: "absolute",
                  left: TRACK_X1 - 4,
                  top: TRACK_Y - 56,
                  fontSize: 30,
                  fontWeight: 800,
                  color: P.danger,
                  opacity: beat === 2 ? 0.6 + 0.4 * Math.sin(frame / 6) : 0.75,
                }}
              >
                ∞
              </div>
              {/* the hourglass riding the scale, past 12H into the open tail */}
              <div
                style={{
                  position: "absolute",
                  left: Math.min(tokenX, TRACK_X1 - 6) - 15,
                  top: TRACK_Y - 26,
                  fontSize: 30,
                  opacity: beat === 2 ? 0.75 + 0.25 * Math.sin(frame / 5) : 1,
                  transform: beat === 2 ? `scale(${1 + 0.06 * Math.sin(frame / 5)})` : "none",
                }}
              >
                ⏳
              </div>
            </div>
          )}

          {/* b3: a flame sweeps through at the burn instant */}
          {beat === 3 && burnT > 0.05 && burnT < 0.9 && (
            <div
              style={{
                position: "absolute",
                left: TRACK_X0 + burnT * TRACK_LEN - 16,
                top: TRACK_Y - 30,
                fontSize: 32,
                opacity: Math.min(1, burnT * 3) * Math.min(1, (0.9 - burnT) * 3),
              }}
            >
              🔥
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

              {/* b4: two signal chips slide in side by side and converge on the lock */}
              {beat === 4 &&
                ["presence", "heartbeat"].map((sig, i) => {
                  const at = B4 + 20 + i * 70;
                  if (frame < at) return null;
                  const p = Math.min(1, tween(sec(frame, at, fps), 0, 1.0, ease.power2Out));
                  const x = TRACK_X0 + SHORT_LEN * 0.32 + i * 92 - p * (i === 0 ? 0 : 60);
                  const y = TRACK_Y - 64;
                  return (
                    <React.Fragment key={sig}>
                      <div
                        style={{
                          position: "absolute",
                          left: mix(p, x - 120, x) - 46,
                          top: y,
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
                          opacity: Math.min(1, p * 2),
                        }}
                      >
                        {sig}
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          left: mix(p, x - 120, x),
                          top: y + 30,
                          width: 2,
                          height: TRACK_Y - (y + 30) - 8,
                          background: P.success,
                          opacity: 0.35 * Math.min(1, p * 2),
                        }}
                      />
                    </React.Fragment>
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

      {/* b5: the ribbon resolves into two vertical, height-proportional pillars */}
      {beat === 5 && (
        <>
          {(() => {
            const BASE_Y = RIBBON.y + 166;
            const MAX_H = 150;
            const beforeH = mix(gridT, 0, MAX_H);
            const nowH = mix(gridT, 0, Math.max(16, Math.round(MAX_H / 12)));
            const beforeX = TRACK_X0 + 70;
            const nowX = beforeX + 190;
            return (
              <>
                {[0.25, 0.5, 0.75, 1].map((f) => (
                  <div
                    key={f}
                    style={{
                      position: "absolute",
                      left: TRACK_X0,
                      top: BASE_Y - f * MAX_H,
                      width: TRACK_LEN * 0.5,
                      height: 1,
                      background: P.border,
                      opacity: 0.18 * mix(gridT, 0, 1),
                    }}
                  />
                ))}
                <div
                  style={{
                    position: "absolute",
                    left: beforeX,
                    top: BASE_Y - beforeH,
                    width: 86,
                    height: beforeH,
                    background: P.chipBg,
                    border: `2px solid ${P.border}`,
                    borderRadius: 6,
                    opacity: mix(gridT, 0, 1),
                  }}
                />
                <div style={{ position: "absolute", left: beforeX - 6, top: BASE_Y - beforeH - 30, width: 98, fontSize: 15, fontWeight: 800, color: P.muted, opacity: mix(gridT, 0, 1), textDecoration: "line-through", textAlign: "center" }}>
                  12H
                </div>
                <div
                  style={{
                    position: "absolute",
                    left: nowX,
                    top: BASE_Y - nowH,
                    width: 86,
                    height: nowH,
                    background: P.accent,
                    borderRadius: 6,
                    boxShadow: "4px 4px 0 rgba(0,0,0,0.4)",
                    opacity: mix(gridT, 0, 1),
                  }}
                />
                <div style={{ position: "absolute", left: nowX - 10, top: BASE_Y - nowH - 30, width: 106, fontSize: 15, fontWeight: 800, color: P.accent, opacity: mix(gridT, 0, 1), textAlign: "center" }}>
                  60 MIN
                </div>
                {frame >= B5 + 55 && (
                  <div
                    style={{
                      position: "absolute",
                      left: nowX + 120,
                      top: BASE_Y - MAX_H + 30,
                      fontSize: 50,
                      fontWeight: 800,
                      color: P.ink,
                      transform: `scale(${punchScale(sec(frame, B5 + 55, fps), 0)})`,
                    }}
                  >
                    ÷12
                  </div>
                )}
              </>
            );
          })()}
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
          padding: "0 16px",
          background: P.card,
          border: `2px solid ${P.accentEdge}`,
          borderRadius: 999,
          boxShadow: "4px 4px 0 rgba(0,0,0,0.5)",
          fontFamily,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 1, color: P.accent }}>BOYTASKS</div>
        <div style={{ fontSize: 12, fontWeight: 600, color: P.muted }}>kids finish tasks to unlock YouTube</div>
      </div>
    </Arrive>
  );
};

/** b2 supplement: quoteMarker on its own is a compact centered quote block, leaving most
 * of the frame empty for a beat this length. A wide duration card reinforces the same
 * "no fixed stop" idea above the ribbon (ribbon top y=486, headline pill from y=428). */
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
        top: 300,
        width: 1200,
        height: 100,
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
 * midpoint once pace() speeds it up for a beat this short. Restated immediately, above
 * the ribbon (y<=410), full width. */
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
              top: 300,
              width: chipW,
              height: 100,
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

/** b4 supplement: pipelineFlow's own diagram sits small and lands late for a beat this
 * length. The same 4 steps + result restated as a compact horizontal row, kept above the
 * ribbon (y<=410) — the tech credit already lives on the ribbon itself for this beat. */
const PIPELINE_STEPS: string[] = ["Presence check", "PC heartbeat", "Cloudflare Worker checks both", "TV relocks"];

const PipelineFootnote: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B4 || frame >= B5) return null;
  const t = sec(frame, B4, fps);
  const capP = tween(t, 0.15, 0.3, ease.power3Out);
  const chipW = (1200 - 3 * 18) / 4;
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: 40,
          top: 40,
          width: 1200,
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
            display: "inline-block",
          }}
        >
          Relock fires even if one signal misses it
        </div>
      </div>
      {PIPELINE_STEPS.map((step, i) => {
        const p = tween(t, 0.3 + i * 0.16, 0.3, ease.power3Out);
        return (
          <div
            key={step}
            style={{
              position: "absolute",
              left: 40 + i * (chipW + 18),
              top: 150,
              width: chipW,
              height: 220,
              background: P.card,
              border: `2px solid ${P.successEdge}`,
              borderRadius: 8,
              boxShadow: "6px 6px 0 rgba(0,0,0,0.35)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              padding: "0 16px",
              textAlign: "center",
              opacity: p,
              transform: `translateY(${(1 - p) * 20}px)`,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2, color: P.muted }}>{`0${i + 1}`}</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: P.ink }}>{step}</div>
          </div>
        );
      })}
    </div>
  );
};

/** b5 supplement: ratioBars' own "x12.0" callout tweens in late, leaving the upper frame
 * empty at this beat's midpoint. Shown immediately, above the ribbon's pillars. */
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
        top: 140,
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

      <TimelineRibbon />
    </AbsoluteFill>
  );
};

export const FeatureParentPassExpiresEvenB25: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
