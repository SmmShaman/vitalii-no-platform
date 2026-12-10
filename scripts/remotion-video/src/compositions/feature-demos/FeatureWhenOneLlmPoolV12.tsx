// FeatureWhenOneLlmPoolV12 — feature v12 — 1280x720, 1004 frames @ 30fps, VOICE-SYNCED.
// archetype 2 zoom-in, mood slate. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// b1  (15-197):  titleTakeover over the feature's own page. Names the product: "Portfolio &
//                News Platform — vitalii.no's own site + pipeline" (kicker line).
// b2  (197-455): cornerTags over the feature's own page — rewrite / moderation / image
//                prompts all leaned on one pool (4th tag: the daily budget gate).
// b3  (455-701): handoffExplain over github commits — one pool, no backup -> pool after pool.
//                Single tech name used in the whole clip: Supabase (function that routes calls),
//                glossed once in the lower-third caption.
// b4  (701-866): pipelineFlow over github actions — the call tries pool 1, then 2, 3, 4.
// b5  (866-1004): groupedBars over the github actions page — 13 articles stranded that day vs
//                0 now, 1 pool vs 5 in the chain. Ends at full brightness, no fade, no feature
//                page or hub on screen.
//
// Persistent element: the pool-chain lower third (archetype 2, zoom-in camera), b1 through b5.
// It starts as a wide view of all five pools and narrows/pans, beat by beat, onto a single
// pool — the camera itself is the archetype, not a fade. Effects keep the band y>=600 clear;
// that is where it lives.

import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { Arrive, LiveBackdrop, MotionInsert, cut } from "./motion-primitives";
import type { ShotsFile } from "./live-primitives";
import rawShots from "./shots/v12.json";

const shots = rawShots as ShotsFile;

const B1 = 15;
const B2 = 197;
const B3 = 455;
const B4 = 701;
const B5 = 866;
const END = 1004;

const STAGE = "#111827";
const ACCENT = "#5EEAD4";

const LT = { x: 40, y: 606, w: 1200, h: 92 };
const POOLS = ["Pool 1", "Pool 2", "Pool 3", "Pool 4", "Pool 5"];

const FOCUS_FRAMES = [15, 197, 455, 560, 701, 745, 789, 833, 866, 1004];
const FOCUS_INDEX = [0, 0, 0, 1, 1, 2, 3, 4, 4, 4];
const FOCUS_SPAN = [5, 5, 2, 1, 1, 1, 1, 1, 1, 1];

const CHIP_W = 215;
const GAP = 16;
const ROW_X = LT.x + 20;
const ROW_Y = LT.y + 44;

const LowerThird: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = usePalette();

  const focusIndex = interpolate(frame, FOCUS_FRAMES, FOCUS_INDEX, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.ease),
  });
  const span = interpolate(frame, FOCUS_FRAMES, FOCUS_SPAN, {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.ease),
  });

  const viewX = ROW_X + focusIndex * (CHIP_W + GAP) - 10;
  const viewW = span * CHIP_W + (span - 1) * GAP + 20;

  const sweeping = frame >= B4 && frame < B5;
  const answered = frame >= B5;
  const dry = frame >= B2;

  return (
    <div style={{ position: "absolute", left: LT.x, top: LT.y, width: LT.w, height: LT.h }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: LT.w,
          height: LT.h,
          background: "rgba(16,24,39,0.82)",
          border: `1px solid ${palette.border}`,
          borderRadius: 14,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: viewX - LT.x,
          top: 4,
          width: viewW,
          height: LT.h - 8,
          border: `2px solid ${ACCENT}`,
          borderRadius: 10,
          boxShadow: `0 0 18px ${ACCENT}55`,
        }}
      />
      <div style={{ position: "absolute", left: ROW_X - LT.x, top: ROW_Y - LT.y, display: "flex", gap: GAP }}>
        {POOLS.map((label, i) => {
          const isFirst = i === 0;
          const isCurrent = sweeping && Math.round(focusIndex) === i;
          const isAnswered = answered && i === 4;
          let bg = "#1E293B";
          let border = "#334155";
          let text = "#CBD5E1";
          let sub = "";
          if (isFirst && dry) {
            bg = "#3B0D0C";
            border = "#B42318";
            text = "#FCA5A5";
            sub = "dry";
          }
          if (isCurrent) {
            bg = "#0E3B36";
            border = ACCENT;
            text = "#99F6E4";
            sub = "trying…";
          }
          if (isAnswered) {
            bg = "#0B3B2E";
            border = "#0F766E";
            text = "#6EE7B7";
            sub = "answered";
          }
          return (
            <div
              key={label}
              style={{
                width: CHIP_W,
                height: 40,
                borderRadius: 8,
                background: bg,
                border: `2px solid ${border}`,
                color: text,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18,
                fontWeight: 700,
                letterSpacing: 0.2,
              }}
            >
              {label}{sub ? ` — ${sub}` : ""}
            </div>
          );
        })}
      </div>
      {cut(frame, B3, B4) === 1 ? (
        <div
          style={{
            position: "absolute",
            left: 4,
            bottom: 6,
            fontSize: 14,
            color: "#94A3B8",
          }}
        >
          Supabase — the function that tries each pool in turn
        </div>
      ) : null}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: STAGE }}>
      {cut(frame, B1, B2) === 1 && (
        <LiveBackdrop file={shots} shot="page" from={B1} hold={B2 - B1} />
      )}
      {cut(frame, B1, B2) === 1 && (
        <MotionInsert
          effect="titleTakeover"
          from={B1}
          dur={B2 - B1}
          accent={ACCENT}
          plate={0.7}
          data={{
            title: "One Pool Ran Dry",
            kicker: "Portfolio & News Platform — vitalii.no's own site + pipeline",
          }}
        />
      )}

      {cut(frame, B2, B3) === 1 && (
        <LiveBackdrop file={shots} shot="page" from={B2} hold={B3 - B2} />
      )}
      {cut(frame, B2, B3) === 1 && (
        <MotionInsert
          effect="cornerTags"
          from={B2}
          dur={B3 - B2}
          accent={ACCENT}
          plate={0.66}
          data={{
            statement: "Rewrite. Moderation. Image prompts. One shared pool.",
            tags: ["rewrite", "moderation", "image prompts", "budget gate"],
          }}
        />
      )}

      {cut(frame, B3, B4) === 1 && (
        <LiveBackdrop file={shots} shot="commits" from={B3} hold={B4 - B3} />
      )}
      {cut(frame, B3, B4) === 1 && (
        <MotionInsert
          effect="handoffExplain"
          from={B3}
          dur={B4 - B3}
          accent={ACCENT}
          plate={0.7}
          data={{
            from: "One pool, no backup",
            to: "Pool after pool, four lined up",
            points: [
              "Supabase function routes each call",
              "First dry pool skipped, not retried",
              "A daily budget gate caps the paid provider",
              "Every call logs its own usage",
            ],
            fromLabel: "BEFORE",
            toLabel: "NOW",
          }}
        />
      )}

      {cut(frame, B4, B5) === 1 && (
        <LiveBackdrop file={shots} shot="actions" from={B4} hold={B5 - B4} />
      )}
      {cut(frame, B4, B5) === 1 && (
        <MotionInsert
          effect="pipelineFlow"
          from={B4}
          dur={B5 - B4}
          accent={ACCENT}
          plate={0.7}
          data={{
            steps: ["call needs an answer", "try pool 1", "dry — try pool 2", "try pool 3", "try pool 4"],
            result: "nothing waits for a refill",
            system: "routing layer",
          }}
        />
      )}

      {frame >= B5 && <LiveBackdrop file={shots} shot="actions" from={B5} hold={END - B5} />}
      {frame >= B5 && (
        <MotionInsert
          effect="groupedBars"
          from={B5}
          dur={END - B5}
          accent={ACCENT}
          plate={0.66}
          data={{
            series: ["That day", "Now"],
            metrics: [
              { label: "articles stranded", unit: "articles", a: 13, b: 0 },
              { label: "pools in the chain", unit: "pools", a: 1, b: 5 },
            ],
          }}
        />
      )}

      <Arrive at={B1} kind="rise" box={LT}>
        <LowerThird />
      </Arrive>
    </AbsoluteFill>
  );
};

export const FeatureWhenOneLlmPoolV12: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
