import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import zlib from 'node:zlib';
import {
  applyOutSuffix,
  buildFfmpegFilterGraph,
  computeShotTimingPlan,
  DEFAULT_VIDEO_PLAN_FILE,
  discoverFfmpegBinary,
  generateCyanBloomPngBuffer,
  generateHorizontalEdgeFeatherMaskPngBuffer,
  generateMoltenBloomPngBuffer,
  generateSpotlightMaskPngBuffer,
  parseResolution,
  parseVideoRenderCliArgs,
  renderVideoPlan,
  resolveVaultOrDraftAssetPath,
  validateVideoPlan,
} from '../src/assets/render-video.ts';

describe('parseVideoRenderCliArgs, parseResolution, and applyOutSuffix', () => {
  it('parses defaults and valid flags cleanly', () => {
    const defaults = parseVideoRenderCliArgs([]);
    assert.deepEqual(defaults, {
      planFile: DEFAULT_VIDEO_PLAN_FILE,
      variant: 'all',
      outSuffix: '',
      resolution: undefined,
      fps: undefined,
      live: false,
      help: false,
    });

    const custom = parseVideoRenderCliArgs([
      '--plan-file',
      'docs/video/intro_s01.plan.json',
      '--variant',
      'sterling',
      '--out-suffix',
      '_draft',
      '--resolution',
      '1280x720',
      '--fps',
      '60',
      '--live',
    ]);
    assert.deepEqual(custom, {
      planFile: 'docs/video/intro_s01.plan.json',
      variant: 'sterling',
      outSuffix: '_draft',
      resolution: '1280x720',
      fps: 60,
      live: true,
      help: false,
    });

    assert.deepEqual(parseResolution('1920x1080'), { width: 1920, height: 1080 });
    assert.deepEqual(parseResolution('1280x720'), { width: 1280, height: 720 });
    assert.equal(applyOutSuffix('intro_s01_sterling.mp4', '_draft'), 'intro_s01_sterling_draft.mp4');
    assert.equal(applyOutSuffix('intro_s01_talia.mp4', ''), 'intro_s01_talia.mp4');
  });

  it('rejects conflicting, malformed, or unsafe CLI arguments', () => {
    assert.throws(() => parseVideoRenderCliArgs(['--live', '--dry-run']), /not both/);
    assert.throws(() => parseVideoRenderCliArgs(['--fps', '24']), /expected 30 or 60/);
    assert.throws(() => parseVideoRenderCliArgs(['--resolution', '1281x720']), /even integers/);
    assert.throws(() => parseVideoRenderCliArgs(['--resolution', 'bad']), /Invalid --resolution/);
    assert.throws(() => parseVideoRenderCliArgs(['--variant']), /Missing value/);
    assert.throws(() => parseVideoRenderCliArgs(['--unknown']), /Unknown video:render argument/);
    assert.throws(() => applyOutSuffix('intro.mp4', '../evil'), /Unsafe --out-suffix/);
  });
});

describe('intro_s01.plan.json validation, hygiene, and zero-drift frame timing math', () => {
  it('validates docs/video/intro_s01.plan.json and enforces zero-drift xfade and cut frame math at 30fps and 60fps', () => {
    const planPath = path.join(process.cwd(), 'docs', 'video', 'intro_s01.plan.json');
    const rawPlan = JSON.parse(fs.readFileSync(planPath, 'utf8')) as unknown;
    const plan = validateVideoPlan(rawPlan);

    assert.equal(plan.audioTrack, 'music/theme_sg2_opening.mp3');
    assert.equal(plan.durationSec, 60.024);
    assert.equal(plan.width, 1920);
    assert.equal(plan.height, 1080);
    assert.equal(plan.fps, 30);
    assert.equal(plan.fadeInSec, 0.8);
    assert.equal(plan.fadeOutStartSec, 58.4);
    assert.equal(plan.fadeOutDurationSec, 1.2);
    assert.equal(plan.shots.length, 14);
    assert.equal(plan.variants.sterling.finalImage, 'backdrops/scenes/sgc_gate_hero_sterling.png');
    assert.equal(plan.variants.talia.finalImage, 'backdrops/scenes/sgc_gate_hero_talia.png');

    // Bust shot (S01_INTRO_07) carries Pass 3 ease_out, center anchor, zoomStartFrac, holdEndSec, stagePad, and molten radialBloom
    assert.equal(plan.shots[6].id, 'S01_INTRO_07');
    assert.equal(plan.shots[6].camera.anchorMode, 'center');
    assert.equal(plan.shots[6].camera.easing, 'ease_out');
    assert.equal(plan.shots[6].camera.zoomStartFrac, 0.44);
    assert.equal(plan.shots[6].camera.holdEndSec, 1.75);
    assert.equal(plan.shots[6].movingLuminance, undefined);
    assert.deepEqual(plan.shots[6].camera.stagePad, {
      width: 3072,
      height: 1728,
      offsetX: 1024,
      offsetY: 64,
      color: '#04080c',
      edgeFeatherPx: 48,
    });
    assert.equal(plan.shots[6].radialBloom?.palette, 'molten_chevron');
    assert.equal(plan.shots[6].radialBloom?.washColor, '#e85d0c');
    assert.equal(plan.shots[7].flashIn?.color, '#e85d0c');
    assert.equal(plan.shots[13].grade?.vignetteAngle, 0.48);
    assert.equal(plan.shots[13].radialBloom?.palette, 'cyan_horizon');

    // 30fps exactness check
    const timing30 = computeShotTimingPlan(plan, 30);
    assert.equal(timing30.totalFrames, Math.round(60.024 * 30));
    assert.equal(timing30.totalFrames, 1801);
    assert.equal(timing30.segments.length, 8);

    // Phase 1+2 (S01_INTRO_01..07) dissolved chain terminates at exact Math.round(53.05 * 30) = 1592 frames
    const phase12Seg = timing30.segments[0];
    assert.deepEqual(phase12Seg.shotIndices, [0, 1, 2, 3, 4, 5, 6]);
    assert.equal(phase12Seg.startFrame, 0);
    assert.equal(phase12Seg.endFrame, Math.round(53.05 * 30));
    assert.equal(phase12Seg.frameCount, 1592);

    // Outgoing dissolved clips extend by +0.60s (+18 frames at 30fps) and xfade offsets align to nextShot.startFrame/fps
    assert.equal(timing30.shots[0].outgoingDissolveFrames, 18);
    assert.equal(timing30.shots[0].renderFrames, 180 + 18);
    assert.equal(timing30.shots[1].xfadeOffsetSec, 6.0);
    assert.equal(timing30.shots[2].xfadeOffsetSec, 12.0);
    assert.equal(timing30.shots[3].xfadeOffsetSec, 18.0);
    assert.equal(timing30.shots[4].xfadeOffsetSec, 24.0);
    assert.equal(timing30.shots[5].xfadeOffsetSec, Math.round(30.25 * 30) / 30);
    assert.equal(timing30.shots[6].xfadeOffsetSec, Math.round(36.75 * 30) / 30);
    assert.equal(timing30.shots[6].outgoingDissolveFrames, 0);

    // Hard-cut shots S01_INTRO_08..14 exact start/end frame boundaries (53.05, 53.45, 53.85, 54.25, 54.65, 55.25, 55.85, 60.024)
    assert.equal(timing30.shots[7].startFrame, Math.round(53.05 * 30));
    assert.equal(timing30.shots[7].endFrame, Math.round(53.45 * 30));
    assert.equal(timing30.shots[8].startFrame, Math.round(53.45 * 30));
    assert.equal(timing30.shots[8].endFrame, Math.round(53.85 * 30));
    assert.equal(timing30.shots[9].startFrame, Math.round(53.85 * 30));
    assert.equal(timing30.shots[9].endFrame, Math.round(54.25 * 30));
    assert.equal(timing30.shots[10].startFrame, Math.round(54.25 * 30));
    assert.equal(timing30.shots[10].endFrame, Math.round(54.65 * 30));
    assert.equal(timing30.shots[11].startFrame, Math.round(54.65 * 30));
    assert.equal(timing30.shots[11].endFrame, Math.round(55.25 * 30));
    assert.equal(timing30.shots[12].startFrame, Math.round(55.25 * 30));
    assert.equal(timing30.shots[12].endFrame, Math.round(55.85 * 30));
    assert.equal(timing30.shots[13].startFrame, Math.round(55.85 * 30));
    assert.equal(timing30.shots[13].endFrame, Math.round(60.024 * 30));

    const sumSegmentFrames30 = timing30.segments.reduce((acc, seg) => acc + seg.frameCount, 0);
    assert.equal(sumSegmentFrames30, timing30.totalFrames);

    // 60fps exactness check (53.05 * 60 = 3183.0 exact)
    const timing60 = computeShotTimingPlan(plan, 60);
    assert.equal(timing60.segments[0].endFrame, 3183);
    assert.equal(timing60.segments[0].endFrame / 60, 53.05);
    assert.equal(timing60.shots[7].startFrame, Math.round(53.05 * 60));
    assert.equal(timing60.shots[8].startFrame, Math.round(53.45 * 60));
    assert.equal(timing60.shots[9].startFrame, Math.round(53.85 * 60));
    assert.equal(timing60.shots[10].startFrame, Math.round(54.25 * 60));
    assert.equal(timing60.shots[11].startFrame, Math.round(54.65 * 60));
    assert.equal(timing60.shots[12].startFrame, Math.round(55.25 * 60));
    assert.equal(timing60.shots[13].startFrame, Math.round(55.85 * 60));
    const sumSegmentFrames60 = timing60.segments.reduce((acc, seg) => acc + seg.frameCount, 0);
    assert.equal(sumSegmentFrames60, timing60.totalFrames);
  });

  it('rejects forbidden likeness/composer/franchise phrases, em-dashes, and non-contiguous shots', () => {
    const planPath = path.join(process.cwd(), 'docs', 'video', 'intro_s01.plan.json');
    const base = JSON.parse(fs.readFileSync(planPath, 'utf8')) as Record<string, unknown>;

    const withFranchise = structuredClone(base);
    withFranchise.title = 'Stargate SG-1 Opening';
    assert.throws(() => validateVideoPlan(withFranchise), /Forbidden/);

    const withEmDash = structuredClone(base);
    withEmDash.title = 'Intro \u2014 Sequence';
    assert.throws(() => validateVideoPlan(withEmDash), /em-dash/);

    const withGap = structuredClone(base) as { shots: Array<{ startSec: number }> };
    withGap.shots[1].startSec = 8.0;
    assert.throws(() => validateVideoPlan(withGap), /non-contiguous/);
  });

  it('validates camera easing, zoomStartFrac, anchorMode, holdEndSec, stagePad, radialBloom, and flashIn strictly', () => {
    const planPath = path.join(process.cwd(), 'docs', 'video', 'intro_s01.plan.json');
    const base = JSON.parse(fs.readFileSync(planPath, 'utf8')) as Record<string, unknown>;

    const badEasing = structuredClone(base) as { shots: Array<{ camera: Record<string, unknown> }> };
    badEasing.shots[0].camera.easing = 'cubic';
    assert.throws(() => validateVideoPlan(badEasing), /camera\.easing/);

    const badZoomFracNeg = structuredClone(base) as { shots: Array<{ camera: Record<string, unknown> }> };
    badZoomFracNeg.shots[0].camera.zoomStartFrac = -0.1;
    assert.throws(() => validateVideoPlan(badZoomFracNeg), /zoomStartFrac/);

    const badZoomFracOne = structuredClone(base) as { shots: Array<{ camera: Record<string, unknown> }> };
    badZoomFracOne.shots[0].camera.zoomStartFrac = 1.0;
    assert.throws(() => validateVideoPlan(badZoomFracOne), /zoomStartFrac/);

    const badAnchorMode = structuredClone(base) as { shots: Array<{ camera: Record<string, unknown> }> };
    badAnchorMode.shots[0].camera.anchorMode = 'top';
    assert.throws(() => validateVideoPlan(badAnchorMode), /anchorMode/);

    const negHold = structuredClone(base) as { shots: Array<{ camera: Record<string, unknown> }> };
    negHold.shots[0].camera.holdEndSec = -0.1;
    assert.throws(() => validateVideoPlan(negHold), /holdEndSec/);

    const tooLongHold = structuredClone(base) as { shots: Array<{ camera: Record<string, unknown> }> };
    tooLongHold.shots[0].camera.holdEndSec = 6.0;
    assert.throws(() => validateVideoPlan(tooLongHold), /holdEndSec/);

    const oddStage = structuredClone(base) as { shots: Array<{ camera: { stagePad: Record<string, unknown> } }> };
    oddStage.shots[6].camera.stagePad.width = 3071;
    assert.throws(() => validateVideoPlan(oddStage), /even integers/);

    const badColor = structuredClone(base) as { shots: Array<{ camera: { stagePad: Record<string, unknown> } }> };
    badColor.shots[6].camera.stagePad.color = 'black';
    assert.throws(() => validateVideoPlan(badColor), /hex color/);

    const negOffset = structuredClone(base) as { shots: Array<{ camera: { stagePad: Record<string, unknown> } }> };
    negOffset.shots[6].camera.stagePad.offsetX = -1;
    assert.throws(() => validateVideoPlan(negOffset), /offsetX and offsetY/);

    const negFeather = structuredClone(base) as { shots: Array<{ camera: { stagePad: Record<string, unknown> } }> };
    negFeather.shots[6].camera.stagePad.edgeFeatherPx = -4;
    assert.throws(() => validateVideoPlan(negFeather), /edgeFeatherPx/);

    const overflowX = structuredClone(base) as { shots: Array<{ camera: { stagePad: Record<string, unknown> } }> };
    overflowX.shots[6].camera.stagePad.offsetX = 2050;
    assert.throws(() => validateVideoPlan(overflowX), /must fit within/);

    const missingSrcDims = structuredClone(base) as { shots: Array<Record<string, unknown>> };
    delete missingSrcDims.shots[6].sourceWidth;
    assert.throws(() => validateVideoPlan(missingSrcDims), /sourceWidth and sourceHeight/);

    const badBloomPalette = structuredClone(base) as { shots: Array<{ radialBloom: Record<string, unknown> }> };
    badBloomPalette.shots[6].radialBloom.palette = 'magenta';
    assert.throws(() => validateVideoPlan(badBloomPalette), /radialBloom\.palette/);

    const badBloomWindow = structuredClone(base) as { shots: Array<{ radialBloom: Record<string, unknown> }> };
    badBloomWindow.shots[6].radialBloom.startSec = 30.0;
    assert.throws(() => validateVideoPlan(badBloomWindow), /radialBloom/);

    const badBloomOrigin = structuredClone(base) as { shots: Array<{ radialBloom: Record<string, unknown> }> };
    badBloomOrigin.shots[6].radialBloom.originX = 1.2;
    assert.throws(() => validateVideoPlan(badBloomOrigin), /originX and originY/);

    const badBloomWash = structuredClone(base) as { shots: Array<{ radialBloom: Record<string, unknown> }> };
    badBloomWash.shots[6].radialBloom.washStartSec = 53.35;
    assert.throws(() => validateVideoPlan(badBloomWash), /washStartSec/);

    const badBloomPower = structuredClone(base) as { shots: Array<{ radialBloom: Record<string, unknown> }> };
    badBloomPower.shots[6].radialBloom.growthPower = 0.5;
    assert.throws(() => validateVideoPlan(badBloomPower), /growthPower/);

    const badFlashDur = structuredClone(base) as { shots: Array<{ flashIn: Record<string, unknown> }> };
    badFlashDur.shots[7].flashIn.durationSec = 1.5;
    assert.throws(() => validateVideoPlan(badFlashDur), /flashIn\.durationSec/);

    const badFlashColor = structuredClone(base) as { shots: Array<{ flashIn: Record<string, unknown> }> };
    badFlashColor.shots[7].flashIn.color = 'orange';
    assert.throws(() => validateVideoPlan(badFlashColor), /flashIn\.color/);
  });
});

describe('resolveVaultOrDraftAssetPath, discoverFfmpegBinary, spotlight PNG, and dry-run renderVideoPlan', () => {
  it('falls back from .sg2-vault/<relPath> to .sg2-vault/drafts/<basename> and rejects traversal', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-video-paths-'));
    try {
      const vaultDir = path.join(tmpDir, '.sg2-vault');
      const draftsDir = path.join(vaultDir, 'drafts');
      const vaultPrimary = path.join(vaultDir, 'backdrops', 'scenes', 'ep01_abydos_pyramid.png');
      const draftFallback = path.join(draftsDir, 'intro_s01_gate_glyphs_01.png');

      fs.mkdirSync(path.dirname(vaultPrimary), { recursive: true });
      fs.mkdirSync(draftsDir, { recursive: true });
      fs.writeFileSync(vaultPrimary, Buffer.from('primary', 'utf8'));
      fs.writeFileSync(draftFallback, Buffer.from('draft', 'utf8'));

      const hitPrimary = resolveVaultOrDraftAssetPath(vaultDir, 'backdrops/scenes/ep01_abydos_pyramid.png');
      assert.equal(hitPrimary.source, 'vault');
      assert.equal(hitPrimary.resolvedPath, vaultPrimary);

      const hitDraft = resolveVaultOrDraftAssetPath(vaultDir, 'backdrops/intro/intro_s01_gate_glyphs_01.png');
      assert.equal(hitDraft.source, 'draft');
      assert.equal(hitDraft.resolvedPath, draftFallback);

      const miss = resolveVaultOrDraftAssetPath(vaultDir, 'backdrops/intro/missing_plate.png');
      assert.equal(miss.source, 'missing');

      assert.throws(() => resolveVaultOrDraftAssetPath(vaultDir, '../evil.png'), /Unsafe video plan asset path/);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('discovers ffmpeg via FFMPEG_BIN, PATH, or dynamic nix store scan and returns null when absent', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-ffmpeg-disc-'));
    try {
      const fakeEnvBin = path.join(tmpDir, 'custom-ffmpeg');
      fs.writeFileSync(fakeEnvBin, '#!/bin/sh\n', { mode: 0o755 });
      assert.equal(
        discoverFfmpegBinary({ env: { FFMPEG_BIN: fakeEnvBin }, nixStoreDir: tmpDir }),
        fakeEnvBin,
      );

      assert.throws(
        () => discoverFfmpegBinary({ env: { FFMPEG_BIN: path.join(tmpDir, 'missing') }, nixStoreDir: tmpDir }),
        /FFMPEG_BIN/,
      );

      const pathBinDir = path.join(tmpDir, 'path-bin');
      fs.mkdirSync(pathBinDir, { recursive: true });
      const pathFfmpeg = path.join(pathBinDir, 'ffmpeg');
      fs.writeFileSync(pathFfmpeg, '#!/bin/sh\n', { mode: 0o755 });
      assert.equal(
        discoverFfmpegBinary({ env: { PATH: pathBinDir }, nixStoreDir: tmpDir }),
        pathFfmpeg,
      );

      const mockNix = path.join(tmpDir, 'mock-nix');
      const mockPkgBin = path.join(mockNix, 'abc123-ffmpeg-6.1.6-bin', 'bin');
      fs.mkdirSync(mockPkgBin, { recursive: true });
      const nixFfmpeg = path.join(mockPkgBin, 'ffmpeg');
      fs.writeFileSync(nixFfmpeg, '#!/bin/sh\n', { mode: 0o755 });
      assert.equal(
        discoverFfmpegBinary({ env: { PATH: '' }, nixStoreDir: mockNix }),
        nixFfmpeg,
      );

      assert.equal(
        discoverFfmpegBinary({ env: { PATH: '' }, nixStoreDir: path.join(tmpDir, 'empty') }),
        null,
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('builds pure-Node radial spotlight, edge-feather, molten/cyan bloom PNGs and Pass 3 zoompan filtergraph', () => {
    const pngBuf = generateSpotlightMaskPngBuffer(64);
    assert.deepEqual([...pngBuf.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    assert.equal(pngBuf.subarray(12, 16).toString('ascii'), 'IHDR');
    assert.ok(pngBuf.includes(Buffer.from('IDAT', 'ascii')));
    assert.ok(pngBuf.includes(Buffer.from('IEND', 'ascii')));

    // Molten & Cyan bloom PNG buffer checks
    const moltenBuf = generateMoltenBloomPngBuffer(32);
    assert.deepEqual([...moltenBuf.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    assert.equal(moltenBuf.readUInt32BE(16), 32);
    assert.equal(moltenBuf.readUInt32BE(20), 32);
    const moltenIdat = moltenBuf.indexOf(Buffer.from('IDAT', 'ascii'));
    const moltenLen = moltenBuf.readUInt32BE(moltenIdat - 4);
    const moltenPixels = zlib.inflateSync(moltenBuf.subarray(moltenIdat + 4, moltenIdat + 4 + moltenLen));
    const moltenRowStride = 1 + 32 * 4;
    const centerPx = 16 * moltenRowStride + 1 + 16 * 4;
    assert.ok(moltenPixels[centerPx] >= 250); // gold-white core R
    assert.ok(moltenPixels[centerPx + 1] >= 230); // gold-white core G
    assert.ok(moltenPixels[centerPx + 3] >= 250); // center alpha
    assert.equal(moltenPixels[1 + 3], 0); // corner alpha = 0

    const cyanBuf = generateCyanBloomPngBuffer(32);
    assert.deepEqual([...cyanBuf.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    const cyanIdat = cyanBuf.indexOf(Buffer.from('IDAT', 'ascii'));
    const cyanLen = cyanBuf.readUInt32BE(cyanIdat - 4);
    const cyanPixels = zlib.inflateSync(cyanBuf.subarray(cyanIdat + 4, cyanIdat + 4 + cyanLen));
    assert.ok(
      cyanPixels[centerPx] >= 215 && cyanPixels[centerPx + 1] >= 240 && cyanPixels[centerPx + 2] >= 250,
    ); // cyan core #f0fcff
    assert.equal(cyanPixels[1 + 3], 0); // corner alpha = 0
    assert.throws(() => generateMoltenBloomPngBuffer(0), /Invalid radial bloom/);
    assert.throws(() => generateCyanBloomPngBuffer(-8), /Invalid radial bloom/);

    const featherBuf = generateHorizontalEdgeFeatherMaskPngBuffer(100, 4, 0.1);
    assert.deepEqual([...featherBuf.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
    assert.equal(featherBuf.readUInt32BE(16), 100);
    assert.equal(featherBuf.readUInt32BE(20), 4);
    const idatOffset = featherBuf.indexOf(Buffer.from('IDAT', 'ascii'));
    assert.ok(idatOffset > 8);
    const idatLen = featherBuf.readUInt32BE(idatOffset - 4);
    const rawPixels = zlib.inflateSync(featherBuf.subarray(idatOffset + 4, idatOffset + 4 + idatLen));
    const rowStride = 1 + 100 * 4;
    assert.equal(rawPixels.length, 4 * rowStride);
    // White RGB across row, alpha 0 at outer edges, smooth ramp, 255 across center
    assert.equal(rawPixels[0], 0);
    assert.equal(rawPixels[1], 255);
    assert.equal(rawPixels[2], 255);
    assert.equal(rawPixels[3], 255);
    assert.equal(rawPixels[4], 0); // x=0 alpha
    assert.ok(rawPixels[1 + 5 * 4 + 3] > 0 && rawPixels[1 + 5 * 4 + 3] < 255); // x=5 ramp
    assert.equal(rawPixels[1 + 50 * 4 + 3], 255); // x=50 center alpha
    assert.ok(rawPixels[1 + 94 * 4 + 3] > 0 && rawPixels[1 + 94 * 4 + 3] < 255); // x=94 ramp
    assert.equal(rawPixels[1 + 99 * 4 + 3], 0); // x=99 alpha
    assert.throws(() => generateHorizontalEdgeFeatherMaskPngBuffer(0, 16, 0.05), /Invalid edge feather/);

    const planPath = path.join(process.cwd(), 'docs', 'video', 'intro_s01.plan.json');
    const plan = validateVideoPlan(JSON.parse(fs.readFileSync(planPath, 'utf8')));
    const timing = computeShotTimingPlan(plan, 30);

    const built = buildFfmpegFilterGraph({
      plan,
      timing,
      width: 1920,
      height: 1080,
      shotImagePaths: plan.shots.map((s) => `/tmp/mock/${path.basename(s.image)}`),
      audioPath: '/tmp/mock/theme_sg2_opening.mp3',
      spotlightMaskPath: '/tmp/mock/_spotlight_mask.png',
      edgeFeatherMaskPath: '/tmp/mock/_edge_feather_mask.png',
    });

    assert.equal(built.inputs.length, 17); // 14 shots + 1 spotlight + 1 edgeFeather + 1 audio
    assert.equal(built.inputs[14].kind, 'spotlight');
    assert.equal(built.inputs[15].kind, 'edgeFeather');
    assert.equal(built.audioInputIndex, 16);
    assert.match(built.filterComplex, /scale=iw\*4:ih\*4:flags=lanczos/);
    assert.match(built.filterComplex, /scale=iw\*2:ih\*2:flags=lanczos/);
    // Unified zoompan replaces legacy loop+crop+scale(eval=frame)
    assert.doesNotMatch(built.filterComplex, /loop=loop=/);
    assert.doesNotMatch(built.filterComplex, /eval=frame:flags=lanczos/);
    // 3:2 (1536x1024 -> 6144x4096) pads cleanly to 7282x4096 with aspectGain ~ 1.185221 and edge anchor
    assert.match(built.filterComplex, /pad=7282:4096:\(ow-iw\)\/2:\(oh-ih\)\/2:black,zoompan=/);
    assert.match(built.filterComplex, /\*1\.185221':x='569\+max\(0,6144-iw\/zoom\)/);
    assert.match(built.filterComplex, /alphamerge/);
    assert.match(built.filterComplex, /xfade=transition=fade:duration=0\.6:offset=6/);
    assert.match(built.filterComplex, /concat=n=8:v=1:a=0/);
    assert.match(built.filterComplex, /fade=t=in:st=0:d=0\.8:color=black/);
    assert.match(built.filterComplex, /fade=t=out:st=58\.4:d=1\.2:color=black/);

    // Single-frame stagePad with edge feathering runs BEFORE zoompan for S01_INTRO_07 (index 6)
    assert.match(
      built.filterComplex,
      /color=c=#04080c:s=3072x1728:r=30:d=0\.04,trim=end_frame=1,format=rgb24\[pad_bg_6\];\[6:v\]trim=end_frame=1,format=rgba\[pad_fg_6\];\[15:v\]scale=1024:1536:flags=bilinear\[pad_feather_6\];\[pad_fg_6\]\[pad_feather_6\]alphamerge\[pad_feathered_6\];\[pad_bg_6\]\[pad_feathered_6\]overlay=x=1024:y=64:format=rgb\[pad_comp_6\];\[pad_comp_6\]format=rgb24,scale=iw\*2:ih\*2:flags=lanczos,zoompan=/,
    );

    // S01_INTRO_07 uses center anchorMode, ease_out panY (16.30 - 1.75 = 14.55s), and zoomStartFrac=0.44 smoothstep
    assert.match(built.filterComplex, /x='iw\*\(0\.5\)-\(iw\/zoom\)\/2'/);
    assert.match(built.filterComplex, /\(1-\(1-min\(1,\(on\/30\)\/14\.55\)\)\*\(1-min\(1,\(on\/30\)\/14\.55\)\)\)/);
    assert.match(built.filterComplex, /clip\(\(min\(1,\(on\/30\)\/14\.55\)-0\.44\)\/0\.56,0,1\)/);

    // S01_INTRO_07 removes movingLuminance and composites molten_chevron radialBloom with washColor after vignette
    assert.doesNotMatch(built.filterComplex, /shot_dark_6/);
    assert.match(
      built.filterComplex,
      /color=c=black:s=640x360:r=30:d=1\.8,format=rgba,geq=.*scale=1920:1080:flags=bicubic,settb=expr=1\/30,setpts=PTS\+14\.5\/TB\[shot_bloom_src_6\];\[shot_vig_6\]\[shot_bloom_src_6\]overlay=0:0:eof_action=pass:enable='between\(t,14\.5,16\.3\)':format=rgb\[shot_bloom_6\]/,
    );

    // S01_INTRO_08 uses flashIn 64x64 stream scaled with fast_bilinear and lte(t,0.14)
    assert.match(
      built.filterComplex,
      /color=c=#e85d0c:s=64x64:r=30:d=0\.14,format=rgba,geq=r='r\(X,Y\)':g='g\(X,Y\)':b='b\(X,Y\)':a='255\*0\.92\*max\(0,1-\(T\/0\.14\)\)',scale=1920:1080:flags=fast_bilinear,settb=expr=1\/30\[shot_flash_src_7\];\[shot_vig_7\]\[shot_flash_src_7\]overlay=0:0:eof_action=pass:enable='lte\(t,0\.14\)':format=rgb\[shot_flash_7\]/,
    );

    // S01_INTRO_14 uses cyan_horizon radialBloom with fadeOut after vignette
    assert.match(
      built.filterComplex,
      /color=c=black:s=640x360:r=30:d=0\.4,format=rgba,geq=.*setpts=PTS\+0\/TB\[shot_bloom_src_13\];\[shot_vig_13\]\[shot_bloom_src_13\]overlay=0:0:eof_action=pass:enable='between\(t,0,0\.4\)':format=rgb\[shot_bloom_13\]/,
    );
  });

  it('supports linear holdEndSec clamping, omitted sourceWidth fallback, and stagePad without edgeFeatherPx or < 2560px oversample', () => {
    const planPath = path.join(process.cwd(), 'docs', 'video', 'intro_s01.plan.json');
    const custom = JSON.parse(fs.readFileSync(planPath, 'utf8')) as ReturnType<typeof validateVideoPlan>;
    custom.shots[0].camera.holdEndSec = 1.0; // 6.0 - 1.0 = 5.0s linear move
    delete custom.shots[8].sourceWidth;
    delete custom.shots[8].sourceHeight;
    custom.shots[6].camera.stagePad = {
      width: 1920,
      height: 1536,
      offsetX: 448,
      offsetY: 0,
      color: '#04080c',
      edgeFeatherPx: 0,
    };
    const validated = validateVideoPlan(custom);
    const timing = computeShotTimingPlan(validated, 30);
    const built = buildFfmpegFilterGraph({
      plan: validated,
      timing,
      width: 1920,
      height: 1080,
      shotImagePaths: validated.shots.map((s) => `/tmp/mock/${path.basename(s.image)}`),
      audioPath: '/tmp/mock/theme_sg2_opening.mp3',
      spotlightMaskPath: '/tmp/mock/_spotlight_mask.png',
    });

    // No edgeFeather input when edgeFeatherPx is 0
    assert.equal(built.inputs.some((inp) => inp.kind === 'edgeFeather'), false);
    assert.equal(built.inputs.length, 16); // 14 shots + 1 spotlight + 1 audio
    // Linear holdEndSec uses min(1,(on/30)/5) without ease_out square
    assert.match(built.filterComplex, /0\.04\+0\.92\*\(min\(1,\(on\/30\)\/5\)\)/);
    // stagePad width < 2560 uses 4x oversample without alphamerge pad_feather
    assert.match(
      built.filterComplex,
      /\[pad_bg_6\]\[pad_fg_6\]overlay=x=448:y=0:format=rgb\[pad_comp_6\];\[pad_comp_6\]format=rgb24,scale=iw\*4:ih\*4:flags=lanczos/,
    );
  });

  it('runs renderVideoPlan in --dry-run mode without writing files or invoking ffmpeg', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-video-dry-'));
    try {
      const vaultDir = path.join(tmpDir, '.sg2-vault');
      const result = await renderVideoPlan({
        planFile: path.join(process.cwd(), 'docs', 'video', 'intro_s01.plan.json'),
        variant: 'all',
        outSuffix: '_pilot',
        resolution: '1280x720',
        fps: 30,
        live: false,
        rootDir: tmpDir,
        vaultDir,
        env: { PATH: '' },
      });

      assert.equal(result.mode, 'dry-run');
      assert.equal(result.planId, 'intro_s01');
      assert.equal(result.variants.length, 2);
      assert.equal(result.variants[0].variant, 'sterling');
      assert.equal(
        result.variants[0].outputPath,
        path.join(vaultDir, 'drafts', 'intro_s01_sterling_pilot.mp4'),
      );
      assert.equal(result.variants[1].variant, 'talia');
      assert.equal(
        result.variants[1].outputPath,
        path.join(vaultDir, 'drafts', 'intro_s01_talia_pilot.mp4'),
      );
      assert.equal(result.variants[0].written, false);
      assert.equal(result.variants[0].width, 1280);
      assert.equal(result.variants[0].height, 720);
      assert.equal(result.variants[0].totalFrames, 1801);
      assert.equal(fs.existsSync(result.variants[0].outputPath), false);
      assert.equal(fs.existsSync(path.join(vaultDir, 'drafts', '_spotlight_mask.png')), false);
      assert.equal(fs.existsSync(path.join(vaultDir, 'drafts', '_edge_feather_mask.png')), false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
