/**
 * ChartSheet — one finished chart per frame, drawn BEFORE the digest is rendered so the
 * chart agent (scripts/video-processor/chart-agent.js) can look at each picture and drop
 * a bad one. Same components as in the video, frozen on their last frame.
 */
import React from "react";
import { AbsoluteFill, Freeze, useCurrentFrame } from "remotion";
import { MOTION_EFFECTS, isMotionEffect } from "../components/effects/motion";
import { MotionStageContext, readableAccent } from "../components/effects/motion/grammar";

export type ChartSheetProps = {
  charts: { effect: string; motionData: Record<string, unknown>; accentColor: string }[];
};

export const CHART_STAGE = { width: 1920, height: 1080, durationInFrames: 240 };

export const ChartSheet: React.FC<ChartSheetProps> = ({ charts }) => {
  const c = charts[useCurrentFrame()];
  if (!c || !isMotionEffect(c.effect)) return <AbsoluteFill style={{ background: "#141414" }} />;
  const { Component } = MOTION_EFFECTS[c.effect];
  return (
    <AbsoluteFill style={{ background: "#141414" }}>
      <MotionStageContext.Provider value={CHART_STAGE}>
        <Freeze frame={CHART_STAGE.durationInFrames - 1}>
          <Component data={c.motionData} accentColor={readableAccent(c.accentColor)} />
        </Freeze>
      </MotionStageContext.Provider>
    </AbsoluteFill>
  );
};
