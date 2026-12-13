// FeatureKlientsCampaignReviewAsksK23 — feature k23 — 1280x720, 898 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline ribbon, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row — no invented numbers):
// b1 15-188   "a campaign could score fine on paper while one photo failed its job"
//             copyCorrection over the features hub (backdrop). First ribbon stamp lands.
// b2 188-407  "the hero that doesn't stop the scroll... nobody knew which, or why"
//             cornerTags over the feature's own page — second stamp names the two failures.
// b3 407-608  "the AI answers one question per photo first: deliver, yes or no, why"
//             keywordCaption over the page, scrolled on, plus a LogWindow ("image-review")
//             showing three photos getting their yes/no verdict — third stamp, the product
//             actually running the check.
// b4 608-785  "any photo that fails a hard truth check gets its own line regardless"
//             funnelAbsorption over the page, scrolled further — fourth stamp, same outcome
//             no matter the score.
// b5 785-898  "five vague scores became eight"
//             ratioBars, no backdrop — fifth stamp, 5 before vs 8 now. Holds to the end.
//
// Persistent element: the timeline ribbon (archetype 1) — a horizontal time band crossing
// the whole frame left to right; a moving playhead travels it in real time and five stamp
// nodes light up as each beat's claim lands, b1 through b5. A shrinking row of five
// vague-score chips sits over the ribbon's early stretch and is absorbed one by one as the
// playhead passes; a running criteria tally (5 -> 8) sits fixed top-right. A small,
// bottom-left headline (never centered) restates whichever stamp the playhead most
// recently reached.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, mix, punchScale } from "../../components/effects/motion/grammar";
import { LogWindow } from "./live-primitives";
import shotsFile from "./shots/k23.json";

const B1 = 15;
const B2 = 188;
const B3 = 407;
const B4 = 608;
const B5 = 785;
const END = 898;

/** Accent brightened for the dark stage (mint's native #0B7A5A reads muddy on a plate). */
const ACCENT = "#2ED19B";
const STAGE = "#0A1812";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// Ribbon nodes: one per beat, evenly spaced left -> right across the frame.
const RIBBON_Y = 400;
const RIBBON_X0 = 90;
const RIBBON_X1 = 1190;

const NODES: { frame: number; x: number; label: string }[] = [
  { frame: B1, x: 90, label: "Looked fine on paper" },
  { frame: B2, x: 365, label: "Two failures named" },
  { frame: B3, x: 640, label: "One question per photo" },
  { frame: B4, x: 915, label: "Flagged regardless" },
  { frame: B5, x: 1190, label: "5 -> 8 criteria" },
];

function playheadX(frame: number, fps: number): number {
  if (frame <= B1) return RIBBON_X0;
  if (frame >= END) return RIBBON_X1;
  for (let i = 1; i < NODES.length; i++) {
    const prev = NODES[i - 1];
    const next = NODES[i];
    const upper = i === NODES.length - 1 ? END : next.frame;
    if (frame <= upper) {
      const t = tween(sec(frame, prev.frame, fps), 0, (upper - prev.frame) / fps, ease.power2Out);
      return mix(t, prev.x, next.x);
    }
  }
  return RIBBON_X1;
}

function currentLabel(frame: number): string {
  let label = NODES[0].label;
  for (const n of NODES) if (frame >= n.frame) label = n.label;
  return label;
}

const CHIPS: { label: string; y: number; absorbAt: number }[] = [
  { label: "Coherence", y: 120, absorbAt: 220 },
  { label: "Diversity", y: 160, absorbAt: 260 },
  { label: "Role completeness", y: 200, absorbAt: 300 },
  { label: "Repeated concepts", y: 240, absorbAt: 340 },
  { label: "Idea clarity", y: 280, absorbAt: 380 },
];

const TALLY_STARTS: [number, number][] = [
  [B1, 5],
  [B5, 8],
];

function tallyValue(frame: number): number {
  let v = TALLY_STARTS[0][1];
  for (const [f, val] of TALLY_STARTS) if (frame >= f) v = val;
  return v;
}

/**
 * ratioBars (b5) self-centers within the stage, leaving the bands the timeline ribbon's
 * own node stamps and the fixed top-right tally don't reach mostly empty — a small
 * labelled card per empty band, restating only that beat's own given text, fills them
 * without inventing facts. Kept clear of the ribbon and the tally.
 */
const FillBand: React.FC<{ from: number; box: { x: number; y: number; w: number; h: number }; text: string }> = ({ from, box, text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < from) return null;
  const t = tween(sec(frame, from, fps), 0, 0.35, ease.power2Out);
  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        background: P.card,
        border: `2px solid ${ACCENT}`,
        borderRadius: 6,
        boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: t,
        fontFamily,
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontSize: 20, fontWeight: 800, color: P.ink, letterSpacing: 0.4, textAlign: "center" }}>{text}</div>
    </div>
  );
};

/**
 * A blind viewer pointed out that every "photo" claim in this clip (hero/promo/
 * staff) is represented only by text — never anything that reads as an actual
 * image. No real photo asset exists for this product, so a small drawn photo
 * frame (horizon + sun, tinted by verdict) stands in for one, next to its
 * IMG line in the b3 LogWindow — the same fallback the brief calls for when
 * there's no real evidence to show.
 */
const PhotoIcon: React.FC<{ tone: "success" | "danger"; size?: number }> = ({ tone, size = 48 }) => {
  const P = usePalette();
  const col = tone === "success" ? P.success : P.danger;
  const h = Math.round(size * 0.72);
  return (
    <div
      style={{
        position: "relative",
        width: size,
        height: h,
        background: "#F2F0EA",
        border: `2px solid ${col}`,
        borderRadius: 4,
        overflow: "hidden",
        boxSizing: "border-box",
      }}
    >
      <div style={{ position: "absolute", left: size * 0.14, top: h * 0.16, width: size * 0.16, height: size * 0.16, borderRadius: "50%", background: "#F4C430" }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          width: "100%",
          height: "58%",
          background: col,
          opacity: 0.55,
          clipPath: "polygon(0% 100%, 32% 38%, 55% 70%, 76% 28%, 100% 100%)",
        }}
      />
    </div>
  );
};

/** b3's three IMG verdicts, paired with the PhotoIcon above — same tone, same reveal time. */
const PHOTO_ROW: { label: string; tone: "success" | "danger"; at: number }[] = [
  { label: "HERO", tone: "success", at: B3 + 46 },
  { label: "PROMO", tone: "danger", at: B3 + 62 },
  { label: "STAFF", tone: "success", at: B3 + 78 },
];

const PhotoEvidenceRow: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B3 || frame >= B4) return null;
  return (
    <div style={{ position: "absolute", left: 700, top: 500, width: 500, height: 90 }}>
      {PHOTO_ROW.map((p, i) => {
        if (frame < p.at) return null;
        const t = tween(sec(frame, p.at, fps), 0, 0.3, ease.power3Out);
        return (
          <div
            key={p.label}
            style={{
              position: "absolute",
              left: i * 165,
              top: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
              opacity: t,
              transform: `translateY(${mix(t, 10, 0)}px)`,
            }}
          >
            <PhotoIcon tone={p.tone} />
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 0.8, color: P.ink }}>{p.label}</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: p.tone === "success" ? P.success : P.danger }}>
              {p.tone === "success" ? "✓" : "✗"}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const TimelineRibbon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const px = playheadX(frame, fps);
  const label = currentLabel(frame);
  const tally = tallyValue(frame);
  const tallyAt = TALLY_STARTS.filter(([f]) => f <= frame).reduce((m, [f]) => Math.max(m, f), B1);
  const tallyScale = punchScale(sec(frame, tallyAt, fps), 0);

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      {/* whole-canvas wash: order (success) bleeding in from the left as the playhead advances */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, background: P.dangerBg, opacity: 0.16 }} />
      <div style={{ position: "absolute", left: 0, top: 0, width: px, height: 720, background: P.successBg, opacity: 0.2 }} />

      {/* the ribbon track */}
      <div style={{ position: "absolute", left: RIBBON_X0, top: RIBBON_Y - 3, width: RIBBON_X1 - RIBBON_X0, height: 6, borderRadius: 3, background: P.border }} />
      <div style={{ position: "absolute", left: RIBBON_X0, top: RIBBON_Y - 3, width: Math.max(0, px - RIBBON_X0), height: 6, borderRadius: 3, background: P.success }} />

      {/* five stamp nodes, lighting up as the timeline reaches each beat */}
      {NODES.map((n, i) => {
        const lit = frame >= n.frame;
        const sc = lit ? punchScale(sec(frame, n.frame, fps), 0) : 1;
        // Node 0 sits directly under the vague-score chip column (CHIPS, left:40-210,
        // top:120-280) — placing its own label "above" at top:280 buried it behind
        // "Idea clarity". Force it below the ribbon instead; every other node keeps
        // the normal alternation.
        const above = i === 0 ? false : i % 2 === 0;
        return (
          <React.Fragment key={n.label}>
            <div
              style={{
                position: "absolute",
                left: n.x - 12,
                top: RIBBON_Y - 12,
                width: 24,
                height: 24,
                borderRadius: 12,
                background: lit ? P.success : P.card,
                border: `3px solid ${lit ? P.success : P.border}`,
                transform: `scale(${sc})`,
                boxShadow: lit ? `0 0 16px ${P.success}88` : "none",
              }}
            />
            {lit && (
              <div
                style={{
                  position: "absolute",
                  left: Math.min(Math.max(n.x - 95, 10), 1080),
                  top: above ? RIBBON_Y - 120 : RIBBON_Y + 50,
                  width: 190,
                  padding: "6px 10px",
                  background: P.card,
                  border: `2px solid ${P.successEdge}`,
                  borderRadius: 4,
                  fontSize: 16,
                  fontWeight: 700,
                  color: P.ink,
                  textAlign: "center",
                  opacity: tween(sec(frame, n.frame, fps), 0, 0.3, ease.power3Out),
                  boxSizing: "border-box",
                }}
              >
                {n.label}
              </div>
            )}
          </React.Fragment>
        );
      })}

      {/* moving playhead — "now" on the timeline */}
      <div style={{ position: "absolute", left: px - 3, top: RIBBON_Y - 34, width: 6, height: 68, borderRadius: 3, background: P.ink }} />

      {/* five vague-score chips, absorbed one by one as the playhead passes */}
      {CHIPS.map((c, i) => {
        const appearAt = B1 + 10 + i * 8;
        if (frame < appearAt) return null;
        const appearT = tween(sec(frame, appearAt, fps), 0, 0.3, ease.power3Out);
        const absorbT = frame >= c.absorbAt ? tween(sec(frame, c.absorbAt, fps), 0, 0.3, ease.power3Out) : 0;
        const op = appearT * (1 - absorbT);
        if (op <= 0.01) return null;
        const sc = (1 - absorbT * 0.6) * (0.6 + 0.4 * appearT);
        return (
          <div
            key={c.label}
            style={{
              position: "absolute",
              left: 40,
              top: c.y,
              width: 185,
              padding: "7px 10px",
              background: P.card,
              border: `2px solid ${P.dangerEdge}`,
              borderRadius: 4,
              fontSize: 14,
              fontWeight: 700,
              color: P.danger,
              opacity: op,
              transform: `scale(${sc})`,
              boxSizing: "border-box",
            }}
          >
            {c.label}
          </div>
        );
      })}

      {/* product named once, clearly, b1 only — a blind viewer asked what "Klient" is
          and why a CRM/town count matters here, so the plate now carries a "PRODUCT"
          eyebrow and a line tying the CRM to this very feature (its own campaign
          review). Box grew 72->104px for the extra line; Arrive's box must match the
          rendered height exactly since kind="wipe" clips to it. */}
      {frame < B2 && (
        <Arrive at={B1 + 2} kind="wipe" box={{ x: 24, y: 528, w: 300, h: 104 }} dur={0.4}>
          <div
            style={{
              position: "absolute",
              left: 24,
              top: 528,
              width: 300,
              height: 104,
              background: P.card,
              border: `2px solid ${P.ink}`,
              borderRadius: 4,
              padding: "8px 14px",
              boxSizing: "border-box",
            }}
          >
            <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1.6, color: P.muted }}>PRODUCT</div>
            <div style={{ fontSize: 16, fontWeight: 800, color: P.ink, marginTop: 2 }}>Klient</div>
            <div style={{ fontSize: 12, fontWeight: 600, color: P.ink, marginTop: 4 }}>map CRM — 6 Innlandet towns</div>
            <div style={{ fontSize: 11, fontWeight: 600, color: P.muted, marginTop: 2 }}>this is its campaign review feature</div>
          </div>
        </Arrive>
      )}

      {/* NEW criteria plate, grows in once the ribbon reaches the final stretch */}
      {frame >= B4 && (
        <Arrive at={B4 + 10} kind="wipe" box={{ x: 976, y: 560, w: 232, h: 64 }} dur={0.4}>
          <div
            style={{
              position: "absolute",
              left: 976,
              top: 560,
              width: 232,
              height: 64,
              background: P.card,
              border: `2px solid ${P.successEdge}`,
              borderRadius: 4,
              padding: "8px 14px",
              boxSizing: "border-box",
            }}
          >
            <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.8, color: P.success }}>NEW</div>
            <div style={{ fontSize: 13, fontWeight: 700, color: P.ink, marginTop: 4 }}>8 weighted, one job each</div>
          </div>
        </Arrive>
      )}

      {/* running criteria tally, fixed top-right — b2's cornerTags effect puts its own
          tag in this same corner (right:96/top:104 on its 1920-stage, ~x:869-1216/
          y:69-152 once scaled), which sat on top of the tally and clipped the tag text.
          The tally's value doesn't change until B5 anyway, so it's cut for b2 only
          (hard cut, no fade — matching this clip's own cut() grammar) and resumes
          unchanged right after. */}
      {!(frame >= B2 && frame < B3) && (
      <div
        style={{
          position: "absolute",
          left: 1080,
          top: 40,
          width: 160,
          height: 76,
          borderRadius: 4,
          background: P.success,
          color: "#fff",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          transform: `scale(${tallyScale})`,
          boxShadow: "6px 6px 0 rgba(0,0,0,0.55)",
        }}
      >
        <div style={{ fontSize: 28, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>{tally}</div>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1.2 }}>criteria</div>
      </div>
      )}

      {/* small headline, bottom-left, not centered — the claim the playhead most recently reached */}
      <div style={{ position: "absolute", left: 340, bottom: 24, maxWidth: 500, fontSize: 18, fontWeight: 800, color: P.ink, letterSpacing: 0.3 }}>
        {label.toUpperCase()}
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const logOpacity = cut(frame, B3, B4) === 1 ? 1 : 0;
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — looked fine on paper, over the features hub */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="copyCorrection"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.82}
        data={{ wrong: "Scored fine on paper", right: "One photo quietly failed its job", label: "The gap" }}
      />

      {/* b2 — two named failures, nobody knew which or why, over the feature's own page */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.78}
        data={{
          statement: "Which photo failed, and why?",
          tags: ["Hero doesn't stop scroll", "Promo shot, nothing to buy", "No one knew which, or why"],
        }}
      />

      {/* b3 — one question per photo, plus the product actually running the check */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="keywordCaption"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.78}
        data={{ line1: "One question per photo", line2: "Yes, no, and why", keywords: ["one question", "yes or no", "why"] }}
      />
      <LogWindow
        title="image-review"
        from={B3 + 14}
        every={16}
        opacity={logOpacity}
        win={{ x: 700, y: 160, w: 500, h: 320 }}
        fontSize={20}
        lines={[
          { t: "ROLE", text: "hero -> job: stop the scroll", tone: "accent" },
          { t: "ROLE", text: "promo -> job: make them buy now", tone: "accent" },
          { t: "IMG 1", text: "hero — stops the scroll? yes", tone: "success" },
          { t: "IMG 2", text: "promo — nothing to buy? no", tone: "danger" },
          { t: "IMG 3", text: "staff — matches role? yes", tone: "success" },
        ]}
      />
      <PhotoEvidenceRow />

      {/* b4 — any score, same outcome if the check fails, over the page scrolled further */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="page3" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="funnelAbsorption"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.78}
        data={{ inputs: ["Scores fine", "Scores great", "Scores perfect"], result: "Still flagged on its own line" }}
      />
      <FillBand from={B4 + 90} box={{ x: 40, y: 24, w: 960, h: 56 }} text="3 scores through — truth boundary flags it anyway" />

      {/* b5 — the result, no backdrop (never the page or hub), holds to the end */}
      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        base={STAGE}
        data={{ title: "Scoring criteria, per photo", a: { label: "Before", value: 5 }, b: { label: "Now", value: 8 }, unit: "criteria" }}
      />
      <FillBand from={B5 + 20} box={{ x: 40, y: 24, w: 950, h: 64 }} text="Klient — scoring criteria, per photo" />
      <FillBand from={B5 + 35} box={{ x: 40, y: 630, w: 980, h: 72 }} text="Before 5 → Now 8 criteria" />

      <TimelineRibbon />
    </AbsoluteFill>
  );
};

export const FeatureKlientsCampaignReviewAsksK23: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
