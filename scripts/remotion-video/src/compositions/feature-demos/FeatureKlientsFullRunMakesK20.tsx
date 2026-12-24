// FeatureKlientsFullRunMakesK20 — feature k20 — 1280x720, 931 frames @ 30fps, VOICE-SYNCED.
// archetype 6 sidebar, mood dawn. Motion direction (feature-motion skill).
//
// A fixed left column (Ledger, 300px) holds the running claim for the whole clip: cost
// lines build up in red across b1-b2, then the same ledger is rewritten in green with
// the old total struck through across b3-b5 — the only recurring element. The big stage
// on the right swaps content per beat: one editorial effect over the real product
// (shots/k20.json: the feature's own page and the features hub — no public repo is
// verified for k20, so the b4/b5 beats are drawn, no commit diff). Data only from the
// k20 feature row.
//
// Beat → effect:
// b1 15-213   "A full run burned up to a hundred twenty five credits on two videos
//             built from a hero image I hadn't seen."
//             cornerTags over the feature's own page. Ledger: 7 images + 2 videos
//             rows build in red, total 88-125 cr forms.
// b2 213-366  "If that hero was wrong, those video credits were gone before I got
//             a say."
//             statusFocus over the page, scrolled lower: no review, and the second
//             claim states the fact directly ("Credits stayed spent" = yes) instead
//             of the earlier double-negative phrasing. Ledger: the 2-videos row
//             stays red, flagged "hero not reviewed".
// b3 366-550  "Now a full run just makes the seven images and stops — video
//             prompts wait, unspent."
//             pipelineFlow over a continuation of the feature's own page (shot
//             "page3" — swapped off the global features hub, which was leaking
//             other features' headlines through the plate). data.system="Full
//             run" so the effect's own English title renders instead of its
//             hardcoded Norwegian default. Ledger: 7-images row turns
//             green/confirmed, 2-videos row struck through "stopped — unspent".
// b4 550-708  "Only once I've looked do I order video through Higgsfield, reusing
//             the hero frame."
//             handoffExplain, drawn (no public commit to show). Ledger: a new
//             green row appears — "Video (reviewed)" via Higgsfield, the one
//             tech caption with its plain gloss.
// b5 708-931  "Images alone now run twelve to thirty seven credits, down from
//             eighty eight to a hundred twenty five."
//             ratioBars, drawn, holds to the end. Caption/FillBand now spell out
//             both ends of both ranges ("88-125 -> 12-37 credits") instead of only
//             the single settled numbers 125/37. Ledger: the old total is fully
//             struck through, the new green total goes bold and holds.
//
// Persistent element: the ledger receipt column, fixed in the left sidebar
// (archetype 6), b1 through b5.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k20.json";

const B1 = 15;
const B2 = 213;
const B3 = 366;
const B4 = 550;
const B5 = 708;
const END = 931;

const ACCENT = "#B4531F";
const STAGE = "#241C12";

const SIDEBAR = { x: 20, y: 40, w: 300, h: 640 };
/** Free rectangle beside the panel: everything else is laid out inside it. */
const STAGE_AREA = { x: 340, y: 0, w: 940, h: 720 };

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// pipelineFlow (b3), handoffExplain (b4) and ratioBars (b5) all leave the stage
// area (right of the 300px ledger column) mostly empty at the measured midpoint
// frame — a small labelled card per empty band, restating only that beat's own
// given text, fills them without inventing facts. Kept clear of the ledger (x<340).
const FillBand: React.FC<{ from: number; until?: number; box: { x: number; y: number; w: number; h: number }; text: string; sub?: string }> = ({
  from,
  until = Infinity,
  box,
  text,
  sub,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const palette = usePalette();
  if (frame < from || frame >= until) return null;
  const t = tween(sec(frame, from, fps), 0, 0.35, ease.power3Out);
  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        background: palette.card,
        border: `2px solid ${ACCENT}`,
        borderRadius: 6,
        boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: t,
        fontFamily,
      }}
    >
      <div style={{ fontSize: 20, fontWeight: 800, color: palette.ink, letterSpacing: 0.4, textAlign: "center" }}>{text}</div>
      {sub && <div style={{ fontSize: 12, fontWeight: 700, color: "#9CA8BD", marginTop: 4, letterSpacing: 1 }}>{sub}</div>}
    </div>
  );
};

const Ledger: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const rowBStopped = frame >= B3;
  const rowAConfirmed = frame >= B3;
  const showRowC = frame >= B4;
  const totalFinal = frame >= B3;
  const totalBold = frame >= B5;

  const scaleAt = (at: number) => tween(sec(frame, at, fps), 0.9, 1, ease.power3Out);

  return (
    <div style={{ position: "absolute", inset: 0, fontFamily }}>
      {/* children (and Arrive's wipe) are in frame coordinates, so the wrapper is the whole frame */}
      <div style={{ position: "absolute", left: SIDEBAR.x, top: SIDEBAR.y, width: SIDEBAR.w, height: SIDEBAR.h, boxSizing: "border-box", background: P.card, border: `2px solid ${P.border}`, borderRadius: 8 }} />

      {/* product plate — who/what this is, plus the "full run" gloss where it's first used */}
      <Arrive at={B1 + 6} kind="wipe" box={{ x: SIDEBAR.x + 20, y: SIDEBAR.y + 18, w: SIDEBAR.w - 40, h: 76 }} dur={0.5}>
        <div style={{ position: "absolute", left: SIDEBAR.x + 20, top: SIDEBAR.y + 18, width: SIDEBAR.w - 40 }}>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: 1.1, color: P.ink }}>Klient</div>
          <div style={{ fontSize: 13, color: P.muted, marginTop: 2 }}>map CRM — 6 Innlandet towns</div>
          <div style={{ fontSize: 11, color: P.muted, marginTop: 2 }}>full run = one receipt, per attempt</div>
        </div>
      </Arrive>

      {/* row A: 7 images */}
      <Arrive at={B1 + 20} kind="rise" box={{ x: SIDEBAR.x + 20, y: 182, w: SIDEBAR.w - 40, h: 40 }} dur={0.4}>
        <div style={{ position: "absolute", left: SIDEBAR.x + 20, top: 182, width: SIDEBAR.w - 40, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontSize: 17, fontWeight: 700, color: rowAConfirmed ? P.success : P.ink }}>
            {rowAConfirmed ? "OK 7 images" : "7 images"}
          </div>
          <div style={{ fontSize: 17, fontWeight: 800, color: rowAConfirmed ? P.success : P.muted }}>12–37 cr</div>
        </div>
      </Arrive>

      {/* row B: 2 videos — "hero" glossed right where it first blocks the spend */}
      <Arrive at={B1 + 36} kind="rise" box={{ x: SIDEBAR.x + 20, y: 238, w: SIDEBAR.w - 40, h: 52 }} dur={0.4}>
        <div style={{ position: "absolute", left: SIDEBAR.x + 20, top: 238, width: SIDEBAR.w - 40 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div
              style={{
                fontSize: 17,
                fontWeight: 700,
                color: rowBStopped ? P.muted : P.danger,
                textDecoration: rowBStopped ? "line-through" : "none",
              }}
            >
              2 videos
            </div>
            <div
              style={{
                fontSize: 17,
                fontWeight: 800,
                color: rowBStopped ? P.muted : P.danger,
                textDecoration: rowBStopped ? "line-through" : "none",
              }}
            >
              51–88 cr
            </div>
          </div>
          <div style={{ fontSize: 13, color: rowBStopped ? P.success : P.danger, marginTop: 2, fontWeight: 700 }}>
            {rowBStopped ? "stopped — unspent" : "hero (lead photo) not reviewed"}
          </div>
        </div>
      </Arrive>

      {/* row C: video, reviewed, via Higgsfield */}
      {showRowC && (
        <Arrive at={B4 + 10} kind="rise" box={{ x: SIDEBAR.x + 20, y: 298, w: SIDEBAR.w - 40, h: 58 }} dur={0.4}>
          <div style={{ position: "absolute", left: SIDEBAR.x + 20, top: 298, width: SIDEBAR.w - 40, transform: `scale(${scaleAt(B4 + 10)})` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontSize: 17, fontWeight: 700, color: P.success }}>+ Video (reviewed)</div>
              <div style={{ fontSize: 17, fontWeight: 800, color: P.success }}>37.5/attempt</div>
            </div>
            <div
              style={{
                marginTop: 4,
                display: "inline-block",
                padding: "3px 8px",
                borderRadius: 4,
                background: P.accentBg,
                border: `1px solid ${P.accentEdge}`,
                fontSize: 13,
                fontWeight: 700,
                color: P.accent,
              }}
            >
              Higgsfield — the video AI service
            </div>
          </div>
        </Arrive>
      )}

      {/* divider */}
      <div style={{ position: "absolute", left: SIDEBAR.x + 20, top: 364, width: SIDEBAR.w - 40, height: 1, background: P.border }} />

      {/* totals — "credits" glossed once, next to the number it actually counts */}
      <div style={{ position: "absolute", left: SIDEBAR.x + 20, top: 382, width: SIDEBAR.w - 40 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: P.muted, textTransform: "uppercase", letterSpacing: 0.6 }}>
          Full run, total (credits = AI generation cost)
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 6, flexWrap: "wrap" }}>
          <div
            style={{
              fontSize: 24,
              fontWeight: 800,
              color: totalFinal ? P.muted : P.danger,
              textDecoration: totalFinal ? "line-through" : "none",
            }}
          >
            88–125 cr
          </div>
          {totalFinal && (
            <div
              style={{
                fontSize: totalBold ? 30 : 24,
                fontWeight: 800,
                color: P.success,
                transform: `scale(${totalBold ? scaleAt(B5 + 10) : 1})`,
              }}
            >
              12–37 cr
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem: 125 credits on an unseen hero */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop area={STAGE_AREA} file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert area={STAGE_AREA}
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.82}
        data={{
          statement: "125 credits (AI generation cost) on an unseen hero",
          tags: ["7 images", "2 videos", "Hero photo not reviewed"],
        }}
      />

      {/* b2 — before I got a say: no review, no refund */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop area={STAGE_AREA} file={shotsFile} shot="page2" from={B2} hold={B3 - B2} />}
      <MotionInsert area={STAGE_AREA}
        effect="statusFocus"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.82}
        data={{
          title: "Before I got a say",
          claims: [
            { text: "Hero reviewed first", verdict: "no" },
            { text: "Credits stayed spent", verdict: "yes" },
          ],
        }}
      />

      {/* b3 — the fix: full run stops after images, unspent */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop area={STAGE_AREA} file={shotsFile} shot="page3" from={B3} hold={B4 - B3} />}
      <MotionInsert area={STAGE_AREA}
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          system: "Full run",
          steps: ["Full run starts", "7 images render", "Video prompts wait"],
          result: "Stops after images — unspent",
        }}
      />
      <FillBand from={B3 + 40} until={B4} box={{ x: 360, y: 30, w: 880, h: 68 }} text="Full run" sub="one campaign's full image + video batch" />
      <FillBand from={B3 + 55} until={B4} box={{ x: 360, y: 560, w: 880, h: 72 }} text="Stops after images — unspent" />

      {/* b4 — the mechanism: video ordered after review, via Higgsfield (no public commit to show) */}
      <MotionInsert area={STAGE_AREA}
        effect="handoffExplain"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{
          from: "Video auto-queued",
          to: "Video ordered after review",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["Owner looks at the 7 images first", "Orders via Higgsfield", "Reuses the hero frame"],
        }}
      />
      <FillBand from={B4 + 40} until={B5} box={{ x: 360, y: 30, w: 880, h: 68 }} text="BEFORE → NOW" />
      <FillBand from={B4 + 55} until={B5} box={{ x: 360, y: 560, w: 880, h: 72 }} text="Orders via Higgsfield — reuses the hero frame" />

      {/* b5 — the result: 12-37 vs 88-125 credits, holds to the end */}
        <MotionInsert area={STAGE_AREA}
          effect="ratioBars"
          from={B5}
          dur={END - B5}
          accent={ACCENT}
          plate={0.7}
          base={STAGE}
          data={{
            title: "Credits per full run",
            a: { label: "Old full run", value: 125 },
            b: { label: "Images only", value: 37 },
            unit: "credits",
          }}
        />
      <FillBand from={B5 + 40} box={{ x: 360, y: 30, w: 880, h: 68 }} text="Credits per full run" />
      <FillBand from={B5 + 55} box={{ x: 360, y: 560, w: 880, h: 72 }} text="88–125 → 12–37 credits — video ordered separately" />

      <Ledger />
    </AbsoluteFill>
  );
};

export const FeatureKlientsFullRunMakesK20: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
