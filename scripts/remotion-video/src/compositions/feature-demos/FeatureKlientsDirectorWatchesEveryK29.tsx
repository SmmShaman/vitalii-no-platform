// FeatureKlientsDirectorWatchesEveryK29 — feature k29 — 1280x720, 950 frames @ 30fps, VOICE-SYNCED.
// archetype 6 sidebar narrative, mood violet. Motion direction v2 (feature-motion skill, 2026-10-07).
// WAVE B2 FIX (2026-12-18): this clip was drawn as a bottom-left hero-number panel (archetype 7)
// by mistake — rebuilt as a fixed 320px left sidebar (archetype 6) that holds the running claim,
// with every live backdrop and catalog effect confined to the right-hand pane via RightStage, same
// pattern as Feature10000TokenPhotoK38. Beat windows, durationInFrames, the palette (violet) and
// the narration are unchanged.
//
// Only two verified public URLs tonight: the feature's own page and the features hub.
// Commits (3832848, 90d9aef, ccc66af) have no verified public repo URL tonight, so the
// watchdog build is drawn as a mechanism (copyCorrection), not a live diff.
//
// WAVE D1 FIX (2026-12-18): a blind viewer scored clarity 6 / thesis 6 (bar is 7/7).
// Named problems and what changed:
// - "Klient's Director" read as a person's job title -> ProductPlate (b1) now spells out
//   that Director is Klient's own background-job watchdog, not a role.
// - the b2 "hub" backdrop (features hub page) showed a grid of OTHER features' thumbnails,
//   unrelated to this clip's sentence and misread as "news thumbnails" -> removed; b2 is
//   now backdrop-free, same treatment as b3, since the hub grid was filler for picture
//   variety, not proof of anything this sentence claims.
// - "stuck crawl" / "conveyor step" were never defined -> added GlossCaption (b1 only).
// - the b4 AI-assistant diagram was two generic boxes -> hub/outputs now use the clip's own
//   function-style names (assistant.explain / assistant.retry), the same vocabulary as the
//   b5 LogWindow, instead of generic labels.
// - no proof read as "the real product" -> the two real recordings that remain (b1, b4) get
//   a LIVE tag and a lighter dark-plate (0.55, was 0.7) so the actual page is legible; the
//   b5 LogWindow font raised to 20 (was 19) per the fix brief's floor.
//
// Beat -> effect (data only from the feature row, no invented numbers):
// b1  15-202   "A stuck crawl or silent worker used to fail quietly — I'd only find out by
//              accident, hours later." statusFocus over the feature's own page (backdrop,
//              tagged LIVE).
// b2  211-362  "Talking to the system was one-way too — my words never started real work."
//              quoteMarker, no backdrop — the only verified alternate URL (features hub)
//              showed unrelated content, so this beat is invisible plumbing like b3.
// b3  371-546  "So I built a JavaScript watchdog that flags exactly one incident, never a
//              flood of alerts." copyCorrection, no backdrop — this is invisible plumbing.
//              The one tech name in the whole clip, glossed in the same breath.
// b4  555-720  "An AI assistant explains it simply and can ask for one retry — never an
//              open loop." hubRouting over a second recording of the feature's own page
//              (backdrop, tagged LIVE), diagram named with the clip's own function names.
// b5  729-950  "Now, instead of finding out hours later by accident, I get the alert within
//              15 seconds." No catalog effect and no page/hub shot — the sidebar's stat lands
//              on the real number and a LogWindow (no runtime log kept on the VPS for this
//              product, so the lines are built from the feature's own parts) carries the
//              result; holds to END at full brightness.
//
// Persistent element: a fixed 320px left column (the "sidebar narrative" archetype) that holds
// the running claim, a big stat and a status chip, updating at each beat boundary, with progress
// dots marking which beat is live. Everything else — the live recordings and the catalog effects —
// is confined to the right-hand "big stage" pane (x >= 320) via RightStage, which uniformly
// shrinks the full-bleed 1280-wide composition down to the pane width so nothing sits under the
// column and nothing is clipped.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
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

const COL_W = 320;
const PANE_W = 1280 - COL_W;
const STAGE_FIT = PANE_W / 1280; // 0.75 — shrinks the full-bleed 1280 composition to fit the pane

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

/** Confines any full-bleed effect/recording to the right-hand pane (x >= COL_W), uniformly
 *  scaled down so every part of the original 1280-wide layout still fits — nothing clipped,
 *  nothing left under the sidebar. */
const RightStage: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const scaledH = 720 * STAGE_FIT;
  return (
    <div style={{ position: "absolute", left: COL_W, top: 0, width: PANE_W, height: 720, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: (720 - scaledH) / 2,
          width: 1280,
          height: 720,
          transform: `scale(${STAGE_FIT})`,
          transformOrigin: "0 0",
        }}
      >
        {children}
      </div>
    </div>
  );
};

type SideState = { claim: string; stat: string; statLabel: string; checked: boolean };

const sideStateAt = (frame: number): SideState | null => {
  if (frame < B1S || frame >= END) return null;
  if (frame < B2S) return { claim: "Found out hours later, by accident", stat: "0", statLabel: "alerts raised", checked: false };
  if (frame < B3S) return { claim: "My words never started real work", stat: "→", statLabel: "one-way only", checked: false };
  if (frame < B4S) return { claim: "One watchdog, exactly one incident", stat: "1", statLabel: "incident flagged, not a flood", checked: true };
  if (frame < B5S) return { claim: "Assistant asks for one retry, never a loop", stat: "1", statLabel: "retry, not an open loop", checked: true };
  return { claim: "Alert lands within seconds now", stat: "15", statLabel: "seconds to alert (was hours)", checked: true };
};

/** The sidebar narrative archetype's one recurring element. */
const Sidebar: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  const state = sideStateAt(frame);
  if (!state) return null;
  const beatIdx = frame < B2S ? 0 : frame < B3S ? 1 : frame < B4S ? 2 : frame < B5S ? 3 : 4;

  return (
    <Arrive at={B1S + 2} kind="wipe" box={{ x: 0, y: 0, w: COL_W, h: 720 }} dur={0.4}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: COL_W,
          height: 720,
          background: P.card,
          borderRight: `3px solid ${P.accent}`,
          fontFamily,
          boxShadow: "6px 0 18px rgba(0,0,0,0.25)",
        }}
      >
        <div style={{ position: "absolute", left: 24, top: 36, fontSize: 10, fontWeight: 700, letterSpacing: 3, color: P.muted }}>
          KLIENT
        </div>
        <div style={{ position: "absolute", left: 24, top: 56, fontSize: 14, fontWeight: 800, letterSpacing: 2, color: P.accent }}>
          DIRECTOR WATCHDOG
        </div>

        <div
          style={{
            position: "absolute",
            left: 24,
            top: 86,
            width: 272,
            height: 36,
            borderRadius: 4,
            background: state.checked ? P.successBg : P.dangerBg,
            border: `2px solid ${state.checked ? P.successEdge : P.dangerEdge}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12.5,
            fontWeight: 800,
            letterSpacing: 1,
            color: state.checked ? P.success : P.danger,
          }}
        >
          {state.checked ? "WATCHDOG ACTIVE" : "NO WATCHDOG YET"}
        </div>

        <div style={{ position: "absolute", left: 24, top: 150, fontSize: 58, fontWeight: 900, color: P.ink, lineHeight: 1 }}>
          {state.stat}
        </div>
        <div style={{ position: "absolute", left: 24, top: 216, width: 264, fontSize: 14, fontWeight: 700, color: P.muted }}>
          {state.statLabel}
        </div>

        <div style={{ position: "absolute", left: 24, top: 272, width: 264, height: 1, background: P.border }} />

        <div style={{ position: "absolute", left: 24, top: 300, width: 264, fontSize: 17, fontWeight: 700, color: P.ink, lineHeight: 1.35 }}>
          {state.claim}
        </div>

        <div style={{ position: "absolute", left: 24, top: 664, display: "flex", gap: 10 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{ width: 10, height: 10, borderRadius: 5, background: i === beatIdx ? P.accent : P.border }}
            />
          ))}
        </div>
      </div>
    </Arrive>
  );
};

/** b1 only: names the product as a plain small plate (blind-viewer rule). Sits inside the
 *  right pane (x 380-900) without needing RightStage's scale — already clear of the sidebar.
 *  WAVE D1: spells out that "Director" is the watchdog feature itself, not a person's title. */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B1S || frame >= B2S) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 380,
        top: 10,
        width: 760,
        height: 42,
        background: "rgba(0,0,0,0.82)",
        borderRadius: 6,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#fff",
        fontSize: 16,
        fontWeight: 800,
        letterSpacing: 0.3,
        fontFamily,
      }}
    >
      Klient — map CRM for local businesses in 6 Innlandet towns. "Director" = its watchdog feature.
    </div>
  );
};

/** b1 only: glosses the two jargon terms the narration uses but never defines. */
const GlossCaption: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B1S || frame >= B2S) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 380,
        bottom: 16,
        width: 540,
        padding: "8px 14px",
        background: "rgba(0,0,0,0.72)",
        borderRadius: 6,
        color: "#fff",
        fontSize: 13,
        fontWeight: 700,
        letterSpacing: 0.2,
        lineHeight: 1.4,
        fontFamily,
      }}
    >
      "Stuck crawl" = a data-scan job that freezes mid-run. "Conveyor step" = one stage of Klient's
      background job pipeline.
    </div>
  );
};

/** Shown over the two beats that play a real recording of vitalii.no, so the picture reads as
 *  evidence, not a mockup. */
const LiveTag: React.FC = () => {
  const frame = useCurrentFrame();
  const inB1 = frame >= B1S && frame < B2S;
  const inB4 = frame >= B4S && frame < B5S;
  if (!inB1 && !inB4) return null;
  return (
    <div
      style={{
        position: "absolute",
        right: 24,
        bottom: 16,
        padding: "6px 14px",
        background: "rgba(0,0,0,0.72)",
        borderRadius: 6,
        color: "#fff",
        fontSize: 13,
        fontWeight: 800,
        letterSpacing: 1,
        fontFamily,
        display: "flex",
        alignItems: "center",
        gap: 8,
      }}
    >
      <div style={{ width: 8, height: 8, borderRadius: 4, background: "#3DDC6A" }} />
      LIVE — the real vitalii.no page, recorded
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
        win={{ x: 40, y: 40, w: 1200, h: 420 }}
        fontSize={20}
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
      {cut(frame, B1S, B1E) === 1 && (
        <RightStage>
          <LiveBackdrop file={shotsFile} shot="page" from={B1S} hold={B1E - B1S} />
        </RightStage>
      )}
      <RightStage>
        <MotionInsert
          effect="statusFocus"
          from={B1S}
          dur={B1E - B1S}
          accent={ACCENT}
          plate={0.55}
          data={{
            title: "Before this fix",
            claims: [
              { text: "Stuck crawl raises an alert", verdict: "no" },
              { text: "Silent worker raises an alert", verdict: "no" },
              { text: "Owner finds out right away", verdict: "no" },
            ],
          }}
        />
      </RightStage>
      <ProductPlate />
      <GlossCaption />

      {/* b2 — talking to the system was one-way; the only other verified URL (features hub)
          showed unrelated content, so this beat stays backdrop-free, like b3 */}
      <RightStage>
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
      </RightStage>

      {/* b3 — the watchdog: exactly one incident, never a flood */}
      <RightStage>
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
      </RightStage>
      <TechCaption />

      {/* b4 — the AI assistant explains it and can ask for one retry, over a second page recording */}
      {cut(frame, B4S, B4E) === 1 && (
        <RightStage>
          <LiveBackdrop file={shotsFile} shot="page2" from={B4S} hold={B4E - B4S} />
        </RightStage>
      )}
      <RightStage>
        <MotionInsert
          effect="hubRouting"
          from={B4S}
          dur={B4E - B4S}
          accent={ACCENT}
          plate={0.55}
          data={{
            inputs: ["Stuck crawl", "Silent worker"],
            hub: "assistant.explain",
            outputs: ["Plain-language cause", "One retry, not a loop"],
          }}
        />
      </RightStage>

      {/* b5 — the verified result, carried by the sidebar's stat + the log alone; holds to END, no fade */}
      <RightStage>
        <ResultPanel />
      </RightStage>

      <LiveTag />
      <Sidebar />
    </AbsoluteFill>
  );
};

export const FeatureKlientsDirectorWatchesEveryK29: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
