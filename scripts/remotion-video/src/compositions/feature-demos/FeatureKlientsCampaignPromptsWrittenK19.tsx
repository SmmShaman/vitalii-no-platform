// FeatureKlientsCampaignPromptsWrittenK19 — feature k19 — 1280x720, 905 frames @ 30fps, VOICE-SYNCED.
// archetype 5 ledger, mood violet. Motion direction (feature-motion skill, 2026-10-07).
//
// Ledger lower third: a receipt-style ticket in the y>=606 band carries two
// review-risk line items that post in red as the setup is described, then
// both strike through and rewrite in green once the two-AI split lands — and
// a TOTAL row underneath does the archetype's own move literally: the open
// risk is struck through and the ledger is rewritten in green (feature-motion
// skill convention; same band geometry as p75/d10's lower third, y=606, h=92).
//
// Only two URLs were verified tonight — the feature's own page and the
// features hub — so b1, b2 and b4 each carry one live recording (b4 reuses
// the feature page at a different scroll position, named "page2" in
// shots/k19.json, the same convention d10 used); b3 and b5 are drawn, the
// way p77/d13's non-recorded beats already do it in this codebase. Gate 2:
// neither the feature page nor the hub appears in b5.
//
// Beat -> picture (data only from the feature row and the mechanism the
// beats themselves describe — one AI writing the prompt, a different AI
// reviewing it blind, a worker re-checking every 3 minutes, a per-firm
// token/credit ledger):
// b1 15-186   "One AI writing an ad and also approving it can mean nobody
//             catches its own mistakes." titleTakeover over a dimmed
//             LiveBackdrop of the feature's own page — names the risk in one
//             line (ProductPlate names "Klient" from this beat onward).
//             First red ledger line ("Self-approval, no second check") posts.
// b2 186-353  "So Klient splits the job: one AI writes the prompt for image
//             generation." pipelineFlow over the features hub — the writing
//             AI's own steps, stage by stage, ending in a drafted image.
// b3 353-512  "A different AI reviews the result, blind, against the same
//             house rules." statusFocus, drawn (no backdrop) — three of the
//             feature's own fixed house rules, each checked. Second red
//             ledger line ("Flagged fix — unresolved") posts; TOTAL posts
//             "TOTAL: open-ended".
// b4 512-639  "A fix only ships once it passes those identical checks
//             again." handoffExplain over a second feature-page recording
//             (page2) — the re-check mechanism, including the real 3-minute
//             worker cadence. Both ledger rows strike through and rewrite
//             green; the TOTAL strikes through right after and rewrites
//             "TOTAL: always capped".
// b5 639-905  "Now every campaign is double-checked, and each firm's spend
//             is capped at 3,000,000 tokens and 150 image credits." drawn
//             only — a cornerTags close naming the two real numbers from the
//             feature's own usage ledger. Neither the page nor the hub is
//             shown here (Gate 2). Holds bright to frame 904, no fade.
//
// Persistent element: the ledger lower third (archetype 5), b1 through b5,
// y>=606. ProductPlate names "Klient" from b1 onward.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k19.json";

const B1 = 15;
const B2 = 186;
const B3 = 353;
const B4 = 512;
const B5 = 639;
const END = 905;

/** Accent tuned for the dark stage — violet's own #5B37D4 reads a little dim
 * on a dark plate (same fix as p75/d10/d13's sand/slate). */
const ACCENT = "#A78BFA";
const STAGE = "#0B1420";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// Ledger geometry — same band as the lower-third references (y>=606).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const PLATE_BOX = { x: 40, y: 28, w: 420, h: 38 };

type RowState = "hidden" | "red" | "striking" | "resolved";

const rowState = (frame: number, showAt: number, strikeAt: number, strikeDur: number): RowState => {
  if (frame < showAt) return "hidden";
  if (frame < strikeAt) return "red";
  if (frame < strikeAt + strikeDur) return "striking";
  return "resolved";
};

const ROW_STRIKE_DUR = 28;
const TOTAL_STRIKE_DUR = 28;
const ROW1_SHOW = B1 + 20;
const ROW2_SHOW = B3 + 20;
const ROW_STRIKE_AT = B4;
const TOTAL_SHOW = B3 + 40;
const TOTAL_STRIKE_AT = B4 + 40;

/** Persistent archetype 5 (ledger): one self-approval risk and one unresolved
 * flagged-fix risk post in red, then strike through and rewrite in green,
 * and a TOTAL row underneath does the same move once more — the archetype's
 * "line after line of risk adding up, then the same ledger rewritten with
 * the total struck through." */
const Ledger: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const row1 = rowState(frame, ROW1_SHOW, ROW_STRIKE_AT, ROW_STRIKE_DUR);
  const row2 = rowState(frame, ROW2_SHOW, ROW_STRIKE_AT, ROW_STRIKE_DUR);
  const total = rowState(frame, TOTAL_SHOW, TOTAL_STRIKE_AT, TOTAL_STRIKE_DUR);

  const strike1 = tween(sec(frame, ROW_STRIKE_AT, fps), 0, ROW_STRIKE_DUR / fps, ease.power3InOut);
  const strike2 = tween(sec(frame, ROW_STRIKE_AT, fps), 0, ROW_STRIKE_DUR / fps, ease.power3InOut);
  const strikeT = tween(sec(frame, TOTAL_STRIKE_AT, fps), 0, TOTAL_STRIKE_DUR / fps, ease.power3InOut);

  const row1Text = row1 === "resolved" ? "Two different AIs, never one vendor" : "Self-approval, no second check";
  const row2Text = row2 === "resolved" ? "Re-checked every 3 minutes" : "Flagged fix — unresolved";
  const row1Color = row1 === "resolved" ? P.success : P.danger;
  const row2Color = row2 === "resolved" ? P.success : P.danger;

  const totalText = total === "resolved" ? "TOTAL: always capped" : "TOTAL: open-ended";
  const totalColor = total === "resolved" ? P.success : P.danger;

  const allResolved = row1 === "resolved" && row2 === "resolved" && (total === "resolved" || total === "striking");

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
            border: `2px solid ${allResolved ? P.successEdge : P.border}`,
            borderRadius: 4,
            overflow: "hidden",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 16,
              top: 6,
              fontSize: 12,
              fontWeight: 800,
              letterSpacing: 1.6,
              color: P.muted,
              whiteSpace: "nowrap",
            }}
          >
            🧾 LEDGER
          </div>

          {row1 !== "hidden" && (
            <div
              style={{
                position: "absolute",
                left: 16,
                top: 26,
                fontSize: 13,
                fontWeight: 700,
                color: row1Color,
                whiteSpace: "nowrap",
              }}
            >
              {row1Text}
              {row1 === "striking" && (
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 7,
                    height: 2,
                    width: "100%",
                    background: P.ink,
                    transformOrigin: "left center",
                    transform: `scaleX(${strike1})`,
                  }}
                />
              )}
            </div>
          )}

          {row2 !== "hidden" && (
            <div
              style={{
                position: "absolute",
                left: 16,
                top: 46,
                fontSize: 13,
                fontWeight: 700,
                color: row2Color,
                whiteSpace: "nowrap",
              }}
            >
              {row2Text}
              {row2 === "striking" && (
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 7,
                    height: 2,
                    width: "100%",
                    background: P.ink,
                    transformOrigin: "left center",
                    transform: `scaleX(${strike2})`,
                  }}
                />
              )}
            </div>
          )}

          {total !== "hidden" && (
            <div
              style={{
                position: "absolute",
                left: 16,
                top: 68,
                fontSize: 15,
                fontWeight: 800,
                color: totalColor,
                whiteSpace: "nowrap",
              }}
            >
              {totalText}
              {total === "striking" && (
                <div
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 9,
                    height: 2,
                    width: "100%",
                    background: P.ink,
                    transformOrigin: "left center",
                    transform: `scaleX(${strikeT})`,
                  }}
                />
              )}
            </div>
          )}
        </div>
      </Arrive>
    </div>
  );
};

// b5's cornerTags leaves the two mid-height side bands empty (tags sit in the
// true corners, the statement card sits dead-center) — two callouts restate
// the same two numbers cornerTags already shows, just large enough to fill
// that dead space (host flagged b5 at 26/48, below the 31 line).
const SPEND_LEFT = { x: 120, y: 140, w: 340, h: 130 };
const SPEND_RIGHT = { x: 820, y: 140, w: 340, h: 130 };
const SpendCallouts: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B5 + 20) return null;
  const box = (b: typeof SPEND_LEFT, value: string, label: string) => (
    <div
      style={{
        position: "absolute",
        left: b.x,
        top: b.y,
        width: b.w,
        height: b.h,
        background: P.card,
        border: `2px solid ${ACCENT}`,
        borderRadius: 8,
        boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        fontFamily,
      }}
    >
      <div style={{ fontSize: 40, fontWeight: 800, color: ACCENT }}>{value}</div>
      <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: 1, color: P.ink, marginTop: 4 }}>{label}</div>
    </div>
  );
  return (
    <>
      <Arrive at={B5 + 20} kind="rise" box={SPEND_LEFT}>
        {box(SPEND_LEFT, "3,000,000", "TOKENS / FIRM")}
      </Arrive>
      <Arrive at={B5 + 32} kind="rise" box={SPEND_RIGHT}>
        {box(SPEND_RIGHT, "150", "IMAGE CREDITS / FIRM")}
      </Arrive>
    </>
  );
};

/** "Klient" product-name plate — persists from b1, names the product in one
 * plain line (same pill as d07/d08/d10). */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B1) return null;
  return (
    <Arrive at={B1} kind="wipe" box={PLATE_BOX} dur={0.4}>
      <div
        style={{
          position: "absolute",
          left: PLATE_BOX.x,
          top: PLATE_BOX.y,
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "8px 16px",
          borderRadius: 999,
          background: "rgba(11,20,32,0.82)",
          border: `1.5px solid ${ACCENT}`,
          color: "#EDE8FB",
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: 0.3,
          fontFamily,
        }}
      >
        <span style={{ color: ACCENT, fontWeight: 800 }}>Klient</span>
        <span style={{ opacity: 0.85 }}>— AI-generated ad campaigns</span>
      </div>
    </Arrive>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — one AI writes the ad and also approves it, nobody else checks */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} push={0.03} />}
      <MotionInsert
        effect="titleTakeover"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.78}
        data={{ title: "No one else checks it", kicker: "One AI writes the ad - and approves it too" }}
      />

      {/* b2 — Klient splits the job: the writing AI's own steps */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} push={0.03} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.76}
        data={{
          steps: ["Write detailed prompt", "Attach reference photos", "Follow fixed safety brief", "Add brand-font headline"],
          result: "Image drafted",
          system: "Campaign pipeline",
        }}
      />

      {/* b3 — a different AI reviews the result, blind, against house rules */}
      <MotionInsert
        effect="statusFocus"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.82}
        base={STAGE}
        data={{
          title: "Second AI checks, blind",
          claims: [
            { text: "No music or lyric references", verdict: "yes" },
            { text: "No text baked into the image", verdict: "yes" },
            { text: "Fixed safety line appended", verdict: "yes" },
          ],
        }}
      />

      {/* b4 — a flagged fix only ships once it passes the same checks again */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B4} hold={B5 - B4} push={0.03} />}
      <MotionInsert
        effect="handoffExplain"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.8}
        data={{
          from: "Flagged fix, not re-checked",
          to: "Fix passes the same checks again",
          points: ["Same house rules, same reviewer AI", "No shortcut for a flagged fix", "Worker re-checks every 3 minutes"],
          fromLabel: "FLAGGED",
          toLabel: "APPROVED",
        }}
      />

      {/* b5 — the result, drawn only; neither the page nor the hub appears here */}
      <MotionInsert
        effect="cornerTags"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.82}
        base={STAGE}
        data={{
          statement: "Spend is capped, per firm",
          tags: ["3,000,000 tokens", "150 image credits", "Logged automatically", "No open-ended spend"],
        }}
      />

      <ProductPlate />
      <Ledger />
      <SpendCallouts />
    </AbsoluteFill>
  );
};

export const FeatureKlientsCampaignPromptsWrittenK19: React.FC = () => (
  <PaletteProvider value={MOODS.violet}>
    <Inner />
  </PaletteProvider>
);
