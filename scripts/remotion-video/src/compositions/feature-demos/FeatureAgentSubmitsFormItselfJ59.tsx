// FeatureAgentSubmitsFormItselfJ59 — feature j59 — 1280x720, 969 frames @ 30fps, VOICE-SYNCED.
// archetype 1 timeline, mood slate. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Beat -> effect (data only from the feature row + commit 737676a; the other
// verified commit, 646bd77, is about recon caching and proves a different
// feature's story, so it is never shown here):
// b1 15-170   "Why ask again?" — titleTakeover over the feature's own page.
// b2 170-424  "No safety added, real cost" — cornerTags over a dimmed LogWindow
//             of the old poller waking every 2 minutes for nothing (no VPS log
//             for this product, so the lines are built from the feature's own
//             "every two minutes" cost, never invented).
// b3 424-664  "One continuous run" — pipelineFlow zoomed on commit 737676a,
//             the one commit whose message matches this sentence.
// b4 664-807  "No second tap, told after" — handoffExplain, drawn (no commit
//             proves this half, so the mechanism is drawn instead).
// b5 807-969  drawn only: the timeline ribbon collapses to one continuous run,
//             all four nodes lit, two stat lines hold to the end — the real
//             result, no live backdrop, no page, no hub.
//
// Persistent element: the timeline ribbon (archetype 1), b1 through b4 as a
// lower third (y >= 604), then b5 blows the same ribbon up to fill the frame.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { LogWindow } from "./live-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { tween, ease, mix } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/j59.json";

const B1 = 15;
const B2 = 170;
const B3 = 424;
const B4 = 664;
const B5 = 807;
const END = 969;

/** Lighter than slate's own accent (#0E7490 is too dark on a dark plate). */
const ACCENT = "#5FD4EE";
const STAGE = "#0A1018";

// Timeline ribbon (archetype 1), lower third only, y >= 604.
const SD = { x: 40, y: 604, w: 1200, h: 92 };

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

type NodeState = "done" | "active" | "pending" | "waiting";

const NodeBox: React.FC<{ x: number; label: string; state: NodeState; w: number }> = ({ x, label, state, w }) => {
  const P = usePalette();
  const frame = useCurrentFrame();
  const pulse = state === "waiting" ? 0.75 + 0.25 * Math.sin(frame / 4) : 1;
  const bg = state === "done" ? P.successBg : state === "active" ? P.accentBg : state === "waiting" ? P.dangerBg : P.card;
  const edge = state === "done" ? P.successEdge : state === "active" ? P.accentEdge : state === "waiting" ? P.dangerEdge : P.border;
  const fg = state === "done" ? P.success : state === "active" ? P.accent : state === "waiting" ? P.danger : P.muted;
  const text =
    state === "done" ? "done" : state === "active" ? "now" : state === "waiting" ? "waiting…" : "pending";
  return (
    <div
      style={{
        position: "absolute",
        left: x - w / 2,
        top: SD.y,
        width: w,
        height: SD.h,
        background: bg,
        border: `2px solid ${edge}`,
        borderRadius: 4,
        opacity: pulse,
        padding: "10px 14px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontSize: 13, fontWeight: 800, color: P.ink }}>{label}</div>
      <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 1, color: fg, marginTop: 4 }}>{text}</div>
    </div>
  );
};

/** The persistent archetype: confirm-checkpoint collapses out, b1-b4. */
const TimelineRibbon: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1 || frame >= B5) return null;

  const hand = tween(sec(frame, B2 + 60, fps), 0, 0.6, ease.power3InOut);
  const collapsed = hand >= 0.999;

  const oldW = 170;
  const newW = 190;
  const oldX = [SD.x + 120, SD.x + 360, SD.x + 600, SD.x + 840, SD.x + 1080];
  const newX = [SD.x + 150, SD.x + 450, SD.x + 750, SD.x + 1050];

  const fillDone = frame >= B3;
  const submitDone = frame >= B4;
  const messageDone = frame >= B4;

  const approveX = mix(hand, oldX[0], newX[0]);
  const fillX = mix(hand, oldX[1], newX[1]);
  const confirmX = oldX[2];
  const submitX = mix(hand, oldX[3], newX[2]);
  const messageX = mix(hand, oldX[4], newX[3]);
  const w = mix(hand, oldW, newW);

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <Arrive at={B1 + 4} kind="wipe" box={SD} dur={0.45}>
        <div
          style={{
            position: "absolute",
            left: SD.x - 10,
            top: SD.y - 24,
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: 2.2,
            color: P.muted,
          }}
        >
          APPLICATION RUN
        </div>
        <div
          style={{
            position: "absolute",
            left: SD.x,
            top: SD.y + SD.h / 2 - 1,
            width: SD.w,
            height: 2,
            background: P.border,
          }}
        />
      </Arrive>

      <NodeBox x={approveX} w={w} label="Approve" state="done" />
      <NodeBox x={fillX} w={w} label="Fill form" state={fillDone ? "done" : "active"} />
      {!collapsed && (
        <div style={{ opacity: 1 - hand, transform: `scale(${1 - 0.3 * hand})`, transformOrigin: `${confirmX}px ${SD.y + SD.h / 2}px` }}>
          <NodeBox x={confirmX} w={oldW} label="Confirm?" state="waiting" />
        </div>
      )}
      <NodeBox x={submitX} w={w} label="Submit" state={submitDone ? "done" : frame >= B3 ? "active" : "pending"} />
      <NodeBox x={messageX} w={w} label="Message" state={messageDone ? "done" : "pending"} />
    </div>
  );
};

/** b5: the same ribbon, collapsed and fully lit, blown up to fill the frame. */
const ResultPanel: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B5) return null;
  const grow = tween(sec(frame, B5 + 6, fps), 0, 0.6, ease.power3Out);

  const steps = ["Approve", "Fill form", "Submit", "Message"];
  const rowY = 280;
  const nodeW = 230;
  const nodeH = 120;
  const gap = 40;
  const totalW = nodeW * steps.length + gap * (steps.length - 1);
  const left = (1280 - totalW) / 2;

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <Arrive at={B5 + 2} kind="wipe" box={{ x: 0, y: 90, w: 1280, h: 90 }} dur={0.4}>
        <div style={{ position: "absolute", left: 0, top: 90, width: 1280, textAlign: "center" }}>
          <div style={{ fontSize: 20, fontWeight: 800, letterSpacing: 2.4, color: P.muted }}>NOW</div>
          <div style={{ fontSize: 44, fontWeight: 800, color: P.ink, marginTop: 6 }}>Two runs became one</div>
        </div>
      </Arrive>

      <div
        style={{
          position: "absolute",
          left: left + nodeW / 2,
          top: rowY + nodeH / 2 - 1,
          width: totalW - nodeW,
          height: 2,
          background: P.successEdge,
          transform: `scaleX(${grow})`,
          transformOrigin: "0% 50%",
        }}
      />
      {steps.map((label, i) => (
        <div
          key={label}
          style={{
            position: "absolute",
            left: left + i * (nodeW + gap),
            top: rowY,
            width: nodeW,
            height: nodeH,
            background: P.successBg,
            border: `3px solid ${P.successEdge}`,
            borderRadius: 10,
            transform: `scale(${grow})`,
            transformOrigin: "50% 50%",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <div style={{ fontSize: 22, fontWeight: 800, color: P.ink }}>{label}</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: P.success, marginTop: 6 }}>done</div>
        </div>
      ))}

      <div style={{ position: "absolute", left: 0, top: 480, width: 1280, display: "flex", justifyContent: "center", gap: 90 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 80, fontWeight: 800, color: P.ink }}>2 → 1</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: P.muted, marginTop: 4 }}>application runs</div>
        </div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 80, fontWeight: 800, color: P.accent }}>0</div>
          <div style={{ fontSize: 18, fontWeight: 700, color: P.muted, marginTop: 4 }}>confirm-poller wake-ups</div>
        </div>
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the question, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="titleTakeover"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ title: "Why ask again?", kicker: "JobBot Norway — applies to jobs in Norway on its own" }}
      />

      {/* b2 — the real cost, over a dimmed log of the old 2-minute poller */}
      {cut(frame, B2, B3) === 1 && (
        <LogWindow
          title="confirm-poller"
          from={B2}
          opacity={1}
          win={{ x: 150, y: 150, w: 980, h: 420 }}
          lines={[
            { t: "00:00", text: "wake #1 → approved, waiting on confirm — 0 sent", tone: "muted" },
            { t: "02:00", text: "wake #2 → approved, waiting on confirm — 0 sent", tone: "muted" },
            { t: "04:00", text: "wake #3 → approved, waiting on confirm — 0 sent", tone: "danger" },
            { t: "06:00", text: "wake #4 → full context re-read, 0 sent", tone: "danger" },
            { t: "08:00", text: "wake #5 → full context re-read, 0 sent", tone: "danger" },
            { t: "∞", text: "repeats every 2 min until a human taps confirm", tone: "danger" },
          ]}
        />
      )}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "No safety added, real cost",
          tags: ["Job already approved", "Wakes every 2 min", "Re-reads full context", "Pure waiting cost"],
        }}
      />

      {/* b3 — the fix itself, zoomed on the one commit that matches this sentence */}
      {cut(frame, B3, B4) === 1 && (
        <LiveBackdrop file={shotsFile} shot="commit2" from={B3} hold={B4 - B3} focus={{ x: 0.3, y: 0.3 }} push={0.12} />
      )}
      <MotionInsert
        effect="pipelineFlow"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        plate={0.72}
        data={{
          steps: ["Fill form (Playwright)", "Screenshot", "Submit"],
          result: "One continuous run",
          system: "Playwright (browser automation)",
        }}
      />

      {/* b4 — before/now, drawn: no commit proves "you're told after", so the mechanism is drawn */}
      <MotionInsert
        effect="handoffExplain"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        plate={0.72}
        base={STAGE}
        data={{
          from: "Confirm button, every time",
          to: "FYI message, no buttons",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["No second tap", "Agent submits itself", "Told after, not before"],
        }}
      />

      <TimelineRibbon />
      <ResultPanel />
    </AbsoluteFill>
  );
};

export const FeatureAgentSubmitsFormItselfJ59: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
