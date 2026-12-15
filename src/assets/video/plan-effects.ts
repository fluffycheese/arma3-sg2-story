/**
 * Validators for optional per-shot effect blocks: camera stagePad, radialBloom, and flashIn.
 */

import { assertFiniteNumber, assertNonEmptyString, HEX_COLOR_RE } from './shared.ts';
import type { VideoFlashInSpec, VideoRadialBloomSpec, VideoStagePadSpec } from './types.ts';

export function validateCameraStagePad(
  rawStagePad: unknown,
  sourceWidth: number | undefined,
  sourceHeight: number | undefined,
  ctx: string,
): VideoStagePadSpec {
  if (typeof rawStagePad !== 'object' || rawStagePad === null || Array.isArray(rawStagePad)) {
    throw new Error(`${ctx}.camera.stagePad: must be an object`);
  }
  const sp = rawStagePad as Record<string, unknown>;
  const width = assertFiniteNumber(sp.width, `${ctx}.camera.stagePad.width`);
  const height = assertFiniteNumber(sp.height, `${ctx}.camera.stagePad.height`);
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 64 ||
    height < 64 ||
    width % 2 !== 0 ||
    height % 2 !== 0
  ) {
    throw new Error(
      `${ctx}.camera.stagePad: width and height must be positive even integers >= 64`,
    );
  }
  const offsetX = assertFiniteNumber(sp.offsetX, `${ctx}.camera.stagePad.offsetX`);
  const offsetY = assertFiniteNumber(sp.offsetY, `${ctx}.camera.stagePad.offsetY`);
  if (!Number.isInteger(offsetX) || !Number.isInteger(offsetY) || offsetX < 0 || offsetY < 0) {
    throw new Error(
      `${ctx}.camera.stagePad: offsetX and offsetY must be finite integers >= 0`,
    );
  }
  const color = assertNonEmptyString(sp.color, `${ctx}.camera.stagePad.color`);
  if (!HEX_COLOR_RE.test(color)) {
    throw new Error(
      `${ctx}.camera.stagePad.color: expected #RRGGBB hex color, got "${color}"`,
    );
  }
  let edgeFeatherPx: number | undefined;
  if (sp.edgeFeatherPx !== undefined) {
    edgeFeatherPx = assertFiniteNumber(sp.edgeFeatherPx, `${ctx}.camera.stagePad.edgeFeatherPx`);
    if (edgeFeatherPx < 0) {
      throw new Error(`${ctx}.camera.stagePad.edgeFeatherPx must be >= 0`);
    }
  }
  if (
    sourceWidth === undefined ||
    sourceHeight === undefined ||
    !Number.isInteger(sourceWidth) ||
    !Number.isInteger(sourceHeight) ||
    sourceWidth <= 0 ||
    sourceHeight <= 0 ||
    sourceWidth % 2 !== 0 ||
    sourceHeight % 2 !== 0
  ) {
    throw new Error(
      `${ctx}: sourceWidth and sourceHeight must be positive even integers when camera.stagePad is set`,
    );
  }
  if (offsetX + sourceWidth > width || offsetY + sourceHeight > height) {
    throw new Error(
      `${ctx}.camera.stagePad: offsetX+sourceWidth (${offsetX + sourceWidth}) and offsetY+sourceHeight (${offsetY + sourceHeight}) must fit within ${width}x${height}`,
    );
  }
  return {
    width,
    height,
    offsetX,
    offsetY,
    color,
    ...(edgeFeatherPx !== undefined ? { edgeFeatherPx } : {}),
  };
}

export function validateRadialBloom(
  rawBloom: unknown,
  shotStartSec: number,
  shotEndSec: number,
  ctx: string,
): VideoRadialBloomSpec {
  if (typeof rawBloom !== 'object' || rawBloom === null || Array.isArray(rawBloom)) {
    throw new Error(`${ctx}.radialBloom: must be an object`);
  }
  const rb = rawBloom as Record<string, unknown>;
  if (rb.palette !== 'molten_chevron' && rb.palette !== 'cyan_horizon') {
    throw new Error(`${ctx}.radialBloom.palette: expected "molten_chevron" or "cyan_horizon"`);
  }
  const originX = assertFiniteNumber(rb.originX, `${ctx}.radialBloom.originX`);
  const originY = assertFiniteNumber(rb.originY, `${ctx}.radialBloom.originY`);
  if (originX < 0 || originX > 1 || originY < 0 || originY > 1) {
    throw new Error(`${ctx}.radialBloom: originX and originY must be within [0, 1]`);
  }
  const startSec = assertFiniteNumber(rb.startSec, `${ctx}.radialBloom.startSec`);
  const endSec = assertFiniteNumber(rb.endSec, `${ctx}.radialBloom.endSec`);
  if (startSec < shotStartSec - 1e-6 || endSec > shotEndSec + 1e-6) {
    throw new Error(
      `${ctx}.radialBloom: [${startSec}, ${endSec}] must lie within shot window [${shotStartSec}, ${shotEndSec}]`,
    );
  }
  if (endSec <= startSec) {
    throw new Error(`${ctx}.radialBloom: endSec (${endSec}) must be > startSec (${startSec})`);
  }
  const startDiameterNorm = assertFiniteNumber(
    rb.startDiameterNorm,
    `${ctx}.radialBloom.startDiameterNorm`,
  );
  const endDiameterNorm = assertFiniteNumber(
    rb.endDiameterNorm,
    `${ctx}.radialBloom.endDiameterNorm`,
  );
  if (startDiameterNorm <= 0 || endDiameterNorm <= 0) {
    throw new Error(`${ctx}.radialBloom: startDiameterNorm and endDiameterNorm must be > 0`);
  }

  let growthPower: number | undefined;
  if (rb.growthPower !== undefined) {
    growthPower = assertFiniteNumber(rb.growthPower, `${ctx}.radialBloom.growthPower`);
    if (growthPower < 1) {
      throw new Error(`${ctx}.radialBloom.growthPower (${growthPower}) must be >= 1`);
    }
  }

  let peakOpacity: number | undefined;
  if (rb.peakOpacity !== undefined) {
    peakOpacity = assertFiniteNumber(rb.peakOpacity, `${ctx}.radialBloom.peakOpacity`);
    if (peakOpacity < 0 || peakOpacity > 1) {
      throw new Error(`${ctx}.radialBloom.peakOpacity (${peakOpacity}) must be within [0, 1]`);
    }
  }

  let fadeOut: boolean | undefined;
  if (rb.fadeOut !== undefined) {
    if (typeof rb.fadeOut !== 'boolean') {
      throw new Error(`${ctx}.radialBloom.fadeOut: expected boolean`);
    }
    fadeOut = rb.fadeOut;
  }

  let washColor: string | undefined;
  if (rb.washColor !== undefined) {
    washColor = assertNonEmptyString(rb.washColor, `${ctx}.radialBloom.washColor`);
    if (!HEX_COLOR_RE.test(washColor)) {
      throw new Error(
        `${ctx}.radialBloom.washColor: expected #RRGGBB hex color, got "${washColor}"`,
      );
    }
  }

  let washStartSec: number | undefined;
  if (rb.washStartSec !== undefined) {
    washStartSec = assertFiniteNumber(rb.washStartSec, `${ctx}.radialBloom.washStartSec`);
    if (washStartSec < startSec || washStartSec >= endSec) {
      throw new Error(
        `${ctx}.radialBloom.washStartSec (${washStartSec}) must be within [${startSec}, ${endSec})`,
      );
    }
  }

  return {
    palette: rb.palette,
    originX,
    originY,
    startSec,
    endSec,
    startDiameterNorm,
    endDiameterNorm,
    ...(growthPower !== undefined ? { growthPower } : {}),
    ...(peakOpacity !== undefined ? { peakOpacity } : {}),
    ...(fadeOut !== undefined ? { fadeOut } : {}),
    ...(washColor !== undefined ? { washColor } : {}),
    ...(washStartSec !== undefined ? { washStartSec } : {}),
  };
}

export function validateFlashIn(
  rawFlash: unknown,
  shotDurationSec: number,
  ctx: string,
): VideoFlashInSpec {
  if (typeof rawFlash !== 'object' || rawFlash === null || Array.isArray(rawFlash)) {
    throw new Error(`${ctx}.flashIn: must be an object`);
  }
  const fl = rawFlash as Record<string, unknown>;
  const durationSec = assertFiniteNumber(fl.durationSec, `${ctx}.flashIn.durationSec`);
  if (durationSec <= 0 || durationSec > shotDurationSec) {
    throw new Error(
      `${ctx}.flashIn.durationSec (${durationSec}) must be > 0 and <= shot duration (${shotDurationSec})`,
    );
  }
  const color = assertNonEmptyString(fl.color, `${ctx}.flashIn.color`);
  if (!HEX_COLOR_RE.test(color)) {
    throw new Error(`${ctx}.flashIn.color: expected #RRGGBB hex color, got "${color}"`);
  }
  let startOpacity: number | undefined;
  if (fl.startOpacity !== undefined) {
    startOpacity = assertFiniteNumber(fl.startOpacity, `${ctx}.flashIn.startOpacity`);
    if (startOpacity < 0 || startOpacity > 1) {
      throw new Error(`${ctx}.flashIn.startOpacity (${startOpacity}) must be within [0, 1]`);
    }
  }
  return {
    durationSec,
    color,
    ...(startOpacity !== undefined ? { startOpacity } : {}),
  };
}
