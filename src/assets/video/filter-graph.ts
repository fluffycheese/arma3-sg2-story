/**
 * Deterministic FFmpeg input list and filter_complex graph assembly per variant.
 */

import path from 'node:path';
import {
  buildFlashInFilters,
  buildLinearExpr,
  buildLuminanceCurveExpr,
  buildRadialBloomFilters,
  buildZoompanCameraExprs,
} from './filter-exprs.ts';
import { formatNum } from './shared.ts';
import {
  EDGE_FEATHER_MASK_FILENAME,
  type BuiltFfmpegFilterGraph,
  type BuiltFfmpegInput,
  type ComputedTimelinePlan,
  type VideoPlanSpec,
} from './types.ts';

/**
 * Builds the deterministic FFmpeg input list and filter_complex graph for a variant.
 */
export function buildFfmpegFilterGraph(params: {
  plan: VideoPlanSpec;
  timing: ComputedTimelinePlan;
  width: number;
  height: number;
  shotImagePaths: string[];
  audioPath: string;
  spotlightMaskPath: string;
  edgeFeatherMaskPath?: string;
}): BuiltFfmpegFilterGraph {
  const { plan, timing, width, height, shotImagePaths, audioPath, spotlightMaskPath } = params;
  const fps = timing.fps;
  const inputs: BuiltFfmpegInput[] = [];
  const filters: string[] = [];

  for (const imgPath of shotImagePaths) {
    inputs.push({ kind: 'image', path: imgPath, framerate: fps });
  }

  const usesSpotlight = plan.shots.some((s) => Boolean(s.movingLuminance));
  let spotlightInputIndex = -1;
  if (usesSpotlight) {
    spotlightInputIndex = inputs.length;
    inputs.push({ kind: 'spotlight', path: spotlightMaskPath });
  }

  const usesEdgeFeather = plan.shots.some((s) => (s.camera.stagePad?.edgeFeatherPx ?? 0) > 0);
  let edgeFeatherInputIndex = -1;
  if (usesEdgeFeather) {
    edgeFeatherInputIndex = inputs.length;
    const resolvedEdgeFeatherMaskPath =
      params.edgeFeatherMaskPath ??
      path.join(path.dirname(spotlightMaskPath), EDGE_FEATHER_MASK_FILENAME);
    inputs.push({ kind: 'edgeFeather', path: resolvedEdgeFeatherMaskPath });
  }

  const audioInputIndex = inputs.length;
  inputs.push({ kind: 'audio', path: audioPath });

  const shotOutLabels: string[] = [];

  for (let i = 0; i < plan.shots.length; i += 1) {
    const shot = plan.shots[i];
    const tInfo = timing.shots[i];
    const renderDur = tInfo.renderDurationSec;
    const cam = shot.camera;
    const baseW = cam.stagePad ? cam.stagePad.width : (shot.sourceWidth ?? width);
    const baseH = cam.stagePad ? cam.stagePad.height : (shot.sourceHeight ?? height);
    const oversample = baseW >= 2560 ? 2 : 4;
    const upW = baseW * oversample;
    const upH = baseH * oversample;
    const padW = Math.max(upW, Math.round(((upH * width) / height) / 2) * 2);
    const padH = Math.max(upH, Math.round(((upW * height) / width) / 2) * 2);
    const aspectGain = Math.max(padW / upW, padH / upH);

    const { panX, panY, zExpr } = buildZoompanCameraExprs(
      cam,
      tInfo.nominalDurationSec,
      renderDur,
      fps,
    );
    const effZoomExpr = `(${zExpr})*${formatNum(aspectGain)}`;
    const anchorMode = cam.anchorMode ?? 'edge';
    const padOffX = (padW - upW) / 2;
    const padOffY = (padH - upH) / 2;
    const xExpr =
      anchorMode === 'center'
        ? `iw*(${panX})-(iw/zoom)/2`
        : `${formatNum(padOffX)}+max(0,${upW}-iw/zoom)*(${panX})`;
    const yExpr =
      anchorMode === 'center'
        ? `ih*(${panY})-(ih/zoom)/2`
        : `${formatNum(padOffY)}+max(0,${upH}-ih/zoom)*(${panY})`;

    const baseChain: string[] = [
      'format=rgb24',
      `scale=iw*${oversample}:ih*${oversample}:flags=lanczos`,
    ];
    if (padW !== upW || padH !== upH) {
      baseChain.push(`pad=${padW}:${padH}:(ow-iw)/2:(oh-ih)/2:black`);
    }
    baseChain.push(
      `zoompan=z='${effZoomExpr}':x='${xExpr}':y='${yExpr}':d=${tInfo.renderFrames}:s=${width}x${height}:fps=${fps}`,
      `settb=expr=1/${fps}`,
      'setpts=N',
    );

    const grade = shot.grade ?? {};
    const baseB = grade.brightness ?? 0;
    const baseC = grade.contrast ?? 1;
    const baseG = grade.gamma ?? 1;
    const baseS = grade.saturation ?? 1;

    const baseLabel = `shot_base_${i}`;
    if (cam.stagePad) {
      const sp = cam.stagePad;
      const padFg = `pad_fg_${i}`;
      const padBg = `pad_bg_${i}`;
      const padComp = `pad_comp_${i}`;

      filters.push(
        `color=c=${sp.color}:s=${sp.width}x${sp.height}:r=${fps}:d=0.04,trim=end_frame=1,format=rgb24[${padBg}]`,
      );
      if ((sp.edgeFeatherPx ?? 0) > 0) {
        const padFeather = `pad_feather_${i}`;
        const padFeathered = `pad_feathered_${i}`;
        filters.push(`[${i}:v]trim=end_frame=1,format=rgba[${padFg}]`);
        filters.push(
          `[${edgeFeatherInputIndex}:v]scale=${shot.sourceWidth}:${shot.sourceHeight}:flags=bilinear[${padFeather}]`,
        );
        filters.push(`[${padFg}][${padFeather}]alphamerge[${padFeathered}]`);
        filters.push(
          `[${padBg}][${padFeathered}]overlay=x=${sp.offsetX}:y=${sp.offsetY}:format=rgb[${padComp}]`,
        );
      } else {
        filters.push(`[${i}:v]trim=end_frame=1,format=rgb24[${padFg}]`);
        filters.push(
          `[${padBg}][${padFg}]overlay=x=${sp.offsetX}:y=${sp.offsetY}:format=rgb[${padComp}]`,
        );
      }
      filters.push(`[${padComp}]${baseChain.join(',')}[${baseLabel}]`);
    } else {
      filters.push(`[${i}:v]trim=end_frame=1,${baseChain.join(',')}[${baseLabel}]`);
    }

    let gradedLabel = baseLabel;

    if (shot.movingLuminance) {
      const ml = shot.movingLuminance;
      const darkIn = `shot_dark_in_${i}`;
      const litIn = `shot_lit_in_${i}`;
      const darkOut = `shot_dark_${i}`;
      const litOut = `shot_lit_${i}`;
      const spotScaled = `shot_spot_scaled_${i}`;
      const spotBg = `shot_spot_bg_${i}`;
      const spotMask = `shot_spot_mask_${i}`;
      const litMasked = `shot_lit_masked_${i}`;
      const blended = `shot_blended_${i}`;

      filters.push(`[${baseLabel}]split=2[${darkIn}][${litIn}]`);
      filters.push(
        `[${darkIn}]eq=brightness=${formatNum(baseB)}:contrast=${formatNum(baseC)}:gamma=${formatNum(baseG)}:saturation=${formatNum(baseS)}[${darkOut}]`,
      );

      const litB = buildLuminanceCurveExpr(
        shot.startSec,
        renderDur,
        ml.startBrightness ?? 0.1,
        ml.endBrightness ?? ml.startBrightness ?? 0.1,
        {
          peakAtSec: ml.peakAtSec,
          peakVal: ml.peakBrightness,
          swellStartSec: ml.swellStartSec,
          swellEndSec: ml.swellEndSec,
          swellVal: ml.swellBrightness,
        },
      );
      const litG = buildLuminanceCurveExpr(
        shot.startSec,
        renderDur,
        ml.startGamma ?? 1.15,
        ml.endGamma ?? ml.startGamma ?? 1.15,
        {
          peakAtSec: ml.peakAtSec,
          peakVal: ml.peakGamma,
          swellStartSec: ml.swellStartSec,
          swellEndSec: ml.swellEndSec,
          swellVal: ml.swellGamma,
        },
      );
      const litC = ml.contrast ?? 1.16;
      const litS = ml.saturation ?? baseS;
      const evalFlag = litB.dynamic || litG.dynamic ? ':eval=frame' : '';
      filters.push(
        `[${litIn}]eq=brightness=${litB.expr}:contrast=${formatNum(litC)}:gamma=${litG.expr}:saturation=${formatNum(litS)}${evalFlag},format=rgba[${litOut}]`,
      );

      const radiusNorm = ml.radiusNorm ?? 0.4;
      const spotDiameter = Math.max(64, Math.round((radiusNorm * 2 * width) / 2) * 2);
      const lxExpr = buildLinearExpr(ml.startX, ml.endX, renderDur);
      const lyExpr = buildLinearExpr(ml.startY, ml.endY, renderDur);

      filters.push(`[${spotlightInputIndex}:v]scale=${spotDiameter}:${spotDiameter}:flags=bilinear[${spotScaled}]`);
      filters.push(
        `color=c=black:s=${width}x${height}:r=${fps}:d=${formatNum(renderDur)}[${spotBg}]`,
      );
      filters.push(
        `[${spotBg}][${spotScaled}]overlay=x='(${width}*(${lxExpr}))-w/2':y='(${height}*(${lyExpr}))-h/2':shortest=1[${spotMask}]`,
      );
      filters.push(`[${litOut}][${spotMask}]alphamerge[${litMasked}]`);
      filters.push(`[${darkOut}][${litMasked}]overlay=0:0:format=rgb:shortest=1[${blended}]`);
      gradedLabel = blended;
    } else {
      const graded = `shot_graded_${i}`;
      if (shot.impactHighlight) {
        const imp = shot.impactHighlight;
        const relStart = Math.max(0, imp.startSec - shot.startSec);
        const relEnd = Math.max(relStart + 0.01, imp.endSec - shot.startSec);
        const impDur = relEnd - relStart;
        const peakB = imp.peakBrightness;
        const peakG = imp.peakGamma ?? baseG;
        const bExpr = `'if(between(t,${formatNum(relStart)},${formatNum(relEnd)}),${formatNum(baseB)}+${formatNum(peakB - baseB)}*sin(PI*(t-${formatNum(relStart)})/${formatNum(impDur)}),${formatNum(baseB)})'`;
        const gExpr = `'if(between(t,${formatNum(relStart)},${formatNum(relEnd)}),${formatNum(baseG)}+${formatNum(peakG - baseG)}*sin(PI*(t-${formatNum(relStart)})/${formatNum(impDur)}),${formatNum(baseG)})'`;
        filters.push(
          `[${baseLabel}]eq=brightness=${bExpr}:contrast=${formatNum(baseC)}:gamma=${gExpr}:saturation=${formatNum(baseS)}:eval=frame[${graded}]`,
        );
      } else {
        filters.push(
          `[${baseLabel}]eq=brightness=${formatNum(baseB)}:contrast=${formatNum(baseC)}:gamma=${formatNum(baseG)}:saturation=${formatNum(baseS)}[${graded}]`,
        );
      }
      gradedLabel = graded;
    }

    let postLabel = gradedLabel;
    if (grade.vignetteAngle !== undefined && grade.vignetteAngle > 0) {
      const vigLabel = `shot_vig_${i}`;
      filters.push(
        `[${postLabel}]vignette=angle=${formatNum(grade.vignetteAngle)}:mode=forward[${vigLabel}]`,
      );
      postLabel = vigLabel;
    }

    if (shot.radialBloom) {
      const bloomOutLabel = `shot_bloom_${i}`;
      filters.push(
        ...buildRadialBloomFilters({
          shotIndex: i,
          shotStartSec: shot.startSec,
          rb: shot.radialBloom,
          width,
          height,
          fps,
          inLabel: postLabel,
          outLabel: bloomOutLabel,
        }),
      );
      postLabel = bloomOutLabel;
    }

    if (shot.flashIn) {
      const flashOutLabel = `shot_flash_${i}`;
      filters.push(
        ...buildFlashInFilters({
          shotIndex: i,
          flashIn: shot.flashIn,
          width,
          height,
          fps,
          inLabel: postLabel,
          outLabel: flashOutLabel,
        }),
      );
      postLabel = flashOutLabel;
    }

    const finalShotLabel = `vshot_${i}`;
    filters.push(
      `[${postLabel}]setsar=1,format=yuv420p,settb=expr=1/${fps},setpts=N[${finalShotLabel}]`,
    );
    shotOutLabels.push(finalShotLabel);
  }

  const segmentOutLabels: string[] = [];
  for (const seg of timing.segments) {
    if (seg.shotIndices.length === 1) {
      const idx = seg.shotIndices[0];
      const segLabel = `seg_${seg.segmentIndex}`;
      filters.push(
        `[${shotOutLabels[idx]}]trim=end_frame=${seg.frameCount},setpts=PTS-STARTPTS[${segLabel}]`,
      );
      segmentOutLabels.push(segLabel);
    } else {
      let currentLabel = shotOutLabels[seg.shotIndices[0]];
      for (let j = 1; j < seg.shotIndices.length; j += 1) {
        const nextIdx = seg.shotIndices[j];
        const nextTiming = timing.shots[nextIdx];
        const offsetFromSegStart = (nextTiming.startFrame - seg.startFrame) / fps;
        const outLabel =
          j === seg.shotIndices.length - 1
            ? `seg_xf_${seg.segmentIndex}`
            : `xf_${seg.segmentIndex}_${j}`;
        filters.push(
          `[${currentLabel}][${shotOutLabels[nextIdx]}]xfade=transition=fade:duration=${formatNum(nextTiming.xfadeDurationSec ?? 0)}:offset=${formatNum(offsetFromSegStart)}[${outLabel}]`,
        );
        currentLabel = outLabel;
      }
      const trimmedSegLabel = `seg_${seg.segmentIndex}`;
      filters.push(
        `[${currentLabel}]trim=end_frame=${seg.frameCount},setpts=PTS-STARTPTS[${trimmedSegLabel}]`,
      );
      segmentOutLabels.push(trimmedSegLabel);
    }
  }

  const fadeChain: string[] = [];
  if (plan.fadeInSec > 0) {
    fadeChain.push(`fade=t=in:st=0:d=${formatNum(plan.fadeInSec)}:color=black`);
  }
  if (plan.fadeOutDurationSec > 0) {
    fadeChain.push(
      `fade=t=out:st=${formatNum(plan.fadeOutStartSec)}:d=${formatNum(plan.fadeOutDurationSec)}:color=black`,
    );
  }
  fadeChain.push('format=yuv420p');

  if (segmentOutLabels.length === 1) {
    filters.push(`[${segmentOutLabels[0]}]${fadeChain.join(',')}[vout]`);
  } else {
    const concatInputs = segmentOutLabels.map((l) => `[${l}]`).join('');
    filters.push(
      `${concatInputs}concat=n=${segmentOutLabels.length}:v=1:a=0,${fadeChain.join(',')}[vout]`,
    );
  }

  return {
    inputs,
    filterComplex: filters.join(';'),
    outputVideoLabel: 'vout',
    audioInputIndex,
  };
}
