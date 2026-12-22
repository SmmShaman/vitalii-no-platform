// FeaturePrintableA4ReportTurnsD21 — feature d21 — 1280x720, 824 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline ribbon, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// One editorial effect per spoken sentence, chosen by what changes on screen, staged
// over the real product as evidence; one owner of the frame; a reading hold at the
// end of every beat; cuts, not fades.
//
// Beat → effect (data only from the feature row and night-report.py):
// b1 15-173   "years of nighttime sugar readings stuck in one raw CSV"
//             titleTakeover over the feature's own page (backdrop). The timeline
//             ribbon wipes in: seven plain grey night-ticks, unlabeled.
// b2 173-331  "scrolling raw numbers couldn't tell me if a night was random or a pattern"
//             cornerTags: the claim + four open questions, over the page lower down.
//             Each night-tick on the ribbon gets a "?" badge, one by one.
// b3 331-486  "so a Python script turns every night into a chart"
//             pipelineFlow: CSV → bucketed nights → per-night chart (night-report.py),
//             over the features hub (evidence the feature is real and shipped).
//             The ribbon's "?" badges fade as each tick lights into a small chart glyph.
// b4 486-637  "like trading a spreadsheet for a weather report you can read at a glance"
//             keywordCaption: "spreadsheet" → "weather report", over the hub.
//             A small weather-report chip punches in beside the ribbon label.
// b5 637-824  "one printable report covers the whole night's history in three charts"
//             cardCounter: the three charts counted out, drawn only — no page/hub as
//             the last beat (gate). The ribbon resolves into three lit stamps that
//             hold at full brightness to the end.
//
// Persistent element: the timeline ribbon lower third (archetype 1), b1 through b5.
// A small product-line plate ("Diabet — Type 1 Diabetes Toolkit") sits in the ribbon
// label from b1 onward, so a viewer with no sound still knows whose tool this is.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/d21.json";

const B1 = 15;
const B2 = 173;
const B3 = 331;
const B4 = 486;
const B5 = 637;
const END = 824;

/** Accent tuned for the dark stage (sand's #B4531F is too dark on a plate). */
const ACCENT = "#F08A4B";
const STAGE = "#201A12";

// Timeline ribbon geometry (1280×720, below the effects' safe bottom at y≈587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const LABEL_X = LT.x + 22;
const TICKS_X = 268;
const TICK_GAP = 118;
const TICK_COUNT = 7;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const TimelineRibbon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const ticksIn = tween(sec(frame, B1 + 10, fps), 0, 0.5, ease.power3Out);
  const resolved = frame >= B5 + 60;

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
        <div style={{ position: "absolute", left: LABEL_X, top: LT.y + 14, width: 210 }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.4, color: P.accent }}>NIGHTS</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: P.ink, marginTop: 4, lineHeight: 1.25 }}>
            Diabet
            <br />
            Type 1 Diabetes Toolkit
          </div>
        </div>
        <div style={{ position: "absolute", left: TICKS_X - 20, top: LT.y + 42, width: 940, height: 2, background: P.border }} />
      </Arrive>

      {/* b1 — seven plain night-ticks, wiping in left to right */}
      {Array.from({ length: TICK_COUNT }).map((_, i) => {
        const shown = Math.floor(ticksIn * (TICK_COUNT + 1));
        if (i >= shown) return null;
        const x = TICKS_X + i * TICK_GAP;
        const charted = frame >= B3 + 20 + i * 14;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x - 15,
              top: LT.y + 30,
              width: 30,
              height: 30,
              borderRadius: 4,
              background: charted ? P.successBg : P.card,
              border: `2px solid ${charted ? P.successEdge : P.border}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${charted ? punchScale(sec(frame, B3 + 20 + i * 14, fps), 0) : 1})`,
            }}
          >
            {charted ? (
              <div style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 14 }}>
                <div style={{ width: 3, height: 6, background: P.success }} />
                <div style={{ width: 3, height: 12, background: P.success }} />
                <div style={{ width: 3, height: 9, background: P.success }} />
              </div>
            ) : null}
          </div>
        );
      })}

      {/* b2 — a "?" badge lands on each tick, one by one, and fades once the tick is charted */}
      {frame >= B2 &&
        Array.from({ length: TICK_COUNT }).map((_, i) => {
          const at = B2 + 10 + i * 16;
          if (frame < at) return null;
          const charted = frame >= B3 + 20 + i * 14;
          if (charted) return null;
          const x = TICKS_X + i * TICK_GAP;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: x - 9,
                top: LT.y + 18,
                width: 18,
                height: 18,
                borderRadius: 9,
                background: P.danger,
                color: "#fff",
                fontSize: 12,
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                transform: `scale(${punchScale(sec(frame, at, fps), 0)})`,
              }}
            >
              ?
            </div>
          );
        })}

      {/* b4 — a small weather-report chip beside the label */}
      {frame >= B4 + 20 && !resolved && (
        <div
          style={{
            position: "absolute",
            left: LABEL_X,
            top: LT.y + 64,
            padding: "4px 10px",
            borderRadius: 4,
            background: P.noteBg,
            border: `2px solid ${P.noteBorder}`,
            fontSize: 12,
            fontWeight: 700,
            color: P.ink,
            transform: `scale(${punchScale(sec(frame, B4 + 20, fps), 0)})`,
          }}
        >
          like a weather report
        </div>
      )}

      {/* b5 — the ribbon resolves into three lit stamps, held at full brightness to the end */}
      {resolved &&
        ["FULL CHART", "SENSOR-CHANGE CHART", "HOURLY CHART"].map((text, i) => {
          const at = B5 + 60 + i * 16;
          if (frame < at) return null;
          const x = TICKS_X + i * 300;
          return (
            <div
              key={text}
              style={{
                position: "absolute",
                left: x - 20,
                top: LT.y + 20,
                width: 280,
                height: 44,
                borderRadius: 4,
                background: P.success,
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 15,
                fontWeight: 800,
                letterSpacing: 0.4,
                transform: `scale(${punchScale(sec(frame, at, fps), 0)})`,
              }}
            >
              {text}
            </div>
          );
        })}
    </div>
  );
};

const REPORT = { x: 390, y: 60, w: 500, h: 210 };

/** b5 — the printable A4 report itself, named in the clip's own title and
 * narration but never shown on screen until now: one page, the three charts. */
const ReportPreview: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B5 + 20) return null;
  const in1 = punchScale(sec(frame, B5 + 20, fps), 0);
  return (
    <div
      style={{
        position: "absolute",
        left: REPORT.x,
        top: REPORT.y,
        width: REPORT.w,
        height: REPORT.h,
        borderRadius: 6,
        background: P.card,
        border: `2px solid ${P.border}`,
        boxShadow: "6px 6px 0 rgba(0,0,0,0.55)",
        fontFamily,
        boxSizing: "border-box",
        padding: "20px 26px",
        transform: `scale(${in1})`,
        transformOrigin: "top center",
      }}
    >
      <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: 2, color: P.accent }}>PRINTABLE REPORT</div>
      <div style={{ fontSize: 14, fontWeight: 600, color: P.muted, marginTop: 4 }}>A4 · 1 page · 3 charts</div>
      <div style={{ display: "flex", gap: 18, marginTop: 22 }}>
        {["Full chart", "Sensor-change chart", "Hourly chart"].map((label, i) => {
          const at = B5 + 40 + i * 16;
          const s = frame >= at ? punchScale(sec(frame, at, fps), 0) : 0;
          return (
            <div key={label} style={{ flex: 1, transform: `scale(${s})`, transformOrigin: "bottom center" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-end",
                  gap: 3,
                  height: 36,
                  background: P.successBg,
                  border: `2px solid ${P.successEdge}`,
                  borderRadius: 4,
                  justifyContent: "center",
                  padding: "0 6px",
                }}
              >
                <div style={{ width: 5, height: 14, background: P.success }} />
                <div style={{ width: 5, height: 26, background: P.success }} />
                <div style={{ width: 5, height: 20, background: P.success }} />
              </div>
              <div style={{ fontSize: 11, fontWeight: 700, color: P.ink, marginTop: 6, lineHeight: 1.2 }}>{label}</div>
            </div>
          );
        })}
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
        effect="titleTakeover"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ title: "Years of raw numbers", kicker: "Artem's nighttime sugar, one CSV nobody could read" }}
      />

      {/* b2 — the uncertainty a flat CSV can't answer */}
      {cut(frame, B2, B3) === 1 && (
        <LiveBackdrop file={shotsFile} shot="page" from={B2} hold={B3 - B2} focus={{ x: 0.5, y: 0.6 }} />
      )}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Scrolling raw numbers told me nothing",
          tags: ["Sensor change?", "Weekday?", "Bad night?", "No pattern"],
        }}
      />

      {/* b3 — the fix: a Python script turns every night into a chart */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Read readings.csv", "Bucket into nights", "Draw per-night chart"],
          result: "One chart, every night",
          system: "night-report.py (Python)",
        }}
      />

      {/* b4 — the plain-language analogy */}
      {cut(frame, B4, B5) === 1 && (
        <LiveBackdrop file={shotsFile} shot="hub" from={B4} hold={B5 - B4} focus={{ x: 0.5, y: 0.4 }} />
      )}
      <MotionInsert
        effect="keywordCaption"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          line1: "Trade the spreadsheet",
          line2: "for a weather report",
          keywords: ["spreadsheet", "weather report"],
        }}
      />

      {/* b5 — the result, drawn only (gate: last beat is never the feature page/hub), holds to the end */}
      <MotionInsert
        effect="cardCounter"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{
          cards: [
            { label: "Full chart", value: 1 },
            { label: "Sensor-change chart", value: 1 },
            { label: "Hourly chart", value: 1 },
          ],
          unit: "",
          totalLabel: "Charts",
        }}
      />

      <ReportPreview />
      <TimelineRibbon />
    </AbsoluteFill>
  );
};

export const FeaturePrintableA4ReportTurnsD21: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
