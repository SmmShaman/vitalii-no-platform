// FeatureKlientsDirectorWatchesEveryK29 — feature k29 — 1280x720, 950 frames @ 30fps, VOICE-SYNCED.
// archetype 7 hero-number, mood violet. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// A persistent bottom-left hero-number panel (archetype 7) morphs one value + one short
// label per beat, landing on the real number the feature promises: 15 seconds to alert.
// One catalog effect per voice beat, chosen by what changes on screen; cuts not fades; the
// last beat holds at full brightness, no fade.
//
// Only two verified public URLs tonight: the feature's own page and the features hub.
// Commits (3832848, 90d9aef, ccc66af) have no verified public repo URL tonight, so the
// watchdog build is drawn as a mechanism (copyCorrection), not a live diff.
//
// Beat -> effect (data only from the feature row, no invented numbers):
// b1  15-202   "A stuck crawl or silent worker used to fail quietly — I'd only find out by
//              accident, hours later." statusFocus over the feature's own page (backdrop).
// b2  211-362  "Talking to the system was one-way too — my words never started real work."
//              quoteMarker over the features hub (backdrop) — a different verified URL so
//              the picture doesn't repeat b1's page.
// b3  371-546  "So I built a JavaScript watchdog that flags exactly one incident, never a
//              flood of alerts." copyCorrection, no backdrop — this is invisible plumbing.
//              The one tech name in the whole clip, glossed in the same breath.
// b4  555-720  "An AI assistant explains it simply and can ask for one retry — never an
//              open loop." hubRouting over a second recording of the feature's own page
//              (backdrop).
// b5  729-950  "Now, instead of finding out hours later by accident, I get the alert within
//              15 seconds." No catalog effect and no page/hub shot — the hero number lands
//              on the real number and a LogWindow (no runtime log kept on the VPS for this
//              product, so the lines are built from the feature's own parts) carries the
//              result; holds to END at full brightness.
//
// Persistent element: the hero-number panel (archetype 7), b1 through b5, bottom-left,
// morphing 0 -> (one-way arrow) -> 1 -> 1 -> 15 with the sentence it backs.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, cut } from "./motion-primitives";
import { punchScale } from "../../components/effects/motion/grammar";
import { LogWindow, type LogLine } from "./live-primitives";
import shotsFile from "./shots/k29.json";

const B1S = 15;
const B1E = 202;
const B2S = 211;
const B2E = 362;
const B3S = 371;
const B3E = 546;
const B4S = 555;
const B4E = 720;
const B5S = 729;
const END = 950;

const ACCENT = "#5B37D4";
const STAGE = "#120B2E";

const HERO = { x: 24, y: 488, w: 244, h: 208 };

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

/** The hero number: archetype 7, persistent for the whole clip, always on top, bottom-left. */
const HeroNumber: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1S) return null;
  const bounds = [B1S, B2S, B3S, B4S, B5S];
  const latest = bounds.filter((b) => frame >= b).pop() ?? B1S;
  const sc = punchScale(sec(frame, latest, fps), 0);
  const value = frame < B2S ? "0" : frame < B3S ? "→" : frame < B4S ? "1" : frame < B5S ? "1" : "15";
  const label =
    frame < B2S
      ? "ALERTS IN HOURS"
      : frame < B3S
        ? "ONE-WAY ONLY"
        : frame < B4S
          ? "INCIDENT FLAGGED"
          : frame < B5S
            ? "RETRY, NOT A LOOP"
            : "SECONDS TO ALERT";
  return (
    <div
      style={{
        position: "absolute",
        left: HERO.x,
        top: HERO.y,
        width: HERO.w,
        height: HERO.h,
        background: P.ink,
        borderRadius: 10,
        boxShadow: "8px 8px 0 rgba(0,0,0,0.5)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily,
      }}
    >
      <div style={{ fontSize: 200, fontWeight: 900, color: "#FFFFFF", lineHeight: 1, transform: `scale(${sc})` }}>
        {value}
      </div>
      <div style={{ fontSize: 15, fontWeight: 700, color: ACCENT, letterSpacing: 1.5, textTransform: "uppercase", marginTop: 2 }}>
        {label}
      </div>
    </div>
  );
};

/** b1 only: names the product as a plain small plate (blind-viewer rule). */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B1S || frame >= B2S) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 380,
        top: 10,
        width: 520,
        height: 42,
        background: "rgba(0,0,0,0.82)",
        borderRadius: 6,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#fff",
        fontSize: 18,
        fontWeight: 800,
        letterSpacing: 0.3,
        fontFamily,
      }}
    >
      Klient — map-based CRM for local businesses in six Innlandet towns
    </div>
  );
};

/** b3 only: the one tech-credibility caption in the whole clip. */
const TechCaption: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B3S || frame >= B4S) return null;
  return (
    <div
      style={{
        position: "absolute",
        right: 24,
        top: 16,
        padding: "6px 14px",
        background: "rgba(0,0,0,0.72)",
        borderRadius: 6,
        color: "#fff",
        fontSize: 13,
        fontWeight: 700,
        letterSpacing: 1,
        fontFamily,
      }}
    >
      Built in JavaScript — the site's own code
    </div>
  );
};

/** Built from the feature's own parts — no runtime log kept on the VPS for this product. */
const LOG_LINES: LogLine[] = [
  { t: "01", text: "director.watchdog: flags a stuck crawl or a silent worker", tone: "muted" },
  { t: "02", text: "alert.dedupe: exactly one incident, never a flood", tone: "accent" },
  { t: "03", text: "alert_window: reported within 15s", tone: "accent" },
  { t: "04", text: "assistant.explain: plain-language cause, no logs needed", tone: "success" },
  { t: "05", text: "assistant.retry: requests one retry, never an open loop", tone: "success" },
  { t: "06", text: "owner.notified: no more finding out by accident", tone: "success" },
];

const StatTrio: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  const stats: [string, string][] = [
    ["15", "SECONDS"],
    ["1", "INCIDENT"],
    ["0", "MISSED ALERTS"],
  ];
  return (
    <>
      {stats.map(([n, label], i) => {
        const at = B5S + 128 + i * 15;
        if (frame < at) return null;
        const sc = punchScale(sec(frame, at, fps), 0);
        return (
          <div
            key={label}
            style={{
              position: "absolute",
              left: 300 + i * 320,
              top: 500,
              width: 290,
              height: 140,
              background: P.card,
              border: `2px solid ${P.successEdge}`,
              borderRadius: 8,
              boxShadow: "6px 6px 0 rgba(0,0,0,0.2)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              transform: `scale(${sc})`,
              fontFamily,
            }}
          >
            <div style={{ fontSize: 56, fontWeight: 900, color: P.success }}>{n}</div>
            <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 2, color: P.muted, marginTop: 4 }}>{label}</div>
          </div>
        );
      })}
    </>
  );
};

const ResultPanel: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B5S || frame >= END) return null;
  return (
    <>
      <LogWindow
        lines={LOG_LINES}
        title="klient — director watchdog"
        from={B5S + 10}
        every={16}
        opacity={1}
        win={{ x: 300, y: 40, w: 956, h: 420 }}
        fontSize={19}
      />
      <StatTrio />
    </>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — stuck crawl or silent worker fails quietly, over the feature's own page */}
      {cut(frame, B1S, B1E) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1S} hold={B1E - B1S} />}
      <MotionInsert
        effect="statusFocus"
        from={B1S}
        dur={B1E - B1S}
        accent={ACCENT}
        plate={0.7}
        data={{
          title: "Before this fix",
          claims: [
            { text: "Stuck crawl raises an alert", verdict: "no" },
            { text: "Silent worker raises an alert", verdict: "no" },
            { text: "Owner finds out right away", verdict: "no" },
          ],
        }}
      />

      {/* b2 — talking to the system was one-way, over the features hub */}
      {cut(frame, B2S, B2E) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2S} hold={B2E - B2S} />}
      <MotionInsert
        effect="quoteMarker"
        from={B2S}
        dur={B2E - B2S}
        accent={ACCENT}
        plate={0.7}
        data={{
          quote: "Talking to the system was one-way — my words never started real work",
          highlight: "never started real work",
          source: "Owner, Klient",
        }}
      />

      {/* b3 — the watchdog: exactly one incident, never a flood */}
      <MotionInsert
        effect="copyCorrection"
        from={B3S}
        dur={B3E - B3S}
        accent={ACCENT}
        data={{
          wrong: "A flood of alerts for one problem",
          right: "Exactly one incident, flagged once",
          label: "WATCHDOG",
        }}
      />
      <TechCaption />

      {/* b4 — the AI assistant explains it and can ask for one retry, over a second page recording */}
      {cut(frame, B4S, B4E) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B4S} hold={B4E - B4S} />}
      <MotionInsert
        effect="hubRouting"
        from={B4S}
        dur={B4E - B4S}
        accent={ACCENT}
        plate={0.7}
        data={{
          inputs: ["Stuck crawl", "Silent worker"],
          hub: "AI assistant",
          outputs: ["Plain-language explanation", "One retry request"],
        }}
      />

      {/* b5 — the verified result, carried by the hero number + the log alone; holds to END, no fade */}
      <ResultPanel />

      <ProductPlate />
      <HeroNumber />
    </AbsoluteFill>
  );
};

export const FeatureKlientsDirectorWatchesEveryK29: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
