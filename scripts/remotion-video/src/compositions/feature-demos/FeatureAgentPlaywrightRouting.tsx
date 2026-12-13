// FeatureAgentPlaywrightRouting — feature j54 — 1280x720, 938 frames @ 30fps, VOICE-SYNCED.
// archetype 3 card-deck, mood mint. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// A three-card rail along the bottom carries the whole claim: a "Legacy worker" card
// and a "Playwright agent" card both reaching for one "Application row" card. The pile
// shrinks as the story moves — the legacy card fades and is discarded, and a third,
// never-touched "FINN quick-apply" card fans in beside the agent at the end.
//
// Beat → effect (data only from the feature row, no invented numbers):
// b1 15-162   "two systems could submit the same application at once"
//             keywordCaption over the feature's own page (backdrop) — the problem, named.
//             Product named in plain language: JobBot Norway — my own job-search system.
// b2 162-365  "an old browser-automation worker, a newer agent — both free to touch one row"
//             drawn (no public UI to record): a LogWindow terminal reveals the race,
//             lines built from submission_method tagging, claim_applications(), the
//             FALLBACK_TO_SKYVERN_WORKER flag.
// b3 365-520  "like two people racing to send the same email" (metaphor, drawn — no live
//             recording for a pure analogy): two envelopes chase one inbox.
// b4 520-716  "every outside application now routes through one Playwright agent, the old
//             worker stands down" — handoffExplain over the real commit history (backdrop).
// b5 716-938  "a day later, the old pipeline was removed entirely — a full handoff" —
//             copyCorrection over the real Actions run (backdrop); holds to the end, no fade.
//
// Persistent element: the card rail (archetype 3), b1 through the end.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette, cardShadow } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, type ShotsFile } from "./live-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/j54.json";

const B1 = 15;
const B2 = 162;
const B3 = 365;
const B4 = 520;
const B5 = 716;
const END = 938;

const ACCENT = "#10B981";
const STAGE = "#0A1420";

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

const LEGACY = { x: 130, y: 566, w: 260, h: 116 };
const ROW = { x: 510, y: 566, w: 260, h: 116 };
const AGENT = { x: 890, y: 566, w: 260, h: 116 };

/** Persistent card rail (archetype 3) — the pile shrinks as the story moves. */
const CardRail: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const legacyOp = frame >= B4 ? Math.max(0, tween(sec(frame, B4, fps), 0, 0.6, ease.power3Out) * -1 + 1) : tween(sec(frame, B1, fps), 0, 0.3, ease.power3Out);
  const legacyFaded = frame >= B4 + 20;
  const finnOp = frame >= B5 + 10 ? tween(sec(frame, B5 + 10, fps), 0, 0.4, ease.power3Out) : 0;
  const agentGlow = frame >= B4;
  const rowClaimed = frame >= B4;

  const card = (
    box: { x: number; y: number; w: number; h: number },
    title: string,
    sub: string,
    opacity: number,
    tone: "danger" | "success" | "accent" | "muted" = "muted"
  ) => (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        opacity,
        borderRadius: 12,
        background: P.card,
        border: `2px solid ${tone === "danger" ? P.danger : tone === "success" ? P.success : tone === "accent" ? P.accent : P.border}`,
        boxShadow: cardShadow,
        padding: "14px 18px",
        boxSizing: "border-box",
        fontFamily,
      }}
    >
      <div style={{ fontSize: 17, fontWeight: 800, color: P.ink }}>{title}</div>
      <div
        style={{
          marginTop: 6,
          fontSize: 12,
          fontWeight: 700,
          color: tone === "danger" ? P.danger : tone === "success" ? P.success : P.muted,
        }}
      >
        {sub}
      </div>
    </div>
  );

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720 }}>
      <Arrive at={B1} kind="wipe" box={LEGACY} dur={0.4}>
        {legacyFaded
          ? card(LEGACY, "Legacy worker", "Stands down", legacyOp, "muted")
          : card(LEGACY, "Legacy worker", "Browser automation", legacyOp, frame < B4 ? "danger" : "muted")}
      </Arrive>

      {frame < B5 || finnOp < 0.02 ? null : (
        <div style={{ position: "absolute", left: LEGACY.x, top: LEGACY.y, width: LEGACY.w, height: LEGACY.h, opacity: finnOp }}>
          {card(LEGACY, "FINN quick-apply", "Untouched the whole time", 1, "muted")}
        </div>
      )}

      <Arrive at={B1 + 6} kind="rise" box={ROW} dur={0.4}>
        {card(ROW, "Application row", rowClaimed ? "One claimant, cleanly" : "Two claimants", 1, rowClaimed ? "success" : "danger")}
      </Arrive>

      <Arrive at={B1 + 12} kind="wipe" box={AGENT} dur={0.4}>
        {card(AGENT, "Playwright agent", agentGlow ? "Routes every application" : "New agent tooling", 1, agentGlow ? "success" : "accent")}
      </Arrive>
    </div>
  );
};

/** b2 — drawn: the race condition running, no public UI to record from. */
const RaceLog: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  const win = { x: 210, y: 140, w: 860, h: 360 };
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {frame >= B2 + 4 && (
        <div style={{ position: "absolute", left: win.x, top: win.y - 44, fontSize: 15, fontWeight: 800, letterSpacing: 1.6, color: P.muted }}>
          JOBBOT NORWAY — ONE ROW, TWO CLAIMANTS
        </div>
      )}
      <LogWindow
        title="submit_application.py"
        from={B2 + 10}
        every={18}
        opacity={1}
        win={win}
        lines={[
          { t: "01", text: "detect: non-FINN external site", tone: "muted" },
          { t: "02", text: "legacy worker: Skyvern claim attempt", tone: "danger" },
          { t: "03", text: "agent pipeline: Playwright claim attempt", tone: "danger" },
          { t: "04", text: "same row_id — no lock between paths", tone: "danger" },
          { t: "05", text: "submission_method: unset", tone: "muted" },
          { t: "06", text: "claim_applications() does not know to skip", tone: "danger" },
        ]}
      />
    </AbsoluteFill>
  );
};

/** b3 — metaphor, drawn: two envelopes chase one inbox, neither aware of the other. */
const RaceMetaphor: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  const at = B3 + 10;
  const collideAt = B3 + 70;
  const sc = frame >= collideAt ? punchScale(sec(frame, collideAt, fps), 0) : 0;
  const envOp = tween(sec(frame, at, fps), 0, 0.3, ease.power3Out);
  const travel = Math.min(1, sec(frame, at, fps) / 2.2);

  return (
    <AbsoluteFill style={{ background: STAGE }}>
      <div
        style={{
          position: "absolute",
          left: 380,
          top: 50,
          fontSize: 190,
          fontWeight: 900,
          color: "rgba(255,255,255,0.045)",
          letterSpacing: 4,
          lineHeight: 1,
          whiteSpace: "nowrap",
        }}
      >
        RACE
      </div>
      {frame >= at && (
        <>
          <div
            style={{
              position: "absolute",
              left: 170 + travel * 430,
              top: 220,
              fontSize: 72,
              opacity: envOp,
              transform: "translate(-50%, -50%)",
            }}
          >
            ✉️
          </div>
          <div
            style={{
              position: "absolute",
              left: 1110 - travel * 430,
              top: 220,
              fontSize: 72,
              opacity: envOp,
              transform: "translate(-50%, -50%)",
            }}
          >
            ✉️
          </div>
          <div
            style={{
              position: "absolute",
              left: 640,
              top: 400,
              width: 280,
              height: 140,
              borderRadius: 12,
              background: "#fff",
              boxShadow: cardShadow,
              transform: `translate(-50%, -50%) scale(${0.9 + sc * 0.1})`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 15,
              fontWeight: 800,
              color: P.ink,
            }}
          >
            One inbox
          </div>
          {frame >= collideAt && (
            <div
              style={{
                position: "absolute",
                left: 640,
                top: 400,
                transform: `translate(-50%, -50%) scale(${sc})`,
                border: `6px solid ${P.danger}`,
                borderRadius: 10,
                color: P.danger,
                fontSize: 44,
                fontWeight: 900,
                padding: "8px 22px",
                letterSpacing: 2,
                background: "rgba(10,20,32,0.9)",
              }}
            >
              COLLISION
            </div>
          )}
        </>
      )}
      <div style={{ position: "absolute", left: 420, top: 600, fontSize: 15, fontWeight: 700, color: P.muted }}>
        Neither side knew the other was typing.
      </div>
    </AbsoluteFill>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const file = shotsFile as ShotsFile;
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={file} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="keywordCaption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ line1: "Two systems could submit the same application at once.", keywords: ["same application"] }}
      />

      {/* b2 — the race, drawn (no public UI to record) */}
      {cut(frame, B2, B3) === 1 && <RaceLog />}

      {/* b3 — metaphor, drawn */}
      {cut(frame, B3, B4) === 1 && <RaceMetaphor />}

      {/* b4 — the handoff, over the real commit history */}
      {cut(frame, B4, B5) === 1 && <LiveBackdrop file={file} shot="commits" from={B4} hold={B5 - B4} />}
      <MotionInsert
        effect="handoffExplain"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        data={{
          from: "Legacy browser worker",
          to: "Playwright-driven agent",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: ["One agent, one path", "Old worker stands down", "Non-FINN applications only"],
        }}
      />

      {/* b5 — the result, over the real Actions run, holds to the end, no fade */}
      {cut(frame, B5, END) === 1 && <LiveBackdrop file={file} shot="actions" from={B5} hold={END - B5} />}
      <MotionInsert
        effect="copyCorrection"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        data={{
          wrong: "Old path kept as fallback flag",
          right: "Legacy worker fully removed",
          label: "One day later",
        }}
      />

      <CardRail />
    </AbsoluteFill>
  );
};

export const FeatureAgentPlaywrightRouting: React.FC = () => (
  <PaletteProvider value={MOODS.mint}>
    <Inner />
  </PaletteProvider>
);
