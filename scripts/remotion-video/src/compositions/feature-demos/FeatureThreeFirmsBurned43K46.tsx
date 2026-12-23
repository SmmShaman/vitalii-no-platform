/**
 * FeatureThreeFirmsBurned43K46 — feature k46 — 1280x720, 966 frames @ 30fps, VOICE-SYNCED.
 * archetype 5 ledger, mood dawn.
 *
 * Three firms got full sets of product photos generated and billed for while the
 * writer step had quietly failed on every single one — the pipeline fell back to a
 * generic template and kept paying for images nobody had actually described. A new
 * check now reads the writer's own failure record before a credit is spent.
 *
 * The ledger (ink/muted) and credit total card sit on a fixed track at the foot of
 * the frame through every beat: three firms, the fallback reason, and a running
 * total that starts red ("43.75 credits") and is struck through green ("halted")
 * once the new check fires in beat 4 — the one number this feature is actually
 * about, held to the end of the clip.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow } from "./live-primitives";
import shotsFile from "./shots/k46.json";

const B1 = 15;
const B2 = 218;
const B3 = 433;
const B4 = 582;
const B5 = 781;

const STAGE = "#121A2C";

const LT = { x: 40, y: 606, w: 1200, h: 92 };

type Tone = "neutral" | "danger" | "success" | "amber";

const ChipBox: React.FC<{
  box: { x: number; y: number; w: number; h: number };
  label: string;
  sub: string;
  tone: Tone;
  at: number;
  strike?: boolean;
}> = ({ box, label, sub, tone, at, strike }) => {
  const p = usePalette();
  const bg = tone === "danger" ? p.dangerBg : tone === "success" ? p.successBg : tone === "amber" ? p.noteBg : p.card;
  const bd =
    tone === "danger" ? p.dangerEdge : tone === "success" ? p.successEdge : tone === "amber" ? p.noteBorder : p.border;
  const fg = tone === "danger" ? p.danger : tone === "success" ? p.success : tone === "amber" ? p.amber : p.ink;
  return (
    <Arrive at={at} kind="punch" box={box}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          borderRadius: 14,
          background: bg,
          border: `2px solid ${bd}`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 18px",
          fontFamily,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 700, color: fg, letterSpacing: 0.5, textTransform: "uppercase" }}>
          {label}
        </div>
        <div
          style={{
            fontSize: 21,
            fontWeight: 800,
            color: fg,
            textDecoration: strike ? "line-through" : "none",
            marginTop: 2,
          }}
        >
          {sub}
        </div>
      </div>
    </Arrive>
  );
};

const LedgerTrack: React.FC<{ haltFrame: number }> = ({ haltFrame }) => {
  const frame = useCurrentFrame();
  const totalHalted = frame >= haltFrame;
  return (
    <>
      {frame >= B1 && (
        <ChipBox box={{ x: 60, y: LT.y, w: 130, h: LT.h }} label="Firm A" sub="Billed" tone="danger" at={B1} />
      )}
      {frame >= B1 + 6 && (
        <ChipBox box={{ x: 210, y: LT.y, w: 130, h: LT.h }} label="Firm B" sub="Billed" tone="danger" at={B1 + 6} />
      )}
      {frame >= B1 + 12 && (
        <ChipBox box={{ x: 360, y: LT.y, w: 130, h: LT.h }} label="Firm C" sub="Billed" tone="danger" at={B1 + 12} />
      )}
      {frame >= B2 && (
        <ChipBox
          box={{ x: 510, y: LT.y, w: 220, h: LT.h }}
          label="Reason"
          sub="Fallback template"
          tone="amber"
          at={B2}
        />
      )}
      {frame >= B1 + 18 && (
        <ChipBox
          box={{ x: 750, y: LT.y, w: 430, h: LT.h }}
          label={totalHalted ? "Total — halted" : "Total spent"}
          sub={totalHalted ? "0 credits now — halted" : "43.75 credits"}
          tone={totalHalted ? "success" : "danger"}
          strike={totalHalted}
          at={B1 + 18}
        />
      )}
    </>
  );
};

const ProductPlate: React.FC = () => {
  const p = usePalette();
  return (
    <div
      style={{
        position: "absolute",
        left: 40,
        top: 40,
        width: 640,
        padding: "14px 20px",
        borderRadius: 12,
        background: p.card,
        border: `2px solid ${p.border}`,
        fontFamily,
      }}
    >
      <div style={{ fontSize: 14, fontWeight: 700, color: p.accent, textTransform: "uppercase", letterSpacing: 0.5 }}>
        Klient
      </div>
      <div style={{ fontSize: 17, color: p.ink, marginTop: 4, lineHeight: 1.3 }}>
        Map CRM for finding and reaching local businesses in six Innlandet towns
      </div>
    </div>
  );
};

const CommitCaption: React.FC = () => {
  const p = usePalette();
  return (
    <div
      style={{
        position: "absolute",
        right: 40,
        top: 40,
        padding: "10px 16px",
        borderRadius: 10,
        background: p.chipBg,
        border: `2px solid ${p.border}`,
        fontFamily,
        fontSize: 15,
        color: p.muted,
      }}
    >
      fb6604d — the fix (gen/worker.mjs)
    </div>
  );
};

const ResultHeader: React.FC = () => {
  const p = usePalette();
  return (
    <div style={{ position: "absolute", left: 40, top: 40, fontFamily }}>
      <div style={{ fontSize: 15, fontWeight: 700, color: p.success, textTransform: "uppercase", letterSpacing: 1 }}>
        Result
      </div>
      <div style={{ fontSize: 30, fontWeight: 800, color: p.ink, marginTop: 4, maxWidth: 680 }}>
        43.75 credits caught before spend
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const p = usePalette();
  const haltFrame = B4 + 130;

  return (
    <AbsoluteFill style={{ background: STAGE, fontFamily }}>
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="cornerTags"
        accent={p.accent}
        from={B1}
        dur={B2 - B1}
        plate={0.72}
        data={{
          statement: "Three firms billed for photos nobody described",
          tags: ["3 firms", "Full photo sets", "No real prompt written", "Nobody checked until the bill"],
        }}
      />
      {cut(frame, B1, B2) === 1 && <ProductPlate />}

      <MotionInsert
        effect="handoffExplain"
        accent={p.accent}
        from={B2}
        dur={B3 - B2}
        base={STAGE}
        data={{
          from: "Real prompt per image role",
          to: "Generic fallback template",
          fromLabel: "SHOULD WRITE",
          toLabel: "ACTUALLY RUNS",
          points: [
            "Writer model never returns a prompt",
            "Every image role affected",
            "Pipeline keeps generating anyway",
          ],
        }}
      />
      {cut(frame, B2, B3) === 1 && (
        <>
          <ChipBox box={{ x: 60, y: 30, w: 340, h: 70 }} label="Firm A" sub="Fallback used" tone="danger" at={B2 + 10} />
          <ChipBox box={{ x: 460, y: 30, w: 340, h: 70 }} label="Firm B" sub="Fallback used" tone="danger" at={B2 + 20} />
          <ChipBox box={{ x: 860, y: 30, w: 340, h: 70 }} label="Firm C" sub="Fallback used" tone="danger" at={B2 + 30} />
        </>
      )}

      <MotionInsert
        effect="keywordCaption"
        accent={p.accent}
        from={B3}
        dur={B4 - B3}
        base={STAGE}
        data={{
          line1: "Blank pages run through the printer",
          line2: "and the ink gets charged anyway",
          keywords: ["blank pages", "charged anyway"],
        }}
      />

      <MotionInsert
        effect="pipelineFlow"
        accent={p.accent}
        from={B4}
        dur={B5 - B4}
        base={STAGE}
        data={{
          steps: ["Write prompts", "Check: all fallback?", "Read failure reason", "Stop before spend"],
          result: "Run halted, nothing billed",
          system: "pipeline check",
        }}
      />
      {cut(frame, B4, B5) === 1 && (
        <>
          <ChipBox
            box={{ x: 60, y: 40, w: 820, h: 130 }}
            label="Check"
            sub="All 3 roles -> fallback detected"
            tone="danger"
            at={B4 + 10}
          />
          <ChipBox
            box={{ x: 200, y: 500, w: 880, h: 90 }}
            label="Action"
            sub="Halt before spend — 0 credits"
            tone="success"
            at={B4 + 40}
          />
        </>
      )}
      {frame >= B4 && <CommitCaption />}

      {frame >= B5 && <ResultHeader />}
      {frame >= B5 && (
        <LogWindow
          win={{ x: 40, y: 120, w: 1200, h: 460 }}
          from={B5}
          every={20}
          opacity={1}
          lines={[
            { t: "21 Dec", text: "3 firms -> full image set requested", tone: "muted" },
            { t: "check", text: "author prompt: fallback on every role", tone: "danger" },
            { t: "past run", text: "43.75 credits spent anyway", tone: "danger" },
            { t: "fix", text: "needAuthor() -> detects ALL-fallback", tone: "accent" },
            { t: "now", text: "run halted before generation", tone: "success" },
            { t: "result", text: "0 credits spent on blind images", tone: "success" },
          ]}
        />
      )}

      <LedgerTrack haltFrame={haltFrame} />
    </AbsoluteFill>
  );
};

export const FeatureThreeFirmsBurned43K46: React.FC = () => (
  <PaletteProvider value={MOODS.dawn}>
    <Inner />
  </PaletteProvider>
);
