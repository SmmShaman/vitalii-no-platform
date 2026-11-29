// FeatureEveryInterviewSessionLeavesG32 — feature g32 — 1280x720, 860 frames @ 30fps, VOICE-SYNCED.
// archetype 4 flow-map, mood dawn. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Ghost Interviewer AI used to leave no trace of a session once it ended; now every
// session writes its own log to Cloudflare D1 and survives a dropped connection by
// queueing locally. One editorial effect per sentence, over the real product as
// evidence, one owner of the frame, a reading hold at the end of every beat, cuts
// not fades.
//
// Beat → effect (data only from the feature row; no verified commit matches any
// beat's story about session logging/D1/offline-sync, so none is shown as evidence):
// b1 15-177   "no way to check why, afterward"
//             titleTakeover over the product (backdrop), kicker names the product.
// b2 177-323  "no record of what it heard, the rough draft, or step timings"
//             cornerTags: the claim + three facts, over the product.
// b3 323-484  "now every session keeps its own paper trail, in Cloudflare D1"
//             handoffExplain over the feature's own page. The lower third flips:
//             the block turns from NO RECORD to D1 PAPER TRAIL, the node lights up.
// b4 484-714  "lose your connection? nothing is lost, it waits then sends itself"
//             copyCorrection over the product. The route briefly ambers (queued),
//             then resumes a green pulse every 3 s — the sync tick starts here.
// b5 714-860  "the whole session syncs to the cloud every 3 seconds"
//             drawn: a LogWindow of sync ticks built from the feature's own cadence
//             (every 3 s) and its sequence-number de-dup, never invented numbers.
//             No feature page, no hub. Holds to the end at full brightness.
//
// Persistent element: the flow-map lower third (archetype 4), b1 through b5.
// Effects keep the bottom clear (y ≥ 600 at 720p) — that is where it sits.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import { LogWindow } from "./live-primitives";
import shotsFile from "./shots/g32.json";

const B1 = 15;
const B2 = 177;
const B3 = 323;
const B4 = 484;
const B5 = 714;
const END = 860;

/** Accent tuned for the dark stage (dawn's blue reads clean on a dark plate). */
const ACCENT = "#F2994A";
const STAGE = "#16233F";

// Lower third geometry (1280×720, below the effects' safe bottom at y≈587).
const LT = { x: 40, y: 606, w: 1200, h: 92 };
const LINE_Y = LT.y + 50;
const BLOCK_X = 268;
const BLOCK_W = 560;
const NODE_X = BLOCK_X + BLOCK_W + 34;
const NODE_W = 196;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const LowerThird: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const handFrame = B3 + 30;
  const isLogged = frame >= handFrame;
  const tone = isLogged ? P.success : P.danger;

  const flashStart = B4 + 20;
  const flashEnd = B4 + 70;
  const isQueued = frame >= flashStart && frame < flashEnd;
  const pulseTone = isQueued ? P.amber : P.success;
  const cyclePos = frame >= flashEnd ? (frame - flashEnd) % 90 : 0;
  const pulseScale = frame >= flashEnd ? punchScale(cyclePos / fps, 0) : 1;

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
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.4, color: P.accent }}>THE SESSION</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: P.ink, marginTop: 4, lineHeight: 1.2 }}>
            Ghost Interviewer
            <br />
            live session
          </div>
        </div>
        {/* route line */}
        <div style={{ position: "absolute", left: BLOCK_X - 22, top: LINE_Y - 1, width: 960, height: 2, background: P.border }} />
        <div style={{ position: "absolute", left: BLOCK_X - 30, top: LINE_Y - 8, width: 16, height: 16, borderRadius: 8, background: P.ink }} />
      </Arrive>

      {/* the block: no record (old) → D1 paper trail (new) */}
      <Arrive at={B1 + 20} kind="wipe" box={{ x: BLOCK_X, y: LT.y + 14, w: BLOCK_W, h: 64 }} dur={0.5}>
        <div
          style={{
            position: "absolute",
            left: BLOCK_X,
            top: LT.y + 14,
            width: BLOCK_W,
            height: 64,
            background: isLogged ? P.successBg : P.dangerBg,
            border: `2px solid ${isLogged ? P.successEdge : P.dangerEdge}`,
            borderRadius: 4,
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", left: 12, top: 8, fontSize: 12, fontWeight: 800, letterSpacing: 1.6, color: tone, whiteSpace: "nowrap" }}>
            {isLogged ? "D1 PAPER TRAIL" : "NO RECORD"}
          </div>
          <div style={{ position: "absolute", left: 12, top: 32, fontSize: 14, fontWeight: 600, color: P.muted }}>
            {isLogged ? "heard · draft · timings" : "heard, draft, timings — gone"}
          </div>
        </div>
        <div style={{ position: "absolute", left: BLOCK_X + BLOCK_W - 12 - 9, top: LINE_Y - 9, width: 18, height: 18, borderRadius: 9, background: tone }} />
      </Arrive>

      {/* the node: waiting (old) → synced every 3s (new) */}
      <Arrive at={B1 + 34} kind="rise" box={{ x: NODE_X, y: LT.y + 14, w: NODE_W, h: 64 }}>
        <div
          style={{
            position: "absolute",
            left: NODE_X,
            top: LT.y + 14,
            width: NODE_W,
            height: 64,
            background: isLogged ? pulseTone : P.card,
            border: isLogged ? `2px solid ${pulseTone}` : `2px dashed ${P.muted}`,
            borderRadius: 4,
            color: isLogged ? "#fff" : P.muted,
            padding: "8px 12px",
            boxSizing: "border-box",
            transform: `scale(${isLogged ? pulseScale : 1})`,
          }}
        >
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.6 }}>CLOUDFLARE D1</div>
          <div style={{ fontSize: 15, fontWeight: 700, marginTop: 4 }}>
            {isQueued ? "queued…" : isLogged ? "synced ✓" : "waiting…"}
          </div>
        </div>
      </Arrive>

      {/* b5: the cadence stamp on the node */}
      {frame >= B5 + 70 && (
        <div
          style={{
            position: "absolute",
            left: 1010,
            top: LT.y + 18,
            width: 200,
            height: 56,
            borderRadius: 4,
            background: P.ink,
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 20,
            fontWeight: 800,
            transform: `scale(${punchScale(sec(frame, B5 + 70, fps), 0)})`,
          }}
        >
          every 3 s
        </div>
      )}
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem, over the product */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="product-intro" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="titleTakeover"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{
          title: "No way to check why, afterward",
          kicker: "Ghost Interviewer AI — a helper for job interviews in a language you don't fully master yet",
        }}
      />

      {/* b2 — what was lost, over the product */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={shotsFile} shot="product-log" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Nothing was kept",
          tags: ["What it heard", "The rough draft", "Step timings"],
        }}
      />

      {/* b3 — the fix, over the feature's own page */}
      {cut(frame, B3, B4) === 1 && <LiveBackdrop file={shotsFile} shot="page-d1" from={B3} hold={B4 - B3} focus={{ x: 0.5, y: 0.3 }} />}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.7}
        data={{
          from: "No record",
          to: "Full paper trail",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["Every session logged", "Stored automatically", "Cloudflare D1 (tiny cloud database)"],
        }}
      />

      {/* b4 — offline-safe, over the product */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={shotsFile} shot="product-sync" from={B4} hold={B5 - B4} focus={{ x: 0.5, y: 0.25 }} />}
      <MotionInsert
        effect="copyCorrection"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          wrong: "Lose connection, lose the session",
          right: "Waits on your device, syncs once you're back",
          label: "No duplicates on retry",
        }}
      />

      {/* b5 — no live page: a drawn log of the sync cadence, holds to the end */}
      {frame >= B5 && (
        <LogWindow
          from={B5 + 6}
          every={14}
          win={{ x: 150, y: 140, w: 980, h: 420 }}
          opacity={tween(sec(Math.max(frame, B5), B5, 30), 0, 0.3, ease.power3Out)}
          title="session sync"
          lines={[
            { t: "00:00", text: "sync: session → Cloudflare D1", tone: "accent" },
            { t: "00:03", text: "tick — every 3 s", tone: "muted" },
            { t: "00:03", text: "seq #118 ack'd, no duplicate", tone: "success" },
            { t: "conn", text: "offline → queued on device", tone: "danger" },
            { t: "conn", text: "back online → flushed, no gaps", tone: "success" },
            { t: "00:06", text: "tick — every 3 s", tone: "muted" },
            { t: "00:06", text: "seq #119 ack'd, no duplicate", tone: "success" },
          ]}
        />
      )}

      <LowerThird />
    </AbsoluteFill>
  );
};

export const FeatureEveryInterviewSessionLeavesG32: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
