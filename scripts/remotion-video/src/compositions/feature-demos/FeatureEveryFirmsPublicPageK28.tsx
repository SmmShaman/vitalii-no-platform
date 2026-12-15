// FeatureEveryFirmsPublicPageK28 — feature k28 — 1280x720, 912 frames @ 30fps, VOICE-SYNCED.
// archetype 5 ledger, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// A persistent right-column ledger (archetype 5) names the product once in its header and
// lists the firm page's real line items — desktop template, phone-first template, rollback
// flag, default rollout — each flipping pending -> active -> done as its own beat lands,
// with a running "TEMPLATES LIVE" total that flips 1 -> 2 the moment the second template
// goes live. One catalog effect per voice beat behind it, chosen by what changes on screen;
// cuts not fades; the last beat holds at full brightness, no fade.
//
// Only two verified public URLs tonight: the feature's own page and the features hub.
// Commits (3832848, 90d9aef, ccc66af) have no verified public repo URL tonight, so the new
// template is drawn as a mechanism (copyCorrection + handoffExplain), not a live diff.
//
// Beat -> effect (data only from the feature row, no invented numbers):
// b1  15-191   "Every client's page had one look, built before most visitors opened it
//              one-thumbed on a phone." keywordCaption over the feature's own page (backdrop).
// b2  200-368  "And there was no safe way to try a new design without rebuilding the page
//              clients already used." statusFocus over the features hub (backdrop) — a
//              different verified URL so the picture doesn't repeat b1's page.
// b3  377-527  "So I built a second template in JavaScript that runs side by side with the
//              original." copyCorrection, no backdrop — this is invisible plumbing. The one
//              tech name in the whole clip, glossed in the same breath.
// b4  536-676  "The old page stayed live the whole time, kept just one flag away."
//              handoffExplain over a second recording of the feature's own page (backdrop).
// b5  685-912  "Now every firm, old and new, gets it by default — the old page just a flag
//              away." No catalog effect and no page/hub shot — the ledger's total row lands
//              on the real number and a LogWindow (no runtime log kept on the VPS for this
//              product, so the lines are built from the feature's own parts) carries the
//              result; holds to END at full brightness.
//
// Persistent element: the ledger (archetype 5), b1 through b5, always on top, right column.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, cut } from "./motion-primitives";
import { punchScale } from "../../components/effects/motion/grammar";
import { LogWindow, type LogLine } from "./live-primitives";
import shotsFile from "./shots/k28.json";

const B1S = 15;
const B1E = 191;
const B2S = 200;
const B2E = 368;
const B3S = 377;
const B3E = 527;
const B4S = 536;
const B4E = 676;
const B5S = 685;
const END = 912;

// mint's own accent (#0B7A5A) is too dark on the near-black MotionInsert plate.
const ACCENT = "#3DDC97";
const STAGE = "#0E2A20";

type RowState = "pending" | "active" | "done";

const LedgerRow: React.FC<{ y: number; label: string; value: string; state: RowState; punch: number }> = ({
  y,
  label,
  value,
  state,
  punch,
}) => {
  const P = usePalette();
  const color = state === "done" ? P.success : state === "active" ? P.accent : P.muted;
  return (
    <div
      style={{
        position: "absolute",
        left: 22,
        top: y,
        width: 256,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "baseline",
        borderBottom: `1px dashed ${P.border}`,
        paddingBottom: 6,
      }}
    >
      <div style={{ fontSize: 14, fontWeight: 700, color: P.ink }}>{label}</div>
      <div style={{ fontSize: 17, fontWeight: 800, color, transform: `scale(${punch})`, transformOrigin: "right center" }}>
        {value}
      </div>
    </div>
  );
};

/** The ledger: archetype 5, persistent for the whole clip, always on top, right column. */
const Ledger: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1S) return null;

  const phoneState: RowState = frame < B3S ? "pending" : frame < B4S ? "active" : "done";
  const flagState: RowState = frame < B4S ? "pending" : "done";
  const defaultState: RowState = frame < B5S ? "pending" : "done";
  const total = frame < B3S ? "1" : "2";

  const punchAt = (at: number) => punchScale(sec(frame, at, fps), 0);

  const X = 956;
  const Y = 60;
  const W = 300;
  const H = 600;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: X,
          top: Y,
          width: W,
          height: H,
          background: "rgba(255,255,255,0.97)",
          border: `2px solid ${P.border}`,
          borderRadius: 10,
          boxShadow: "10px 10px 0 rgba(0,0,0,0.3)",
          padding: "24px 22px",
          boxSizing: "border-box",
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.8, color: P.accent }}>PUBLIC PAGE</div>
        <div style={{ fontSize: 15, fontWeight: 700, color: P.ink, marginTop: 6, lineHeight: 1.3 }}>
          Klient — map-based CRM for local businesses in six Innlandet towns
        </div>

        <div style={{ position: "absolute", left: 20, top: 118, width: 260, borderTop: `2px solid ${P.border}` }} />

        <LedgerRow y={140} label="Desktop template" value="LIVE" state="done" punch={1} />
        <LedgerRow y={204} label="Phone-first template" value={phoneState === "pending" ? "—" : phoneState === "active" ? "…" : "LIVE"} state={phoneState} punch={punchAt(B3S)} />
        <LedgerRow y={268} label="Rollback flag" value={flagState === "done" ? "ON" : "OFF"} state={flagState} punch={punchAt(B4S)} />
        <LedgerRow y={332} label="Default for all firms" value={defaultState === "done" ? "100%" : "0%"} state={defaultState} punch={punchAt(B5S)} />

        <div style={{ position: "absolute", left: 20, top: 400, width: 260, borderTop: `2px solid ${P.border}` }} />

        <div style={{ position: "absolute", left: 20, top: 422, width: 260, display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.2, color: P.ink }}>TEMPLATES LIVE</div>
          <div
            style={{
              fontSize: 48,
              fontWeight: 800,
              color: total === "2" ? P.success : P.muted,
              transform: `scale(${punchAt(B3S)})`,
              transformOrigin: "right center",
            }}
          >
            {total}
          </div>
        </div>
      </div>
    </div>
  );
};

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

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
      Built in JavaScript — runs beside the old one
    </div>
  );
};

/** Built from the feature's own parts — no runtime log kept on the VPS for this product. */
const RESULT_LOG: LogLine[] = [
  { t: "01", text: "template.old: desktop-only, one look for every visitor", tone: "muted" },
  { t: "02", text: "template.new: phone-first, built in JavaScript", tone: "accent" },
  { t: "03", text: "render.ab: both templates run side by side", tone: "accent" },
  { t: "04", text: "flag.rollback: old page stays live, one flag away", tone: "success" },
  { t: "05", text: "rollout.default: every firm, old and new, gets the new template", tone: "success" },
  { t: "06", text: "rollout.safety: switch back anytime, no rebuild", tone: "success" },
];

const StatTrio: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  const stats: [string, string][] = [
    ["2", "TEMPLATES"],
    ["1", "ROLLBACK FLAG"],
    ["100%", "FIRMS DEFAULT"],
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
              left: 40 + i * 300,
              top: 500,
              width: 280,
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
            <div style={{ fontSize: 48, fontWeight: 900, color: P.success }}>{n}</div>
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.5, color: P.muted, marginTop: 4, textAlign: "center" }}>
              {label}
            </div>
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
        lines={RESULT_LOG}
        title="klient — public page"
        from={B5S + 10}
        every={16}
        opacity={1}
        win={{ x: 40, y: 60, w: 880, h: 410 }}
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
      {/* b1 — one look for every visitor, before phones took over, over the feature's own page */}
      {cut(frame, B1S, B1E) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1S} hold={B1E - B1S} />}
      <MotionInsert
        effect="keywordCaption"
        from={B1S}
        dur={B1E - B1S}
        accent={ACCENT}
        plate={0.7}
        data={{
          line1: "One look for every visitor",
          line2: "built before phones took over",
          keywords: ["One look"],
        }}
      />

      {/* b2 — no safe way to try a new design, over the features hub */}
      {cut(frame, B2S, B2E) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2S} hold={B2E - B2S} />}
      <MotionInsert
        effect="statusFocus"
        from={B2S}
        dur={B2E - B2S}
        accent={ACCENT}
        plate={0.7}
        data={{
          title: "Before this fix",
          claims: [
            { text: "Can't try a new design safely", verdict: "no" },
            { text: "Can't keep the live page untouched", verdict: "no" },
          ],
        }}
      />

      {/* b3 — the second template, built in JavaScript, running side by side */}
      <MotionInsert
        effect="copyCorrection"
        from={B3S}
        dur={B3E - B3S}
        accent={ACCENT}
        data={{
          wrong: "One template — rebuild it to change it",
          right: "Two templates, running side by side",
          label: "NOW",
        }}
      />
      <TechCaption />

      {/* b4 — the old page stayed live, one flag away, over a second page recording */}
      {cut(frame, B4S, B4E) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B4S} hold={B4E - B4S} />}
      <MotionInsert
        effect="handoffExplain"
        from={B4S}
        dur={B4E - B4S}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "Switch everyone at once",
          to: "One rollback flag",
          fromLabel: "RISKY",
          toLabel: "SAFE",
          points: ["Old page stays live", "Flip back anytime", "No rebuild needed"],
        }}
      />

      {/* b5 — the verified result, carried by the ledger's total row + the log alone; holds to END, no fade */}
      <ResultPanel />

      <Ledger />
    </AbsoluteFill>
  );
};

export const FeatureEveryFirmsPublicPageK28: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
