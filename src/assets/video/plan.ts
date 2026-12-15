/**
 * Declarative video plan validation (structure, timeline contiguity, and hygiene).
 */

import { validateSafeRelativeR2Key } from '../../schema/manifest.ts';
import { validateCameraStagePad, validateFlashIn, validateRadialBloom } from './plan-effects.ts';
import { assertFiniteNumber, assertNonEmptyString, checkVideoPlanHygiene } from './shared.ts';
import type {
  VideoCameraSpec,
  VideoGradeSpec,
  VideoImpactHighlightSpec,
  VideoMovingLuminanceSpec,
  VideoPlanSpec,
  VideoShotSpec,
  VideoVariantSpec,
} from './types.ts';

/**
 * Validates a parsed video assembly plan JSON structure, timeline contiguity, and hygiene.
 */
export function validateVideoPlan(raw: unknown): VideoPlanSpec {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    throw new Error('Video plan must be a JSON object');
  }
  const hygieneErr = checkVideoPlanHygiene(raw);
  if (hygieneErr) {
    throw new Error(hygieneErr);
  }

  const obj = raw as Record<string, unknown>;
  const id = assertNonEmptyString(obj.id, 'plan.id');
  const audioTrack = assertNonEmptyString(obj.audioTrack, 'plan.audioTrack');
  const audioPathErr = validateSafeRelativeR2Key(audioTrack);
  if (audioPathErr) {
    throw new Error(`plan.audioTrack: ${audioPathErr}`);
  }

  const durationSec = assertFiniteNumber(obj.durationSec, 'plan.durationSec');
  if (durationSec <= 0) {
    throw new Error('plan.durationSec must be > 0');
  }
  const width = assertFiniteNumber(obj.width, 'plan.width');
  const height = assertFiniteNumber(obj.height, 'plan.height');
  if (width < 64 || height < 64 || width % 2 !== 0 || height % 2 !== 0) {
    throw new Error('plan.width and plan.height must be even integers >= 64');
  }
  const fps = assertFiniteNumber(obj.fps, 'plan.fps');
  if (fps !== 30 && fps !== 60) {
    throw new Error(`plan.fps must be 30 or 60 (got ${fps})`);
  }

  const fadeInSec = assertFiniteNumber(obj.fadeInSec, 'plan.fadeInSec');
  const fadeOutStartSec = assertFiniteNumber(obj.fadeOutStartSec, 'plan.fadeOutStartSec');
  const fadeOutDurationSec = assertFiniteNumber(obj.fadeOutDurationSec, 'plan.fadeOutDurationSec');
  if (fadeInSec < 0 || fadeOutStartSec < 0 || fadeOutDurationSec < 0) {
    throw new Error('Fade timings must be >= 0');
  }
  if (fadeOutStartSec + fadeOutDurationSec > durationSec + 0.001) {
    throw new Error('plan.fadeOutStartSec + plan.fadeOutDurationSec exceeds plan.durationSec');
  }

  if (typeof obj.variants !== 'object' || obj.variants === null || Array.isArray(obj.variants)) {
    throw new Error('plan.variants must be a non-empty record');
  }
  const variantEntries = Object.entries(obj.variants as Record<string, unknown>);
  if (variantEntries.length === 0) {
    throw new Error('plan.variants must declare at least one variant');
  }
  const variants: Record<string, VideoVariantSpec> = {};
  for (const [variantKey, rawVar] of variantEntries) {
    if (typeof rawVar !== 'object' || rawVar === null || Array.isArray(rawVar)) {
      throw new Error(`plan.variants["${variantKey}"] must be an object`);
    }
    const vObj = rawVar as Record<string, unknown>;
    const finalImage = assertNonEmptyString(vObj.finalImage, `plan.variants["${variantKey}"].finalImage`);
    const imgErr = validateSafeRelativeR2Key(finalImage);
    if (imgErr) {
      throw new Error(`plan.variants["${variantKey}"].finalImage: ${imgErr}`);
    }
    const defaultOut = assertNonEmptyString(vObj.defaultOut, `plan.variants["${variantKey}"].defaultOut`);
    const outErr = validateSafeRelativeR2Key(defaultOut);
    if (outErr) {
      throw new Error(`plan.variants["${variantKey}"].defaultOut: ${outErr}`);
    }
    variants[variantKey] = { finalImage, defaultOut };
  }

  if (!Array.isArray(obj.shots) || obj.shots.length === 0) {
    throw new Error('plan.shots must be a non-empty array');
  }

  const shots: VideoShotSpec[] = [];
  const seenShotIds = new Set<string>();
  let expectedStartSec = 0;

  for (let i = 0; i < obj.shots.length; i += 1) {
    const rawShot = obj.shots[i];
    const ctx = `plan.shots[${i}]`;
    if (typeof rawShot !== 'object' || rawShot === null || Array.isArray(rawShot)) {
      throw new Error(`${ctx}: shot must be an object`);
    }
    const s = rawShot as Record<string, unknown>;
    const shotId = assertNonEmptyString(s.id, `${ctx}.id`);
    if (seenShotIds.has(shotId)) {
      throw new Error(`${ctx}: duplicate shot id "${shotId}"`);
    }
    seenShotIds.add(shotId);

    const startSec = assertFiniteNumber(s.startSec, `${ctx}.startSec`);
    const endSec = assertFiniteNumber(s.endSec, `${ctx}.endSec`);
    if (Math.abs(startSec - expectedStartSec) > 1e-6) {
      throw new Error(
        `${ctx} (${shotId}): non-contiguous startSec ${startSec} (expected ${expectedStartSec})`,
      );
    }
    if (endSec <= startSec) {
      throw new Error(`${ctx} (${shotId}): endSec (${endSec}) must be > startSec (${startSec})`);
    }
    expectedStartSec = endSec;

    const transitionIn = s.transitionIn;
    if (transitionIn !== 'cut' && transitionIn !== 'dissolve') {
      throw new Error(`${ctx} (${shotId}): invalid transitionIn "${String(transitionIn)}"`);
    }
    let dissolveSec: number | undefined;
    if (transitionIn === 'dissolve') {
      if (i === 0) {
        throw new Error(`${ctx} (${shotId}): first shot cannot use transitionIn "dissolve"`);
      }
      dissolveSec = assertFiniteNumber(s.dissolveSec, `${ctx}.dissolveSec`);
      if (dissolveSec <= 0 || dissolveSec >= endSec - startSec) {
        throw new Error(
          `${ctx} (${shotId}): dissolveSec (${dissolveSec}) must be > 0 and < shot duration`,
        );
      }
    }

    const image = assertNonEmptyString(s.image, `${ctx}.image`);
    if (image !== '$VARIANT_FINAL_IMAGE') {
      const imgErr = validateSafeRelativeR2Key(image);
      if (imgErr) {
        throw new Error(`${ctx}.image: ${imgErr}`);
      }
    }

    const sourceWidth =
      s.sourceWidth !== undefined
        ? assertFiniteNumber(s.sourceWidth, `${ctx}.sourceWidth`)
        : undefined;
    const sourceHeight =
      s.sourceHeight !== undefined
        ? assertFiniteNumber(s.sourceHeight, `${ctx}.sourceHeight`)
        : undefined;
    if (sourceWidth !== undefined && (!Number.isInteger(sourceWidth) || sourceWidth <= 0 || sourceWidth % 2 !== 0)) {
      throw new Error(`${ctx}.sourceWidth: must be a positive even integer`);
    }
    if (sourceHeight !== undefined && (!Number.isInteger(sourceHeight) || sourceHeight <= 0 || sourceHeight % 2 !== 0)) {
      throw new Error(`${ctx}.sourceHeight: must be a positive even integer`);
    }

    if (typeof s.camera !== 'object' || s.camera === null || Array.isArray(s.camera)) {
      throw new Error(`${ctx}.camera: must be an object`);
    }
    const cam = s.camera as Record<string, unknown>;
    const camera: VideoCameraSpec = {
      startX: assertFiniteNumber(cam.startX, `${ctx}.camera.startX`),
      endX: assertFiniteNumber(cam.endX, `${ctx}.camera.endX`),
      startY: assertFiniteNumber(cam.startY, `${ctx}.camera.startY`),
      endY: assertFiniteNumber(cam.endY, `${ctx}.camera.endY`),
      startZoom: assertFiniteNumber(cam.startZoom, `${ctx}.camera.startZoom`),
      endZoom: assertFiniteNumber(cam.endZoom, `${ctx}.camera.endZoom`),
    };
    if (camera.startZoom < 1 || camera.endZoom < 1) {
      throw new Error(`${ctx}.camera: startZoom and endZoom must be >= 1.0`);
    }

    if (cam.easing !== undefined) {
      if (cam.easing !== 'linear' && cam.easing !== 'ease_out') {
        throw new Error(`${ctx}.camera.easing: expected "linear" or "ease_out"`);
      }
      camera.easing = cam.easing;
    }

    if (cam.zoomStartFrac !== undefined) {
      const zoomStartFrac = assertFiniteNumber(cam.zoomStartFrac, `${ctx}.camera.zoomStartFrac`);
      if (zoomStartFrac < 0 || zoomStartFrac >= 1) {
        throw new Error(`${ctx}.camera.zoomStartFrac (${zoomStartFrac}) must be >= 0 and < 1`);
      }
      camera.zoomStartFrac = zoomStartFrac;
    }

    if (cam.anchorMode !== undefined) {
      if (cam.anchorMode !== 'edge' && cam.anchorMode !== 'center') {
        throw new Error(`${ctx}.camera.anchorMode: expected "edge" or "center"`);
      }
      camera.anchorMode = cam.anchorMode;
    }

    if (cam.holdEndSec !== undefined) {
      const holdEndSec = assertFiniteNumber(cam.holdEndSec, `${ctx}.camera.holdEndSec`);
      if (holdEndSec < 0 || holdEndSec >= endSec - startSec) {
        throw new Error(
          `${ctx}.camera.holdEndSec (${holdEndSec}) must be >= 0 and < shot duration (${endSec - startSec})`,
        );
      }
      camera.holdEndSec = holdEndSec;
    }

    if (cam.stagePad !== undefined) {
      camera.stagePad = validateCameraStagePad(cam.stagePad, sourceWidth, sourceHeight, ctx);
    }

    const radialBloom =
      s.radialBloom !== undefined
        ? validateRadialBloom(s.radialBloom, startSec, endSec, ctx)
        : undefined;
    const flashIn =
      s.flashIn !== undefined
        ? validateFlashIn(s.flashIn, endSec - startSec, ctx)
        : undefined;

    shots.push({
      id: shotId,
      description: typeof s.description === 'string' ? s.description : undefined,
      startSec,
      endSec,
      transitionIn,
      dissolveSec,
      image,
      sourceWidth,
      sourceHeight,
      camera,
      grade: (s.grade as VideoGradeSpec | undefined) ?? undefined,
      movingLuminance: (s.movingLuminance as VideoMovingLuminanceSpec | undefined) ?? undefined,
      impactHighlight: (s.impactHighlight as VideoImpactHighlightSpec | undefined) ?? undefined,
      ...(radialBloom ? { radialBloom } : {}),
      ...(flashIn ? { flashIn } : {}),
    });
  }

  if (Math.abs(expectedStartSec - durationSec) > 1e-6) {
    throw new Error(
      `plan.shots final endSec (${expectedStartSec}) must match plan.durationSec (${durationSec})`,
    );
  }

  return {
    id,
    title: typeof obj.title === 'string' ? obj.title : undefined,
    audioTrack,
    durationSec,
    width,
    height,
    fps,
    fadeInSec,
    fadeOutStartSec,
    fadeOutDurationSec,
    variants,
    shots,
  };
}
