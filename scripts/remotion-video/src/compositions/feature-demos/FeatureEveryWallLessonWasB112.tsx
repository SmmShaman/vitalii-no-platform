// FeatureEveryWallLessonWasB112 — feature b112 — 1280x720, 926 frames @ 30fps, VOICE-SYNCED.
// archetype 6 sidebar narrative, mood sand. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// Boytasks used to force every wall lesson into five steps, even when a topic's
// material ran dry after three — the last two steps just repeated the same
// question in different words. Now the planner may stop early, but only if
// Claude's editor agrees the material is truly exhausted; a lazy shortcut gets
// rejected and sent back for a real step instead. No verified commit URL was
// supplied (three hashes only, no live links), so no commit is shown as
// evidence — the mechanism is drawn from the commit messages' own meaning.
//
// Beat → effect:
// b1 15-197  "every wall lesson had to fill five steps... ran out after three"
//            cornerTags, over the feature's own page (backdrop). Sidebar: 5.
// b2 197-381 "padded, repeated questions that taught nothing new, just the count"
//            keywordCaption, drawn. Sidebar flips to 2 (wasted padding steps).
// b3 381-581 "the planner can skip a thin step -- if Claude's editor agrees"
//            statusFocus, drawn (Claude's editor verdicts). Sidebar flips to 1 (editor check).
// b4 581-726 "a lazy shortcut gets rejected... a real step instead"
//            pipelineFlow, drawn. Sidebar stays 1 (real step written).
// b5 726-926 "lessons now run three to five cards, as many as the topic earns"
//            drawn: a LogWindow of the self-check mechanism (no feature page,
//            no hub — gate 2). Sidebar lands on "3-5" and holds to the end.
//
// Persistent element (archetype 6): a 280px left column that holds the running
// claim — Boytasks' lesson-length number and its label — the only thing that
// survives every beat change, per FeatureAdminCanSwitchExplainerB103's proven
// pattern for this same archetype + mood.
//
// Wave D fix (blind-viewer pass, 2026-12-11): a product plate was added to b1
// (what Boytasks actually does — never shown before), the b1 backdrop plate was
// darkened so the live page's own H1 stops bleeding through the statement card,
// the b4 sidebar claim was changed from a second "1" (read as the same stat
// repeating) to "0" (zero lazy skips let through), the b5 LogWindow lines were
// rewritten to cite the two real commits by hash instead of invented function
// names, and a CommitEvidence card for da483de now lands late in b5 so the
// ending keeps changing instead of sitting on a static frame.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, cut } from "./motion-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import { LogWindow } from "./live-primitives";
import shotsFile from "./shots/b112.json";

const B1 = 15;
const B2 = 197;
const B3 = 381;
const B4 = 581;
const B5 = 726;
const END = 926;

const ACCENT = "#B4531F";
const STAGE = "#17120B";
const SIDEBAR = { x: 0, y: 0, w: 280, h: 720 };
/** Free rectangle beside the panel: everything else is laid out inside it. */
const STAGE_AREA = { x: 280, y: 0, w: 1000, h: 720 };

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

// b1 (cornerTags) and b4 (pipelineFlow) leave a band empty to the right of the
// 280px sidebar — a small labelled card per empty band, restating that beat's own
// given text, fills them without inventing facts.
const FillBand: React.FC<{ from: number; until: number; box: { x: number; y: number; w: number; h: number }; text: string }> = ({ from, until, box, text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < from || frame >= until) return null;
  const t = tween(sec(frame, from, fps), 0, 0.35, ease.power3Out);
  return (
    <div
      style={{
        position: "absolute",
        left: box.x,
        top: box.y,
        width: box.w,
        height: box.h,
        background: P.card,
        border: `2px solid ${ACCENT}`,
        borderRadius: 6,
        boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        opacity: t,
        fontFamily,
        padding: "0 16px",
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontSize: 20, fontWeight: 800, color: P.ink, letterSpacing: 0.4, textAlign: "center" }}>{text}</div>
    </div>
  );
};

// No verified commit URL exists for b112 (three hashes only, no live links), so instead of
// recording a live diff page, a static card draws the real hash and the commit's own message —
// landing late in b5 so the ending keeps changing instead of sitting on a static frame.
const CommitEvidence: React.FC<{ from: number; dur: number; hash: string; text: string }> = ({ from, dur, hash, text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < from || frame >= from + dur) return null;
  const t = tween(sec(frame, from, fps), 0, 0.4, ease.power3Out);
  return (
    <div
      style={{
        position: "absolute",
        left: 300,
        top: 600,
        width: 940,
        height: 90,
        background: P.card,
        border: `2px solid ${ACCENT}`,
        borderRadius: 6,
        boxShadow: "6px 6px 0 rgba(0,0,0,0.5)",
        boxSizing: "border-box",
        padding: "12px 24px",
        fontFamily,
        opacity: t,
        transform: `translateY(${(1 - t) * 12}px)`,
      }}
    >
      <div
        style={{
          fontSize: 13,
          fontWeight: 800,
          letterSpacing: 1.2,
          color: ACCENT,
          fontFamily: '"JetBrains Mono", Menlo, Consolas, monospace',
        }}
      >
        COMMIT {hash}
      </div>
      <div style={{ fontSize: 16, color: P.ink, marginTop: 6, lineHeight: 1.3 }}>{text}</div>
    </div>
  );
};

type Tone = "danger" | "amber" | "accent" | "success";
const CLAIMS: { value: string; label: string; tone: Tone }[] = [
  { value: "5", label: "STEPS\nEVERY LESSON, ALWAYS" },
  { value: "2", label: "STEPS JUST PADDING\nNO NEW MATERIAL" },
  { value: "1", label: "EDITOR CHECK\nBEFORE A STEP IS SKIPPED" },
  { value: "0", label: "LAZY SKIPS\nALLOWED THROUGH" },
  { value: "3–5", label: "CARDS PER LESSON\nAS MANY AS IT EARNS" },
].map((c, i) => ({ ...c, tone: (["danger", "amber", "accent", "success", "success"] as Tone[])[i] }));
const BOUNDARIES = [B1, B2, B3, B4, B5];

const Sidebar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  const idx = frame >= B5 ? 4 : frame >= B4 ? 3 : frame >= B3 ? 2 : frame >= B2 ? 1 : 0;
  const claim = CLAIMS[idx];
  const changedAt = BOUNDARIES[idx];
  const t = Math.max(sec(frame, changedAt, fps), 0);
  const scale = punchScale(t, 0);
  const tone = claim.tone === "danger" ? P.danger : claim.tone === "amber" ? P.amber : claim.tone === "accent" ? P.accent : P.success;
  const opacity = tween(sec(frame, B1, fps), 0, 0.3, ease.power3Out);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: SIDEBAR.w,
        height: 720,
        background: "rgba(23,18,11,0.94)",
        borderRight: `3px solid ${P.accentEdge}`,
        fontFamily,
        opacity,
      }}
    >
      <div style={{ position: "absolute", left: 24, top: 28, fontSize: 15, fontWeight: 800, letterSpacing: 2, color: P.accent }}>
        BOYTASKS
      </div>
      <div style={{ position: "absolute", left: 24, top: 52, fontSize: 12, fontWeight: 600, color: "#C9BBA6", width: 232 }}>
        screen-time &amp; task app for my three kids
      </div>
      <div style={{ position: "absolute", left: 24, top: 300, width: 232 }}>
        <div
          style={{
            fontSize: 90,
            fontWeight: 800,
            lineHeight: 1,
            color: tone,
            transform: `scale(${scale})`,
            transformOrigin: "left top",
          }}
        >
          {claim.value}
        </div>
        <div style={{ marginTop: 10, fontSize: 15, fontWeight: 800, letterSpacing: 1.2, color: "#fff", whiteSpace: "pre-line" }}>
          {claim.label}
        </div>
      </div>
    </div>
  );
};

const TechGloss: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < B3 || frame >= B4) return null;
  const opacity = tween(sec(frame, B3, fps), 0, 0.3, ease.power3Out);
  return (
    <div
      style={{
        position: "absolute",
        left: 300,
        top: 650,
        width: 940,
        fontFamily,
        fontSize: 15,
        fontWeight: 600,
        color: "#D9C9AE",
        opacity,
      }}
    >
      Claude's editor — a second AI review pass before it's accepted
    </div>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — forced to five, over the feature's own page */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop area={STAGE_AREA} file={shotsFile} shot="page" from={B1} hold={B2 - B1} />}
      <MotionInsert area={STAGE_AREA}
        effect="cornerTags"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        plate={0.86}
        data={{
          statement: "Every lesson forced into five steps",
          tags: ["5 steps required", "Material ran out at step 3", "Steps 4-5 padded anyway", "Same count, every lesson"],
        }}
      />
      <FillBand
        from={B1 + 90}
        until={B2}
        box={{ x: 300, y: 604, w: 920, h: 86 }}
        text="Boytasks — YouTube unlocks once school & chore tasks are done"
      />

      {/* b2 — the cost: padded, repeated questions */}
      <MotionInsert area={STAGE_AREA}
        effect="keywordCaption"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        base={STAGE}
        data={{
          line1: "Padded, repeated questions",
          line2: "taught nothing new",
          keywords: ["padded questions"],
        }}
      />

      <FillBand from={B2 + 20} until={B3} box={{ x: 320, y: 90, w: 920, h: 110 }} text="Steps 4 and 5 asked the same question again in other words" />

      {/* b3 — the fix: Claude's editor decides whether a step can be skipped */}
      <MotionInsert area={STAGE_AREA}
        effect="statusFocus"
        from={B3}
        dur={B4 - B3}
        accent={ACCENT}
        base={STAGE}
        data={{
          title: "CLAUDE — THE LESSON EDITOR",
          claims: [
            { text: "Material truly exhausted", verdict: "yes" },
            { text: "Planner wants to stop at step 3", verdict: "yes" },
            { text: "Skip past step 4-5 approved", verdict: "yes" },
          ],
        }}
      />

      {/* b4 — a lazy shortcut gets rejected, a real step written instead */}
      <MotionInsert area={STAGE_AREA}
        effect="pipelineFlow"
        from={B4}
        dur={B5 - B4}
        accent={ACCENT}
        base={STAGE}
        data={{
          steps: ["Builder proposes a skip", "Editor checks the material", "Rejected: thin shortcut", "Real step written instead"],
          result: "Real step written",
          system: "Boytasks",
        }}
      />
      <FillBand from={B4 + 40} until={B5} box={{ x: 320, y: 40, w: 920, h: 72 }} text="Lazy skip rejected, real step written" />
      <FillBand from={B4 + 55} until={B5} box={{ x: 320, y: 550, w: 920, h: 110 }} text="Real step written instead" />

      {/* b5 — lessons now run three to five cards, as the topic earns (no feature page, no hub) */}
      {frame >= B5 && (
        <LogWindow
          from={B5 + 6}
          every={13}
          win={{ x: 340, y: 150, w: 880, h: 420 }}
          opacity={tween(sec(Math.max(frame, B5), B5, 30), 0, 0.3, ease.power3Out)}
          title="lesson editor, inline"
          fontSize={22}
          lines={[
            { t: "30fd841", text: "builder runs the real checker on itself first", tone: "muted" },
            { t: "check", text: "is the topic truly exhausted at step 3?", tone: "accent" },
            { t: "reject", text: "verdict: thin — skip rejected", tone: "danger" },
            { t: "da483de", text: "lesson is 3-5 cards, not a fixed 5", tone: "accent" },
            { t: "check", text: "step 4 earns its place — passes", tone: "success" },
            { t: "done", text: "lesson.saved — 4 cards, no padding", tone: "success" },
          ]}
        />
      )}
      {frame >= B5 + 85 && (
        <CommitEvidence from={B5 + 85} dur={END - (B5 + 85)} hash="da483de" text="a wall lesson is 3-5 cards — steps 3 and 4 only when the material carries them" />
      )}

      <TechGloss />
      <Sidebar />
    </AbsoluteFill>
  );
};

export const FeatureEveryWallLessonWasB112: React.FC = () => (
  <PaletteProvider value={MOODS.sand}>
    <Inner />
  </PaletteProvider>
);
