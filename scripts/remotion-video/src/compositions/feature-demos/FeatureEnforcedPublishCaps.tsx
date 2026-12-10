// FeatureEnforcedPublishCaps — feature v11 — 1280x720, 877 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline ribbon, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Product: Portfolio & News Platform — my personal site and content pipeline: it collects
// tech news, writes trilingual feature stories about my own projects' commits, and renders
// short narrated video. Named via a plain plate line in b1.
//
// b1 (15-179):  keywordCaption over the feature's own page. "An approved article still
//               needed a human tap before it went live — every single time."
// b2 (179-435): cornerTags, drawn over github commits. Two safety limits sat in settings,
//               unused: 30/day, 1/day LinkedIn. Code never checked either.
// b3 (435-544): drawn-only risk flash over github commits — a busy morning could blow
//               through both, unnoticed; both limits restated as side chips (30/day,
//               1/day LinkedIn). No catalog effect (keeps the clip from reusing an effect).
// b4 (544-728): drawn-only LogWindow "schedule-publisher" — the product has no runtime log
//               on the VPS, so every line here is built from the feature's own real numbers
//               (30/day cap, 1/day LinkedIn cap, ~7-min slot spacing), never invented.
// b5 (728-877): targetOverrun over github commits. value===target (30/30): the queue stops
//               the instant the cap is hit. Ends at full brightness, no fade, no feature
//               page or hub.
//
// Persistent element: a horizontal timeline ribbon (archetype 1), y>=600, stamps land
// left-to-right and accumulate — "Manual tap" -> "Limits unused" -> "Risk window" ->
// "Auto queue" -> "Capped @30". A small bottom-left headline (not centered) relabels
// every beat, per the archetype's own rule.

import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { Arrive, LiveBackdrop, MotionInsert, cut } from "./motion-primitives";
import { LogWindow, type LogLine, type ShotsFile, type Win } from "./live-primitives";
import rawShots from "./shots/v11.json";

const shots = rawShots as ShotsFile;

const B1 = 15;
const B2 = 179;
const B3 = 435;
const B4 = 544;
const B5 = 728;
const END = 877;

const STAGE = "#1C1610";
const ACCENT = "#F0A058";

const LT = { x: 40, y: 600, w: 1200, h: 100 };

const STAMP_LABELS = ["Manual tap", "Limits unused", "Risk window", "Auto queue", "Capped @30"];
const STAMP_FRAMES = [B1, B2, B3, B4, B5];
const HEADLINES = [
  "Before: manual tap",
  "Unused limits, no check",
  "Risk window",
  "Auto-publish queue",
  "Cap enforced",
];

const LOG_WIN: Win = { x: 140, y: 110, w: 1000, h: 440 };
const LOG_LINES: LogLine[] = [
  { t: "09:00", text: "queue: next slot +7 min", tone: "muted" },
  { t: "09:07", text: "article #12 published", tone: "success" },
  { t: "14:40", text: "article #30 published", tone: "success" },
  { t: "14:47", text: "cap hit: 30/30 — stop", tone: "danger" },
  { t: "14:47", text: "linkedin: 1/1 — skip", tone: "muted" },
];

const TimelineRibbon: React.FC = () => {
  const frame = useCurrentFrame();
  const palette = usePalette();
  const n = STAMP_LABELS.length;
  const trackX = LT.x + 50;
  const trackW = LT.w - 100;
  const stepX = trackW / (n - 1);

  let headlineIdx = 0;
  for (let i = 0; i < STAMP_FRAMES.length; i++) {
    if (frame >= STAMP_FRAMES[i]) headlineIdx = i;
  }

  return (
    <div style={{ position: "absolute", left: LT.x, top: LT.y, width: LT.w, height: LT.h }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: LT.w,
          height: LT.h,
          background: "rgba(28,22,16,0.82)",
          border: `1px solid ${palette.border}`,
          borderRadius: 14,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: trackX,
          top: 30,
          width: trackW,
          height: 3,
          background: palette.border,
        }}
      />
      {STAMP_LABELS.map((label, i) => {
        const at = STAMP_FRAMES[i];
        const a = interpolate(frame, [at, at + 10], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        });
        if (a <= 0.01) return null;
        const x = trackX + i * stepX;
        return (
          <div
            key={label}
            style={{
              position: "absolute",
              left: x - 60,
              top: 10,
              width: 120,
              textAlign: "center",
              opacity: a,
              transform: `translateY(${(1 - a) * 8}px)`,
            }}
          >
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 7,
                background: ACCENT,
                margin: "0 auto 6px",
                boxShadow: `0 0 10px ${ACCENT}99`,
              }}
            />
            <div style={{ fontSize: 14, fontWeight: 700, color: "#F3D9BD" }}>{label}</div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 20, bottom: 10, fontSize: 20, fontWeight: 700, color: ACCENT }}>
        {HEADLINES[headlineIdx]}
      </div>
    </div>
  );
};

const RiskFlash: React.FC<{ from: number; dur: number }> = ({ from, dur }) => {
  const frame = useCurrentFrame();
  const local = frame - from;
  if (local < 0 || local >= dur) return null;
  const a = interpolate(local, [0, 10], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "rgba(43,20,13,0.82)" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: "100%",
          height: 600,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          opacity: a,
        }}
      >
        <div style={{ fontSize: 140, color: "#FCA5A5" }}>⚠</div>
        <div
          style={{
            fontSize: 34,
            fontWeight: 800,
            color: "#FCA5A5",
            marginTop: 20,
            textAlign: "center",
            maxWidth: 900,
          }}
        >
          A busy morning could blow past both
        </div>
        <div style={{ fontSize: 22, color: "#F3D9BD", marginTop: 10 }}>nobody would notice</div>
      </div>
      <div
        style={{
          position: "absolute",
          left: 80,
          top: 230,
          width: 260,
          padding: "20px 24px",
          background: "rgba(252,165,165,0.12)",
          border: "2px solid #FCA5A5",
          borderRadius: 12,
          opacity: a,
          transform: `translateX(${(1 - a) * -30}px)`,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 700, color: "#F3D9BD", letterSpacing: 1 }}>DAILY CAP</div>
        <div style={{ fontSize: 40, fontWeight: 800, color: "#FCA5A5", marginTop: 6 }}>30/day</div>
      </div>
      <div
        style={{
          position: "absolute",
          right: 80,
          top: 230,
          width: 260,
          padding: "20px 24px",
          background: "rgba(252,165,165,0.12)",
          border: "2px solid #FCA5A5",
          borderRadius: 12,
          opacity: a,
          transform: `translateX(${(1 - a) * 30}px)`,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 700, color: "#F3D9BD", letterSpacing: 1 }}>LINKEDIN CAP</div>
        <div style={{ fontSize: 40, fontWeight: 800, color: "#FCA5A5", marginTop: 6 }}>1/day</div>
      </div>
    </AbsoluteFill>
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
          effect="keywordCaption"
          from={B1}
          dur={B2 - B1}
          accent={ACCENT}
          plate={0.7}
          data={{
            line1: "An approved article still needed",
            line2: "a human tap — every single time",
            keywords: ["human tap"],
          }}
        />
      )}
      {cut(frame, B1, B2) === 1 && (
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 40,
            fontSize: 20,
            fontWeight: 600,
            color: "#F3D9BD",
            opacity: 0.85,
            maxWidth: 820,
          }}
        >
          Portfolio & News Platform — vitalii.no's own site + pipeline
        </div>
      )}

      {cut(frame, B2, B3) === 1 && (
        <LiveBackdrop file={shots} shot="commits" from={B2} hold={B3 - B2} />
      )}
      {cut(frame, B2, B3) === 1 && (
        <MotionInsert
          effect="cornerTags"
          from={B2}
          dur={B3 - B2}
          accent={ACCENT}
          plate={0.7}
          data={{
            statement: "Two safety limits sat in settings, unused.",
            tags: ["30/day", "1/day LinkedIn", "never checked"],
          }}
        />
      )}

      {cut(frame, B3, B4) === 1 && (
        <LiveBackdrop file={shots} shot="commits" from={B3} hold={B4 - B3} />
      )}
      {cut(frame, B3, B4) === 1 && <RiskFlash from={B3} dur={B4 - B3} />}

      {frame >= B4 && frame < B5 && (
        <>
          <LogWindow
            lines={LOG_LINES}
            title="schedule-publisher"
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
            schedule-publisher — the function that drains the queue
          </div>
        </>
      )}

      {frame >= B5 && <LiveBackdrop file={shots} shot="commits" from={B5} hold={END - B5} />}
      {frame >= B5 && (
        <MotionInsert
          effect="targetOverrun"
          from={B5}
          dur={END - B5}
          accent={ACCENT}
          plate={0.66}
          data={{
            label: "articles published today",
            value: 30,
            target: 30,
            unit: "articles",
          }}
        />
      )}

      <Arrive at={B1} kind="rise" box={LT}>
        <TimelineRibbon />
      </Arrive>
    </AbsoluteFill>
  );
};

export const FeatureEnforcedPublishCaps: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
