// FeatureBlockedTvStoppedAskingB125 — feature b125 — 1280x720, 845 frames @ 30fps, VOICE-SYNCED.
// archetype 2 zoom-in, mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// One editorial effect per spoken sentence, chosen by what changes on screen, staged
// over the real product as evidence; one owner of the frame; a reading hold at the
// end of every beat; cuts, not fades.
//
// Persistent element: ZoomStage (archetype 2) — a single card that starts small,
// bottom-right, over the feature's own page, and grows continuously, beat by beat,
// until it fills the frame by b5. The card's own content swaps per beat; the growth
// never reverses.
//
// Beat → effect:
// b1 15-212   "A kid's maths turn on the blocked TV showed one question, then waited
//             days for that rule to come back." keywordCaption over the feature's own
//             page (backdrop). The card shows the Boytasks product plate, a locked
//             "MATTE · 1 card" label and fading day markers.
// b2 212-449  "Even with eight weak spots queued ... cycled one card at a time ...
//             walking away." cornerTags over the page, lower down. The card grows;
//             eight small tiles cycle one lit tile at a time, a walking figure beside
//             them.
// b3 449-542  "Now a React card walks through the whole set." quoteMarker over the
//             features hub. The eight tiles resolve into a ten-dot series track (one
//             lit) — the turning point. The clip's one tech caption lands here.
// b4 542-705  "Each example builds on the last, with a countdown ring revealing the
//             rule and why." Drawn only (no backdrop, no catalog effect) — the card
//             now dominates the frame: a countdown ring cycles beside a dimmed
//             previous example and a large current question, dots lighting in step.
// b5 705-845  "Ten examples, back to back, in one sitting." Drawn only — the card is
//             the whole frame: all ten dots lit, a 10/10 stamp holds at full
//             brightness to the end. Never the feature page or hub.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, mix, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/b125.json";

const B1 = 15;
const B2 = 212;
const B3 = 449;
const B4 = 542;
const B5 = 705;
const END = 845;

/** Accent tuned for the dark stage under the dawn palette. */
const ACCENT = "#4F8FFF";
const STAGE = "#0B1220";

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// ── ZoomStage geometry: a single card growing continuously across all five beats ──
const KF: { f: number; x: number; y: number; w: number; h: number }[] = [
  { f: B1, x: 760, y: 360, w: 420, h: 260 },
  { f: B2, x: 660, y: 300, w: 520, h: 330 },
  { f: B3, x: 520, y: 220, w: 660, h: 400 },
  { f: B4, x: 300, y: 120, w: 900, h: 520 },
  { f: B5, x: 120, y: 50, w: 1120, h: 630 },
  { f: END, x: 20, y: 15, w: 1240, h: 690 },
];

function boxAt(frame: number) {
  if (frame <= KF[0].f) return KF[0];
  if (frame >= KF[KF.length - 1].f) return KF[KF.length - 1];
  for (let i = 0; i < KF.length - 1; i++) {
    const a = KF[i];
    const b = KF[i + 1];
    if (frame >= a.f && frame <= b.f) {
      const p = ease.power3InOut(clamp01((frame - a.f) / (b.f - a.f)));
      return { x: mix(p, a.x, b.x), y: mix(p, a.y, b.y), w: mix(p, a.w, b.w), h: mix(p, a.h, b.h) };
    }
  }
  return KF[KF.length - 1];
}

const fs = (h: number, k: number, min: number, max: number) => Math.max(min, Math.min(max, h * k));

const DotTrack: React.FC<{ box: { x: number; y: number; w: number; h: number }; lit: number; full?: boolean }> = ({
  box,
  lit,
  full,
}) => {
  const P = usePalette();
  const n = 10;
  const gap = Math.min(box.w * 0.07, 34);
  const totalW = gap * (n - 1);
  const startX = box.x + box.w / 2 - totalW / 2;
  const y = box.y + box.h * 0.86;
  const d = fs(box.h, 0.034, 8, 16);
  return (
    <div style={{ position: "absolute", left: 0, top: 0 }}>
      {Array.from({ length: n }).map((_, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: startX + i * gap - d / 2,
            top: y - d / 2,
            width: d,
            height: d,
            borderRadius: d / 2,
            background: i < lit ? (full ? P.success : P.accent) : P.border,
            transition: "none",
          }}
        />
      ))}
    </div>
  );
};

const ZoomStage: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;
  const box = boxAt(frame);
  const pad = Math.max(16, box.w * 0.045);

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          background: P.card,
          borderRadius: 10,
          border: `1px solid ${P.border}`,
          boxShadow: "0 18px 46px rgba(0,0,0,0.5)",
          overflow: "hidden",
        }}
      >
        {/* b1 — the Boytasks plate + the locked card */}
        {frame < B2 && (
          <Arrive at={B1 + 4} kind="wipe" box={{ x: box.x, y: box.y, w: box.w, h: box.h }} dur={0.4}>
            <div style={{ position: "absolute", left: pad, top: pad }}>
              <div style={{ fontSize: fs(box.h, 0.07, 13, 20), fontWeight: 800, letterSpacing: 1.6, color: P.accent }}>
                {"\u{1F512}"} BOYTASKS
              </div>
              <div style={{ fontSize: fs(box.h, 0.05, 11, 14), color: P.muted, marginTop: 4 }}>
                screen-time &amp; task gate
              </div>
            </div>
          </Arrive>
        )}
        {frame < B2 && (
          <Arrive at={B1 + 24} kind="rise" box={{ x: box.x, y: box.y, w: box.w, h: box.h }}>
            <div
              style={{
                position: "absolute",
                left: pad,
                top: box.h * 0.42,
                width: box.w - pad * 2,
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: fs(box.h, 0.14, 24, 40), fontWeight: 800, color: P.ink, letterSpacing: -0.5 }}>
                MATTE
              </div>
              <div style={{ fontSize: fs(box.h, 0.06, 12, 18), color: P.muted, marginTop: 6 }}>1 card</div>
              <div style={{ fontSize: fs(box.h, 0.055, 11, 16), color: P.muted, marginTop: 14 }}>
                ⏳ day 1 · day 4 · day 9 …
              </div>
            </div>
          </Arrive>
        )}

        {/* b2 — eight weak spots, cycling one at a time, then walking away */}
        {frame >= B2 && frame < B3 && (
          <Arrive at={B2 + 6} kind="rise" box={{ x: box.x, y: box.y, w: box.w, h: box.h }}>
            <div
              style={{
                position: "absolute",
                left: pad,
                top: pad,
                fontSize: fs(box.h, 0.055, 12, 18),
                fontWeight: 800,
                letterSpacing: 1.2,
                color: P.ink,
              }}
            >
              8 WEAK SPOTS QUEUED
            </div>
            {(() => {
              const tileW = Math.min(box.w * 0.09, 56);
              const gap = tileW * 0.3;
              const totalW = tileW * 8 + gap * 7;
              const sx = box.x + box.w / 2 - totalW / 2 - box.x;
              const liveIdx = Math.floor((frame - B2) / 16) % 8;
              return (
                <div style={{ position: "absolute", left: sx, top: box.h * 0.46, width: totalW, height: tileW }}>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div
                      key={i}
                      style={{
                        position: "absolute",
                        left: i * (tileW + gap),
                        top: 0,
                        width: tileW,
                        height: tileW,
                        borderRadius: 6,
                        background: i === liveIdx ? P.accentBg : "transparent",
                        border: `2px solid ${i === liveIdx ? P.accent : P.border}`,
                      }}
                    />
                  ))}
                </div>
              );
            })()}
            <div
              style={{
                position: "absolute",
                left: pad,
                top: box.h * 0.72,
                fontSize: fs(box.h, 0.05, 11, 16),
                color: P.muted,
              }}
            >
              {"\u{1F6B6}"} one card, then walks away
            </div>
          </Arrive>
        )}

        {/* b3 — the turning point: one card walks the whole series */}
        {frame >= B3 && frame < B4 && (
          <>
            <div
              style={{
                position: "absolute",
                left: pad,
                top: pad,
                fontSize: fs(box.h, 0.05, 12, 17),
                fontWeight: 800,
                letterSpacing: 1.2,
                color: P.ink,
                transform: `scale(${punchScale(sec(frame, B3 + 8, fps), 0)})`,
              }}
            >
              SERIES STARTS
            </div>
            <DotTrack box={{ x: 0, y: 0, w: box.w, h: box.h }} lit={1} />
            <div
              style={{
                position: "absolute",
                right: pad,
                bottom: pad,
                fontSize: fs(box.h, 0.032, 10, 13),
                color: P.muted,
                fontFamily: "monospace",
                opacity: tween(sec(frame, B3 + 36, fps), 0, 0.4, ease.linear),
              }}
            >
              React · workers/shared/mathRepair.js
            </div>
          </>
        )}

        {/* b4 — countdown ring, previous example dimmed, current example large */}
        {frame >= B4 && frame < B5 && (
          <>
            <div
              style={{
                position: "absolute",
                left: pad,
                top: pad,
                fontSize: fs(box.h, 0.035, 11, 15),
                fontWeight: 700,
                letterSpacing: 1,
                color: P.muted,
              }}
            >
              RULE: multiplication tables
            </div>
            <div
              style={{
                position: "absolute",
                left: box.w * 0.08,
                top: box.h * 0.4,
                opacity: 0.45,
              }}
            >
              <div style={{ fontSize: fs(box.h, 0.07, 16, 26), color: P.muted, fontWeight: 700 }}>6 × 7</div>
              <div style={{ fontSize: fs(box.h, 0.05, 12, 18), color: P.success, marginTop: 4 }}>✓ 42</div>
            </div>
            {(() => {
              const cx = box.w * 0.64;
              const cy = box.h * 0.46;
              const r = Math.min(box.w, box.h) * 0.2;
              const cyclePeriod = 45;
              const cp = ((frame - B4) % cyclePeriod) / cyclePeriod;
              const circumference = 2 * Math.PI * r;
              return (
                <svg width={box.w} height={box.h} style={{ position: "absolute", left: 0, top: 0 }}>
                  <circle cx={cx} cy={cy} r={r} fill="none" stroke={P.border} strokeWidth={6} />
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill="none"
                    stroke={P.accent}
                    strokeWidth={6}
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - cp)}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${cx} ${cy})`}
                  />
                  <text
                    x={cx}
                    y={cy + fs(box.h, 0.02, 5, 8)}
                    textAnchor="middle"
                    fontSize={fs(box.h, 0.065, 15, 24)}
                    fontWeight={800}
                    fill={P.ink}
                  >
                    8 × 9 = ?
                  </text>
                </svg>
              );
            })()}
            <DotTrack
              box={{ x: 0, y: 0, w: box.w, h: box.h }}
              lit={Math.min(10, 1 + Math.floor(((frame - B4) / (B5 - B4)) * 9))}
            />
          </>
        )}

        {/* b5 — the result: all ten, back to back, one sitting */}
        {frame >= B5 && (
          <div style={{ position: "absolute", left: 0, top: 0, width: box.w, height: box.h }}>
            <div
              style={{
                position: "absolute",
                left: pad,
                top: pad,
                fontSize: fs(box.h, 0.04, 11, 16),
                fontWeight: 800,
                letterSpacing: 1.2,
                color: P.ink,
              }}
            >
              ALL 10, BACK TO BACK
            </div>
            <div
              style={{
                position: "absolute",
                left: box.w * 0.07,
                top: box.h * 0.42,
                width: box.w * 0.2,
                opacity: 0.5,
              }}
            >
              <div style={{ fontSize: fs(box.h, 0.032, 10, 14), color: P.muted, fontWeight: 700, letterSpacing: 1 }}>
                BEFORE
              </div>
              <div style={{ fontSize: fs(box.h, 0.04, 11, 16), color: P.muted, marginTop: 6, lineHeight: 1.3 }}>
                1 card · days apart
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                right: box.w * 0.07,
                top: box.h * 0.42,
                width: box.w * 0.2,
                textAlign: "right",
                opacity: tween(sec(frame, B5 + 20, fps), 0, 0.4, ease.power3Out),
              }}
            >
              <div style={{ fontSize: fs(box.h, 0.032, 10, 14), color: P.accent, fontWeight: 700, letterSpacing: 1 }}>
                NOW
              </div>
              <div style={{ fontSize: fs(box.h, 0.04, 11, 16), color: P.ink, marginTop: 6, lineHeight: 1.3 }}>
                10 cards · one sitting
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                left: box.w / 2,
                top: box.h * 0.36,
                transform: `translateX(-50%) scale(${punchScale(sec(frame, B5 + 10, fps), 0)})`,
                textAlign: "center",
              }}
            >
              <div style={{ fontSize: fs(box.h, 0.17, 40, 72), fontWeight: 800, color: P.success, letterSpacing: -1 }}>
                ✅ 10/10
              </div>
              <div
                style={{
                  fontSize: fs(box.h, 0.05, 13, 18),
                  color: P.ink,
                  fontWeight: 700,
                  letterSpacing: 2,
                  marginTop: 8,
                }}
              >
                ONE SITTING
              </div>
            </div>
            <div
              style={{
                position: "absolute",
                right: pad,
                bottom: box.h * 0.14,
                fontSize: fs(box.h, 0.032, 10, 13),
                color: P.muted,
                fontFamily: "monospace",
                opacity: tween(sec(frame, B5 + 36, fps), 0, 0.4, ease.linear),
              }}
            >
              no walking away · no days between
            </div>
            <DotTrack box={{ x: 0, y: 0, w: box.w, h: box.h }} lit={10} full />
          </div>
        )}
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
      <MotionInsert
        effect="keywordCaption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{ line1: "One question. Then days of waiting.", keywords: ["one", "days"] }}
      />

      {/* b2 — eight weak spots, one card at a time */}
      {cut(frame, B2, B3) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page" from={B2} hold={B3 - B2} focus={{ x: 0.5, y: 0.6 }} />
      )}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.72}
        data={{
          statement: "One card. One sitting. Repeat.",
          tags: ["8 weak spots", "1 card at a time", "days between turns", "walk away"],
        }}
      />

      {/* b3 — the turning point: a React card walks the whole set */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="quoteMarker"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.72}
        data={{ quote: "A React card now walks through the whole set.", highlight: "whole set" }}
      />

      {/* b4, b5 — drawn only: the card itself carries the countdown ring and the result */}

      <ZoomStage />
    </AbsoluteFill>
  );
};

export const FeatureBlockedTvStoppedAskingB125: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
