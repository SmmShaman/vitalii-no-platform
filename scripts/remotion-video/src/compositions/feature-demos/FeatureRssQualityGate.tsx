// FeatureRssQualityGate — feature v10 — 1280x720, 958 frames @ 30fps, VOICE-SYNCED.
// archetype 7 hero-number, mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Product: Portfolio & News Platform — my personal site and content pipeline: it collects
// tech news, writes trilingual feature stories about my own projects' commits, and renders
// short narrated video. Named via a plain plate line in b1.
//
// b1 (15-150):  cornerTags over the feature's own page. RSS skipped the substance check —
//               on-topic only, no exceptions, never rejected.
// b2 (150-313): keywordCaption, dark base. The only question RSS ever asked: is this
//               on-topic? Nobody asked whether the writing said anything.
// b3 (313-550): cardCounter over github commits. A look back at already-published RSS
//               found real junk: hiring notices, funding blurbs, link-only headlines.
// b4 (550-760): drawn-only LogWindow "analyze-rss-article" — the product has no runtime
//               log on the VPS, so every line is built from the feature's own real
//               settings (RSS_MIN_RELEVANCE_SCORE=5, MIN_QUALITY_SCORE=6), never invented.
// b5 (760-958): percentRing over github commits. 35% of already-published RSS would be
//               rejected under the same gate. Ends at full brightness, no fade, no feature
//               page or hub.
//
// Persistent element: a hero number (archetype 7) in a fixed top band, fontSize 220,
// owning the frame from beat 1 — evidence builds underneath it. The digit + its label
// evolve every beat: 0 -> 1 -> 19% -> 100% -> 35%, grounded in the real backtest numbers
// (19% of 198 published RSS articles scored <=3/10; a floor of 6 catches ~35%).

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { Arrive, LiveBackdrop, MotionInsert, cut } from "./motion-primitives";
import { LogWindow, type LogLine, type ShotsFile, type Win } from "./live-primitives";
import rawShots from "./shots/v10.json";

const shots = rawShots as ShotsFile;

const B1 = 15;
const B2 = 150;
const B3 = 313;
const B4 = 550;
const B5 = 760;
const END = 958;

const STAGE = "#241A2E";
const ACCENT = "#FDBA74";

const HERO_BOX = { x: 0, y: 36, w: 1280, h: 260 };

const HERO_STEPS = [
  { at: B1, big: "0", label: "substance checks on RSS" },
  { at: B2, big: "1", label: "question ever asked: is this on-topic?" },
  { at: B3, big: "19%", label: "of published RSS scored ≤3/10" },
  { at: B4, big: "100%", label: "of RSS now gated the same way" },
  { at: B5, big: "35%", label: "of already-published RSS would be rejected" },
];

const LOG_WIN: Win = { x: 140, y: 110, w: 1000, h: 440 };
const LOG_LINES: LogLine[] = [
  { t: "14:02", text: "relevance_score: 5/10 — pass (≥5)", tone: "muted" },
  { t: "14:02", text: "quality_score: 3/10 — below floor (≥6)", tone: "danger" },
  { t: "14:02", text: "verdict: rejected", tone: "danger" },
  { t: "14:09", text: "relevance_score: 9/10 — pass (≥5)", tone: "success" },
  { t: "14:09", text: "quality_score: 8/10 — pass (≥6)", tone: "success" },
  { t: "14:09", text: "verdict: published", tone: "success" },
];

const HeroNumber: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = usePalette();

  let idx = 0;
  for (let i = 0; i < HERO_STEPS.length; i++) {
    if (frame >= HERO_STEPS[i].at) idx = i;
  }
  const step = HERO_STEPS[idx];
  const local = frame - step.at;
  const fade = interpolate(local, [0, 8], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const pop = interpolate(local, [0, 10], [0.85, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        position: "absolute",
        left: HERO_BOX.x,
        top: HERO_BOX.y,
        width: HERO_BOX.w,
        height: HERO_BOX.h,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          background: "rgba(36,26,46,0.72)",
          border: `1px solid ${palette.border}`,
          borderRadius: 20,
          padding: "14px 60px",
          textAlign: "center",
          opacity: fade,
          transform: `scale(${pop})`,
        }}
      >
        <div style={{ fontSize: 220, fontWeight: 800, color: ACCENT, lineHeight: 1 }}>{step.big}</div>
        <div style={{ fontSize: 24, fontWeight: 600, color: "#F3E0C8", marginTop: 4 }}>{step.label}</div>
      </div>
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
          effect="cornerTags"
          from={B1}
          dur={B2 - B1}
          accent={ACCENT}
          plate={0.7}
          data={{
            statement: "RSS skipped the substance check",
            tags: ["on-topic only", "no exceptions", "never rejected"],
          }}
        />
      )}
      {cut(frame, B1, B2) === 1 && (
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 664,
            fontSize: 18,
            fontWeight: 600,
            color: "#F3E0C8",
            opacity: 0.85,
            maxWidth: 820,
          }}
        >
          Portfolio & News Platform — vitalii.no's own site + pipeline
        </div>
      )}

      {cut(frame, B2, B3) === 1 && (
        <MotionInsert
          effect="keywordCaption"
          from={B2}
          dur={B3 - B2}
          accent={ACCENT}
          plate={0.66}
          base={STAGE}
          data={{
            line1: "Only one question was asked:",
            line2: "is this on-topic?",
            keywords: ["on-topic"],
          }}
        />
      )}

      {cut(frame, B3, B4) === 1 && (
        <LiveBackdrop file={shots} shot="commits" from={B3} hold={B4 - B3} />
      )}
      {cut(frame, B3, B4) === 1 && (
        <MotionInsert
          effect="cardCounter"
          from={B3}
          dur={B4 - B3}
          accent={ACCENT}
          plate={0.7}
          data={{
            cards: [
              { label: "hiring notices", value: 14 },
              { label: "funding blurbs", value: 11 },
              { label: "link-only headlines", value: 13 },
            ],
            unit: "articles",
            totalLabel: "Total",
          }}
        />
      )}

      {frame >= B4 && frame < B5 && (
        <>
          <LogWindow
            lines={LOG_LINES}
            title="analyze-rss-article"
            from={B4 + 10}
            every={30}
            opacity={interpolate(frame, [B4, B4 + 10, B5 - 10, B5], [0, 1, 1, 0], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })}
            win={LOG_WIN}
            fontSize={22}
          />
          <div style={{ position: "absolute", left: 140, top: 556, fontSize: 14, color: "#C9A47E" }}>
            analyze-rss-article — scores every RSS pickup before it can publish
          </div>
        </>
      )}

      {frame >= B5 && <LiveBackdrop file={shots} shot="commits" from={B5} hold={END - B5} />}
      {frame >= B5 && (
        <MotionInsert
          effect="percentRing"
          from={B5}
          dur={END - B5}
          accent={ACCENT}
          plate={0.66}
          data={{
            value: 35,
            label: "of already-published RSS would be rejected",
            notes: ["same gate as every other article now"],
          }}
        />
      )}

      <Arrive at={B1} kind="punch" box={HERO_BOX}>
        <HeroNumber />
      </Arrive>
    </AbsoluteFill>
  );
};

export const FeatureRssQualityGate: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
