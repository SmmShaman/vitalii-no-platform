// FeatureCareerTrackScoring — feature j55 — 1280x720, 898 frames @ 30fps, VOICE-SYNCED.
// archetype 6 sidebar narrative, mood slate. Motion direction v2 (feature-motion skill, 2026-10-07).
//
// A fixed 320px left column carries the running claim for the whole clip — JobBot
// Norway, the track badge, the honesty-gate chips, and the final hard-ceiling stamp.
// The stage on the right is the only thing that changes, one editorial effect per
// voice beat, over the real product as evidence where one exists.
//
// Beat → effect (data only from the feature row, no invented numbers):
// b1 15-172   "pointed at leadership roles I had no real shot at"
//             keywordCaption over the features hub (backdrop) — the problem, named.
// b2 173-381  "never checked two blockers: hands-on experience, fluent Norwegian"
//             cornerTags: the two real gates, over the feature's own page.
// b3 382-497  "grading my exam without reading a single answer" (metaphor, drawn —
//             no live recording for a pure analogy): a stamp slams PASS on a sheet
//             no hand ever opens.
// b4 498-673  "every career-track job gets an honesty gate, in the job card" (drawn —
//             no public UI to record): a LogWindow terminal reveals the gate running,
//             lines built from classify_track() / the seniority + language gates / /automode.
// b5 674-897  "capped at sixty points — never higher"
//             ratioBars 100 (old max) vs 60 (hard ceiling); holds to the end, no fade.
//
// Persistent element: the sidebar (archetype 6), b1 through the end.

import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MOODS, PaletteProvider, usePalette, cardShadow } from "./bright-theme";
import { fontFamily } from "./bright-primitives";
import { MotionInsert, LiveBackdrop, Arrive, cut } from "./motion-primitives";
import { LogWindow, type ShotsFile } from "./live-primitives";
import { tween, ease, punchScale } from "../../components/effects/motion/grammar";
import shotsFile from "./shots/j55.json";

const B1 = 15;
const B2 = 173;
const B3 = 382;
const B4 = 498;
const B5 = 674;
const END = 898;

/** Tuned bright on the dark plate — slate's own #0E7490 reads muddy there. */
const ACCENT = "#22D3EE";
const STAGE = "#0A1420";

const SB_W = 320;

const sec = (frame: number, at: number, fps: number) => (frame - at) / fps;

/**
 * ratioBars (b5) self-centers in the virtual 1920x1080 stage and leaves the bands
 * above and below it mostly empty once scaled into the real 1280x720 frame — and
 * its own title starts at the stage's safeX, which sits UNDER the 320px sidebar
 * and gets clipped. A small labelled card per empty band, restating only that
 * beat's own given text, fills the voids and gives the title an unclipped home.
 * Kept clear of the sidebar (x<320). Same fix as FeatureKlientsFirmCardBecomesK21.
 */
const FillBand: React.FC<{ from: number; box: { x: number; y: number; w: number; h: number }; text: string }> = ({
  from,
  box,
  text,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < from) return null;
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
        boxSizing: "border-box",
      }}
    >
      <div style={{ fontSize: 20, fontWeight: 800, color: P.ink, letterSpacing: 0.4, textAlign: "center" }}>{text}</div>
    </div>
  );
};

const HEADLINES: { text: string; color: (p: ReturnType<typeof usePalette>) => string; at: number; next: number }[] = [
  { text: "Leadership roles I had no real shot at.", color: (p) => p.danger, at: B1, next: B2 },
  { text: "Two blockers it never checked.", color: (p) => p.danger, at: B2, next: B3 },
  { text: "Grading an exam no one read.", color: (p) => p.accent, at: B3, next: B4 },
  { text: "An honesty gate — now in the job card.", color: (p) => p.accent, at: B4, next: B5 },
  { text: "Score capped at 60. Never higher.", color: (p) => p.success, at: B5, next: END + 1 },
];

const Sidebar: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  if (frame < B1) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: SB_W,
        height: 720,
        background: P.card,
        borderRight: `2px solid ${P.border}`,
        boxShadow: "8px 0 28px rgba(0,0,0,0.16)",
        fontFamily,
      }}
    >
      {/* product plate */}
      <Arrive at={B1} kind="rise" box={{ x: 28, y: 40, w: 264, h: 70 }}>
        <div style={{ position: "absolute", left: 28, top: 40, width: 264 }}>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 2.2, color: P.muted }}>JOB-SEARCH ASSISTANT</div>
          <div style={{ fontSize: 24, fontWeight: 800, color: P.ink, marginTop: 4 }}>JobBot Norway</div>
        </div>
      </Arrive>

      {/* track badge */}
      <Arrive at={B1 + 10} kind="wipe" box={{ x: 28, y: 128, w: 170, h: 38 }} dur={0.4}>
        <div
          style={{
            position: "absolute",
            left: 28,
            top: 128,
            width: 170,
            height: 38,
            borderRadius: 19,
            background: P.accentBg,
            border: `1.5px solid ${P.accentEdge}`,
            color: P.accent,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: 1.2,
          }}
        >
          CAREER TRACK
        </div>
      </Arrive>

      {/* honesty-gate chips, light up at b4 */}
      {frame >= B4 && (
        <Arrive at={B4} kind="rise" box={{ x: 28, y: 178, w: 264, h: 76 }}>
          <div style={{ position: "absolute", left: 28, top: 178, width: 264, display: "flex", flexDirection: "column", gap: 8 }}>
            {["Seniority gate", "Language gate"].map((label) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "8px 12px",
                  borderRadius: 8,
                  background: P.successBg,
                  border: `1.5px solid ${P.successEdge}`,
                  color: P.success,
                  fontSize: 13,
                  fontWeight: 700,
                }}
              >
                <span>🔒</span>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </Arrive>
      )}

      {/* running claim, swaps per beat — cut, not fade */}
      <div style={{ position: "absolute", left: 28, top: 300, width: 264, height: 180 }}>
        {HEADLINES.map((h) =>
          cut(frame, h.at, h.next) === 1 ? (
            <Arrive key={h.at} at={h.at} kind="wipe" box={{ x: 28, y: 300, w: 264, h: 180 }} dur={0.4}>
              <div style={{ fontSize: 23, fontWeight: 800, color: h.color(P), lineHeight: 1.32 }}>{h.text}</div>
            </Arrive>
          ) : null
        )}
      </div>

      {/* hard-ceiling stamp, punches in and holds to the end */}
      {frame >= B5 + 60 && (
        <div
          style={{
            position: "absolute",
            left: 28,
            top: 580,
            width: 264,
            height: 100,
            borderRadius: 10,
            background: P.success,
            color: "#fff",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${punchScale(sec(frame, B5 + 60, fps), 0)})`,
          }}
        >
          <div style={{ fontSize: 36, fontWeight: 900 }}>≤ 60</div>
          <div style={{ fontSize: 12, fontWeight: 800, letterSpacing: 1.6 }}>HARD SCORE CEILING</div>
        </div>
      )}
    </div>
  );
};

/** b3 — metaphor, drawn: a stamp slams PASS on a sheet no hand ever opens. */
const ExamMetaphor: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const P = usePalette();
  const at = B3 + 10;
  const stampAt = B3 + 55;
  const sc = frame >= stampAt ? punchScale(sec(frame, stampAt, fps), 0) : 0;
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      <div
        style={{
          position: "absolute",
          left: 440,
          top: 40,
          fontSize: 220,
          fontWeight: 900,
          color: "rgba(255,255,255,0.045)",
          letterSpacing: 4,
          lineHeight: 1,
          whiteSpace: "nowrap",
        }}
      >
        CAREER
      </div>
      {frame >= at && (
        <div
          style={{
            position: "absolute",
            left: 420,
            top: 120,
            width: 500,
            height: 440,
            background: "#fff",
            borderRadius: 10,
            boxShadow: cardShadow,
            padding: 32,
            boxSizing: "border-box",
            opacity: tween(sec(frame, at, fps), 0, 0.3, ease.power3Out),
          }}
        >
          <div style={{ fontSize: 13, fontWeight: 800, letterSpacing: 1.8, color: P.muted }}>EXAM — CAREER TRACK</div>
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              style={{
                marginTop: 22,
                height: 14,
                width: `${92 - i * 8}%`,
                borderRadius: 7,
                background: "#E7EAF0",
              }}
            />
          ))}
          <div style={{ position: "absolute", right: 28, top: 24, fontSize: 13, fontWeight: 800, color: P.danger }}>
            0 answers reviewed
          </div>
          {frame >= stampAt && (
            <div
              style={{
                position: "absolute",
                left: "50%",
                top: "58%",
                transform: `translate(-50%, -50%) rotate(-10deg) scale(${sc})`,
                border: `6px solid ${P.danger}`,
                borderRadius: 10,
                color: P.danger,
                fontSize: 54,
                fontWeight: 900,
                padding: "10px 28px",
                letterSpacing: 4,
              }}
            >
              PASS
            </div>
          )}
        </div>
      )}
      <div
        style={{
          position: "absolute",
          left: 360,
          top: 600,
          fontSize: 15,
          fontWeight: 700,
          color: P.muted,
        }}
      >
        Scored the same way — career or not.
      </div>
    </AbsoluteFill>
  );
};

/** b4 — drawn: the honesty gate running, no public UI to record from. */
const HonestyGateLog: React.FC = () => {
  const frame = useCurrentFrame();
  const P = usePalette();
  const win = { x: 360, y: 150, w: 860, h: 420 };
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {frame >= B4 + 4 && (
        <div style={{ position: "absolute", left: win.x, top: win.y - 44, fontSize: 15, fontWeight: 800, letterSpacing: 1.6, color: P.muted }}>
          HONESTY GATE — RUNNING BEFORE SCORING
        </div>
      )}
      <LogWindow
        title="analyze_worker.py"
        from={B4 + 10}
        every={16}
        opacity={1}
        win={win}
        lines={[
          { t: "01", text: "classify_track(job) -> career", tone: "accent" },
          { t: "02", text: "seniority_gate: checking leadership signals", tone: "muted" },
          { t: "03", text: "seniority_gate: no hands-on craft years -> BLOCK", tone: "danger" },
          { t: "04", text: "language_gate: requires native-level Norwegian", tone: "muted" },
          { t: "05", text: "language_gate: profile is B1 -> BLOCK", tone: "danger" },
          { t: "06", text: "auto_submit: disabled for this track", tone: "danger" },
          { t: "07", text: "score_cap(career) = 60 pts", tone: "success" },
        ]}
      />
      {frame >= B4 + 10 + 7 * 16 + 20 && (
        <div style={{ position: "absolute", left: win.x, top: win.y + win.h + 16, display: "flex", gap: 14 }}>
          {["/automode can block this track", "Card shown in Telegram"].map((t) => (
            <div
              key={t}
              style={{
                padding: "9px 14px",
                borderRadius: 8,
                background: P.chipBg,
                border: `1.5px solid ${P.border}`,
                color: P.ink,
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              {t}
            </div>
          ))}
        </div>
      )}
    </AbsoluteFill>
  );
};

const Inner: React.FC = () => {
  const frame = useCurrentFrame();
  const file = shotsFile as ShotsFile;
  return (
    <AbsoluteFill style={{ background: STAGE }}>
      {/* b1 — the problem, over the features hub */}
      {cut(frame, B1, B2) === 1 && <LiveBackdrop file={file} shot="hub" from={B1} hold={B2 - B1} />}
      <MotionInsert
        effect="keywordCaption"
        from={B1}
        dur={B2 - B1}
        accent={ACCENT}
        data={{ line1: "Pointed at leadership roles with no real shot.", keywords: ["no real shot"] }}
      />

      {/* b2 — the two blockers, over the feature's own page */}
      {cut(frame, B2, B3) === 1 && <LiveBackdrop file={file} shot="page" from={B2} hold={B3 - B2} />}
      <MotionInsert
        effect="cornerTags"
        from={B2}
        dur={B3 - B2}
        accent={ACCENT}
        plate={0.7}
        data={{
          statement: "Two blockers it never checked.",
          tags: ["Real hands-on experience", "Fluent Norwegian I don't speak"],
        }}
      />

      {/* b3 — metaphor, drawn */}
      {cut(frame, B3, B4) === 1 && <ExamMetaphor />}

      {/* b4 — the honesty gate running, drawn (no public UI to record) */}
      {cut(frame, B4, B5) === 1 && <HonestyGateLog />}

      {/* b5 — the result, holds to the end, no fade */}
      <MotionInsert
        effect="ratioBars"
        from={B5}
        dur={END - B5}
        accent={ACCENT}
        plate={0.7}
        data={{
          title: "Career-track score ceiling",
          a: { label: "old max", value: 100 },
          b: { label: "hard ceiling", value: 60 },
          unit: "pts",
          caption: "Capped at 60 — never higher.",
        }}
      />
      <FillBand from={B5 + 20} box={{ x: 360, y: 30, w: 880, h: 68 }} text="Career-track score ceiling" />
      <FillBand from={B5 + 35} box={{ x: 360, y: 600, w: 880, h: 72 }} text="100 → 60 pts, capped — never higher" />

      <Sidebar />
    </AbsoluteFill>
  );
};

export const FeatureCareerTrackScoring: React.FC = () => (
  <PaletteProvider value={MOODS.slate}>
    <Inner />
  </PaletteProvider>
);
