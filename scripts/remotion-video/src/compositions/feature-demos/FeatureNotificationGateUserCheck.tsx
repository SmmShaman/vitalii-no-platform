// FeatureNotificationGateUserCheck — feature j56 — 1280x720, 979 frames @ 30fps, VOICE-SYNCED.
// archetype 5 (ledger), mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
// RE-SHOOT (narration and shots/j56.json kept exactly as approved; only the picture changes —
// the previous cut used archetype 7 hero-number / mood mint, which did not match the brief).
//
// Verified public pages: the feature's own page and the features hub (shots/j56.json, 3
// recordings: page, hub, page2 — all reused unchanged). No commit messages were given for
// this re-shoot, so b4 stays drawn (handoffExplain, real field names application.user_id /
// manual_review, no diff shown) — consistent with the existing motion plan.
//
// Persistent element (archetype 5, ledger): a receipt-style column on the right edge that
// never stops growing — one new line item lands per beat and every earlier one stays lit,
// so the card is a running tally by the time it reaches the final row, the number the
// script ends on (40).
//
// Beat → effect (data only from shots/j56.motion.json, kept unchanged):
// b1 15-178   "Weak job matches used to trigger a Telegram alert just as loud as a perfect fit."
//             cornerTags over the feature's own page (backdrop "page"). Ledger row 1.
// b2 178-395  "And once two people shared the same system, nothing stopped an assistant from
//             touching someone else's application by mistake."
//             statusFocus over the features hub (backdrop "hub"). Ledger row 2.
// b3 395-589  "Now everyone sets their own alert threshold — weak matches land in one evening
//             summary line instead."
//             pipelineFlow over the feature's page, scrolled lower (backdrop "page2"). Ledger row 3.
// b4 589-774  "And before acting on any application, the system checks whose it is, and stops
//             on a mismatch."
//             handoffExplain, drawn: application.user_id checked before acting, flags
//             manual_review on a mismatch (no commit given). Ledger row 4.
// b5 774-979  "That threshold defaults to forty, tunable per person instead of fixed for
//             everyone."
//             ratioBars, drawn, holds to the end. Ledger row 5 — the final number, 40.

import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import shotsFile from "./shots/j56.json";

const B1 = 15;
const B2 = 178;
const B3 = 395;
const B4 = 589;
const B5 = 774;
const END = 979;

/** Lighter than the mood's base accent (#2563EB), readable on the dark effect plate. */
const ACCENT = "#6FA8FF";
/** Solid colour under the dark plate for beats with no backdrop (b4/b5). */
const PANEL = "#101624";

const CARD_X = 858;
const CARD_Y = 30;
const CARD_W = 392;
const CARD_H = 664;

type Row = { at: number; label: string; value: string; tone: "danger" | "success" | "accent" };

const ROWS: Row[] = [
  { at: B1 + 6, label: "Match volume", value: "Same for all", tone: "danger" },
  { at: B2 + 6, label: "Shared inbox", value: "Unsafe", tone: "danger" },
  { at: B3 + 6, label: "Alert routing", value: "1 / evening", tone: "success" },
  { at: B4 + 6, label: "Ownership check", value: "Enforced", tone: "success" },
  { at: B5 + 6, label: "Alert threshold", value: "40", tone: "accent" },
];

/** The ledger card (archetype 5) — persistent from B1, rows accumulate, never removed. */
const Ledger: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;
  const rowH = (CARD_H - 96) / ROWS.length;

  return (
    <div style={{ position: "absolute", left: CARD_X, top: CARD_Y, width: CARD_W, height: CARD_H, fontFamily }}>
      <Arrive at={B1 + 2} kind="wipe" box={{ x: CARD_X, y: CARD_Y, w: CARD_W, h: CARD_H }} dur={0.4}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: CARD_W,
            height: CARD_H,
            background: P.card,
            borderRadius: 6,
            border: `1px solid ${P.border}`,
            boxShadow: "8px 8px 0 rgba(0,0,0,0.45)",
          }}
        />
      </Arrive>

      <Arrive at={B1 + 2} kind="wipe" box={{ x: CARD_X, y: CARD_Y, w: CARD_W, h: 70 }} dur={0.4}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            width: CARD_W,
            height: 70,
            display: "flex",
            alignItems: "center",
            padding: "0 22px",
            borderBottom: `2px solid ${P.border}`,
          }}
        >
          <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 1.2, color: P.muted }}>ALERT LEDGER</div>
        </div>
      </Arrive>

      {ROWS.map((row, i) => {
        if (frame < row.at) return null;
        const y = 86 + i * rowH;
        const isFinal = row.tone === "accent";
        const color = row.tone === "danger" ? P.danger : row.tone === "success" ? P.success : P.accent;
        return (
          <Arrive key={row.label} at={row.at} kind="rise" box={{ x: CARD_X, y: CARD_Y + y, w: CARD_W, h: rowH }}>
            <div
              style={{
                position: "absolute",
                left: 22,
                top: y,
                width: CARD_W - 44,
                height: rowH - 16,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                padding: isFinal ? "8px 16px" : "0",
                background: isFinal ? P.accentBg : "transparent",
                border: isFinal ? `2px solid ${P.accentEdge}` : "none",
                borderRadius: isFinal ? 6 : 0,
                boxSizing: "border-box",
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 600, color: P.muted }}>{row.label}</div>
              <div style={{ fontSize: isFinal ? 30 : 20, fontWeight: 800, color, marginTop: 4 }}>{row.value}</div>
            </div>
          </Arrive>
        );
      })}
    </div>
  );
};

/**
 * b4/b5 (handoffExplain, ratioBars) draw their content as a band vertically centered on
 * the stage, leaving the top and bottom margins outside the Ledger column empty (Wave C
 * contact sheet: b4 20/48, b5 23/48 touched cells). This restates each beat's own already-
 * given facts into those margins — no new information, archetype/beats/palette untouched.
 */
const FillBand: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();

  const band = (at: number, y: number, kicker: string, line: string) => (
    <Arrive key={`${at}-${y}`} at={at} kind="wipe" box={{ x: 40, y, w: 778, h: 104 }} dur={0.4}>
      <div
        style={{
          position: "absolute",
          left: 40,
          top: y,
          width: 778,
          height: 104,
          background: P.card,
          borderRadius: 6,
          border: `1px solid ${P.border}`,
          boxShadow: "6px 6px 0 rgba(0,0,0,0.4)",
          padding: "16px 26px",
          boxSizing: "border-box",
          fontFamily,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 800, letterSpacing: 1.2, color: P.muted }}>{kicker}</div>
        <div style={{ fontSize: 24, fontWeight: 700, color: P.ink, marginTop: 8 }}>{line}</div>
      </div>
    </Arrive>
  );

  if (cut(frame, B4, B5) === 1) {
    return (
      <>
        {band(B4 + 4, 30, "OWNERSHIP CHECK", "application.user_id checked before any action is taken")}
        {band(B4 + 4, 566, "ON MISMATCH", "Flags manual_review instead of acting")}
      </>
    );
  }
  if (cut(frame, B5, END) === 1) {
    return (
      <>
        {band(B5 + 4, 30, "ALERT THRESHOLD", "Tunable per person, not fixed for everyone")}
        {band(B5 + 4, 566, "DEFAULT VS POWER USER", "40 score by default, up to 75 for power users")}
      </>
    );
  }
  return null;
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${P.bgTop}, ${P.bgBottom})` }}>
      {/* b1 — alerts land the same regardless of match quality, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Every match sounds the same",
          tags: ["Weak match", "Strong match", "Same alert"],
        }}
      />

      {/* b2 — a shared inbox risks touching someone else's application, over the hub */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="statusFocus"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          title: "One shared inbox",
          claims: [
            { text: "Applications kept separate by owner", verdict: "no" },
            { text: "Mistaken touches possible", verdict: "yes" },
          ],
        }}
      />

      {/* b3 — weak matches now route to an evening summary, over the page scrolled lower */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Weak match found", "Checked against threshold", "Routed to evening summary"],
          result: "No immediate alert",
        }}
      />

      {/* b4 — ownership check before acting, drawn (no public commit for this sentence) */}
      <MotionInsert
        effect="handoffExplain"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        base={PANEL}
        data={{
          from: "Any assistant could act",
          to: "application.user_id checked first",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["Checks application.user_id against the operator", "Flags manual_review on a mismatch"],
        }}
      />

      {/* b5 — the default threshold, the number the script ends on, holds to the end */}
      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        base={PANEL}
        data={{
          title: "Alert threshold",
          a: { label: "Default", value: 40 },
          b: { label: "Power user", value: 75 },
          unit: "score",
          caption: "Tunable per person",
        }}
      />

      <Ledger />
      <FillBand />
    </AbsoluteFill>
  );
};

export const FeatureNotificationGateUserCheck: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
