// FeatureKlientsCampaignsSplitIntoK35 — feature k35 — 1280x720, 962 frames @ 30fps, VOICE-SYNCED.
// archetype 3 card-deck, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Of this feature's three commits, only eb1dc51 ("two kinds of campaigns, product
// and experience") says what a beat here says — it proves b3 and is shown as a
// small commit chip (hash + message, no fabricated diff lines) right in that beat.
// a120d8e (card rollback) and d9ea6b2 (round history) don't match any sentence, so
// they are not shown (feature-motion rule: only show a commit in the beat its
// message proves).
//
// Beat → effect (data only from the feature row; one commit qualifies, for b3):
// b1 15-202   "a cabin/boat firm sells an experience, not a product — judged like one"
//             keywordCaption over the feature's own page. Card-deck: one ambiguous
//             campaign card sits in the deck, no tag yet.
// b2 202-372  "a photo that didn't show one object got held back, even if it was right"
//             cornerTags over the features hub (itself a wall of cards). Card-deck:
//             the same card flips to a dashed red "held back anyway" state.
// b3 372-561  "now the strategist tags each campaign product or experience, in the
//             existing schema" — handoffExplain over the feature page, scrolled
//             further. Card-deck: the deck splits into a PRODUCT lane and a new
//             EXPERIENCE lane. The one commit that proves this sentence (eb1dc51)
//             shows as a small chip beside the split.
// b4 561-761  "an experience campaign builds photos from the guest's own experience,
//             skipping product checks entirely" — pipelineFlow on a dark plate (no
//             legitimate recording of this internal step exists). Card-deck: PRODUCT
//             lane confirms its checks stay required; EXPERIENCE lane flips amber,
//             its checks struck through.
// b5 761-962  drawn: both lanes resolve — each gets its own green RUBRIC badge — plus
//             a LogWindow showing the tag and the skip actually being applied. Holds
//             to the end at full brightness. No LiveBackdrop (gate 2: last beat never
//             plays the feature page or the hub).
//
// Persistent element: the card-deck strip (archetype 3), b1 through b5 — the one
// campaign card that starts ambiguous, splits into two lanes, and keeps changing
// state (never the same look for more than one beat).
// Product plate ("KLIENT") lands in b1 and stays, naming the product up front.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow } from "./live-primitives";
import { punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k35.json";

const B1 = 15;
const B2 = 202;
const B3 = 372;
const B4 = 561;
const B5 = 761;
const END = 962;

/** Accent tuned to read on the dark plate (mint's own #0B7A5A is too dark there). */
const ACCENT = "#34D399";
const STAGE = "#0D1F18";

// Card-deck strip (1280×720, below the effects' safe bottom at y≈587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const LABEL_W = 190;
const NODE_Y = LT.y + 14;
const NODE_H = 64;
const DIVIDER_X = LT.x + LABEL_W + 20;
const SLOT_X = DIVIDER_X + 30; // PRODUCT lane (same slot as the ambiguous card)
const SLOT_W = 200;
const EXP_X = SLOT_X + SLOT_W + 30; // EXPERIENCE lane, appears in b3
const EXP_W = 220;
const COMMIT_X = EXP_X + EXP_W + 25; // temporary evidence chip, b3 only
const COMMIT_W = 300;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const CardDeck: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const held = frame >= B2 + 10; // b2: the same card flips to "held back"
  const split = frame >= B3 + 20; // b3: the deck splits into two lanes
  const skip = frame >= B4 + 20; // b4: experience lane skips its checks
  const resolved = frame >= B5 + 30; // b5: both lanes get their rubric badge

  const commitVisible = cut(frame, B3, B4) === 1;
  const badgeScale = resolved ? punchScale(sec(frame, B5 + 30, fps), 0) : 0;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      {/* product plate — persists from b1 */}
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
        <div style={{ position: "absolute", left: LT.x + 22, top: LT.y + 16, width: LABEL_W - 32 }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.4, color: P.accent }}>KLIENT</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: P.ink, marginTop: 4, lineHeight: 1.2 }}>
            map CRM, six
            <br />
            Innlandet towns
          </div>
        </div>
        <div style={{ position: "absolute", left: DIVIDER_X, top: LT.y + 10, width: 2, height: LT.h - 20, background: P.border }} />
      </Arrive>

      {/* the campaign card — ambiguous, then held back, then the PRODUCT lane */}
      <Arrive at={B1 + 20} kind="rise" box={{ x: SLOT_X, y: NODE_Y, w: SLOT_W, h: NODE_H }}>
        <div
          style={{
            position: "absolute",
            left: SLOT_X,
            top: NODE_Y,
            width: SLOT_W,
            height: NODE_H,
            background: split ? (skip ? P.successBg : P.card) : held ? P.dangerBg : P.chipBg,
            border: `2px ${split ? "solid" : "dashed"} ${split ? (skip ? P.successEdge : P.accentEdge) : held ? P.dangerEdge : P.border}`,
            borderRadius: 4,
            padding: "8px 10px",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              fontSize: 11,
              fontWeight: 800,
              letterSpacing: 1.4,
              color: split ? (skip ? P.success : P.accent) : held ? P.danger : P.muted,
            }}
          >
            {split ? "PRODUCT" : "CABIN STAYS"}
          </div>
          <div style={{ fontSize: 13, fontWeight: 700, color: P.ink, marginTop: 4 }}>
            {skip ? "checks still required" : split ? "same checks as before" : held ? "held back anyway" : "same check as every campaign"}
          </div>
        </div>
      </Arrive>

      {/* the EXPERIENCE lane — appears at b3, flips amber at b4 */}
      {split && (
        <Arrive at={B3 + 20} kind="rise" box={{ x: EXP_X, y: NODE_Y, w: EXP_W, h: NODE_H }}>
          <div
            style={{
              position: "absolute",
              left: EXP_X,
              top: NODE_Y,
              width: EXP_W,
              height: NODE_H,
              background: skip ? P.noteBg : P.card,
              border: `2px ${skip ? "solid" : "dashed"} ${skip ? P.noteBorder : P.accentEdge}`,
              borderRadius: 4,
              padding: "8px 10px",
              boxSizing: "border-box",
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: skip ? P.amber : P.accent }}>
              EXPERIENCE
            </div>
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: P.ink,
                marginTop: 4,
                textDecoration: skip ? "line-through" : "none",
              }}
            >
              {skip ? "product checks" : "new tag in the schema"}
            </div>
          </div>
        </Arrive>
      )}

      {/* the one commit that proves b3's sentence — shown only during b3 */}
      {commitVisible && (
        <Arrive at={B3 + 30} kind="punch" box={{ x: COMMIT_X, y: NODE_Y, w: COMMIT_W, h: NODE_H }}>
          <div
            style={{
              position: "absolute",
              left: COMMIT_X,
              top: NODE_Y,
              width: COMMIT_W,
              height: NODE_H,
              background: P.ink,
              borderRadius: 4,
              padding: "8px 12px",
              boxSizing: "border-box",
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.2, color: ACCENT, fontFamily: "monospace" }}>
              commit eb1dc51
            </div>
            <div style={{ fontSize: 12, fontWeight: 600, color: "#fff", marginTop: 4, lineHeight: 1.25 }}>
              two kinds of campaigns: product + experience
            </div>
          </div>
        </Arrive>
      )}

      {/* b5 — both lanes resolve with their own rubric badge */}
      {badgeScale > 0 && (
        <>
          <div
            style={{
              position: "absolute",
              left: SLOT_X + SLOT_W - 18,
              top: NODE_Y - 14,
              borderRadius: 4,
              background: P.success,
              color: "#fff",
              padding: "3px 8px",
              fontSize: 11,
              fontWeight: 800,
              transform: `scale(${badgeScale})`,
            }}
          >
            RUBRIC ✓
          </div>
          <div
            style={{
              position: "absolute",
              left: EXP_X + EXP_W - 18,
              top: NODE_Y - 14,
              borderRadius: 4,
              background: P.success,
              color: "#fff",
              padding: "3px 8px",
              fontSize: 11,
              fontWeight: 800,
              transform: `scale(${badgeScale})`,
            }}
          >
            RUBRIC ✓
          </div>
        </>
      )}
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
        effect="keywordCaption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{
          line1: "A cabin stay or boat trip isn't a product",
          line2: "it got judged like one anyway",
          keywords: ["isn't a product", "judged like one"],
        }}
      />

      {/* b2 — the blind spot, over the hub (a wall of cards) */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Right photo, still blocked",
          tags: ["No product object", "Wrong check applied", "Still blocked anyway", "Applied to everyone"],
        }}
      />

      {/* b3 — the fix, over the feature page scrolled further */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "One check, every campaign",
          to: "Two kinds, own checks",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["Product or experience tag", "Right inside existing schema", "Each gets its own checks"],
        }}
      />
      {/* WAVE C FIX (2026-12-17): handoffExplain's two paper boxes leave a bare band above
          the card-deck strip (30/48). Filled with a wide bordered strip, clear of y>=606. */}
      {cut(frame, B3, B4) === 1 && (
        <div
          style={{
            position: "absolute",
            left: 90,
            top: 500,
            width: 1100,
            height: 84,
            background: "rgba(52,211,153,0.12)",
            border: `2px solid ${ACCENT}`,
            borderRadius: 6,
            display: "flex",
            alignItems: "center",
            padding: "0 32px",
            boxSizing: "border-box",
            fontFamily,
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2.2, color: "#A7F3D0" }}>WHY IT MATTERS</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#ECFDF5", marginTop: 4 }}>
              The tag lives in the schema the deck already had — no new table, no migration
            </div>
          </div>
        </div>
      )}

      {/* b4 — the mechanism, on a dark plate (no legitimate recording of this step) */}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{
          steps: ["Guest's own experience photos", "Skip product-object check", "Skip price-in-frame check", "Published as campaign"],
          result: "No product checks applied",
        }}
      />
      {/* WAVE C FIX (2026-12-17): pipelineFlow's compacted chain only fills a thin middle
          band — the worst case measured (15/48). Top and bottom bands filled with bordered
          cards, the bottom one clear of the card-deck strip (y>=606). */}
      {cut(frame, B4, B5) === 1 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 140,
              top: 34,
              width: 1000,
              height: 150,
              background: "rgba(52,211,153,0.12)",
              border: `2px solid ${ACCENT}`,
              borderRadius: 6,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "0 36px",
              boxSizing: "border-box",
              fontFamily,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.4, color: "#A7F3D0" }}>EXPERIENCE LANE</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "#ECFDF5", marginTop: 10, lineHeight: 1.35 }}>
              Built entirely from the guest&apos;s own photos
              <br />
              there is no product object to check for
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              left: 140,
              top: 470,
              width: 1000,
              height: 100,
              background: "rgba(52,211,153,0.12)",
              border: `2px solid ${ACCENT}`,
              borderRadius: 6,
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              boxSizing: "border-box",
              fontFamily,
            }}
          >
            <div style={{ fontSize: 19, fontWeight: 800, color: "#ECFDF5", lineHeight: 1.3 }}>
              Not skipped by accident — skipped because the rubric doesn&apos;t apply
            </div>
          </div>
        </>
      )}

      {/* b5 — the result: both lanes judged by their own rubric, holds to the end */}
      <LogWindow
        title="campaign log"
        from={B5}
        every={32}
        opacity={cut(frame, B5, END) === 1 || frame >= END - 1 ? 1 : 0}
        win={{ x: 150, y: 170, w: 980, h: 410 }}
        fontSize={22}
        lines={[
          { t: "campaign", text: "tagged: product or experience", tone: "accent" },
          { t: "product", text: "object + price-in-frame checks required", tone: "ink" },
          { t: "experience", text: "builds from guest's own photos", tone: "success" },
          { t: "experience", text: "skips product checks entirely", tone: "success" },
          { t: "result", text: "product rubric ≠ experience rubric", tone: "success" },
          { t: "result", text: "each campaign judged by its own rules", tone: "success" },
        ]}
      />

      <CardDeck />
    </AbsoluteFill>
  );
};

export const FeatureKlientsCampaignsSplitIntoK35: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
