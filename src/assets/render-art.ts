/**
 * Zero-Dependency Stateless OpenAI Image Draft Renderer CLI.
 * Compatible with Node.js v26 native TypeScript type-stripping.
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { listRenderableArtAssetIds, loadArtRegistry, resolveArtAssetSpec } from './art-registry.ts';
import { assertLiveRenderConfirmed, estimateArtRenderCost } from './live-guardrail.ts';
import {
  computeSha256,
  DEFAULT_VAULT_DIR,
  loadRepoEnv,
  resolveVaultPath,
} from './vault.ts';

export const DEFAULT_OPENAI_IMAGE_MODEL = 'gpt-image-1.5';
export const VALID_IMAGE_SIZES = ['1024x1024', '1024x1536', '1536x1024', 'auto'] as const;
export const VALID_IMAGE_QUALITIES = ['low', 'medium', 'high'] as const;
export const VALID_IMAGE_BACKGROUNDS = ['transparent', 'opaque', 'auto'] as const;
export const VALID_IMAGE_FORMATS = ['png', 'webp', 'jpeg'] as const;

export type ImageSize = (typeof VALID_IMAGE_SIZES)[number];
export type ImageQuality = (typeof VALID_IMAGE_QUALITIES)[number];
export type ImageBackground = (typeof VALID_IMAGE_BACKGROUNDS)[number];
export type ImageFormat = (typeof VALID_IMAGE_FORMATS)[number];

export interface OpenAiImageConfig {
  model: string;
  apiKey?: string;
}

export interface BuildOpenAiImageRequestOptions {
  prompt: string;
  model?: string;
  size?: string;
  quality?: string;
  background?: string;
  outputFormat?: string;
  refPaths?: string[];
  rootDir?: string;
}

export interface BuiltOpenAiImageRequest {
  url: string;
  kind: 'json' | 'form-data';
  body: string | FormData;
  contentType?: string;
}

export interface RenderArtAssetOptions {
  prompt: string;
  outName: string;
  refPaths?: string[];
  model?: string;
  size?: string;
  quality?: string;
  background?: string;
  outputFormat?: string;
  live?: boolean;
  confirm?: boolean;
  rootDir?: string;
  vaultDir?: string;
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
}

export interface RenderArtDryRunResult {
  mode: 'dry-run';
  written: false;
  endpoint: string;
  model: string;
  size: ImageSize;
  quality: ImageQuality;
  background: ImageBackground;
  outputFormat: ImageFormat;
  refPaths: string[];
  outputPath: string;
  promptChars: number;
}

export interface RenderArtLiveResult {
  mode: 'live';
  written: true;
  outputPath: string;
  sha256: string;
  bytes: number;
  endpoint: string;
  model: string;
  size: ImageSize;
  quality: ImageQuality;
  background: ImageBackground;
  outputFormat: ImageFormat;
  refPaths: string[];
  promptChars: number;
}

export type RenderArtAssetResult = RenderArtDryRunResult | RenderArtLiveResult;

export interface ParsedRenderCliArgs {
  prompt?: string;
  promptFile?: string;
  assetId?: string;
  outName: string;
  refPaths: string[];
  model?: string;
  size: string;
  quality: string;
  background: string;
  outputFormat: string;
  explicitSize?: boolean;
  explicitBackground?: boolean;
  live: boolean;
  confirm?: boolean;
  list?: boolean;
  help: boolean;
}

const OPENAI_GENERATIONS_URL = 'https://api.openai.com/v1/images/generations';
const OPENAI_EDITS_URL = 'https://api.openai.com/v1/images/edits';

const FORBIDDEN_ART_LIKENESS_PATTERNS: readonly RegExp[] = [
  /\bdon\s+s\.?\s+davis\b/i,
  /\brichard\s+dean\s+anderson\b/i,
  /\bamanda\s+tapping\b/i,
  /\bmichael\s+shanks\b/i,
  /\bteryl\s+rothery\b/i,
  /\bchristopher\s+judge\b/i,
  /\bsuanne\s+braun\b/i,
  /\bpeter\s+williams\b/i,
  /\btom\s+mcbeath\b/i,
  /\bkurt\s+russell\b/i,
  /\bjames\s+spader\b/i,
  /\bsounds\s+like\b/i,
  /\bimpersonate\b/i,
];

const REF_IMAGE_MIME_BY_EXT: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

/**
 * Checks an art prompt for forbidden real-world actor names or impersonation phrasing.
 * Returns a descriptive error string on violation, or null when clean.
 */
export function checkArtPromptHygiene(prompt: string): string | null {
  for (const pattern of FORBIDDEN_ART_LIKENESS_PATTERNS) {
    const match = prompt.match(pattern);
    if (match) {
      return `Forbidden likeness or impersonation phrase "${match[0]}" found in art prompt`;
    }
  }
  return null;
}

/**
 * Resolves OpenAI image model and optional API key from repo-local .env and runtime env.
 * Never reads sibling repositories' .env files and only requires OPENAI_API_KEY when live=true.
 */
export function resolveOpenAiImageConfig(options?: {
  rootDir?: string;
  env?: Record<string, string | undefined>;
  model?: string;
  live?: boolean;
}): OpenAiImageConfig {
  const rootDir = options?.rootDir ?? process.cwd();
  const repoEnv = loadRepoEnv(rootDir);
  const runtimeEnv = options?.env ?? process.env;

  const merged: Record<string, string | undefined> = { ...repoEnv };
  for (const [k, v] of Object.entries(runtimeEnv)) {
    if (v !== undefined) {
      merged[k] = v;
    }
  }

  const model =
    options?.model?.trim() ||
    (merged.OPENAI_IMAGE_MODEL ?? '').trim() ||
    DEFAULT_OPENAI_IMAGE_MODEL;

  const apiKey = (merged.OPENAI_API_KEY ?? '').trim();
  if (options?.live === true && !apiKey) {
    throw new Error('Missing OPENAI_API_KEY in .env or environment for --live rendering');
  }

  return {
    model,
    apiKey: apiKey || undefined,
  };
}

/**
 * Validates a relative draft output path and resolves it strictly inside <vaultDir>/drafts/.
 */
export function resolveDraftOutputPath(vaultDir: string, outName: string): string {
  if (typeof outName !== 'string' || outName.trim().length === 0) {
    throw new Error('Unsafe draft output path: filename must be a non-empty relative path');
  }
  if (outName !== outName.trim()) {
    throw new Error(
      `Unsafe draft output path "${outName}": leading or trailing whitespace is not allowed`,
    );
  }
  if (outName.startsWith('/')) {
    throw new Error(`Unsafe draft output path "${outName}": leading "/" is not allowed`);
  }
  if (outName.includes('\\')) {
    throw new Error(`Unsafe draft output path "${outName}": backslashes are not allowed`);
  }
  if (outName.includes('\0')) {
    throw new Error(`Unsafe draft output path "${outName}": null bytes are not allowed`);
  }
  const segments = outName.split('/');
  if (segments.some((seg) => seg.length === 0)) {
    throw new Error(`Unsafe draft output path "${outName}": empty path segments are not allowed`);
  }
  if (segments.some((seg) => seg === '.' || seg === '..')) {
    throw new Error(
      `Unsafe draft output path "${outName}": "." and ".." traversal segments are not allowed`,
    );
  }

  return resolveVaultPath(vaultDir, `drafts/${outName}`);
}

function assertValidOption<T extends string>(
  value: string,
  allowed: readonly T[],
  label: string,
): T {
  if (!(allowed as readonly string[]).includes(value)) {
    throw new Error(`Invalid ${label} "${value}": expected one of ${allowed.join(', ')}`);
  }
  return value as T;
}

/**
 * Validates parameters and builds a stateless OpenAI Images API request
 * (/v1/images/generations JSON or /v1/images/edits FormData when refPaths are provided).
 */
export function buildOpenAiImageRequest(
  options: BuildOpenAiImageRequestOptions,
): BuiltOpenAiImageRequest {
  if (typeof options.prompt !== 'string' || options.prompt.trim().length === 0) {
    throw new Error('Art prompt must be a non-empty string');
  }
  const hygieneViolation = checkArtPromptHygiene(options.prompt);
  if (hygieneViolation) {
    throw new Error(hygieneViolation);
  }

  const model = (options.model ?? DEFAULT_OPENAI_IMAGE_MODEL).trim();
  if (!model) {
    throw new Error('OpenAI image model must be a non-empty string');
  }

  const size = assertValidOption(options.size ?? '1024x1024', VALID_IMAGE_SIZES, 'size');
  const quality = assertValidOption(options.quality ?? 'medium', VALID_IMAGE_QUALITIES, 'quality');
  const background = assertValidOption(
    options.background ?? 'transparent',
    VALID_IMAGE_BACKGROUNDS,
    'background',
  );
  const outputFormat = assertValidOption(
    options.outputFormat ?? 'png',
    VALID_IMAGE_FORMATS,
    'outputFormat',
  );

  if (background === 'transparent' && outputFormat === 'jpeg') {
    throw new Error(
      'Invalid combination: background "transparent" cannot be paired with format "jpeg" (JPEG has no alpha channel)',
    );
  }

  const refPaths = options.refPaths ?? [];
  if (refPaths.length === 0) {
    return {
      url: OPENAI_GENERATIONS_URL,
      kind: 'json',
      body: JSON.stringify({
        model,
        prompt: options.prompt,
        size,
        quality,
        background,
        output_format: outputFormat,
        n: 1,
      }),
      contentType: 'application/json',
    };
  }

  const rootDir = options.rootDir ?? process.cwd();
  const formData = new FormData();
  formData.append('model', model);
  formData.append('prompt', options.prompt);
  formData.append('size', size);
  formData.append('quality', quality);
  formData.append('background', background);
  formData.append('output_format', outputFormat);
  formData.append('n', '1');

  const fieldName = refPaths.length === 1 ? 'image' : 'image[]';
  for (const rawRefPath of refPaths) {
    const absRefPath = path.resolve(rootDir, rawRefPath);
    if (!fs.existsSync(absRefPath) || !fs.statSync(absRefPath).isFile()) {
      throw new Error(`Reference image file not found: ${rawRefPath}`);
    }
    const ext = path.extname(absRefPath).toLowerCase();
    const mimeType = REF_IMAGE_MIME_BY_EXT[ext];
    if (!mimeType) {
      throw new Error(
        `Unsupported reference image format "${ext || '(none)'}" for "${rawRefPath}": expected .png, .jpg, .jpeg, or .webp`,
      );
    }
    const fileBytes = fs.readFileSync(absRefPath);
    const blob = new Blob([fileBytes], { type: mimeType });
    formData.append(fieldName, blob, path.basename(absRefPath));
  }

  return {
    url: OPENAI_EDITS_URL,
    kind: 'form-data',
    body: formData,
  };
}

function sanitizeErrorSnippet(rawText: string, apiKey?: string): string {
  let clean = rawText.trim();
  if (apiKey) {
    clean = clean.split(apiKey).join('[REDACTED]');
  }
  return clean.slice(0, 240);
}

/**
 * Validates and optionally executes an OpenAI image render to .sg2-vault/drafts/<outName>.
 * Defaults to live=false (credential-free dry-run with zero network calls or file writes).
 */
export async function renderArtAsset(
  options: RenderArtAssetOptions,
): Promise<RenderArtAssetResult> {
  const rootDir = options.rootDir ?? process.cwd();
  const vaultDir = options.vaultDir
    ? path.resolve(rootDir, options.vaultDir)
    : path.join(rootDir, DEFAULT_VAULT_DIR);
  const live = Boolean(options.live);

  const size = assertValidOption(options.size ?? '1024x1024', VALID_IMAGE_SIZES, 'size');
  const quality = assertValidOption(options.quality ?? 'medium', VALID_IMAGE_QUALITIES, 'quality');
  const background = assertValidOption(
    options.background ?? 'transparent',
    VALID_IMAGE_BACKGROUNDS,
    'background',
  );
  const outputFormat = assertValidOption(
    options.outputFormat ?? 'png',
    VALID_IMAGE_FORMATS,
    'outputFormat',
  );
  const refPaths = options.refPaths ? [...options.refPaths] : [];

  const config = resolveOpenAiImageConfig({
    rootDir,
    env: options.env,
    model: options.model,
    live,
  });

  const outputPath = resolveDraftOutputPath(vaultDir, options.outName);
  const req = buildOpenAiImageRequest({
    prompt: options.prompt,
    model: config.model,
    size,
    quality,
    background,
    outputFormat,
    refPaths,
    rootDir,
  });

  if (!live) {
    return {
      mode: 'dry-run',
      written: false,
      endpoint: req.url,
      model: config.model,
      size,
      quality,
      background,
      outputFormat,
      refPaths,
      outputPath,
      promptChars: options.prompt.length,
    };
  }

  if (options.confirm === false) {
    assertLiveRenderConfirmed({
      tool: 'art:render',
      confirm: false,
      env: options.env ?? process.env,
      estimate: estimateArtRenderCost({
        model: config.model,
        size,
        quality,
        refCount: refPaths.length,
        promptChars: options.prompt.length,
      }),
    });
  }

  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Missing OPENAI_API_KEY in .env or environment for --live rendering');
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
  };
  if (req.contentType) {
    headers['Content-Type'] = req.contentType;
  }

  const response = await fetchImpl(req.url, {
    method: 'POST',
    headers,
    body: req.body,
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    const snippet = sanitizeErrorSnippet(errText, apiKey);
    throw new Error(
      `OpenAI image API failed: HTTP ${response.status}${snippet ? ` - ${snippet}` : ''}`,
    );
  }

  const payload = (await response.json()) as {
    data?: Array<{ b64_json?: string; url?: string }>;
  };
  const first = payload?.data?.[0];

  let imageBuffer: Buffer;
  if (first?.b64_json) {
    imageBuffer = Buffer.from(first.b64_json, 'base64');
  } else if (first?.url) {
    const downloadResponse = await fetchImpl(first.url);
    if (!downloadResponse.ok) {
      throw new Error(`Failed downloading generated image URL: HTTP ${downloadResponse.status}`);
    }
    imageBuffer = Buffer.from(await downloadResponse.arrayBuffer());
  } else {
    throw new Error('OpenAI image API response missing data[0].b64_json or data[0].url');
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, imageBuffer);
  const sha256 = computeSha256(imageBuffer);

  return {
    mode: 'live',
    written: true,
    outputPath,
    sha256,
    bytes: imageBuffer.byteLength,
    endpoint: req.url,
    model: config.model,
    size,
    quality,
    background,
    outputFormat,
    refPaths,
    promptChars: options.prompt.length,
  };
}

function requireArgValue(args: string[], index: number, flag: string): string {
  if (index + 1 >= args.length || args[index + 1].startsWith('--')) {
    throw new Error(`Missing value for CLI flag "${flag}"`);
  }
  return args[index + 1];
}

/**
 * Parses CLI arguments for src/assets/render-art.ts.
 */
export function parseRenderCliArgs(argv: string[]): ParsedRenderCliArgs {
  let prompt: string | undefined;
  let promptFile: string | undefined;
  let assetId: string | undefined;
  let outName = '';
  const refPaths: string[] = [];
  let model: string | undefined;
  let size = '1024x1024';
  let quality = 'medium';
  let background = 'transparent';
  let outputFormat = 'png';
  let explicitSize = false;
  let explicitBackground = false;
  let live = false;
  let sawDryRun = false;
  let confirm = false;
  let list = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg === '--list') {
      list = true;
    } else if (arg === '--prompt') {
      prompt = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--prompt-file') {
      promptFile = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--asset') {
      assetId = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--out') {
      outName = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--ref') {
      refPaths.push(requireArgValue(argv, i, arg));
      i += 1;
    } else if (arg === '--model') {
      model = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--size') {
      size = requireArgValue(argv, i, arg);
      explicitSize = true;
      i += 1;
    } else if (arg === '--quality') {
      quality = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--background') {
      background = requireArgValue(argv, i, arg);
      explicitBackground = true;
      i += 1;
    } else if (arg === '--format') {
      outputFormat = requireArgValue(argv, i, arg);
      i += 1;
    } else if (arg === '--live') {
      live = true;
    } else if (arg === '--dry-run') {
      sawDryRun = true;
    } else if (arg === '--confirm') {
      confirm = true;
    } else {
      throw new Error(`Unknown art:render argument "${arg}"`);
    }
  }

  if (live && sawDryRun) {
    throw new Error('Specify either --live or --dry-run, not both');
  }

  if (!help && !list) {
    const sourceCount =
      Number(prompt !== undefined) + Number(promptFile !== undefined) + Number(assetId !== undefined);
    if (sourceCount > 1) {
      if (prompt !== undefined && promptFile !== undefined && assetId === undefined) {
        throw new Error('Specify either --prompt or --prompt-file, not both');
      }
      throw new Error('Specify only one of --prompt, --prompt-file, or --asset');
    }
    if (sourceCount === 0) {
      throw new Error('Missing required --prompt, --prompt-file, or --asset');
    }
    if (!outName && assetId === undefined) {
      throw new Error('Missing required --out <filename>');
    }
  }

  return {
    prompt,
    promptFile,
    ...(assetId !== undefined ? { assetId } : {}),
    outName,
    refPaths,
    model,
    size,
    quality,
    background,
    outputFormat,
    ...(assetId !== undefined && explicitSize ? { explicitSize: true } : {}),
    ...(assetId !== undefined && explicitBackground ? { explicitBackground: true } : {}),
    live,
    ...(confirm ? { confirm: true } : {}),
    ...(list ? { list: true } : {}),
    help,
  };
}

function printRenderHelp(): void {
  console.log(
    [
      'Usage: npm run art:render -- --asset <id> [options]',
      '       npm run art:render -- --prompt <text> --out <filename> [options]',
      '       npm run art:render -- --prompt-file <path> --out <filename> [options]',
      '       npm run art:render -- --list',
      '',
      'Options:',
      '  --asset <id>            Resolve prompt/defaults from docs/art/{profiles,backdrops}/*.yaml',
      '  --list                  List all registered renderable art asset IDs in docs/art/',
      '  --prompt <text>         Inline art prompt text',
      '  --prompt-file <path>    Read art prompt text from file',
      '  --out <filename>        Relative output path inside .sg2-vault/drafts/ (optional with --asset)',
      '  --ref <path>            Reference image path (.png/.jpg/.jpeg/.webp), repeatable',
      `  --model <name>          OpenAI image model (default: ${DEFAULT_OPENAI_IMAGE_MODEL})`,
      `  --size <WxH|auto>       ${VALID_IMAGE_SIZES.join(' | ')} (default: 1024x1024)`,
      `  --quality <level>       ${VALID_IMAGE_QUALITIES.join(' | ')} (default: medium)`,
      `  --background <mode>     ${VALID_IMAGE_BACKGROUNDS.join(' | ')} (default: transparent)`,
      `  --format <ext>          ${VALID_IMAGE_FORMATS.join(' | ')} (default: png)`,
      '  --dry-run               Preview request without API call or file write (default)',
      '  --live                  Call OpenAI Images API and write file (requires --confirm or SG2_ALLOW_LIVE=1)',
      '  --confirm               Explicitly authorize --live paid API execution',
      '  --help, -h              Show this help message',
    ].join('\n'),
  );
}

export async function runArtRenderCli(
  argv: string[],
  env: Record<string, string | undefined> = process.env,
  rootDir: string = process.cwd(),
): Promise<void> {
  const parsed = parseRenderCliArgs(argv);
  if (parsed.help) {
    printRenderHelp();
    return;
  }

  if (parsed.list) {
    const registry = loadArtRegistry(rootDir);
    const assets = listRenderableArtAssetIds(rootDir).map((id) => {
      const asset = registry.renderableAssetsById.get(id)!;
      return {
        id: asset.id,
        kind: asset.kind,
        status: asset.status,
        r2Key: asset.r2Key,
        size: asset.renderSize ?? asset.size ?? '1024x1024',
        background: asset.background ?? 'transparent',
        sourceFile: asset.sourceFile,
        promptChars: asset.prompt?.length ?? 0,
      };
    });
    console.log(JSON.stringify({ count: assets.length, assets }, null, 2));
    return;
  }

  let promptText = '';
  let outName = parsed.outName;
  let size = parsed.size;
  let background = parsed.background;

  if (parsed.assetId !== undefined) {
    const resolved = resolveArtAssetSpec(parsed.assetId, rootDir);
    if (!resolved || !resolved.prompt) {
      throw new Error(`Unknown or unrenderable art asset "${parsed.assetId}" (run with --list)`);
    }
    promptText = resolved.prompt;
    if (!outName) {
      outName = path.posix.basename(resolved.r2Key || `${resolved.id}.png`);
    }
    if (!parsed.explicitSize) {
      const candidateSize = resolved.renderSize ?? resolved.size;
      if (candidateSize && (VALID_IMAGE_SIZES as readonly string[]).includes(candidateSize)) {
        size = candidateSize;
      }
    }
    if (!parsed.explicitBackground && resolved.background) {
      if ((VALID_IMAGE_BACKGROUNDS as readonly string[]).includes(resolved.background)) {
        background = resolved.background;
      }
    }
  } else {
    promptText = parsed.promptFile
      ? fs.readFileSync(path.resolve(rootDir, parsed.promptFile), 'utf8')
      : parsed.prompt ?? '';
  }

  const baseOptions: RenderArtAssetOptions = {
    prompt: promptText,
    outName,
    refPaths: parsed.refPaths,
    model: parsed.model,
    size,
    quality: parsed.quality,
    background,
    outputFormat: parsed.outputFormat,
    rootDir,
    env,
  };

  if (parsed.live) {
    const dryPreview = await renderArtAsset({ ...baseOptions, live: false });
    assertLiveRenderConfirmed({
      tool: 'art:render',
      confirm: parsed.confirm,
      env,
      estimate: estimateArtRenderCost({
        model: dryPreview.model,
        size: dryPreview.size,
        quality: dryPreview.quality,
        refCount: dryPreview.refPaths.length,
        promptChars: dryPreview.promptChars,
      }),
    });
  }

  const result = await renderArtAsset({
    ...baseOptions,
    live: parsed.live,
    ...(parsed.confirm !== undefined ? { confirm: parsed.confirm } : {}),
  });

  if (result.mode === 'dry-run') {
    console.log('[art:render] DRY-RUN (no API call, no file written)');
  } else {
    console.log(`[art:render] LIVE -> ${result.outputPath}`);
  }
  console.log(JSON.stringify(result, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  runArtRenderCli(process.argv.slice(2)).catch((err) => {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[art:render] ERROR: ${message}`);
    process.exit(1);
  });
}
