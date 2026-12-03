// FeatureKlientKeepsLast10K09 — feature k09 — 1280x720, 955 frames @ 30fps, VOICE-SYNCED.
// archetype 5 ledger, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Klient — map-based CRM for local businesses in six Innlandet towns.
//
// Beat → effect (data only from the feature row, see vo-scripts/feature-vo/meta-k09.json):
// b1 15-201  "re-running the analysis used to erase the last one, worse crawl = silent loss"
//            cornerTags over the feature's own page (the only verified live backdrop tonight).
//            Ledger: 1/10 kept — nothing archived yet.
// b2 210-462 "a bit of Node.js code now notices the old run before it's overwritten, and
//            copies it, photos included, into its own folder" (the one tech name + gloss)
//            LogWindow — the archiver's own log lines, built only from the facts in the
//            feature row (detect → copy → save → index → trim), never invented numbers.
// b3 471-611 "a new card lets me pick two past runs and compare them side by side"
//            featureMatrix, dark stage — drawn only, no backdrop: the matching commit
//            (f5502ad) is not on tonight's verified-URL list, so the mechanism is drawn
//            instead of recorded live. Ledger: two entries highlighted as "Run A / Run B".
// b4 620-782 "I can check today's result against last time, instead of trusting the newest
//            by default" — copyCorrection, dark stage.
// b5 791-910 "nothing gets lost anymore — every business keeps its last ten"
//            ratioBars 1 vs 10, dark stage, holds to the end, no fade. Ledger ends full,
//            10/10 — the drawn result, not a live page.
//
// Persistent element: the ledger lower third (archetype 5), ten numbered slots, B1 through END.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow } from "./live-primitives";
import { punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k09.json";

const B1 = 15;
const B2 = 210;
const B3 = 471;
const B4 = 620;
const B5 = 791;
const END = 955;

const ACCENT = "#0B7A5A";
const STAGE = "#0D1F16";

// Lower third geometry (1280×720, below the effects' safe bottom).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const SLOT_W = 88;
const SLOT_GAP = 8;
const SLOT_X = Array.from({ length: 10 }, (_, i) => 268 + i * (SLOT_W + SLOT_GAP));

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const litCountFor = (frame: number) => {
  if (frame >= B5) return 10;
  if (frame >= B4) return 8;
  if (frame >= B3) return 6;
  if (frame >= B2) return 4;
  return 1;
};

const LowerThird: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;

  const litCount = litCountFor(frame);
  const comparing = frame >= B3 && frame < B4;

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
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.4, color: P.accent }}>KLIENT</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: P.ink, marginTop: 4, lineHeight: 1.2 }}>
            CRM for local
            <br />
            businesses, 6 towns
          </div>
        </div>
        <div style={{ position: "absolute", left: SLOT_X[0], top: LT.y + 6, fontSize: 12, fontWeight: 800, letterSpacing: 1.6, color: P.muted }}>
          {litCount} / 10 ANALYSES KEPT
        </div>
      </Arrive>

      {SLOT_X.map((x, i) => {
        const lit = i < litCount;
        const highlighted = comparing && (i === 4 || i === 5);
        return (
          <Arrive key={i} at={B1 + 20 + i * 2} kind="rise" box={{ x, y: LT.y + 26, w: SLOT_W, h: 40 }}>
            <div
              style={{
                position: "absolute",
                left: x,
                top: LT.y + 26,
                width: SLOT_W,
                height: 40,
                background: lit ? P.successBg : P.card,
                border: highlighted ? `2px solid ${P.accent}` : lit ? `2px solid ${P.successEdge}` : `2px dashed ${P.muted}`,
                borderRadius: 4,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxSizing: "border-box",
              }}
            >
              <div style={{ fontSize: 14, fontWeight: 800, color: highlighted ? P.accent : lit ? P.success : P.muted }}>
                {String(i + 1).padStart(2, "0")}
              </div>
            </div>
          </Arrive>
        );
      })}

      {/* b2: the one tech-credibility tag, with its gloss */}
      {frame >= B2 && frame < B3 && (
        <div
          style={{
            position: "absolute",
            left: SLOT_X[0],
            top: LT.y - 30,
            fontSize: 14,
            fontWeight: 800,
            color: "#fff",
            background: P.ink,
            padding: "6px 12px",
            borderRadius: 4,
            transform: `scale(${punchScale(sec(frame, B2, 30), 0)})`,
          }}
        >
          Node.js — the code that archives the old run
        </div>
      )}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem, over the feature's own page (the only verified live backdrop) */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Re-run erased the last one",
          tags: ["No history kept", "Worse crawl = silent loss", "Newest trusted blindly"],
        }}
      />

      {/* b2 — the product running: the archiver's own log, dark stage */}
      {frame >= B2 && frame < B3 && (
        <AbsoluteFill style={{ background: STAGE }}>
          <LogWindow
            title="archive-run.mjs"
            from={B2}
            every={16}
            opacity={1}
            win={{ x: 150, y: 170, w: 980, h: 420 }}
            lines={[
              { t: "#1", text: "detected previous run before overwrite", tone: "accent" },
              { t: "#2", text: "copying prompts + photos ...", tone: "muted" },
              { t: "#3", text: "saved to archive/<run-id>/", tone: "success" },
              { t: "#4", text: "index updated: keeping last 10", tone: "success" },
              { t: "#5", text: "older entries trimmed beyond 10", tone: "muted" },
            ]}
          />
        </AbsoluteFill>
      )}

      {/* b3 — the compare card, drawn only (no verified commit URL tonight) */}
      <MotionInsert
        effect="featureMatrix"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        base={STAGE}
        data={{
          options: ["Run A", "Run B"],
          rows: [
            { label: "Prompts", values: ["5 prompts", "5 prompts"] },
            { label: "Style", values: ["Lifestyle", "Studio"] },
            { label: "Photos", values: [true, true] },
            { label: "Notes", values: ["-", "Updated"] },
          ],
        }}
      />
      {/* WAVE C fix: featureMatrix's own footprint is small and centered — these bands restate
          the same comparison across the empty top strip and the gap above the ledger. */}
      {cut(frame, B3, B4) === 1 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 1280,
              height: 56,
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              background: "rgba(0,0,0,0.4)",
              borderBottom: `2px solid ${ACCENT}`,
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 2, color: "#fff" }}>RUN A vs RUN B</div>
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 540,
              width: 1280,
              height: 56,
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              background: "rgba(0,0,0,0.4)",
              borderTop: `2px solid ${ACCENT}`,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.6, color: "#EDEDED" }}>
              4 fields compared side by side — prompts, style, photos, notes
            </div>
          </div>
        </>
      )}

      {/* b4 — the belief correction, dark stage */}
      <MotionInsert
        effect="copyCorrection"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{
          wrong: "Always trusted the newest crawl",
          right: "Checked against last run first",
          label: "Now",
        }}
      />

      {/* b5 — the result, drawn, holds to the end, no fade */}
      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        base={STAGE}
        data={{
          title: "Analyses kept per business",
          a: { label: "Before", value: 1 },
          b: { label: "Now", value: 10 },
          unit: "analyses",
          caption: "x10 more history",
        }}
      />
      {frame >= B5 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 1280,
              height: 56,
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              background: "rgba(0,0,0,0.4)",
              borderBottom: `2px solid ${ACCENT}`,
            }}
          >
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 2, color: "#fff" }}>
              ANALYSES KEPT PER BUSINESS
            </div>
          </div>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 540,
              width: 1280,
              height: 56,
              display: "flex",
              alignItems: "center",
              padding: "0 36px",
              background: "rgba(0,0,0,0.4)",
              borderTop: `2px solid ${ACCENT}`,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, letterSpacing: 0.6, color: "#EDEDED" }}>
              1 → 10 analyses kept per business · x10 more history
            </div>
          </div>
        </>
      )}

      <LowerThird />
    </AbsoluteFill>
  );
};

export const FeatureKlientKeepsLast10K09: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
