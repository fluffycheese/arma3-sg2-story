/**
 * FFmpeg expression builders for camera moves, radial bloom, flash-in, and luminance curves.
 */

import { formatNum } from './shared.ts';
import type { VideoCameraSpec, VideoFlashInSpec, VideoRadialBloomSpec } from './types.ts';

export function parseHexColorRgb(hex: string): readonly [number, number, number] {
  return [
    Number.parseInt(hex.slice(1, 3), 16),
    Number.parseInt(hex.slice(3, 5), 16),
    Number.parseInt(hex.slice(5, 7), 16),
  ];
}

export function buildInterpolatedExpr(startVal: number, endVal: number, progressExpr: string): string {
  if (Math.abs(endVal - startVal) < 1e-6) {
    return formatNum(startVal);
  }
  const delta = endVal - startVal;
  const sign = delta >= 0 ? '+' : '-';
  return `${formatNum(startVal)}${sign}${formatNum(Math.abs(delta))}*(${progressExpr})`;
}

export function buildLinearExpr(startVal: number, endVal: number, durSec: number): string {
  return buildInterpolatedExpr(startVal, endVal, `t/${formatNum(durSec)}`);
}

export function buildZoompanCameraExprs(
  cam: VideoCameraSpec,
  nominalDurationSec: number,
  renderDurSec: number,
  fps: number,
): { panX: string; panY: string; zExpr: string } {
  const easing = cam.easing ?? 'linear';
  const holdEndSec = cam.holdEndSec ?? 0;
  const zoomStartFrac = cam.zoomStartFrac ?? 0;
  const tZp = `on/${fps}`;

  const moveDurSec =
    easing === 'linear' && holdEndSec === 0
      ? renderDurSec
      : Math.max(0.05, nominalDurationSec - holdEndSec);
  const pExpr =
    easing === 'linear' && holdEndSec === 0 && zoomStartFrac === 0
      ? `${tZp}/${formatNum(moveDurSec)}`
      : `min(1,(${tZp})/${formatNum(moveDurSec)})`;

  const uExpr = easing === 'ease_out' ? `(1-(1-${pExpr})*(1-${pExpr}))` : pExpr;
  let zProgExpr = uExpr;
  if (zoomStartFrac > 0) {
    const qExpr = `clip((${pExpr}-${formatNum(zoomStartFrac)})/${formatNum(1 - zoomStartFrac)},0,1)`;
    zProgExpr = `((${qExpr})*(${qExpr})*(3-2*(${qExpr})))`;
  }

  return {
    panX: buildInterpolatedExpr(cam.startX, cam.endX, uExpr),
    panY: buildInterpolatedExpr(cam.startY, cam.endY, uExpr),
    zExpr: buildInterpolatedExpr(cam.startZoom, cam.endZoom, zProgExpr),
  };
}

export function buildRadialBloomFilters(params: {
  shotIndex: number;
  shotStartSec: number;
  rb: VideoRadialBloomSpec;
  width: number;
  height: number;
  fps: number;
  inLabel: string;
  outLabel: string;
}): string[] {
  const { shotIndex, shotStartSec, rb, width, height, fps, inLabel, outLabel } = params;
  const bloomW = Math.max(64, Math.round(width / 3 / 2) * 2);
  const bloomH = Math.max(64, Math.round(height / 3 / 2) * 2);
  const relStart = Math.max(0, rb.startSec - shotStartSec);
  const relEnd = Math.max(relStart + 0.01, rb.endSec - shotStartSec);
  const bloomDur = relEnd - relStart;
  const cx = rb.originX * bloomW;
  const cy = rb.originY * bloomH;
  const uExpr = `clip(T/${formatNum(bloomDur)},0,1)`;
  const gp = rb.growthPower ?? 1;
  const growthExpr =
    gp === 1
      ? uExpr
      : gp === 3
        ? `(${uExpr}*${uExpr}*${uExpr})`
        : `pow(${uExpr},${formatNum(gp)})`;
  const diamExpr = buildInterpolatedExpr(rb.startDiameterNorm, rb.endDiameterNorm, growthExpr);
  const radExpr = `(0.5*${bloomW}*(${diamExpr}))`;
  const dLoad = `0*st(0,clip(sqrt((X-${formatNum(cx)})*(X-${formatNum(cx)})+(Y-${formatNum(cy)})*(Y-${formatNum(cy)}))/${radExpr},0,1))`;

  let rBase: string;
  let gBase: string;
  let bBase: string;
  if (rb.palette === 'molten_chevron') {
    rBase = `(255-21*clip(ld(0)/0.65,0,1)-80*clip((ld(0)-0.65)/0.35,0,1))`;
    gBase = `(246-88*clip(ld(0)/0.3,0,1)-70*clip((ld(0)-0.3)/0.35,0,1)-60*clip((ld(0)-0.65)/0.35,0,1))`;
    bBase = `(210-199*clip(ld(0)/0.3,0,1)+clip((ld(0)-0.3)/0.35,0,1))`;
  } else {
    rBase = `(240-184*clip(ld(0)/0.45,0,1)-54*clip((ld(0)-0.45)/0.55,0,1))`;
    gBase = `(252-63*clip(ld(0)/0.45,0,1)-57*clip((ld(0)-0.45)/0.55,0,1))`;
    bBase = `(255-7*clip(ld(0)/0.45,0,1)-49*clip((ld(0)-0.45)/0.55,0,1))`;
  }

  const peakOpacity = rb.peakOpacity ?? 1;
  const envExpr = rb.fadeOut
    ? `${formatNum(peakOpacity)}*(1-${uExpr})`
    : `${formatNum(peakOpacity)}*min(1,${uExpr}*8)`;
  const radAlphaExpr = '(1-ld(0)*ld(0))*(1-ld(0)*ld(0))';

  let rExpr: string;
  let gExpr: string;
  let bExpr: string;
  let aExpr: string;
  if (rb.washColor !== undefined && rb.washStartSec !== undefined) {
    const [wR, wG, wB] = parseHexColorRgb(rb.washColor);
    const washRelStart = Math.max(0, rb.washStartSec - shotStartSec - relStart);
    const washDur = Math.max(0.01, bloomDur - washRelStart);
    const wLoad = `0*st(1,clip((T-${formatNum(washRelStart)})/${formatNum(washDur)},0,1))`;
    rExpr = `${dLoad}+${wLoad}+${rBase}*(1-ld(1))+${wR}*ld(1)`;
    gExpr = `${dLoad}+${wLoad}+${gBase}*(1-ld(1))+${wG}*ld(1)`;
    bExpr = `${dLoad}+${wLoad}+${bBase}*(1-ld(1))+${wB}*ld(1)`;
    aExpr = `${dLoad}+${wLoad}+0*st(2,${radAlphaExpr})+255*${envExpr}*(ld(2)+(1-ld(2))*ld(1))`;
  } else {
    rExpr = `${dLoad}+${rBase}`;
    gExpr = `${dLoad}+${gBase}`;
    bExpr = `${dLoad}+${bBase}`;
    aExpr = `${dLoad}+255*${envExpr}*${radAlphaExpr}`;
  }

  const bloomLabel = `shot_bloom_src_${shotIndex}`;
  return [
    `color=c=black:s=${bloomW}x${bloomH}:r=${fps}:d=${formatNum(bloomDur)},format=rgba,geq=r='${rExpr}':g='${gExpr}':b='${bExpr}':a='${aExpr}',scale=${width}:${height}:flags=bicubic,settb=expr=1/${fps},setpts=PTS+${formatNum(relStart)}/TB[${bloomLabel}]`,
    `[${inLabel}][${bloomLabel}]overlay=0:0:eof_action=pass:enable='between(t,${formatNum(relStart)},${formatNum(relEnd)})':format=rgb[${outLabel}]`,
  ];
}

export function buildFlashInFilters(params: {
  shotIndex: number;
  flashIn: VideoFlashInSpec;
  width: number;
  height: number;
  fps: number;
  inLabel: string;
  outLabel: string;
}): string[] {
  const { shotIndex, flashIn, width, height, fps, inLabel, outLabel } = params;
  const dur = formatNum(flashIn.durationSec);
  const startOpacity = formatNum(flashIn.startOpacity ?? 1);
  const flashLabel = `shot_flash_src_${shotIndex}`;
  return [
    `color=c=${flashIn.color}:s=64x64:r=${fps}:d=${dur},format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*${startOpacity}*max(0,1-(T/${dur}))',scale=${width}:${height}:flags=fast_bilinear,settb=expr=1/${fps}[${flashLabel}]`,
    `[${inLabel}][${flashLabel}]overlay=0:0:eof_action=pass:enable='lte(t,${dur})':format=rgb[${outLabel}]`,
  ];
}

export function buildLuminanceCurveExpr(
  shotStartSec: number,
  renderDurSec: number,
  startVal: number,
  endVal: number,
  opts: {
    peakAtSec?: number;
    peakVal?: number;
    swellStartSec?: number;
    swellEndSec?: number;
    swellVal?: number;
  },
): { expr: string; dynamic: boolean } {
  if (opts.peakAtSec !== undefined && opts.peakVal !== undefined) {
    const relPeak = Math.max(0.01, Math.min(renderDurSec - 0.01, opts.peakAtSec - shotStartSec));
    const tailDur = Math.max(0.01, renderDurSec - relPeak);
    const up = buildLinearExpr(startVal, opts.peakVal, relPeak);
    const downDelta = endVal - opts.peakVal;
    const downSign = downDelta >= 0 ? '+' : '-';
    const down = `${formatNum(opts.peakVal)}${downSign}${formatNum(Math.abs(downDelta))}*((t-${formatNum(relPeak)})/${formatNum(tailDur)})`;
    return { expr: `'if(lt(t,${formatNum(relPeak)}),${up},${down})'`, dynamic: true };
  }
  if (opts.swellStartSec !== undefined && opts.swellEndSec !== undefined && opts.swellVal !== undefined) {
    const relS0 = Math.max(0.0, opts.swellStartSec - shotStartSec);
    const relS1 = Math.max(relS0 + 0.01, opts.swellEndSec - shotStartSec);
    const rampDur = relS1 - relS0;
    const delta = opts.swellVal - startVal;
    const sign = delta >= 0 ? '+' : '-';
    const swell = `${formatNum(startVal)}${sign}${formatNum(Math.abs(delta))}*min(1,(t-${formatNum(relS0)})/${formatNum(rampDur)})`;
    return { expr: `'if(lt(t,${formatNum(relS0)}),${formatNum(startVal)},${swell})'`, dynamic: true };
  }
  if (Math.abs(endVal - startVal) >= 1e-6) {
    return { expr: `'${buildLinearExpr(startVal, endVal, renderDurSec)}'`, dynamic: true };
  }
  return { expr: formatNum(startVal), dynamic: false };
}
