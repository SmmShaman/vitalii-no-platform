// FeatureKlientsDirectorCanReadK36 — feature k36 — 1280x720, 910 frames @ 30fps, VOICE-SYNCED.
// archetype 4 flow-map, mood slate. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// None of this feature's three commits (a120d8e rollback, eb1dc51 campaign split —
// that is k35's commit, d9ea6b2 round history) says what any of these five sentences
// say, so no commit diff is shown as evidence (feature-motion rule: only show a commit
// in the beat its message proves). The mechanism is drawn instead, with the real names
// from the feature text — read-page order, rule version, the 120px floor.
//
// Beat → effect (data only from the feature row; no commit qualifies):
// b1 15-157   "a firm's site held one more page, no way to fetch it"
//             keywordCaption over the feature's own page (backdrop). Lower third:
//             the FIRM'S SITE node lights red/dashed — the route stops there.
// b2 157-305  "a card never said which rule judged it, or how outdated"
//             cornerTags over the features hub (a page that is itself a wall of
//             cards). Lower third: the CARD node appears, red/dashed, unlabeled.
// b3 305-459  "a read-page order lets it pull one more real page"
//             handoffExplain over the feature page, scrolled further. Lower third:
//             the token crawls on to a new READ-PAGE node, which lights green.
// b4 459-632  "every card shows which rule version made the call, how far behind"
//             statusFocus on a dark plate (no legitimate recording for this UI).
//             Lower third: the CARD node flips from dashed red to solid green.
// b5 632-910  "small photos used to vanish; now under 120px gets flagged, not dropped"
//             drawn: the route branches out of the CARD node into two outcomes
//             (≥120px kept, <120px flagged) while a LogWindow shows the director
//             actually running the check. Holds to the end at full brightness.
//
// Persistent element: the flow-map lower third (archetype 4), b1 through b5 — it
// is the only thing that survives every beat, and it keeps changing (a new node,
// a colour flip, a branch) so nothing sits still for more than one beat.
// Product plate ("KLIENT") lands in b1 and stays, naming the product up front.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow } from "./live-primitives";
import { tween, ease, mix, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k36.json";

const B1 = 15;
const B2 = 157;
const B3 = 305;
const B4 = 459;
const B5 = 632;
const END = 910;

/** Accent tuned to read on the dark plate (slate's own #0E7490 is too muted there). */
const ACCENT = "#38BDF8";
const STAGE = "#101826";

// Lower third geometry (1280×720, below the effects' safe bottom at y≈587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const LINE_Y = LT.y + 50;
const NODE_Y = LT.y + 14;
const NODE_H = 64;
const LABEL_W = 190;
const NODE_A_X = 250; // FIRM'S SITE
const NODE_A_W = 150;
const NODE_B_X = NODE_A_X + NODE_A_W + 30; // READ-PAGE
const NODE_B_W = 170;
const NODE_C_X = NODE_B_X + NODE_B_W + 30; // CARD
const NODE_C_W = 190;
const BRANCH_X = NODE_C_X + NODE_C_W + 25;
const BRANCH_W = 165;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const LowerThird: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  // b1: token sits stuck at NodeA (red). b3: it crawls on to NodeB. b4: on to NodeC.
  const toB = tween(sec(frame, B3 + 30, fps), 0, 0.6, ease.power3InOut);
  const toC = tween(sec(frame, B4 + 30, fps), 0, 0.6, ease.power3InOut);
  const aCx = NODE_A_X + NODE_A_W / 2;
  const bCx = NODE_B_X + NODE_B_W / 2;
  const cCx = NODE_C_X + NODE_C_W / 2;
  const tokenX = frame >= B4 + 30 ? mix(toC, bCx, cCx) : frame >= B3 + 30 ? mix(toB, aCx, bCx) : aCx;
  const tokenLit = frame >= B3 + 30;
  const cardLit = frame >= B4 + 30;
  const tone = tokenLit ? P.success : P.danger;

  // b5: the route forks out of NodeC into kept (≥120px) and flagged (<120px).
  const d1 = frame >= B5 + 40 ? punchScale(sec(frame, B5 + 40, fps), 0) : 0;
  const d2 = frame >= B5 + 55 ? punchScale(sec(frame, B5 + 55, fps), 0) : 0;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      {/* product plate + route line — persists from b1 */}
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
            map CRM for six
            <br />
            Innlandet towns
          </div>
        </div>
        <div style={{ position: "absolute", left: NODE_A_X - 20, top: LINE_Y - 1, width: BRANCH_X + BRANCH_W - NODE_A_X, height: 2, background: P.border }} />
      </Arrive>

      {/* NodeA — FIRM'S SITE, lit red/dashed: the route stops here in b1-b2 */}
      <Arrive at={B1 + 20} kind="rise" box={{ x: NODE_A_X, y: NODE_Y, w: NODE_A_W, h: NODE_H }}>
        <div
          style={{
            position: "absolute",
            left: NODE_A_X,
            top: NODE_Y,
            width: NODE_A_W,
            height: NODE_H,
            background: tokenLit ? P.successBg : P.dangerBg,
            border: `2px ${tokenLit ? "solid" : "dashed"} ${tokenLit ? P.successEdge : P.dangerEdge}`,
            borderRadius: 4,
            padding: "8px 10px",
            boxSizing: "border-box",
          }}
        >
          <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: tokenLit ? P.success : P.danger }}>
            FIRM&apos;S SITE
          </div>
          <div style={{ fontSize: 13, fontWeight: 700, color: P.ink, marginTop: 4 }}>
            {tokenLit ? "extra page read" : "1 page only"}
          </div>
        </div>
      </Arrive>

      {/* NodeC — CARD, appears red/dashed in b2, flips to solid green at B4+30 */}
      {frame >= B2 + 16 && (
        <Arrive at={B2 + 16} kind="rise" box={{ x: NODE_C_X, y: NODE_Y, w: NODE_C_W, h: NODE_H }}>
          <div
            style={{
              position: "absolute",
              left: NODE_C_X,
              top: NODE_Y,
              width: NODE_C_W,
              height: NODE_H,
              background: cardLit ? P.success : P.card,
              border: cardLit ? `2px solid ${P.success}` : `2px dashed ${P.muted}`,
              color: cardLit ? "#fff" : P.muted,
              borderRadius: 4,
              padding: "8px 12px",
              boxSizing: "border-box",
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.4 }}>CARD</div>
            <div style={{ fontSize: 13, fontWeight: 700, marginTop: 4 }}>
              {cardLit ? "rule + version shown" : "which rule? unknown"}
            </div>
          </div>
        </Arrive>
      )}

      {/* NodeB — READ-PAGE, lights green once the token reaches it in b3 */}
      {frame >= B3 + 10 && (
        <Arrive at={B3 + 10} kind="rise" box={{ x: NODE_B_X, y: NODE_Y, w: NODE_B_W, h: NODE_H }}>
          <div
            style={{
              position: "absolute",
              left: NODE_B_X,
              top: NODE_Y,
              width: NODE_B_W,
              height: NODE_H,
              background: tokenLit ? P.successBg : P.card,
              border: `2px solid ${tokenLit ? P.successEdge : P.border}`,
              borderRadius: 4,
              padding: "8px 10px",
              boxSizing: "border-box",
            }}
          >
            <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: 1.4, color: tokenLit ? P.success : P.muted }}>
              READ-PAGE ORDER
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: P.ink, marginTop: 4 }}>+1 page, on demand</div>
          </div>
        </Arrive>
      )}

      {/* the travelling token */}
      <div
        style={{
          position: "absolute",
          left: tokenX - 9,
          top: LINE_Y - 9,
          width: 18,
          height: 18,
          borderRadius: 9,
          background: tone,
        }}
      />

      {/* b5 — the route forks: kept (≥120px) vs flagged (<120px) */}
      {d1 > 0 && (
        <div
          style={{
            position: "absolute",
            left: BRANCH_X,
            top: NODE_Y,
            width: BRANCH_W,
            height: 28,
            borderRadius: 4,
            background: P.success,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12,
            fontWeight: 800,
            transform: `scale(${d1})`,
          }}
        >
          ≥120px — kept
        </div>
      )}
      {d2 > 0 && (
        <div
          style={{
            position: "absolute",
            left: BRANCH_X,
            top: NODE_Y + 36,
            width: BRANCH_W,
            height: 28,
            borderRadius: 4,
            background: P.amber,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 12,
            fontWeight: 800,
            transform: `scale(${d2})`,
          }}
        >
          &lt;120px — flagged
        </div>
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
          line1: "A firm's site held one more page",
          line2: "the director had no way to go get it",
          keywords: ["one more page", "no way"],
        }}
      />

      {/* b2 — every card's blind spot, over the hub (a wall of cards) */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="hub" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "A card never said which rule made it",
          tags: ["No rule shown", "No version shown", "Outdated? unknown", "Found by digging logs"],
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
          from: "No way to fetch extra page",
          to: "read-page order",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["One extra page, same firm's host", "Capped per incident", "Capped per day"],
        }}
      />

      {/* b4 — what every card shows now, on a dark plate (no legitimate recording of this UI) */}
      <MotionInsert
        effect="statusFocus"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{
          title: "On every card now",
          claims: [
            { text: "Which rule built this card", verdict: "yes" },
            { text: "How far behind it is", verdict: "yes" },
            { text: "Visible at a glance now", verdict: "yes" },
          ],
        }}
      />
      {/* WAVE C FIX (2026-12-17): statusFocus's own claims block already spans nearly the
          whole stage but only paints thin text/icons — left the top band bare (29/48). The
          LowerThird strip only occupies y 606-698, so the open band here is the top, not the
          bottom; filled with a wide bordered strip restating the payoff. */}
      {cut(frame, B4, B5) === 1 && (
        <div
          style={{
            position: "absolute",
            left: 150,
            top: 34,
            width: 980,
            height: 88,
            background: "rgba(56,189,248,0.12)",
            border: `2px solid ${ACCENT}`,
            borderRadius: 6,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            padding: "0 32px",
            boxSizing: "border-box",
            fontFamily,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2.4, color: "#7DD3FC" }}>RESULT</div>
          <div style={{ fontSize: 21, fontWeight: 800, color: "#F1F8FF", marginTop: 6, lineHeight: 1.3 }}>
            No more digging through logs to find which rule ran
          </div>
        </div>
      )}

      {/* b5 — the result: the director actually running the 120px check, holds to the end */}
      <LogWindow
        title="director log"
        from={B5}
        every={32}
        opacity={cut(frame, B5, END) === 1 || frame >= END - 1 ? 1 : 0}
        win={{ x: 150, y: 170, w: 980, h: 410 }}
        fontSize={22}
        lines={[
          { t: "read-page", text: "fetched 1 extra page, same host", tone: "accent" },
          { t: "analysis", text: "card tagged with its rule version", tone: "success" },
          { t: "card", text: "shows rule used + how far behind", tone: "ink" },
          { t: "fetchImage", text: "photo 86×64 — below 120px floor", tone: "danger" },
          { t: "result", text: "flagged: \"too small\" — kept, not dropped", tone: "success" },
          { t: "result", text: "photos ≥120px: considered and listed", tone: "success" },
        ]}
      />

      <LowerThird />
    </AbsoluteFill>
  );
};

export const FeatureKlientsDirectorCanReadK36: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
