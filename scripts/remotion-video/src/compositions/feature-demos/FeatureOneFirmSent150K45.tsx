/**
 * FeatureOneFirmSent150K45 — feature k45 — 1280x720, 991 frames @ 30fps, VOICE-SYNCED.
 * archetype 4 flow-map, mood slate.
 *
 * One firm's site repeated the same navigation menu and author bio on every
 * page; a crawler reading the site for strategy took in all of it unfiltered —
 * 150,000 characters, almost none of it about what the firm sells. A new
 * filtering step now drops any of 5 known boilerplate node types before the
 * strategist ever sees them, keeping only the real listing's own fields.
 *
 * A flow-map runs along the foot of the frame through every beat: pages ->
 * crawler intake -> filter -> real listing, each node arriving and changing
 * state as the sentence that proves it is spoken, ending on the one node that
 * is the result — held to the final frame.
 */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow } from "./live-primitives";
import shotsFile from "./shots/k45.json";

const B1 = 15;
const B2 = 204;
const B3 = 421;
const B4 = 566;
const B5 = 750;

const STAGE = "#11161F";

const FM = { y: 606, h: 92 };

type Tone = "neutral" | "danger" | "success" | "amber" | "accent";

const FlowNode: React.FC<{
  box: { x: number; w: number };
  label: string;
  sub: string;
  tone: Tone;
  at: number;
}> = ({ box, label, sub, tone, at }) => {
  const p = usePalette();
  const bg =
    tone === "danger" ? p.dangerBg : tone === "success" ? p.successBg : tone === "amber" ? p.noteBg
    : tone === "accent" ? p.accentBg : p.card;
  const bd =
    tone === "danger" ? p.dangerEdge : tone === "success" ? p.successEdge : tone === "amber" ? p.noteBorder
    : tone === "accent" ? p.accentEdge : p.border;
  const fg =
    tone === "danger" ? p.danger : tone === "success" ? p.success : tone === "amber" ? p.amber
    : tone === "accent" ? p.accent : p.ink;
  const full = { x: box.x, y: FM.y, w: box.w, h: FM.h };
  return (
    <Arrive at={at} kind="punch" box={full}>
      <div
        style={{
          position: "absolute",
          left: full.x,
          top: full.y,
          width: full.w,
          height: full.h,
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
        <div style={{ fontSize: 13, fontWeight: 700, color: fg, letterSpacing: 0.5, textTransform: "uppercase" }}>
          {label}
        </div>
        <div style={{ fontSize: 19, fontWeight: 800, color: fg, marginTop: 2 }}>{sub}</div>
      </div>
    </Arrive>
  );
};

const FlowArrow: React.FC<{ x: number; at: number }> = ({ x, at }) => {
  const p = usePalette();
  const box = { x, y: FM.y, w: 40, h: FM.h };
  return (
    <Arrive at={at} kind="rise" box={box}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 28,
          color: p.muted,
          fontFamily,
        }}
      >
        &#8594;
      </div>
    </Arrive>
  );
};

const FlowMap: React.FC = () => {
  const frame = useCurrentFrame();
  const n1Resolved = frame >= B5;
  const n2Active = frame >= B5;
  return (
    <>
      {frame >= B1 && (
        <FlowNode box={{ x: 60, w: 240 }} label="Source" sub="6 pages, repeated" tone="neutral" at={B1} />
      )}
      {frame >= B2 && (
        <FlowArrow x={300} at={B2} />
      )}
      {frame >= B2 && (
        <FlowNode
          box={{ x: 340, w: 240 }}
          label="Intake"
          sub="150,000 chars read"
          tone={n1Resolved ? "neutral" : "danger"}
          at={B2}
        />
      )}
      {frame >= B4 && <FlowArrow x={580} at={B4} />}
      {frame >= B4 && (
        <FlowNode
          box={{ x: 620, w: 240 }}
          label="Filter"
          sub="5 types dropped"
          tone={n2Active ? "success" : "amber"}
          at={B4}
        />
      )}
      {frame >= B5 && <FlowArrow x={860} at={B5} />}
      {frame >= B5 && (
        <FlowNode box={{ x: 900, w: 240 }} label="Result" sub="Real listing only" tone="success" at={B5} />
      )}
    </>
  );
};

const DroppedChip: React.FC<{ x: number; label: string; sub: string; at: number }> = ({ x, label, sub, at }) => {
  const p = usePalette();
  const box = { x, y: 20, w: 260, h: 90 };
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
          background: p.dangerBg,
          border: `2px solid ${p.dangerEdge}`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "0 16px",
          fontFamily,
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 700, color: p.danger, letterSpacing: 0.5, textTransform: "uppercase" }}>
          Dropped
        </div>
        <div style={{ fontSize: 18, fontWeight: 800, color: p.ink, marginTop: 2 }}>{label}</div>
        <div style={{ fontSize: 12, color: p.muted, marginTop: 2 }}>{sub}</div>
      </div>
    </Arrive>
  );
};

const AnalogyChip: React.FC<{
  x: number;
  icon: string;
  label: string;
  sub: string;
  tone: "danger" | "success";
  at: number;
}> = ({ x, icon, label, sub, tone, at }) => {
  const p = usePalette();
  const bg = tone === "danger" ? p.dangerBg : p.successBg;
  const bd = tone === "danger" ? p.dangerEdge : p.successEdge;
  const fg = tone === "danger" ? p.danger : p.success;
  const box = { x, y: 70, w: 420, h: 110 };
  return (
    <Arrive at={at} kind="punch" box={box}>
      <div
        style={{
          position: "absolute",
          left: box.x,
          top: box.y,
          width: box.w,
          height: box.h,
          borderRadius: 16,
          background: bg,
          border: `2px solid ${bd}`,
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "0 20px",
          fontFamily,
        }}
      >
        <div style={{ fontSize: 40, lineHeight: 1 }}>{icon}</div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, color: fg, letterSpacing: 0.5, textTransform: "uppercase" }}>
            {label}
          </div>
          <div style={{ fontSize: 16, fontWeight: 600, color: p.ink, marginTop: 2 }}>{sub}</div>
        </div>
      </div>
    </Arrive>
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

const MechanismCaption: React.FC = () => {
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
      boilerplate filter · 5 known types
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
        150,000 characters in — real listing only out
      </div>
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const p = usePalette();

  return (
    <AbsoluteFill style={{ background: STAGE, fontFamily }}>
      {cut(frame, B1, B3) === 1 && <LiveBackdrop file={shotsFile} shot="page" from={B1} hold={B3 - B1} />}

      <MotionInsert
        effect="cornerTags"
        accent={p.accent}
        from={B1}
        dur={B2 - B1}
        plate={0.72}
        data={{
          statement: "Same menu, same bio, every page",
          tags: ["Nav menu repeated", "Author bio repeated", "Every single page", "One firm's whole site"],
        }}
      />
      {cut(frame, B1, B2) === 1 && <ProductPlate />}

      <MotionInsert
        effect="funnelAbsorption"
        accent={p.accent}
        from={B2}
        dur={B3 - B2}
        plate={0.72}
        data={{
          inputs: ["Nav menu text", "Author bio text", "Page wrapper markup"],
          result: "150,000 characters read, unfiltered",
        }}
      />

      <MotionInsert
        effect="keywordCaption"
        accent={p.accent}
        from={B3}
        dur={B4 - B3}
        base={STAGE}
        data={{
          line1: "Cataloguing the building's exit signs",
          line2: "instead of the books on its shelves",
          keywords: ["exit signs", "books"],
        }}
      />
      {cut(frame, B3, B4) === 1 && (
        <>
          <AnalogyChip x={100} icon="🚪" label="Exit signs" sub="Nav + bio, repeated boilerplate" tone="danger" at={B3 + 15} />
          <AnalogyChip x={760} icon="📚" label="Books" sub="The listing's own real content" tone="success" at={B3 + 45} />
        </>
      )}

      <MotionInsert
        effect="handoffExplain"
        accent={p.accent}
        from={B4}
        dur={B5 - B4}
        base={STAGE}
        data={{
          from: "Reads everything raw",
          to: "Filtered: 5 types dropped",
          points: [
            "Nav menus, bios, wrappers removed",
            "Remaining fields capped per node",
            "Real listing's own fields kept",
          ],
        }}
      />
      {cut(frame, B4, B5) === 1 && (
        <>
          <DroppedChip x={60} label="Nav menu" sub="repeated, every page" at={B4 + 10} />
          <DroppedChip x={340} label="Author bio" sub="repeated, every page" at={B4 + 25} />
          <DroppedChip x={620} label="Page wrapper" sub="markup only" at={B4 + 40} />
        </>
      )}
      {frame >= B4 && <MechanismCaption />}

      {frame >= B5 && <ResultHeader />}
      {frame >= B5 && (
        <LogWindow
          title="boilerplate filter — what the strategist actually reads"
          win={{ x: 40, y: 120, w: 1200, h: 460 }}
          from={B5}
          every={20}
          opacity={1}
          lines={[
            { t: "page", text: "nav menu + author bio on every page", tone: "muted" },
            { t: "crawl", text: "150,000 characters read, unfiltered", tone: "danger" },
            { t: "filter", text: "5 known boilerplate types checked", tone: "accent" },
            { t: "drop", text: "nav, bio, page-wrapper nodes removed", tone: "danger" },
            { t: "cap", text: "remaining fields capped per node", tone: "muted" },
            { t: "now", text: "strategist reads the real listing only", tone: "success" },
          ]}
        />
      )}

      <FlowMap />
    </AbsoluteFill>
  );
};

export const FeatureOneFirmSent150K45: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
