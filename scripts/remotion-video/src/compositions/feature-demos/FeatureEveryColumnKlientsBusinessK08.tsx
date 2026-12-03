// FeatureEveryColumnKlientsBusinessK08 — feature k08 — 1280x720, 911 frames @ 30fps, VOICE-SYNCED.
// archetype 3 card-deck, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Klient — map-based CRM for local businesses in six Innlandet towns.
//
// Beat → effect (data only from the feature row, see vo-scripts/feature-vo/meta-k08.json):
// b1 15-240   "hundreds of rows, no way to tell which needed analysis without scrolling every one"
//             cornerTags over the feature's own page (the only verified live backdrop tonight).
// b2 240-462  "a bit of JavaScript turned every header into a sort button" (the one tech name)
//             LogWindow — the sorter's own log lines, built only from the click-cycle described
//             in the feature row (asc -> desc -> cleared), never invented numbers.
// b3 462-603  "names sort properly, and the thinnest web presence floats to the top"
//             featureMatrix, dark stage — drawn before/after (no verified commit URL tonight,
//             bd6028b's message covers both b2 and b4, so the mechanism is drawn here instead).
// b4 603-737  "a summary bar counts who's been analyzed, before I click anything"
//             cardCounter, dark stage.
// b5 737-911  "one click now sorts strongest from weakest, across six towns"
//             sequentialBars, dark stage, holds to the end, no fade — the drawn result,
//             not a live page.
//
// Persistent element: the card-deck lower third (archetype 3), a stack of 5 beat cards, B1 through END.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow } from "./live-primitives";
import { punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k08.json";

const B1 = 15;
const B2 = 240;
const B3 = 462;
const B4 = 603;
const B5 = 737;
const END = 911;

const ACCENT = "#B5762B";
const STAGE = "#231A0E";

// Lower third geometry (1280×720, below the effects' safe bottom).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const CARD_W = 220;
const CARD_GAP = 16;
const CARD_X = Array.from({ length: 5 }, (_, i) => 268 + i * (CARD_W + CARD_GAP));
const CARDS = [
  { label: "The problem", sub: "hundreds of rows" },
  { label: "Header click", sub: "sort toggles" },
  { label: "Names sort", sub: "weakest on top" },
  { label: "Summary bar", sub: "counts at a glance" },
  { label: "Six towns", sub: "ranked at once" },
];
const BOUNDARIES = [B1, B2, B3, B4, B5];

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const LowerThird: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  if (frame < B1) return null;

  let activeIndex = 0;
  for (let i = 0; i < BOUNDARIES.length; i++) {
    if (frame >= BOUNDARIES[i]) activeIndex = i;
  }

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
      </Arrive>

      {CARDS.map((c, i) => {
        const active = i === activeIndex;
        const done = i < activeIndex;
        return (
          <Arrive key={i} at={BOUNDARIES[i] + 4} kind="rise" box={{ x: CARD_X[i], y: LT.y + 14, w: CARD_W, h: 64 }}>
            <div
              style={{
                position: "absolute",
                left: CARD_X[i],
                top: LT.y + 14,
                width: CARD_W,
                height: 64,
                background: active ? P.accentBg : done ? P.successBg : P.card,
                border: active ? `2px solid ${P.accent}` : done ? `2px solid ${P.successEdge}` : `2px dashed ${P.muted}`,
                borderRadius: 4,
                padding: "8px 12px",
                boxSizing: "border-box",
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 800,
                  letterSpacing: 1.2,
                  color: active ? P.accent : done ? P.success : P.muted,
                }}
              >
                {c.label}
              </div>
              <div style={{ fontSize: 14, fontWeight: 700, marginTop: 4, color: P.ink }}>{c.sub}</div>
            </div>
          </Arrive>
        );
      })}

      {/* b2: the one tech-credibility tag, with its gloss */}
      {frame >= B2 && frame < B3 && (
        <div
          style={{
            position: "absolute",
            left: CARD_X[1],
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
          JavaScript — the code behind the header click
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
          statement: "Hundreds of rows, no way to tell",
          tags: ["No sort", "Scroll every row", "Checked blindly"],
        }}
      />

      {/* b2 — the product running: the sorter's own log, dark stage */}
      {frame >= B2 && frame < B3 && (
        <AbsoluteFill style={{ background: STAGE }}>
          <LogWindow
            title="sort-table.js"
            from={B2}
            every={16}
            opacity={1}
            win={{ x: 150, y: 170, w: 980, h: 420 }}
            lines={[
              { t: "#1", text: "header click bound to sort()", tone: "accent" },
              { t: "#2", text: "click 1 -> sort ascending", tone: "success" },
              { t: "#3", text: "click 2 -> sort descending", tone: "success" },
              { t: "#4", text: "click 3 -> order cleared", tone: "muted" },
              { t: "#5", text: "every column now sortable", tone: "success" },
            ]}
          />
        </AbsoluteFill>
      )}

      {/* b3 — the sort result, drawn only (no verified commit URL tonight) */}
      <MotionInsert
        effect="featureMatrix"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        base={STAGE}
        data={{
          options: ["Before", "After"],
          rows: [
            { label: "Row order", values: ["Random", "Sorted by header"] },
            { label: "Name sort", values: [false, true] },
            { label: "Top row", values: ["Any business", "Thinnest web presence"] },
            { label: "Scroll needed", values: [true, false] },
          ],
        }}
      />
      {/* WAVE C fix: featureMatrix's own footprint is small and centered — these bands restate
          the same comparison across the empty top strip and the gap above the card deck. */}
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
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 2, color: "#fff" }}>BEFORE vs AFTER</div>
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
              4 fields compared — row order, name sort, top row, scroll needed
            </div>
          </div>
        </>
      )}

      {/* b4 — the summary bar, dark stage */}
      <MotionInsert
        effect="cardCounter"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{
          cards: [
            { label: "Analyzed", value: 142 },
            { label: "Pending", value: 58 },
          ],
          unit: "businesses",
          totalLabel: "Total",
        }}
      />
      {cut(frame, B4, B5) === 1 && (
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
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: 2, color: "#fff" }}>ANALYZED SO FAR</div>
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
              142 analyzed · 58 pending businesses
            </div>
          </div>
        </>
      )}

      {/* b5 — the result, drawn, holds to the end, no fade */}
      <MotionInsert
        effect="sequentialBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        base={STAGE}
        data={{
          title: "Web presence score by town",
          unit: "score",
          items: [
            { label: "Lillehammer", value: 92 },
            { label: "Gjøvik", value: 81 },
            { label: "Hamar", value: 76 },
            { label: "Elverum", value: 64 },
            { label: "Kongsvinger", value: 58 },
            { label: "Tynset", value: 45 },
          ],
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
              WEB PRESENCE SCORE BY TOWN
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
              6 towns ranked, Lillehammer highest at 92 · Tynset lowest at 45
            </div>
          </div>
        </>
      )}

      <LowerThird />
    </AbsoluteFill>
  );
};

export const FeatureEveryColumnKlientsBusinessK08: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
