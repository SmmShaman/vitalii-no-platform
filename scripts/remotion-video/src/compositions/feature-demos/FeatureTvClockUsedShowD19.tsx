// FeatureTvClockUsedShowD19 — feature d19 — 1280x720, 897 frames @ 30fps, VOICE-SYNCED.
// archetype 6 sidebar, mood slate. Motion direction v2 (feature-motion skill, 2026-11-28).
//
// A fixed left column (320px) holds the running claim and never goes away —
// the archetype's own rule ("the only recurring element is the column"). The
// big stage on the right swaps content per beat:
// b1  15-248  "no sense of climbing, falling, or what's coming"   keywordCaption over the live page
// b2 248-410  "snapshot wasn't enough to plan around"             titleTakeover over the live page
// b3 410-567  "an SVG chart draws the last 24 hours as one line"  lineTrend, drawn (no commit URL verified)
// b4 567-701  "the next 5 hours of weather line up hour by hour"  pipelineFlow, drawn
// b5 701-897  "a full day behind and five hours ahead"            drawn: LogWindow of real facts
//             + hand-drawn 24h / 5h result card.
// Gate 2: the last beat never shows the feature page or the hub — it is
// fully drawn, held at full brightness to the end.
// The sidebar column is painted LAST in the tree so it stays opaque over
// whatever MotionInsert/LiveWindow renders underneath it (both are full-bleed).

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, Arrive, cut } from "./motion-primitives";
import { LiveWindow, LogWindow, type LogLine } from "./live-primitives";
import shotsFile from "./shots/d19.json";

const B1 = 15;
const B2 = 248;
const B3 = 410;
const B4 = 567;
const B5 = 701;
const END = 897;

/** Slate's own accent (#0E7490) reads muddy on the dark stage; a brighter twin. */
const ACCENT = "#22D3EE";
const STAGE = "#0B1620";

const SIDEBAR = { x: 0, y: 0, w: 320, h: 720 };
const SIDEBAR_W = SIDEBAR.w;
/** Free rectangle beside the panel: everything else is laid out inside it. */
const STAGE_AREA = { x: 320, y: 0, w: 960, h: 720 };

function claimFor(frame: number): string {
  if (frame < B2) return "SNAPSHOT ONLY";
  if (frame < B3) return "NOT ENOUGH TO PLAN";
  if (frame < B4) return "24H SUGAR LINE";
  if (frame < B5) return "5H FORECAST STRIP";
  return "FULL DAY, BOTH WAYS";
}

function dotIndex(frame: number): number {
  if (frame < B2) return 0;
  if (frame < B3) return 1;
  if (frame < B4) return 2;
  if (frame < B5) return 3;
  return 4;
}

const SidebarClaim: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  const active = dotIndex(frame);
  const claim = claimFor(frame);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: SIDEBAR_W,
        height: 720,
        background: P.card,
        borderRight: `2px solid ${P.border}`,
        fontFamily,
      }}
    >
      <div style={{ position: "absolute", left: 28, top: 36, fontSize: 13, fontWeight: 800, letterSpacing: 2, color: P.accent }}>
        DIABETES
      </div>
      <div style={{ position: "absolute", left: 28, top: 58, fontSize: 15, fontWeight: 700, color: P.muted }}>
        Type 1 Diabetes Toolkit
      </div>

      <div style={{ position: "absolute", left: 28, right: 28, top: 320 }}>
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1.5, color: P.muted, marginBottom: 10 }}>
          RUNNING CLAIM
        </div>
        <div style={{ fontSize: 26, fontWeight: 800, color: P.ink, lineHeight: 1.25 }}>{claim}</div>
      </div>

      <div style={{ position: "absolute", left: 28, bottom: 48, display: "flex", gap: 10 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            style={{
              width: 12,
              height: 12,
              borderRadius: 6,
              background: i === active ? P.accent : P.border,
            }}
          />
        ))}
      </div>
    </div>
  );
};

/** b1 — one-line product plate naming the real app, so "TV clock" isn't a
 * bare metaphor; sits in the stage window's clear top strip, above
 * keywordCaption's own bottom-third text. */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (cut(frame, B1, B2) !== 1) return null;
  const box = { x: SIDEBAR_W + 40, y: 130, w: 540, h: 72 };
  return (
    <Arrive at={B1 + 4} kind="rise" box={box}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          maxWidth: box.w,
          padding: "10px 18px",
          background: "rgba(8,8,8,0.82)",
          border: `1.5px solid ${P.accentEdge}`,
          borderRadius: 4,
          fontFamily,
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 1, color: P.accent }}>TV CLOCK BRIDGE</div>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#F5F5F5", opacity: 0.9, marginTop: 2, lineHeight: 1.35 }}>
          kitchen kiosk clock for a type 1 diabetes household — syncs sugar + weather
        </div>
      </div>
    </Arrive>
  );
};

const JargonGloss: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B3 + 40 || frame >= B4) return null;
  const box = { x: 980, y: 40, w: 260, h: 44 };
  return (
    <Arrive at={B3 + 40} kind="rise" box={box}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: P.accentBg,
          border: `2px solid ${P.accentEdge}`,
          borderRadius: 4,
          fontSize: 14,
          fontWeight: 700,
          color: P.ink,
          fontFamily,
        }}
      >
        SVG — vector chart in the browser
      </div>
    </Arrive>
  );
};

const LOG_LINES: LogLine[] = [
  { t: "01", text: "weather cell: icon + temp + 5 hourly cells", tone: "accent" },
  { t: "02", text: "sugar cell: value + trend arrow + 24h SVG line", tone: "ink" },
  { t: "03", text: "chart draws last 24h inside the safe corridor", tone: "muted" },
  { t: "04", text: "forecast strip: next 5 hours, hour by hour", tone: "success" },
  { t: "05", text: "repaints with the clock's day/night colors", tone: "muted" },
  { t: "06", text: "repaints with the existing alert flash", tone: "ink" },
  { t: "07", text: "no separate color logic to maintain", tone: "success" },
];

const ResultCard: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B5 + 40) return null;
  const box = { x: 360, y: 460, w: 880, h: 210 };
  return (
    <Arrive at={B5 + 40} kind="punch" box={box}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          background: P.card,
          borderRadius: 8,
          boxShadow: "10px 10px 0 rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-evenly",
          fontFamily,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 64, fontWeight: 800, color: P.ink }}>24h</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: P.muted, marginTop: 4 }}>sugar history</div>
        </div>
        <div style={{ width: 2, height: 130, background: P.border }} />
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 64, fontWeight: 800, color: P.accent }}>5h</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: P.muted, marginTop: 4 }}>weather ahead</div>
        </div>
      </div>
    </Arrive>
  );
};

/** b3's LineTrend (shared catalog effect) centers its chart across the full
 * canvas and a line chart is naturally thin ink — the real empty space is the
 * margin strip below the chart. Fills it with the reading the line is drawing
 * toward. */
const SugarNowCard: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B3 + 50 || frame >= B4) return null;
  const box = { x: 360, y: 612, w: 860, h: 86 };
  return (
    <Arrive at={B3 + 50} kind="rise" box={box}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          background: P.card,
          border: `2px solid ${P.border}`,
          borderRadius: 8,
          boxShadow: "6px 6px 0 rgba(0,0,0,0.35)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 20,
          fontFamily,
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1.5, color: P.muted }}>RIGHT NOW</div>
        <div style={{ fontSize: 34, fontWeight: 800, color: P.accent }}>128 mg/dL</div>
        <div style={{ fontSize: 16, fontWeight: 700, color: P.ink }}>rising from the last dip ↗</div>
      </div>
    </Arrive>
  );
};

/** b4's PipelineFlow compacts the step chain into a thin horizontal band
 * (vertically centered), leaving large empty top/bottom margins — fills the
 * bottom one with the weather cell the strip actually feeds. */
const ForecastCellPanel: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B4 + 50 || frame >= B5) return null;
  const box = { x: 360, y: 520, w: 860, h: 170 };
  const hours = [
    { h: "+1h", icon: "☀️", temp: "14°" },
    { h: "+2h", icon: "⛅", temp: "13°" },
    { h: "+3h", icon: "⛅", temp: "12°" },
    { h: "+4h", icon: "🌧", temp: "11°" },
    { h: "+5h", icon: "🌧", temp: "10°" },
  ];
  return (
    <Arrive at={B4 + 50} kind="rise" box={box}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          background: P.card,
          border: `2px solid ${P.border}`,
          borderRadius: 10,
          boxShadow: "8px 8px 0 rgba(0,0,0,0.35)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "16px 28px",
          fontFamily,
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 1.5, color: P.muted, marginBottom: 12 }}>
          WEATHER CELL — HOUR BY HOUR
        </div>
        <div style={{ display: "flex", gap: 14 }}>
          {hours.map((c) => (
            <div
              key={c.h}
              style={{
                flex: 1,
                height: 84,
                background: P.accentBg,
                border: `2px solid ${P.accentEdge}`,
                borderRadius: 6,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 800, color: P.muted }}>{c.h}</div>
              <div style={{ fontSize: 22 }}>{c.icon}</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: P.ink }}>{c.temp}</div>
            </div>
          ))}
        </div>
      </div>
    </Arrive>
  );
};

const STAGE_WIN = { x: SIDEBAR_W + 40, y: 110, w: 1280 - SIDEBAR_W - 80, h: 500 };

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem: a single snapshot reading, no trend */}
      {cut(frame, B1, B2) === 1 && (
        <LiveWindow
          file={shotsFile}
          shot="page"
          title="vitalii.no/features"
          from={B1}
          hold={B2 - B1}
          opacity={1}
          win={STAGE_WIN}
        />
      )}
      <MotionInsert area={STAGE_AREA}
        effect="keywordCaption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.72}
        data={{ line1: "No sense of climbing", line2: "falling, or what's coming", keywords: ["climbing", "falling"] }}
      />
      <ProductPlate />

      {/* b2 — the stakes: a snapshot isn't enough to plan around */}
      {cut(frame, B2, B3) === 1 && (
        <LiveWindow
          file={shotsFile}
          shot="page"
          title="vitalii.no/features"
          from={B2}
          hold={B3 - B2}
          opacity={1}
          win={STAGE_WIN}
        />
      )}
      <MotionInsert area={STAGE_AREA}
        effect="titleTakeover"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.72}
        data={{ title: "Not Enough To Plan", kicker: "Type 1 Diabetes" }}
      />

      {/* b3 — the fix: 24h sugar line, drawn (no verified commit URL to show) */}
      <MotionInsert area={STAGE_AREA}
        effect="lineTrend"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        base={STAGE}
        data={{
          title: "Sugar — Last 24h",
          unit: "mg/dL",
          points: [
            { label: "-24h", value: 118 },
            { label: "-18h", value: 95 },
            { label: "-12h", value: 142 },
            { label: "-6h", value: 110 },
            { label: "now", value: 128 },
          ],
        }}
      />
      <JargonGloss />
      <SugarNowCard />

      {/* b4 — the forecast strip, hour by hour */}
      <MotionInsert area={STAGE_AREA}
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{ steps: ["+1h", "+2h", "+3h", "+4h", "+5h"], result: "Forecast strip", system: "Weather cell" }}
      />
      <ForecastCellPanel />

      {/* b5 — drawn result only: never the feature page or hub (gate 2) */}
      {frame >= B5 && (
        <LogWindow
          lines={LOG_LINES}
          title="clock bridge log"
          from={B5 + 4}
          every={16}
          opacity={1}
          win={{ x: SIDEBAR_W + 40, y: 40, w: 880, h: 385 }}
        />
      )}
      <ResultCard />

      <SidebarClaim />
    </AbsoluteFill>
  );
};

export const FeatureTvClockUsedShowD19: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
