// FeatureKlientsFirmCardShrinksK30 — feature k30 — 1280x720, 935 frames @ 30fps, VOICE-SYNCED.
// archetype 6 sidebar narrative, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// A persistent left-column sidebar (archetype 6) names the product once in its header and
// tracks the firm card's four real parts — top controls, phone layout, the failed-frame
// guard, panel width — each flipping pending -> active -> done as its own beat lands. One
// catalog effect per voice beat behind it, chosen by what changes on screen; cuts not
// fades; the last beat holds at full brightness, no fade.
//
// Only two verified public URLs tonight: the feature's own page and the features hub.
// Commits (3832848, 90d9aef, ccc66af) have no verified public repo URL tonight, so they are
// not shown as live diffs — the rebuild is drawn as a handoff instead, data from the
// feature's own text only.
//
// Beat -> effect (data only from the feature row, no invented numbers):
// b1  15-179   "My firm screen made me scroll past five rows of buttons before I even saw
//              the firm's data." keywordCaption over the feature's own page (backdrop).
// b2  188-309  "On a phone it just got cramped — no separate touch design."
//              cornerTags over the features hub (backdrop) — same cramped idea, different
//              verified URL so the picture doesn't repeat b1's page.
// b3  318-470  "Worse, a photo that failed a critical check could still slip through to a
//              client letter." statusFocus, drawn — no backdrop, this is invisible plumbing.
// b4  479-709  "I rebuilt it in JavaScript: everything now lives in one fixed side panel,
//              and a failed frame gets blocked automatically." handoffExplain over a second
//              recording of the feature's own page (backdrop) — the one tech name in the
//              whole clip, glossed in the same breath.
// b5  718-935  "Now I run the whole firm card from one 148-pixel panel that never scrolls
//              away." No catalog effect and no page/hub shot — the sidebar's panel-width
//              row lands on the real number and a LogWindow (no runtime log kept on the VPS
//              for this product, so the lines are built from the feature's own parts)
//              carries the result; holds to END at full brightness.
//
// Persistent element: the sidebar (archetype 6), b1 through b5, always on top.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, cut } from "./motion-primitives";
import { punchScale } from "../../components/effects/motion/grammar";
import { LogWindow, type LogLine } from "./live-primitives";
import shotsFile from "./shots/k30.json";

const B1S = 15;
const B1E = 179;
const B2S = 188;
const B2E = 309;
const B3S = 318;
const B3E = 470;
const B4S = 479;
const B4E = 709;
const B5S = 718;
const END = 935;

const ACCENT = "#B4531F";
const STAGE = "#0B1220";
const SIDEBAR = { x: 24, y: 72, w: 300, h: 560 };
/** Free rectangle beside the panel: everything else is laid out inside it. */
const STAGE_AREA = { x: 340, y: 0, w: 940, h: 650 };

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

type RowState = "pending" | "active" | "done";

const SidebarRow: React.FC<{ y: number; label: string; value: string; state: RowState; punch: number }> = ({
  y,
  label,
  value,
  state,
  punch,
}) => {
  const P = usePalette();
  const color = state === "done" ? P.success : state === "active" ? P.accent : P.muted;
  const text = state === "pending" ? "—" : state === "active" ? "…" : value;
  return (
    <div style={{ position: "absolute", left: 20, top: y, width: 260 }}>
      <div style={{ fontSize: 14, fontWeight: 700, color: P.ink }}>{label}</div>
      <div
        style={{
          fontSize: 17,
          fontWeight: 800,
          letterSpacing: 0.4,
          color,
          marginTop: 4,
          transform: `scale(${punch})`,
          transformOrigin: "left center",
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** The sidebar: archetype 6, persistent for the whole clip, always on top, left column. */
const Sidebar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1S) return null;

  const topControlsState: RowState = frame < B4S ? "active" : "done";
  const phoneLayoutState: RowState = frame < B2S ? "pending" : frame < B4S ? "active" : "done";
  const guardState: RowState = frame < B3S ? "pending" : frame < B4S ? "active" : "done";
  const panelWidthState: RowState = frame < B5S ? "pending" : "done";

  const punchAt = (at: number) => punchScale(sec(frame, at, fps), 0);

  const { x: X, y: Y, w: W, h: H } = SIDEBAR;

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
        <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.8, color: P.accent }}>FIRM CARD</div>
        <div style={{ fontSize: 15, fontWeight: 700, color: P.ink, marginTop: 6, lineHeight: 1.3 }}>
          Klient — map-based CRM for local businesses in six Innlandet towns
        </div>

        <div style={{ position: "absolute", left: 20, top: 118, width: 260, borderTop: `2px solid ${P.border}` }} />

        <SidebarRow y={140} label="Top controls" value="ONE PANEL" state={topControlsState} punch={punchAt(B4S)} />
        <SidebarRow y={204} label="Phone layout" value="SEPARATE FLOW" state={phoneLayoutState} punch={punchAt(B4S)} />
        <SidebarRow y={268} label="Failed-frame guard" value="BLOCKS LETTER" state={guardState} punch={punchAt(B4S)} />

        <div style={{ position: "absolute", left: 20, top: 344, width: 260, borderTop: `2px solid ${P.border}` }} />

        <div style={{ position: "absolute", left: 20, top: 366, width: 260 }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.2, color: P.ink }}>PANEL WIDTH</div>
          <div
            style={{
              fontSize: 48,
              fontWeight: 800,
              color: panelWidthState === "done" ? P.success : P.muted,
              marginTop: 8,
              transform: `scale(${punchAt(B5S)})`,
              transformOrigin: "left center",
            }}
          >
            {panelWidthState === "done" ? "148 PX" : "— PX"}
          </div>
        </div>
      </div>
    </div>
  );
};

type Caption = { from: number; text: string };
const CAPTIONS: Caption[] = [
  { from: B1S, text: "THE PROBLEM — five rows of buttons before the data" },
  { from: B2S, text: "WORSE ON MOBILE — no dedicated touch layout" },
  { from: B3S, text: "THE RISK — a failed photo could still reach the letter" },
  { from: B4S, text: "THE FIX — one side panel, an automatic guard" },
  { from: B5S, text: "THE RESULT — 148px panel, always visible" },
];

/** A running caption bar across the bottom, changing every beat — fills the frame's floor. */
const BeatCaption: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1S) return null;
  let current = CAPTIONS[0];
  for (const c of CAPTIONS) if (frame >= c.from) current = c;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 656,
        width: 1280,
        height: 48,
        display: "flex",
        alignItems: "center",
        paddingLeft: 340,
        background: "rgba(10,10,10,0.55)",
        fontFamily,
      }}
    >
      <span style={{ fontSize: 18, fontWeight: 700, color: P.card, letterSpacing: 0.4 }}>{current.text}</span>
    </div>
  );
};

/** Built from the feature's own parts — no runtime log kept on the VPS for this product. */
const RESULT_LOG: LogLine[] = [
  { t: "01", text: "firm_card.panel_width: fixed at 148px (left)", tone: "muted" },
  { t: "02", text: "sections, conveyor groups, director chat: unified", tone: "accent" },
  { t: "03", text: "mobile_layout: counters top, nav bottom", tone: "accent" },
  { t: "04", text: "guard.critical_fail: blocks approval", tone: "success" },
  { t: "05", text: "guard.critical_fail: blocks the client letter", tone: "success" },
  { t: "06", text: "new_package: waits for approval before going live", tone: "success" },
];

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — five rows of buttons, before the firm's own data, over the feature's own page */}
      {cut(frame, B1S, B1E) === 1 && <LiveBackdrop area={STAGE_AREA} file={shotsFile} shot="page" from={B1S} hold={B1E - B1S} />}
      <MotionInsert area={STAGE_AREA}
        effect="keywordCaption"
        from={B1S}
        dur={B1E - B1S}
        accent={ACCENT}
        plate={0.7}
        data={{
          line1: "Five rows of buttons",
          line2: "before I even saw the firm's own data",
          keywords: ["Five rows of buttons"],
        }}
      />

      {/* b2 — cramped on a phone, no separate touch design, over the features hub */}
      {cut(frame, B2S, B2E) === 1 && <LiveBackdrop area={STAGE_AREA} file={shotsFile} shot="hub" from={B2S} hold={B2E - B2S} />}
      <MotionInsert area={STAGE_AREA}
        effect="cornerTags"
        from={B2S}
        dur={B2E - B2S}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Same layout, now cramped on a phone",
          tags: ["No separate touch layout", "Buttons squeeze together", "Same five rows, smaller screen"],
        }}
      />

      {/* b3 — the risk: a critically failed frame could still reach a client letter */}
      <MotionInsert area={STAGE_AREA}
        effect="statusFocus"
        from={B3S}
        dur={B3E - B3S}
        accent={ACCENT}
        data={{
          title: "Before this fix",
          claims: [
            { text: "Critically failed frame blocks approval", verdict: "no" },
            { text: "Critically failed frame reaches the letter", verdict: "yes" },
          ],
        }}
      />

      {/* b4 — rebuilt in JavaScript: one side panel, a guard that blocks the failed frame */}
      {cut(frame, B4S, B4E) === 1 && <LiveBackdrop area={STAGE_AREA} file={shotsFile} shot="page2" from={B4S} hold={B4E - B4S} />}
      <MotionInsert area={STAGE_AREA}
        effect="handoffExplain"
        from={B4S}
        dur={B4E - B4S}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "Five rows of top controls",
          to: "One fixed side panel",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: [
            "Rebuilt in JavaScript — the site's own code",
            "Sections, conveyor groups, director chat in one place",
            "Guard blocks a critically failed frame",
          ],
        }}
      />

      {/* b5 — the verified result, carried by the sidebar's panel-width row + the log alone; holds to END, no fade */}
      {frame >= B5S && (
        <LogWindow
          lines={RESULT_LOG}
          title="firm-card"
          from={B5S + 8}
          every={16}
          opacity={1}
          win={{ x: 350, y: 150, w: 860, h: 450 }}
          fontSize={22}
        />
      )}

      <Sidebar />
      <BeatCaption />
    </AbsoluteFill>
  );
};

export const FeatureKlientsFirmCardShrinksK30: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
