/**
 * Provider render dispatch (dry-run preview and guarded live execution) for music drafts (ADR-0010).
 */

import fs from 'node:fs';
import path from 'node:path';
import { assertLiveRenderConfirmed, estimateMusicRenderCost } from '../live-guardrail.ts';
import { resolveDraftOutputPath } from '../render-art.ts';
import { computeSha256, DEFAULT_VAULT_DIR } from '../vault.ts';
import { detectAudioFormat } from './audio-format.ts';
import { resolveElevenLabsMusicConfig, resolveOpenRouterMusicConfig } from './config.ts';
import { buildElevenLabsMusicRequest } from './elevenlabs-request.ts';
import { buildOpenRouterMusicRequest } from './openrouter-request.ts';
import {
  extractAudioFromOpenRouterResponse,
  extractAudioFromOpenRouterSseStream,
} from './openrouter-response.ts';
import { assertValidOption, sanitizeErrorSnippet } from './shared.ts';
import { VALID_MUSIC_PROVIDERS } from './types.ts';
import type { RenderMusicAssetOptions, RenderMusicAssetResult } from './types.ts';

interface RenderProviderContext {
  rootDir: string;
  outputPath: string;
  live: boolean;
  refPaths: string[];
}

async function renderOpenRouterMusicAsset(
  options: RenderMusicAssetOptions,
  ctx: RenderProviderContext,
): Promise<RenderMusicAssetResult> {
  if (options.plan !== undefined || options.planFile !== undefined) {
    throw new Error('--plan-file / composition plan is supported only for --provider elevenlabs');
  }
  if (options.lengthMs !== undefined) {
    throw new Error('--length-ms is supported only for --provider elevenlabs');
  }
  if (options.outputFormat !== undefined) {
    throw new Error('--output-format is supported only for --provider elevenlabs');
  }
  if (options.forceInstrumental !== undefined) {
    throw new Error(
      '--force-instrumental / --no-force-instrumental are supported only for --provider elevenlabs',
    );
  }
  if (options.respectSectionsDurations !== undefined) {
    throw new Error(
      '--respect-sections-durations / --no-respect-sections-durations are supported only for --provider elevenlabs',
    );
  }

  const config = resolveOpenRouterMusicConfig({
    rootDir: ctx.rootDir,
    env: options.env,
    tier: options.tier,
    model: options.model,
    live: ctx.live,
  });

  const prompt = options.prompt ?? '';
  const req = buildOpenRouterMusicRequest({
    prompt,
    model: config.model,
    tier: config.tier,
    refPaths: ctx.refPaths,
    seed: options.seed,
    rootDir: ctx.rootDir,
  });

  if (!ctx.live) {
    return {
      mode: 'dry-run',
      written: false,
      provider: 'openrouter',
      endpoint: req.url,
      tier: config.tier,
      model: config.model,
      ...(options.seed !== undefined ? { seed: options.seed } : {}),
      refPaths: ctx.refPaths,
      outputPath: ctx.outputPath,
      promptChars: prompt.length,
    };
  }

  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Missing OPENROUTER_API_KEY in .env or environment for --live rendering');
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  let response: Response;
  try {
    response = await fetchImpl(req.url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'X-Title': 'Stargate SG-2 Music Director',
      },
      body: req.body,
    });
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `OpenRouter music request failed: ${sanitizeErrorSnippet(rawMsg, apiKey)}`,
    );
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    const snippet = sanitizeErrorSnippet(errText, apiKey);
    throw new Error(
      `OpenRouter music API failed: HTTP ${response.status}${snippet ? ` - ${snippet}` : ''}`,
    );
  }

  const rawBody = await response.text();
  const contentType = (response.headers.get('content-type') ?? '').toLowerCase();
  const isSse =
    contentType.includes('text/event-stream') || /^(:|data:)/m.test(rawBody.trimStart());
  const extracted = isSse
    ? extractAudioFromOpenRouterSseStream(rawBody)
    : extractAudioFromOpenRouterResponse(JSON.parse(rawBody) as unknown);

  let audioBuffer: Buffer;
  if (extracted.audioBuffer) {
    audioBuffer = extracted.audioBuffer;
  } else if (extracted.audioUrl) {
    const downloadResponse = await fetchImpl(extracted.audioUrl);
    if (!downloadResponse.ok) {
      throw new Error(`Failed downloading generated audio URL: HTTP ${downloadResponse.status}`);
    }
    audioBuffer = Buffer.from(await downloadResponse.arrayBuffer());
  } else {
    throw new Error('OpenRouter response missing audio data or URL');
  }

  if (audioBuffer.byteLength === 0) {
    throw new Error('OpenRouter audio payload decoded to 0 bytes');
  }

  fs.mkdirSync(path.dirname(ctx.outputPath), { recursive: true });
  fs.writeFileSync(ctx.outputPath, audioBuffer);
  const sha256 = computeSha256(audioBuffer);
  const detectedFormat = detectAudioFormat(audioBuffer);

  return {
    mode: 'live',
    written: true,
    provider: 'openrouter',
    outputPath: ctx.outputPath,
    sha256,
    bytes: audioBuffer.byteLength,
    detectedFormat,
    endpoint: req.url,
    tier: config.tier,
    model: config.model,
    ...(options.seed !== undefined ? { seed: options.seed } : {}),
    refPaths: ctx.refPaths,
    promptChars: prompt.length,
    ...(extracted.assistantText ? { assistantText: extracted.assistantText } : {}),
  };
}

async function renderElevenLabsMusicAsset(
  options: RenderMusicAssetOptions,
  ctx: RenderProviderContext,
): Promise<RenderMusicAssetResult> {
  if (ctx.refPaths.length > 0) {
    throw new Error('--ref visual keyframes are supported only for --provider openrouter');
  }

  const config = resolveElevenLabsMusicConfig({
    rootDir: ctx.rootDir,
    env: options.env,
    model: options.model,
    live: ctx.live,
  });

  const req = buildElevenLabsMusicRequest({
    prompt: options.prompt,
    plan: options.plan,
    planFile: options.planFile,
    model: config.model,
    lengthMs: options.lengthMs,
    outputFormat: options.outputFormat,
    forceInstrumental: options.forceInstrumental,
    respectSectionsDurations: options.respectSectionsDurations,
    seed: options.seed,
    refPaths: ctx.refPaths,
    rootDir: ctx.rootDir,
  });

  const metadataFields = {
    ...(req.inputMode === 'prompt' && options.prompt !== undefined
      ? { promptChars: options.prompt.length }
      : {}),
    ...(req.forceInstrumental !== undefined
      ? { forceInstrumental: req.forceInstrumental }
      : {}),
    ...(req.lengthMs !== undefined ? { lengthMs: req.lengthMs } : {}),
    ...(req.outputFormat !== undefined ? { outputFormat: req.outputFormat } : {}),
    ...(req.respectSectionsDurations !== undefined
      ? { respectSectionsDurations: req.respectSectionsDurations }
      : {}),
    ...(req.sectionCount !== undefined ? { sectionCount: req.sectionCount } : {}),
    ...(req.totalDurationMs !== undefined ? { totalDurationMs: req.totalDurationMs } : {}),
    ...(options.seed !== undefined && req.inputMode === 'composition_plan'
      ? { seed: options.seed }
      : {}),
  };

  if (!ctx.live) {
    return {
      mode: 'dry-run',
      written: false,
      provider: 'elevenlabs',
      endpoint: req.url,
      model: config.model,
      refPaths: [],
      outputPath: ctx.outputPath,
      ...metadataFields,
    };
  }

  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Missing ELEVENLABS_API_KEY in .env or environment for --live rendering');
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  let response: Response;
  try {
    response = await fetchImpl(req.url, {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg, audio/*, application/json',
      },
      body: req.body,
    });
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : String(err);
    throw new Error(
      `ElevenLabs music request failed: ${sanitizeErrorSnippet(rawMsg, apiKey)}`,
    );
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    const snippet = sanitizeErrorSnippet(errText, apiKey);
    throw new Error(
      `ElevenLabs music API failed: HTTP ${response.status}${snippet ? ` - ${snippet}` : ''}`,
    );
  }

  const audioBuffer = Buffer.from(await response.arrayBuffer());
  if (audioBuffer.byteLength === 0) {
    throw new Error('ElevenLabs music API returned empty audio payload (0 bytes)');
  }

  fs.mkdirSync(path.dirname(ctx.outputPath), { recursive: true });
  fs.writeFileSync(ctx.outputPath, audioBuffer);
  const sha256 = computeSha256(audioBuffer);
  const detectedFormat = detectAudioFormat(audioBuffer);

  return {
    mode: 'live',
    written: true,
    provider: 'elevenlabs',
    outputPath: ctx.outputPath,
    sha256,
    bytes: audioBuffer.byteLength,
    detectedFormat,
    endpoint: req.url,
    model: config.model,
    refPaths: [],
    ...metadataFields,
  };
}

/**
 * Validates and optionally executes a music render to .sg2-vault/drafts/<outName>.
 * Defaults to provider='openrouter' and live=false (credential-free dry-run with zero network calls or file writes).
 */
export async function renderMusicAsset(
  options: RenderMusicAssetOptions,
): Promise<RenderMusicAssetResult> {
  const provider = assertValidOption(
    options.provider ?? 'openrouter',
    VALID_MUSIC_PROVIDERS,
    'provider',
  );
  const rootDir = options.rootDir ?? process.cwd();
  const vaultDir = options.vaultDir
    ? path.resolve(rootDir, options.vaultDir)
    : path.join(rootDir, DEFAULT_VAULT_DIR);
  const live = Boolean(options.live);
  const refPaths = options.refPaths ? [...options.refPaths] : [];
  const outputPath = resolveDraftOutputPath(vaultDir, options.outName);

  const ctx: RenderProviderContext = {
    rootDir,
    outputPath,
    live,
    refPaths,
  };

  if (live && options.confirm === false) {
    const dryCtx: RenderProviderContext = { ...ctx, live: false };
    const dryPreview =
      provider === 'elevenlabs'
        ? await renderElevenLabsMusicAsset(options, dryCtx)
        : await renderOpenRouterMusicAsset(options, dryCtx);
    assertLiveRenderConfirmed({
      tool: 'music:render',
      confirm: false,
      env: options.env ?? process.env,
      estimate: estimateMusicRenderCost({
        provider: dryPreview.provider,
        model: dryPreview.model,
        tier: dryPreview.tier,
        promptChars: dryPreview.promptChars,
        durationMs: dryPreview.totalDurationMs ?? dryPreview.lengthMs,
        sectionCount: dryPreview.sectionCount,
      }),
    });
  }

  if (provider === 'elevenlabs') {
    return renderElevenLabsMusicAsset(options, ctx);
  }
  return renderOpenRouterMusicAsset(options, ctx);
}
