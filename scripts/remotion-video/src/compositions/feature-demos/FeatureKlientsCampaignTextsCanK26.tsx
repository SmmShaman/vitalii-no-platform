// FeatureKlientsCampaignTextsCanK26 — feature k26 — 1280x720, 952 frames @ 30fps, VOICE-SYNCED.
// archetype 3 card-deck, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
// UI beats staged with <LiveWindow> (real recordings), per the 2026-09-06 rule.
//
// Beat → effect (the three given commits — cabinet.mjs/chat.mjs/chatlang.mjs/chat.mjs/
// chatlog.mjs/chat-samtale.md — describe the LIVE-CHAT feature (k25), not this one, and
// are never shown as evidence here; the mechanism is drawn instead, naming the real k26
// files evidence.mjs/evidence-core.mjs/assemble.mjs/agents.mjs):
// b1  15-190  "The AI-written posts I sent firms sometimes claimed something the firm
//              never actually said." cornerTags over the feature's own page (LiveWindow,
//              names Klient in the chrome). Card band: card A "invented feature" arrives
//              UNCHECKED.
// b2 199-390  "An invented feature, a made-up result — if it reached a real client, it
//              was a quote I couldn't defend." hubRouting, drawn (no commit matches this
//              feature). Card band: card B "made-up result" arrives UNCHECKED.
// b3 399-571  "Now a JavaScript check traces every claim back to a line the firm itself
//              actually published." handoffExplain, drawn — the fix, named for real
//              (evidence.mjs / evidence-core.mjs / assemble.mjs). Card band: A and B flip
//              to CAUGHT.
// b4 580-746  "Unproven text just can't pass review anymore — it's caught before I ever
//              see the package." pipelineFlow over the features hub (LiveWindow), names
//              the one tech term ("JavaScript") in the system chip. Card band: holds.
// b5 755-907  "Even a wrong product name gets caught, matched against the firm's own
//              real words." drawn, holds to the end, no fade — a LogWindow plays
//              agents.mjs catching a mismatched product name, then a held result caption.
//              Card band: card C "wrong product name" arrives and flips to CAUGHT.
//
// Persistent element: the card-check band along the bottom (archetype 3), b1 through b5 —
// never the feature's own page or the hub (gate 2 only concerns the LAST beat's backdrop,
// which here is null/drawn, so the band's three CAUGHT cards are what the viewer reads at
// the end).

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily, seg } from "./bright-primitives";
import { MotionInsert, Arrive, cut } from "./motion-primitives";
import { LiveWindow, LogWindow, type LogLine } from "./live-primitives";
import { tween, ease } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/k26.json";

const B1 = 15;
const B1_END = 190;
const B2 = 199;
const B2_END = 390;
const B3 = 399;
const B3_END = 571;
const B4 = 580;
const B4_END = 746;
const B5 = 755;
const END = 952;

const ACCENT = "#B4531F"; // sand's own accent — no dark-stage override needed here.

// Shared window rect for every LiveWindow / LogWindow — ends above the card band (y=600).
const WIN = { x: 150, y: 150, w: 980, h: 420 };

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// Card band geometry (below the effects' safe bottom, same footprint used for k27's
// lower third): three claim-cards that start UNCHECKED and flip to CAUGHT.
const BAND = { x: 40, y: 600, w: 1200, h: 96 };
const CARD_W = 190;
const CARD_H = 70;
const C0 = 300;
const C1 = 600;
const C2 = 900;

const CARD_A_IN = B1 + 40;
const CARD_B_IN = B2 + 30;
const CARD_A_FLIP = B3 + 50;
const CARD_B_FLIP = B3 + 90;
const CARD_C_IN = B5 + 20;
const CARD_C_FLIP = B5 + 70;

const ClaimCard: React.FC<{ x: number; frame: number; inAt: number; flipAt: number; label: string; claim: string }> = ({
  x,
  frame,
  inAt,
  flipAt,
  label,
  claim,
}) => {
  const P = usePalette();
  const { fps } = useVideoConfig();
  if (frame < inAt) return null;
  const arrive = tween(sec(frame, inAt, fps), 0, 0.3, ease.power3Out);
  const flip = frame < flipAt ? 0 : tween(sec(frame, flipAt, fps), 0, 0.35, ease.power3InOut);
  const caught = flip >= 0.5;
  const pulse = flip > 0 && flip < 1 ? 1 + 0.14 * Math.sin(flip * Math.PI) : 1;

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: BAND.y + 13 + (1 - arrive) * 18,
        width: CARD_W,
        height: CARD_H,
        opacity: arrive,
        transform: `scale(${pulse})`,
        borderRadius: 6,
        background: caught ? P.dangerBg : P.card,
        border: caught ? `2px solid ${P.dangerEdge}` : `2px dashed ${P.muted}`,
        boxSizing: "border-box",
        padding: "8px 12px",
        boxShadow: "4px 4px 0 rgba(0,0,0,0.14)",
      }}
    >
      <div
        style={{
          fontSize: 11,
          fontWeight: 800,
          letterSpacing: 1.3,
          color: caught ? P.danger : P.muted,
        }}
      >
        {caught ? "CAUGHT" : "UNCHECKED"}
      </div>
      <div
        style={{
          fontSize: 14,
          fontWeight: 700,
          color: P.ink,
          marginTop: 4,
          textDecoration: caught ? "line-through" : "none",
        }}
      >
        {label}
      </div>
      <div style={{ fontSize: 11, color: P.muted, marginTop: 2 }}>{claim}</div>
    </div>
  );
};

const ClaimBand: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;
  const wipe = tween(sec(frame, B1 + 4, fps), 0, 0.45, ease.power3Out);

  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1280, height: 720, fontFamily }}>
      <div
        style={{
          position: "absolute",
          left: BAND.x,
          top: BAND.y,
          width: BAND.w * Math.min(1, wipe),
          height: BAND.h,
          background: P.card,
          borderRadius: 6,
          boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
          overflow: "hidden",
        }}
      >
        <div style={{ position: "absolute", left: 22, top: 16, width: 230 }}>
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 2.2, color: P.accent }}>CLAIM CHECK</div>
          <div style={{ fontSize: 14, fontWeight: 700, color: P.ink, marginTop: 4, lineHeight: 1.2 }}>
            evidence.mjs
            <br />
            agents.mjs
          </div>
        </div>
      </div>

      <ClaimCard x={C0} frame={frame} inAt={CARD_A_IN} flipAt={CARD_A_FLIP} label="Invented feature" claim="not in the firm's text" />
      <ClaimCard x={C1} frame={frame} inAt={CARD_B_IN} flipAt={CARD_B_FLIP} label="Made-up result" claim="no source line found" />
      <ClaimCard x={C2} frame={frame} inAt={CARD_C_IN} flipAt={CARD_C_FLIP} label="Wrong product name" claim="doesn't match firm's wording" />
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();

  const liveOp = (start: number, end: number) => seg(frame, start, start + 16) * (1 - seg(frame, end - 16, end));

  const logLines: LogLine[] = [
    { t: "draft", text: '"...the new BioGlow Renew Serum..."', tone: "muted" },
    { t: "agents.mjs", text: "scanning product names used", tone: "accent" },
    { t: "source", text: 'firm\'s own page says "BioGlow Repair Serum"', tone: "muted" },
    { t: "match", text: '"Renew" ≠ "Repair" — NO MATCH', tone: "danger" },
    { t: "assemble.mjs", text: "package BLOCKED", tone: "danger" },
    { t: "result", text: "caught before it ever reached a client", tone: "success" },
  ];

  const captionAt = B5 + 150;
  const captionPop = tween(sec(frame, captionAt, 30), 0, 0.3, ease.power3Out);

  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${P.bgTop}, ${P.bgBottom})` }}>
      {/* b1 — the problem, over the feature's own page (names Klient in the chrome) */}
      {cut(frame, B1, B2) === 1 && (
        <LiveWindow
          file={shotsFile}
          shot="page"
          title="vitalii.no — Klient feature: campaign texts"
          from={B1}
          hold={B1_END - B1}
          zoom={(t) => 1 + 0.05 * t}
          focus={{ x: 0.5, y: 0.4 }}
          opacity={liveOp(B1, B1_END)}
          win={WIN}
        />
      )}
      <MotionInsert
        effect="cornerTags"
        from={B1}
        dur={B1_END - B1}
        accent={ACCENT}
        plate={0.72}
        data={{
          statement: "Claimed, not verified",
          tags: ["Written by AI", "Not checked against firm", "Could be wrong"],
        }}
      />

      {/* b2 — the risk: two concrete bad claims, routed through a manual review that can't catch them */}
      <MotionInsert
        effect="hubRouting"
        from={B2}
        dur={B2_END - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          inputs: ["Invented feature", "Made-up result"],
          hub: "Manual review (no check)",
          output: "A quote I couldn't defend",
        }}
      />
      {frame >= B2 + 15 && frame < B2_END && (
        <Arrive at={B2 + 15} kind="wipe" box={{ x: 240, y: 40, w: 800, h: 70 }}>
          <div
            style={{
              position: "absolute",
              left: 240,
              top: 40,
              width: 800,
              height: 70,
              boxSizing: "border-box",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(255,255,255,0.95)",
              border: `1px solid ${ACCENT}`,
              borderRadius: 10,
              fontFamily,
              fontSize: 24,
              fontWeight: 800,
              color: "#1C1208",
              textAlign: "center",
            }}
          >
            A quote I couldn't defend
          </div>
        </Arrive>
      )}

      {/* b3 — the fix, drawn with the real file names (no commit matches this feature) */}
      <MotionInsert
        effect="handoffExplain"
        from={B3}
        dur={B3_END - B3}
        accent={ACCENT}
        plate={0.72}
        data={{
          from: "Trusted the model's memory",
          to: "evidence.mjs traces every claim",
          fromLabel: "BEFORE",
          toLabel: "NOW",
          points: [
            "evidence-core.mjs matches each sentence to the firm's own text",
            "assemble.mjs blocks the package if a claim doesn't trace",
          ],
        }}
      />
      {frame >= B3 + 10 && frame < B3 + 70 && (
        <>
          <Arrive at={B3 + 10} kind="wipe" box={{ x: 560, y: 220, w: 620, h: 90 }}>
            <div
              style={{
                position: "absolute",
                left: 560,
                top: 220,
                width: 620,
                height: 90,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                padding: "0 24px",
                background: "rgba(255,255,255,0.95)",
                border: `1px solid ${ACCENT}`,
                borderRadius: 10,
                fontFamily,
                fontSize: 20,
                fontWeight: 700,
                color: "#1C1208",
              }}
            >
              evidence-core.mjs matches each sentence to the firm's own text
            </div>
          </Arrive>
          <Arrive at={B3 + 20} kind="wipe" box={{ x: 560, y: 330, w: 620, h: 90 }}>
            <div
              style={{
                position: "absolute",
                left: 560,
                top: 330,
                width: 620,
                height: 90,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                padding: "0 24px",
                background: "rgba(255,255,255,0.95)",
                border: `1px solid ${ACCENT}`,
                borderRadius: 10,
                fontFamily,
                fontSize: 20,
                fontWeight: 700,
                color: "#1C1208",
              }}
            >
              assemble.mjs blocks the package if a claim doesn't trace
            </div>
          </Arrive>
        </>
      )}

      {/* b4 — the gate closes before the package ever reaches me, over the features hub */}
      {cut(frame, B4, B5) === 1 && (
        <LiveWindow
          file={shotsFile}
          shot="hub"
          title="vitalii.no/features"
          from={B4}
          hold={B4_END - B4}
          zoom={(t) => 1 + 0.06 * t}
          focus={{ x: 0.5, y: 0.45 }}
          opacity={liveOp(B4, B4_END)}
          win={WIN}
        />
      )}
      <MotionInsert
        effect="pipelineFlow"
        from={B4}
        dur={B4_END - B4}
        accent={ACCENT}
        plate={0.7}
        data={{
          steps: ["Claim drafted", "evidence.mjs checks the source", "assemble.mjs blocks if unproven"],
          result: "Review gate closes before I see it",
          system: "runner pipeline (JavaScript)",
        }}
      />
      {frame >= B4 && frame < B5 && (
        <>
          <Arrive at={B4 + 10} kind="wipe" box={{ x: 60, y: 50, w: 560, h: 60 }}>
            <div
              style={{
                position: "absolute",
                left: 60,
                top: 50,
                width: 560,
                height: 60,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                paddingLeft: 20,
                background: "rgba(255,255,255,0.95)",
                border: `1px solid ${ACCENT}`,
                borderRadius: 10,
                fontFamily,
                fontSize: 20,
                fontWeight: 700,
                color: "#1C1208",
              }}
            >
              evidence.mjs checks the source
            </div>
          </Arrive>
          <Arrive at={B4 + 20} kind="wipe" box={{ x: 660, y: 50, w: 560, h: 60 }}>
            <div
              style={{
                position: "absolute",
                left: 660,
                top: 50,
                width: 560,
                height: 60,
                boxSizing: "border-box",
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                paddingRight: 20,
                background: "rgba(255,255,255,0.95)",
                border: `1px solid ${ACCENT}`,
                borderRadius: 10,
                fontFamily,
                fontSize: 20,
                fontWeight: 700,
                color: "#1C1208",
              }}
            >
              Review gate closes before I see it
            </div>
          </Arrive>
        </>
      )}

      {/* b5 — the result: agents.mjs catches a wrong product name, holds to the end */}
      {frame >= B5 && (
        <LogWindow
          lines={logLines}
          title="runner — claim check"
          from={B5 + 20}
          every={14}
          opacity={seg(frame, B5, B5 + 16)}
          win={WIN}
        />
      )}
      {frame >= captionAt && (
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 60,
            width: 1280,
            textAlign: "center",
            fontFamily,
            transform: `scale(${captionPop})`,
          }}
        >
          <div style={{ fontSize: 30, fontWeight: 800, color: P.ink }}>Unverified claims: blocked automatically</div>
        </div>
      )}

      <ClaimBand />
    </AbsoluteFill>
  );
};

export const FeatureKlientsCampaignTextsCanK26: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
