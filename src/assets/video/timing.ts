/**
 * Frame-exact shot timing, dissolve extension, and cut segment computation.
 */

import type {
  ComputedShotTiming,
  ComputedTimelinePlan,
  TimelineSegmentGroup,
  VideoPlanSpec,
} from './types.ts';

/**
 * Computes exact frame counts, outgoing dissolve extensions, xfade offsets, and cut segments
 * so dissolved chains and hard-cut slams incur zero cumulative drift.
 */
export function computeShotTimingPlan(plan: VideoPlanSpec, fps: number): ComputedTimelinePlan {
  if (fps !== 30 && fps !== 60) {
    throw new Error(`Invalid fps ${fps}: expected 30 or 60`);
  }

  const shots: ComputedShotTiming[] = plan.shots.map((shot, index) => {
    const nextShot = plan.shots[index + 1];
    const startFrame = Math.round(shot.startSec * fps);
    const endFrame = Math.round(shot.endSec * fps);
    const nominalFrames = endFrame - startFrame;
    if (nominalFrames <= 0) {
      throw new Error(`Shot "${shot.id}" has non-positive frame count (${nominalFrames}) at ${fps}fps`);
    }

    const dissolveSec = shot.transitionIn === 'dissolve' ? (shot.dissolveSec ?? 0) : 0;
    const dissolveFrames = shot.transitionIn === 'dissolve' ? Math.round(dissolveSec * fps) : 0;

    const outgoingDissolveFrames =
      nextShot && nextShot.transitionIn === 'dissolve'
        ? Math.round((nextShot.dissolveSec ?? 0) * fps)
        : 0;
    const outgoingDissolveSec = outgoingDissolveFrames / fps;
    const renderFrames = nominalFrames + outgoingDissolveFrames;

    return {
      shotId: shot.id,
      index,
      startSec: shot.startSec,
      endSec: shot.endSec,
      startFrame,
      endFrame,
      nominalFrames,
      nominalDurationSec: nominalFrames / fps,
      transitionIn: shot.transitionIn,
      dissolveSec,
      dissolveFrames,
      outgoingDissolveFrames,
      outgoingDissolveSec,
      renderFrames,
      renderDurationSec: renderFrames / fps,
      xfadeOffsetSec: shot.transitionIn === 'dissolve' ? startFrame / fps : null,
      xfadeDurationSec: shot.transitionIn === 'dissolve' ? dissolveFrames / fps : null,
    };
  });

  const segments: TimelineSegmentGroup[] = [];
  for (let i = 0; i < shots.length; i += 1) {
    const s = shots[i];
    if (s.transitionIn === 'cut' || segments.length === 0) {
      segments.push({
        segmentIndex: segments.length,
        shotIndices: [i],
        startFrame: s.startFrame,
        endFrame: s.endFrame,
        frameCount: s.nominalFrames,
      });
    } else {
      const current = segments[segments.length - 1];
      current.shotIndices.push(i);
      current.endFrame = s.endFrame;
      current.frameCount = current.endFrame - current.startFrame;
    }
  }

  const totalFrames = Math.round(plan.durationSec * fps);
  return {
    fps,
    totalFrames,
    totalDurationSec: totalFrames / fps,
    shots,
    segments,
  };
}
