// FeatureEveryGenerationAttemptShowsK44 — feature k44 — 1280x720, 836 frames @ 30fps, VOICE-SYNCED.
// archetype 3 card-deck, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat → effect (data only from the feature row, beats-k44.json and attempt-prompts.mjs):
// b1 15-237   "attempt three — correction or new idea? just a bare number"
//             statusFocus over the feature's own page: three unresolved claims resolve
//             to "just a bare number" — the problem, stated as a verdict board.
// b2 237-363  "each attempt tagged with its exact prompt"
//             timelineNodes over the page scrolled further: three attempts land as dated
//             milestones, attempt 3 lighting up last as the active one.
// b3 363-524  "a real edit opens a new number; a tiny correction keeps the old one"
//             quadrantPositioning over the hub: the two kinds of attempt plotted by how
//             different the edit is vs whether it opens a new prompt number.
// b4 524-689  "a fresh production run resets the count to prompt one"
//             featureMatrix over the hub scrolled further: the three behaviors against
//             what each one does to the attempt number, "fresh run" column lighting up.
// b5 689-836  "all three behaviors locked in by automated tests"
//             cardCounter on the dark stage, no backdrop (gate 2): three test cards land
//             and tick a count of 3 — test-attempt-prompts.mjs, the single tech caption.
//
// Persistent element: the card-deck lower-right (archetype 3) — a pile of three attempt
// cards that fans out once tagged (b2), re-sorts by kind (b3), collapses back to one card
// on the reset (b4, "Node script" badge — the clip's one tech-credibility caption lives
// here, not in b5), then re-fans into a checked grid once the tests lock it in (b5).

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, cut } from "./motion-primitives";
import { tween, ease, mix } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k44.json";

const B1 = 15;
const B2 = 237;
const B3 = 363;
const B4 = 524;
const B5 = 689;
const END = 836;

/** Sand's own accent (#B4531F) is too dark on the effects' dark plate — same fix as p75. */
const ACCENT = "#F08A4B";
const STAGE = "#1C1610";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// Three slots in the bottom band (y >= 600 at 720p, clear of every effect's upper zone).
const SLOT = [
  { x: 734, y: 616 },
  { x: 884, y: 616 },
  { x: 1034, y: 616 },
];
const CARD_W = 130;
const CARD_H = 72;
const PILE = [
  { dx: 0, dy: 0, rot: -5 },
  { dx: 7, dy: 4, rot: 2 },
  { dx: 14, dy: 8, rot: 8 },
];

type Phase = "piled" | "fanned" | "collapsed" | "checked";

const CardDeck: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  // Four states of the pile, one transition into each, then a hold.
  const toFan = tween(sec(frame, B2 + 6, fps), 0, 0.55, ease.power3Out);
  const toCollapse = tween(sec(frame, B4 + 6, fps), 0, 0.5, ease.power3Out);
  const toChecked = tween(sec(frame, B5 + 6, fps), 0, 0.55, ease.power3Out);

  const phase: Phase = frame >= B5 + 6 ? "checked" : frame >= B4 + 6 ? "collapsed" : frame >= B2 + 6 ? "fanned" : "piled";
  const fanned = mix(toFan, 0, 1);
  const collapsing = mix(toCollapse, 0, 1);
  const checking = mix(toChecked, 0, 1);

  const tags = ["A", "A", "B"];
  const kinds: ("correction" | "new" | "new")[] = ["correction", "correction", "new"];

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      {[0, 1, 2].map((i) => {
        // piled -> fanned: interpolate from PILE offset (around SLOT[0]) to its own slot.
        const pileX = SLOT[0].x + PILE[i].dx;
        const pileY = SLOT[0].y + PILE[i].dy;
        let x = mix(fanned, pileX, SLOT[i].x);
        let y = mix(fanned, pileY, SLOT[i].y);
        let rot = mix(fanned, PILE[i].rot, 0);

        // fanned -> collapsed: every card slides back onto the single reset slot.
        if (phase === "collapsed" || frame >= B4 + 6) {
          x = mix(collapsing, x, SLOT[0].x + PILE[i].dx * 0.4);
          y = mix(collapsing, y, SLOT[0].y + PILE[i].dy * 0.4);
          rot = mix(collapsing, rot, PILE[i].rot * 0.4);
        }

        // collapsed -> checked: re-fan to the final grid, now with a check mark.
        if (phase === "checked") {
          x = mix(checking, SLOT[0].x + PILE[i].dx * 0.4, SLOT[i].x);
          y = mix(checking, SLOT[0].y + PILE[i].dy * 0.4, SLOT[i].y);
          rot = mix(checking, PILE[i].rot * 0.4, 0);
        }

        const showTag = phase === "fanned" || (phase === "collapsed" && collapsing < 0.3);
        const showCheck = phase === "checked" && checking > 0.5;
        const label = phase === "piled" || (phase === "fanned" && fanned < 0.2) ? `#${i + 1}` : kinds[i] === "new" && phase === "fanned" ? "new #" : `#${i + 1}`;

        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              width: CARD_W,
              height: CARD_H,
              borderRadius: 4,
              background: P.card,
              border: `2px solid ${kinds[i] === "new" && showTag ? P.accentEdge : P.border}`,
              boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
              transform: `rotate(${rot}deg)`,
              padding: "8px 10px",
              boxSizing: "border-box",
              color: P.ink,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1, color: P.muted }}>ATTEMPT</div>
            <div style={{ fontSize: 22, fontWeight: 800, marginTop: 2 }}>{label}</div>
            {showTag && (
              <div
                style={{
                  position: "absolute",
                  right: -8,
                  top: -8,
                  width: 26,
                  height: 26,
                  borderRadius: 13,
                  background: kinds[i] === "new" ? P.accent : P.success,
                  color: "#fff",
                  fontSize: 13,
                  fontWeight: 800,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "2px solid #111",
                }}
              >
                {tags[i]}
              </div>
            )}
            {showCheck && (
              <div style={{ position: "absolute", right: 8, bottom: 6, fontSize: 20, fontWeight: 800, color: P.success }}>✓</div>
            )}
          </div>
        );
      })}

      {/* the reset badge — the clip's one tech-credibility caption */}
      {frame >= B4 + 20 && frame < B5 + 6 && (
        <div
          style={{
            position: "absolute",
            left: SLOT[0].x - 4,
            top: SLOT[0].y - 46,
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: 0.6,
            color: P.ink,
            background: P.card,
            border: `1px solid ${P.border}`,
            borderRadius: 3,
            padding: "3px 8px",
            opacity: tween(sec(frame, B4 + 20, fps), 0, 0.4, ease.power3Out),
          }}
        >
          <div>attempt-prompts.mjs — reset</div>
          <div style={{ fontSize: 9, fontWeight: 600, letterSpacing: 0.3, color: P.muted, marginTop: 1 }}>
            the script that resets the count
          </div>
        </div>
      )}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem: no way to tell correction from new idea, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="statusFocus"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.86}
        data={{
          title: "Attempt #3 — what is it?",
          claims: [
            { text: "A small fix of attempt #2", verdict: "unclear" },
            { text: "A brand-new idea", verdict: "unclear" },
            { text: "Just a bare number", verdict: "yes" },
          ],
        }}
      />

      {/* b2 — each attempt tagged with its exact prompt */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page2" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="timelineNodes"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.86}
        data={{
          activeIndex: 2,
          nodes: [
            { date: "Attempt 1", label: "Prompt A" },
            { date: "Attempt 2", label: "Prompt A (correction)" },
            { date: "Attempt 3", label: "Prompt B (new idea)" },
          ],
        }}
      />

      {/* b3 — a real edit opens a new number, a tiny correction keeps the old one */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B3} hold={B4 - B3} />}
      <MotionInsert
        effect="quadrantPositioning"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.86}
        data={{
          xLabel: "How different is the edit?",
          yLabel: "Opens a new number?",
          items: [
            { label: "Real edit", x: 85, y: 90 },
            { label: "Tiny correction", x: 12, y: 8 },
          ],
          focus: "Real edit",
        }}
      />

      {/* b4 — a fresh production run resets the count to prompt one */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="hub2" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="featureMatrix"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.86}
        data={{
          options: ["Correction", "New idea", "Fresh run"],
          rows: [
            { label: "Keeps old #", values: [true, false, false] },
            { label: "Opens new #", values: [false, true, false] },
            { label: "Resets to #1", values: [false, false, true] },
          ],
        }}
      />
      {frame >= B4 && frame < B5 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 150,
            width: 1280,
            textAlign: "center",
            fontFamily,
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: 1,
            color: P.muted,
            opacity: tween(sec(frame, B4 + 4, fps), 0, 0.3, ease.power2Out),
          }}
        >
          three rules, revealed one at a time — watch all three land
        </div>
      )}

      {/* b5 — locked in by automated tests, on the dark stage (gate 2: no feature page or hub here) */}
      <MotionInsert
        effect="cardCounter"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        base={STAGE}
        data={{
          countLabel: "behaviors",
          unit: "test",
          summary: "test-attempt-prompts.mjs — 3 / 3 passing",
          cards: [
            { label: "Correction keeps number", value: 1 },
            { label: "New edit opens number", value: 1 },
            { label: "Fresh run resets to 1", value: 1 },
          ],
        }}
      />

      {frame >= B5 && (
        <>
          <div
            style={{
              position: "absolute",
              left: 60,
              top: 40,
              fontFamily,
              fontSize: 16,
              fontWeight: 800,
              letterSpacing: 2,
              color: ACCENT,
              opacity: tween(sec(frame, B5, 30), 0.1, 0.4, ease.power2Out),
            }}
          >
            AUTOMATED TESTS
          </div>
          <div
            style={{
              position: "absolute",
              left: 900,
              top: 36,
              width: 300,
              padding: "8px 16px",
              borderRadius: 8,
              background: P.successBg,
              border: `2px solid ${P.successEdge}`,
              fontFamily,
              fontSize: 14,
              fontWeight: 800,
              color: P.success,
              textAlign: "center",
              opacity: tween(sec(frame, B5 + 15, 30), 0.2, 0.5, ease.power2Out),
            }}
          >
            ✓ 3 / 3 passing
          </div>
          <div
            style={{
              position: "absolute",
              left: 60,
              top: 612,
              width: 620,
              height: 90,
              borderRadius: 12,
              background: P.card,
              border: `2px solid ${P.border}`,
              display: "flex",
              alignItems: "center",
              gap: 16,
              padding: "0 24px",
              fontFamily,
              opacity: tween(sec(frame, B5 + 20, 30), 0.25, 0.5, ease.power2Out),
            }}
          >
            <div style={{ fontSize: 34 }}>✅</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <div style={{ fontSize: 16, fontWeight: 800, color: P.ink }}>
                test-attempt-prompts.mjs
              </div>
              <div style={{ fontSize: 12, fontWeight: 600, color: P.muted }}>
                the automated test file, run on every build
              </div>
            </div>
          </div>
        </>
      )}

      <CardDeck />

      {frame >= B1 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 14,
            width: 1280,
            textAlign: "center",
            fontFamily,
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 0.8,
            color: P.ink,
            textShadow: "0 1px 3px rgba(0,0,0,0.8)",
            opacity: tween(sec(frame, B1, fps), 0.15, 0.4, ease.power2Out),
          }}
        >
          KLIENT — tags every AI image/video attempt with its prompt
        </div>
      )}
    </AbsoluteFill>
  );
};

export const FeatureEveryGenerationAttemptShowsK44: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
