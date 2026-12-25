// FeatureSecondBlindOpinionChatgptK37 — feature k37 — 1280x720, 937 frames @ 30fps, VOICE-SYNCED.
// archetype 5 ledger, mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row and commits 800a62e / babd07a / a640a08):
// b1 15-212   "one AI's read decided every campaign call — a wrong read went straight in"
//             keywordCaption over the feature's own page (backdrop). Klient named in a
//             small plate (wave D). The independence ledger starts its first row.
// b2 212-347  "no independent check existed before the dossier and texts got written"
//             cornerTags (drawn): the claim + three facts about the old flow.
// b3 347-561  "now ChatGPT reads the same text and photos on its own, before my AI sees it"
//             handoffExplain over the feature's own page: old state -> new state,
//             the 20,000-character and 12-photo limits as the consequences.
// b4 561-734  "if it searches the web instead of reading, the opinion is thrown out"
//             statusFocus (drawn): two claims, one allowed (yes), one disqualifying (no).
// b5 734-937  "every business now gets a blind second opinion, reusable for 45 days"
//             drawn verdict stamp + LogWindow built from the feature row's own numbers
//             (no runtime log exists for this product); holds to the end, no page/hub.
//
// Persistent element: the independence ledger (archetype 5) — a running tally of rows
// that accumulate and never disappear, confined to the y>=600 safe-bottom band.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow } from "./live-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k37.json";

const B1 = 15;
const B2 = 212;
const B3 = 347;
const B4 = 561;
const B5 = 734;
const END = 937;

/** Accent tuned for the dark stage (dawn's #2563EB reads fine, kept as-is). */
const ACCENT = "#2563EB";
const STAGE = "#101722";

// Ledger geometry (1280x720, below the effects' safe bottom at y~587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const ROW_X = [60, 360, 700, 980];
const ROW_W = [280, 320, 260, 200];

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const Row: React.FC<{ at: number; x: number; w: number; label: string; ok: boolean }> = ({ at, x, w, label, ok }) => {
  const frame = useCurrentFrame();
  const P = usePalette();
  const { fps } = useVideoConfig();
  if (frame < at) return null;
  const p = tween(sec(frame, at, fps), 0, 0.3, ease.power3Out);
  const tone = ok ? P.success : P.danger;
  return (
    <div style={{ position: "absolute", left: x, top: LT.y + 14, width: w, opacity: p }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div
          style={{
            width: 20,
            height: 20,
            borderRadius: 4,
            background: tone,
            flexShrink: 0,
            transform: `scale(${punchScale(sec(frame, at, fps), 0)})`,
          }}
        />
        <div style={{ fontSize: 13, fontWeight: 700, color: P.ink, lineHeight: 1.2 }}>{label}</div>
      </div>
    </div>
  );
};

const Ledger: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;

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
            boxShadow: "6px 6px 0 rgba(0,0,0,0.3)",
          }}
        />
        <div style={{ position: "absolute", left: LT.x + 14, top: LT.y - 20, fontSize: 12, fontWeight: 800, letterSpacing: 2, color: P.accent }}>
          INDEPENDENCE LEDGER
        </div>
      </Arrive>
      <Row at={B1 + 20} x={LT.x + ROW_X[0] - 20} w={ROW_W[0]} label="Text + photos read" ok />
      <Row at={B3 + 10} x={LT.x + ROW_X[1] - 20} w={ROW_W[1]} label="Independent of usual AI" ok />
      <Row at={B4 + 10} x={LT.x + ROW_X[2] - 20} w={ROW_W[2]} label="No browsing enforced" ok />
      <Row at={B5 + 10} x={LT.x + ROW_X[3] - 20} w={ROW_W[3]} label="45-day reuse" ok />
    </div>
  );
};

/** Small product plate naming Klient, b1 only — the viewer-test "name it in beat 1" rule. */
const ProductPlate: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1 || frame >= B2) return null;
  const box = { x: 40, y: 606 - 118, w: 440, h: 100 };
  return (
    <Arrive at={B1 + 10} kind="rise" box={box}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          background: P.card,
          border: `2px solid ${P.accentEdge}`,
          borderRadius: 6,
          padding: "14px 18px",
          fontFamily,
          boxShadow: "4px 4px 0 rgba(0,0,0,0.25)",
        }}
      >
        <div style={{ fontSize: 15, fontWeight: 800, color: P.accent, letterSpacing: 0.5 }}>Klient</div>
        <div style={{ fontSize: 12, fontWeight: 600, color: P.muted, marginTop: 4, lineHeight: 1.35 }}>
          A map-based CRM for finding local businesses in six Innlandet towns
        </div>
      </div>
    </Arrive>
  );
};

/** b5 — the drawn verdict stamp, holds to the end (no feature page/hub on the last beat). */
const VerdictStamp: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  const { fps } = useVideoConfig();
  if (frame < B5) return null;
  const p = tween(sec(frame, B5 + 10, fps), 0, 0.35, ease.power3Out);
  return (
    <div style={{ position: "absolute", left: 60, top: 0, width: 520, height: 720, display: "flex", alignItems: "center", justifyContent: "center", fontFamily }}>
      <div
        style={{
          padding: "28px 56px",
          border: `6px solid ${P.success}`,
          borderRadius: 10,
          color: P.success,
          fontSize: 54,
          fontWeight: 900,
          letterSpacing: 4,
          transform: `scale(${punchScale(sec(frame, B5 + 10, fps), 0)}) rotate(-4deg)`,
          opacity: p,
          background: "rgba(255,255,255,0.04)",
        }}
      >
        INDEPENDENT
      </div>
    </div>
  );
};

/** b2's cornerTags only fills 3 of its 4 corner slots (TL/TR/BR) — the bottom-left
 * quadrant is left empty by the effect itself. b4's statusFocus claims run left-
 * aligned, leaving the right half of the frame empty. Both fillers restate facts
 * already in that beat's own MotionInsert `data`, nothing new. */
const BottomLeftFact: React.FC<{ from: number; to: number; text: string }> = ({ from, to, text }) => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < from || frame >= to) return null;
  return (
    <Arrive at={from + 20} kind="rise" box={{ x: 60, y: 470, w: 380, h: 100 }}>
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 470,
          width: 380,
          padding: "16px 20px",
          background: P.card,
          border: `2px solid ${P.accentEdge}`,
          borderRadius: 6,
          fontFamily,
          boxShadow: "4px 4px 0 rgba(0,0,0,0.4)",
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 700, color: P.ink, lineHeight: 1.35 }}>{text}</div>
      </div>
    </Arrive>
  );
};

const RightSideFact: React.FC<{ from: number; to: number; text: string }> = ({ from, to, text }) => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < from || frame >= to) return null;
  return (
    <Arrive at={from + 20} kind="rise" box={{ x: 900, y: 220, w: 240, h: 260 }}>
      <div
        style={{
          position: "absolute",
          left: 900,
          top: 220,
          width: 240,
          padding: "18px 18px",
          background: P.card,
          border: `2px solid ${P.accentEdge}`,
          borderRadius: 6,
          fontFamily,
          boxShadow: "4px 4px 0 rgba(0,0,0,0.4)",
        }}
      >
        <div style={{ fontSize: 13, fontWeight: 700, color: P.ink, lineHeight: 1.4 }}>{text}</div>
      </div>
    </Arrive>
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
        plate={0.7}
        data={{
          line1: "One AI's read decided every campaign call",
          line2: "a wrong read went straight into the pitch",
          keywords: ["One AI's read", "wrong read"],
        }}
      />
      <ProductPlate />

      {/* b2 — no independent check existed (drawn) */}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.72}
        base={STAGE}
        data={{
          statement: "No independent check existed",
          tags: ["Dossier already written", "Texts already sent", "One model, one read"],
        }}
      />
      <BottomLeftFact from={B2} to={B3} text="The dossier and texts went out before any second read existed" />

      {/* b3 — ChatGPT reads independently, over the feature's own page */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "One AI's read only",
          to: "ChatGPT reads independently",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["Same site text, up to 20,000 characters", "Up to 12 photos, near-duplicates dropped", "Reads before my usual AI sees the case"],
        }}
      />

      {/* b4 — what disqualifies the opinion (drawn) */}
      <MotionInsert
        effect="statusFocus"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.72}
        base={STAGE}
        data={{
          title: "What counts as independent",
          claims: [
            { text: "Reasoned from text and photos", verdict: "yes" },
            { text: "Ran a search or any tool", verdict: "no" },
          ],
        }}
      />
      <RightSideFact from={B4} to={B5} text="Disqualified the moment it searches or calls a tool instead of just reading" />

      {/* b5 — the result: a blind opinion exists, reusable for 45 days. Holds to the end. */}
      <VerdictStamp />
      {frame >= B5 + 40 && (
        <LogWindow
          lines={[
            { t: "01", text: "Site text read — up to 20,000 characters", tone: "success" },
            { t: "02", text: "Up to 12 photos, near-duplicates dropped", tone: "success" },
            { t: "03", text: "No command run, no search, no tool call", tone: "success" },
            { t: "04", text: "Logged to the shared daily spending ledger", tone: "success" },
            { t: "05", text: "Stored apart from the first verdict — reusable 45 days", tone: "success" },
          ]}
          title="independent-review.md"
          from={B5 + 40}
          every={14}
          opacity={1}
          win={{ x: 640, y: 180, w: 580, h: 300 }}
          fontSize={20}
        />
      )}

      <Ledger />
    </AbsoluteFill>
  );
};

export const FeatureSecondBlindOpinionChatgptK37: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
