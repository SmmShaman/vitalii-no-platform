// FeatureKlientsBrandGuideWrittenK18 — feature k18 — 1280x720, 862 frames @ 30fps, VOICE-SYNCED.
// archetype 4 flow-map, mood slate. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (none of tonight's three handed-down commits — firm-selection-funnel,
// identity-gate, cabinet-link — match this feature's brand-guide/fact-check narrative,
// so every beat is drawn or backed by the feature's own two verified pages; no commit
// diff appears anywhere in this clip):
// b1 15-175   "An AI writing a brand guide can state a color or a fact that isn't true."
//             quoteMarker over the feature's own page (backdrop) — an enlarged, highlighted,
//             fabricated claim from a draft. Product line lands in the corner.
// b2 175-386  "Klient checks every claim against evidence from the firm's own site/photos."
//             pipelineFlow over the hub — the three-step check, drawn (the real site/photo
//             evidence itself is the client's, not ours, so the mechanism is shown, not a
//             screenshot of it).
// b3 386-593  "A separate fact-checker, pure code, no AI, rejects anything not quoted
//             verbatim." statusFocus, drawn — one claim passes verbatim, one is rejected.
//             The lower-third gate node lights up in sync.
// b4 593-712  "The guide ships as a PDF, in two languages." titleTakeover over the page
//             again (a later scroll position) — the plainest beat, held, no mechanism to draw.
// b5 712-862  "Zero invented colors, zero invented facts." cornerTags, drawn, no backdrop
//             (closing beat per gate 2) — the "0" hero number lands, flow-map resolves and
//             holds to the end, no fade.
//
// Persistent element: the flow-map lower third (archetype 4), b1 through the end.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k18.json";

const B1 = 15;
const B2 = 175;
const B3 = 386;
const B4 = 593;
const B5 = 712;
const END = 862;

/** Brightened cyan tuned for the dark stage (slate's own accent is too deep on a plate). */
const ACCENT = "#22D3EE";
const STAGE = "#0B151C";

// Lower third geometry (1280×720, below the effects' safe bottom at y≈587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const LINE_Y = LT.y + 50;
const BLOCK_X = 268;
const BLOCK_W = 300;
const NODE_X = BLOCK_X + BLOCK_W + 34;
const NODE_W = 196;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const PLATE_BOX = { x: 40, y: 28, w: 560, h: 40 };
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  if (frame < B1 || frame >= B2) return null;
  return (
    <Arrive at={B1 + 2} kind="wipe" box={PLATE_BOX} dur={0.4}>
      <div
        style={{
          position: "absolute",
          left: PLATE_BOX.x,
          top: PLATE_BOX.y,
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "9px 18px",
          borderRadius: 999,
          background: "rgba(10,18,24,0.88)",
          border: `1.5px solid ${ACCENT}`,
          color: "#E6FBFF",
          fontSize: 17,
          fontWeight: 700,
          letterSpacing: 0.2,
          fontFamily,
          whiteSpace: "nowrap",
        }}
      >
        <span style={{ color: ACCENT, fontWeight: 800 }}>Klient</span>
        <span style={{ opacity: 0.88 }}>— map-based CRM for local businesses in six Innlandet towns</span>
      </div>
    </Arrive>
  );
};

// b5's cornerTags only has 3 tags (TL/TR/BR) — the BL corner is empty, and
// the old top-right placement overlapped cornerTags' own TR tag. Moved to
// the empty BL corner, which also adds real content there.
const CornerFact: React.FC<{ value: string; label: string; from: number; to: number }> = ({
  value, label, from, to,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < from || frame >= to) return null;
  const t = tween(sec(frame, from, fps), 0, 0.3, ease.power3Out);
  return (
    <div style={{ position: "absolute", bottom: 133, left: 64, textAlign: "left", opacity: t, fontFamily }}>
      <div style={{ fontSize: 44, fontWeight: 800, color: ACCENT, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1.5, color: "#A8C5CF", marginTop: 4 }}>{label}</div>
    </div>
  );
};

// b2/b3/b5 each leave the y480-600 band (between the drawn content and the
// lower third at y606) empty — one wide labelled strip per beat, restating
// that beat's own given result/title text, fills it without inventing facts.
const RESULT_BAND = { x: 300, y: 512, w: 920, h: 72 };
// b5's cornerTags has a live BR tag ("PDF, two languages") at this same height on the
// right side (3-tag layout uses TL/TR/BR, no BL) — narrower box keeps clear of it.
const RESULT_BAND_B5 = { x: 300, y: 512, w: 540, h: 72 };
const ResultBand: React.FC<{ from: number; text: string; sub?: string; box?: typeof RESULT_BAND }> = ({
  from,
  text,
  sub,
  box = RESULT_BAND,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < from) return null;
  const t = tween(sec(frame, from, fps), 0, 0.35, ease.power3Out);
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
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        opacity: t,
        fontFamily,
      }}
    >
      <div style={{ fontSize: 22, fontWeight: 800, color: P.ink, letterSpacing: 0.4 }}>{text}</div>
      {sub && <div style={{ fontSize: 13, fontWeight: 700, color: "#A8C5CF", marginTop: 4, letterSpacing: 1 }}>{sub}</div>}
    </div>
  );
};

const LowerThird: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  // b3: the gate resolves — the claim block flips from "unverified" to "verbatim-matched".
  const hand = tween(sec(frame, B3 + 30, fps), 0, 0.6, ease.power3InOut);
  const isChecked = frame >= B3 + 30;
  const tone = isChecked ? P.success : P.danger;
  const pulse = 0.5 + 0.5 * Math.sin(frame / 6);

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
        <div style={{ position: "absolute", left: LT.x + 22, top: LT.y + 16, width: 190 }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.4, color: P.accent }}>🗺 KLIENT</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: P.ink, marginTop: 4, lineHeight: 1.2 }}>
            brand guide,
            <br />
            written &amp; checked
          </div>
        </div>
        <div style={{ position: "absolute", left: BLOCK_X - 22, top: LINE_Y - 1, width: 960, height: 2, background: P.border }} />
        <div style={{ position: "absolute", left: BLOCK_X - 30, top: LINE_Y - 8, width: 16, height: 16, borderRadius: 8, background: P.ink }} />
      </Arrive>

      {/* the claim block: unverified (old) → verbatim-matched (new) */}
      <Arrive at={B1 + 20} kind="wipe" box={{ x: BLOCK_X, y: LT.y + 14, w: BLOCK_W, h: 64 }} dur={0.5}>
        <div
          style={{
            position: "absolute",
            left: BLOCK_X,
            top: LT.y + 14,
            width: BLOCK_W,
            height: 64,
            background: isChecked ? P.successBg : P.dangerBg,
            border: `2px solid ${isChecked ? P.successEdge : P.dangerEdge}`,
            borderRadius: 4,
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", left: 12, top: 8, fontSize: 12, fontWeight: 800, letterSpacing: 1.6, color: tone, whiteSpace: "nowrap" }}>
            {isChecked ? "VERBATIM-MATCHED" : "UNVERIFIED CLAIM"}
          </div>
          {!isChecked ? (
            <div style={{ position: "absolute", left: 12, top: 34, fontSize: 15, fontWeight: 700, color: P.danger, opacity: 0.5 + 0.5 * pulse }}>
              checking…
            </div>
          ) : (
            <div style={{ position: "absolute", left: 12, top: 34, fontSize: 13, fontWeight: 700, color: P.muted }}>
              matched site + photos
            </div>
          )}
        </div>
        <div style={{ position: "absolute", left: BLOCK_X + BLOCK_W - 9, top: LINE_Y - 9, width: 18, height: 18, borderRadius: 9, background: tone }} />
      </Arrive>

      {/* the gate node: dashed/waiting (old) → lit (new) */}
      <Arrive at={B1 + 34} kind="rise" box={{ x: NODE_X, y: LT.y + 14, w: NODE_W, h: 64 }}>
        <div
          style={{
            position: "absolute",
            left: NODE_X,
            top: LT.y + 14,
            width: NODE_W,
            height: 64,
            background: isChecked ? P.success : P.card,
            border: isChecked ? `2px solid ${P.success}` : `2px dashed ${P.muted}`,
            borderRadius: 4,
            color: isChecked ? "#fff" : P.muted,
            padding: "8px 12px",
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.6 }}>🔒 PURE-CODE GATE</div>
          <div style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}>{isChecked ? "no AI here" : "waiting…"}</div>
        </div>
      </Arrive>

      {/* b4/b5: three outcomes branch off the lit node, one by one */}
      {["📄 PDF", "🌐 2 langs", "✅ 0 invented"].map((label, i) => {
        const at = B3 + 60 + i * 9;
        if (frame < at) return null;
        const x = NODE_X + NODE_W + 20 + i * 76;
        const sc = punchScale(sec(frame, at, fps), 0);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: LT.y + 16,
              width: 70,
              height: 60,
              borderRadius: 4,
              background: [P.accentBg, P.successBg, P.successBg][i],
              border: `2px solid ${[P.accentEdge, P.successEdge, P.successEdge][i]}`,
              transform: `scale(${sc})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 12,
              fontWeight: 800,
              color: P.ink,
              textAlign: "center",
              padding: 4,
              boxSizing: "border-box",
            }}
          >
            {label}
          </div>
        );
      })}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem: an AI can state a false color or fact, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="quoteMarker"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.82}
        data={{
          quote: "Our signature brand color is Alpine Teal, hex 2E8B74.",
          highlight: "Alpine Teal, hex 2E8B74",
          source: "AI-written brand guide draft",
        }}
      />
      <ProductPlate />

      {/* b2 — every claim is checked against the firm's own site + photos, drawn over the hub */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="pipelineFlow"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.84}
        data={{
          steps: ["Read AI's claim", "Gather site + photos", "Compare to evidence"],
          result: "Evidence-checked list",
          system: "Klient fact pipeline",
        }}
      />
      <ResultBand from={B2 + 40} text="Evidence-checked list" sub="Klient fact pipeline" />

      {/* b3 — a separate fact-checker, pure code, rejects anything unquoted: drawn only */}
      <MotionInsert
        effect="statusFocus"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.84}
        data={{
          title: "Pure code decides, not AI",
          claims: [
            { text: "Quoted verbatim from evidence", verdict: "yes" },
            { text: "Not found in evidence → rejected", verdict: "no" },
          ],
        }}
      />
      <ResultBand from={B3 + 40} text="Pure code decides, not AI" sub="Quoted verbatim from evidence" />

      {/* b4 — ships as a PDF, two languages: back on the feature's own page, later scroll */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B4} hold={B5 - B4} focus={{ x: 0.5, y: 0.3 }} />}
      <MotionInsert
        effect="titleTakeover"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.8}
        data={{ title: "Ships as a PDF", kicker: "Two languages, every guide" }}
      />

      {/* b5 — zero invented colors, zero invented facts: drawn, no backdrop, holds to the end */}
      <MotionInsert
        effect="cornerTags"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.84}
        data={{
          statement: "Zero invented colors, zero invented facts",
          tags: ["Evidence-checked claims", "Verbatim-only gate", "PDF, two languages"],
        }}
      />
      <CornerFact value="0" label="INVENTED FACTS" from={B5 + 30} to={END} />
      <ResultBand from={B5 + 40} text="Zero invented facts" box={RESULT_BAND_B5} />

      <LowerThird />
    </AbsoluteFill>
  );
};

export const FeatureKlientsBrandGuideWrittenK18: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
