/**
 * Zero-Dependency YAML Parser & Art Registry Loader (ADR-0012).
 * Reads structured Visual Profile, Backdrop, and Motion Shot-List specs from docs/art/.
 * Compatible with Node.js v26 native TypeScript type-stripping.
 */

import fs from 'node:fs';
import path from 'node:path';

export interface ArtProfileAssetSpec {
  id: string;
  kind: 'portrait' | 'character_ref';
  status: string;
  wave?: string;
  kit?: string;
  r2Key?: string;
  mimeType?: string;
  sha256?: string;
  size?: string;
  background?: string;
  refs?: string[];
  refNote?: string;
  promptLabel?: string;
  prompt?: string;
}

export interface ArtVisualProfileSpec {
  id: string;
  characterName: string;
  unitId?: string;
  voiceProfileId?: string;
  castingTier: 'regular' | 'recurring_guest';
  cultureVisualId: string;
  targetDebut?: string;
  status?: string;
  vaultStatus?: string;
  statusNotes?: string;
  layer1Identity?: string | string[];
  gazeRule?: string;
  layer2Overrides?: string | string[];
  armorAndSilhouette?: string[];
  signatureWeapon?: string;
  composableFormula?: string;
  turnaroundPrompt?: string;
  notes?: string;
  assets: ArtProfileAssetSpec[];
}

export interface ArtBackdropSpec {
  id: string;
  kind: 'backdrop';
  category: 'showcase_16_9' | 'hero_scene' | 'portrait_backdrop' | 'intro_plate';
  status: string;
  r2Key: string;
  mimeType?: string;
  sha256?: string;
  zoneId?: string;
  flippable?: boolean;
  basePerspective?: string;
  defaultSpeakers?: string[];
  defaultBindings?: string;
  overrideNotes?: string;
  wave?: string;
  kit?: string;
  episodeScope?: string;
  placement?: string;
  size?: string;
  renderSize?: string;
  background?: string;
  refSpec?: string;
  refs?: string[];
  workflowNotes?: string;
  visualComposition?: string;
  poiPatternNote?: string;
  shotRef?: string;
  prompt?: string;
}

export interface ArtShotlistShotSpec {
  id: string;
  window: string;
  transitionIn: string;
  plateR2Key: string;
  sourceSize: string;
  camera: string;
  notes: string;
}

export interface ArtVideoMasterSpec {
  id: string;
  r2Key: string;
  kind: 'video_clip';
  mimeType: string;
  sha256: string;
  episodeScopeAndNotes: string;
}

export interface ArtCreditsSafeZoneSpec {
  timeWindow: string;
  shotCoverage: string;
  creditTierAndSource: string;
  safeZoneAndContrastGuardrails: string;
}

export interface ArtShotlistSpec {
  id: string;
  kind: 'shotlist';
  title?: string;
  planFile?: string;
  audioTrack?: string;
  duration?: string;
  resolution?: string;
  fps?: number;
  totalFrames?: number;
  fadeInSec?: number;
  fadeOutStartSec?: number;
  fadeOutDurationSec?: number;
  description?: string;
  variants?: Record<string, string>;
  startKeyframePrompt?: string;
  endKeyframePrompt?: string;
  cameraMotionLightingPrompt?: string;
  referenceAssets?: Array<string | { r2Key: string; note?: string }>;
  shots?: ArtShotlistShotSpec[];
  videoMasters?: ArtVideoMasterSpec[];
  creditsSafeZones?: ArtCreditsSafeZoneSpec[];
}

export interface ResolvedRenderableArtAsset {
  id: string;
  kind: 'portrait' | 'character_ref' | 'backdrop';
  status: string;
  r2Key: string;
  size?: string;
  renderSize?: string;
  background?: string;
  refs?: string[];
  prompt?: string;
  sourceFile: string;
}

export interface ArtRegistry {
  rootDir: string;
  profilesById: Map<string, { profile: ArtVisualProfileSpec; filePath: string }>;
  profileAssetsById: Map<
    string,
    { profile: ArtVisualProfileSpec; asset: ArtProfileAssetSpec; filePath: string }
  >;
  backdropsById: Map<string, { backdrop: ArtBackdropSpec; filePath: string }>;
  shotlistsById: Map<string, { shotlist: ArtShotlistSpec; filePath: string }>;
  videoMastersById: Map<
    string,
    { master: ArtVideoMasterSpec; shotlist: ArtShotlistSpec; filePath: string }
  >;
  renderableAssetsById: Map<string, ResolvedRenderableArtAsset>;
}

interface YamlLine {
  lineNum: number;
  raw: string;
  unstripped: string;
  indent: number;
  trimmed: string;
}

const STRICT_NUMBER_RE = /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?$/;

function stripInlineYamlComment(line: string): string {
  let inSingle = false;
  let inDouble = false;
  let escaped = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (inDouble) {
      if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inDouble = false;
      }
      continue;
    }
    if (inSingle) {
      if (ch === "'") {
        if (line[i + 1] === "'") {
          i += 1;
        } else {
          inSingle = false;
        }
      }
      continue;
    }
    if (ch === '"') {
      inDouble = true;
    } else if (ch === "'") {
      inSingle = true;
    } else if (ch === '#' && (i === 0 || /\s/.test(line[i - 1]))) {
      return line.slice(0, i).trimEnd();
    }
  }
  return line;
}

function unescapeDoubleQuoted(rawInner: string, lineNum: number): string {
  let out = '';
  for (let i = 0; i < rawInner.length; i += 1) {
    const ch = rawInner[i];
    if (ch !== '\\') {
      out += ch;
      continue;
    }
    if (i + 1 >= rawInner.length) {
      throw new Error(`YAML line ${lineNum}: trailing backslash inside double-quoted string`);
    }
    const next = rawInner[i + 1];
    i += 1;
    if (next === '"' || next === '\\' || next === '/') {
      out += next;
    } else if (next === 'b') {
      out += '\b';
    } else if (next === 'f') {
      out += '\f';
    } else if (next === 'n') {
      out += '\n';
    } else if (next === 'r') {
      out += '\r';
    } else if (next === 't') {
      out += '\t';
    } else if (next === 'u') {
      const hex = rawInner.slice(i + 1, i + 5);
      if (!/^[0-9a-fA-F]{4}$/.test(hex)) {
        throw new Error(`YAML line ${lineNum}: invalid \\uXXXX escape`);
      }
      out += String.fromCharCode(Number.parseInt(hex, 16));
      i += 4;
    } else {
      throw new Error(`YAML line ${lineNum}: unsupported escape \\${next}`);
    }
  }
  return out;
}

function splitTopLevelCsv(inner: string, lineNum: number): string[] {
  const items: string[] = [];
  let current = '';
  let inSingle = false;
  let inDouble = false;
  let escaped = false;
  let depth = 0;

  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (escaped) {
      current += ch;
      escaped = false;
      continue;
    }
    if (inDouble) {
      current += ch;
      if (ch === '\\') escaped = true;
      else if (ch === '"') inDouble = false;
      continue;
    }
    if (inSingle) {
      current += ch;
      if (ch === "'") {
        if (inner[i + 1] === "'") {
          current += "'";
          i += 1;
        } else {
          inSingle = false;
        }
      }
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      current += ch;
    } else if (ch === "'") {
      inSingle = true;
      current += ch;
    } else if (ch === '[' || ch === '{') {
      depth += 1;
      current += ch;
    } else if (ch === ']' || ch === '}') {
      depth -= 1;
      if (depth < 0) {
        throw new Error(`YAML line ${lineNum}: unbalanced closing bracket "${ch}"`);
      }
      current += ch;
    } else if (ch === ',' && depth === 0) {
      items.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }

  if (inSingle || inDouble || depth !== 0) {
    throw new Error(`YAML line ${lineNum}: unterminated inline collection or quote`);
  }
  if (current.trim().length > 0) {
    items.push(current.trim());
  }
  return items;
}

function findUnquotedColonIndex(text: string): number {
  let inSingle = false;
  let inDouble = false;
  let escaped = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (inDouble) {
      if (ch === '\\') escaped = true;
      else if (ch === '"') inDouble = false;
      continue;
    }
    if (inSingle) {
      if (ch === "'") {
        if (text[i + 1] === "'") i += 1;
        else inSingle = false;
      }
      continue;
    }
    if (ch === '"') inDouble = true;
    else if (ch === "'") inSingle = true;
    else if (ch === ':' && (i + 1 >= text.length || /\s/.test(text[i + 1]))) {
      return i;
    }
  }
  return -1;
}

function parseYamlInlineValue(raw: string, lineNum: number): unknown {
  const trimmed = raw.trim();
  if (trimmed === '' || trimmed === 'null' || trimmed === 'Null' || trimmed === 'NULL' || trimmed === '~') {
    return null;
  }
  if (trimmed === 'true' || trimmed === 'True' || trimmed === 'TRUE') {
    return true;
  }
  if (trimmed === 'false' || trimmed === 'False' || trimmed === 'FALSE') {
    return false;
  }
  if (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) {
    return unescapeDoubleQuoted(trimmed.slice(1, -1), lineNum);
  }
  if (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2) {
    return trimmed.slice(1, -1).replace(/''/g, "'");
  }
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    return splitTopLevelCsv(inner, lineNum).map((part) => parseYamlInlineValue(part, lineNum));
  }
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return {};
    const out: Record<string, unknown> = {};
    for (const pair of splitTopLevelCsv(inner, lineNum)) {
      const colonIdx = findUnquotedColonIndex(pair);
      if (colonIdx === -1) {
        throw new Error(`YAML line ${lineNum}: invalid inline mapping entry "${pair}"`);
      }
      const key = String(parseYamlInlineValue(pair.slice(0, colonIdx), lineNum));
      const val = parseYamlInlineValue(pair.slice(colonIdx + 1), lineNum);
      out[key] = val;
    }
    return out;
  }
  if (STRICT_NUMBER_RE.test(trimmed)) {
    return Number(trimmed);
  }
  return trimmed;
}

function isBlockScalarHeader(text: string): { style: '|' | '>'; chomp: 'clip' | 'strip' | 'keep'; explicitIndent: number | null } | null {
  const match = text.match(/^([|>])([+-]?[1-9]?|[1-9]?[+-]?)$/);
  if (!match) return null;
  const style = match[1] as '|' | '>';
  const mod = match[2];
  let chomp: 'clip' | 'strip' | 'keep' = 'clip';
  let explicitIndent: number | null = null;
  for (const ch of mod) {
    if (ch === '-') chomp = 'strip';
    else if (ch === '+') chomp = 'keep';
    else if (ch >= '1' && ch <= '9') explicitIndent = Number(ch);
  }
  return { style, chomp, explicitIndent };
}

function parseBlockScalar(
  lines: YamlLine[],
  startIdx: number,
  parentIndent: number,
  header: { style: '|' | '>'; chomp: 'clip' | 'strip' | 'keep'; explicitIndent: number | null },
): { value: string; nextIdx: number } {
  let contentIndent = header.explicitIndent !== null ? Math.max(0, parentIndent) + header.explicitIndent : null;
  const rawCollected: string[] = [];
  let idx = startIdx;

  while (idx < lines.length) {
    const line = lines[idx];
    if (line.unstripped.trim() === '') {
      rawCollected.push('');
      idx += 1;
      continue;
    }
    if (contentIndent === null) {
      if (line.indent <= parentIndent) {
        break;
      }
      contentIndent = line.indent;
    }
    if (line.indent < contentIndent) {
      break;
    }
    rawCollected.push(line.unstripped.slice(contentIndent));
    idx += 1;
  }

  let trailingEmptyCount = 0;
  while (trailingEmptyCount < rawCollected.length && rawCollected[rawCollected.length - 1 - trailingEmptyCount] === '') {
    trailingEmptyCount += 1;
  }

  const bodyLines =
    header.chomp === 'keep'
      ? rawCollected
      : rawCollected.slice(0, rawCollected.length - trailingEmptyCount);

  if (bodyLines.length === 0) {
    return {
      value: header.chomp === 'keep' ? '\n'.repeat(trailingEmptyCount) : '',
      nextIdx: idx,
    };
  }

  let rendered: string;
  if (header.style === '|') {
    rendered = bodyLines.join('\n');
  } else {
    const outParts: string[] = [];
    for (let i = 0; i < bodyLines.length; i += 1) {
      const curr = bodyLines[i];
      if (curr === '') {
        outParts.push('\n');
      } else if (i > 0 && bodyLines[i - 1] !== '') {
        outParts.push(` ${curr}`);
      } else {
        outParts.push(curr);
      }
    }
    rendered = outParts.join('');
  }

  if (header.chomp === 'clip' && bodyLines.some((l) => l !== '')) {
    rendered += '\n';
  } else if (header.chomp === 'keep') {
    rendered += '\n';
  }

  return { value: rendered, nextIdx: idx };
}

function nextMeaningfulLineIndex(lines: YamlLine[], idx: number): number {
  let cursor = idx;
  while (cursor < lines.length) {
    const trimmed = lines[cursor].trimmed;
    if (trimmed === '' || trimmed === '---' || trimmed === '...') {
      cursor += 1;
      continue;
    }
    return cursor;
  }
  return lines.length;
}

function isSequenceLine(trimmed: string): boolean {
  return trimmed === '-' || trimmed.startsWith('- ');
}

function parseYamlNode(lines: YamlLine[], startIdx: number, expectedIndent?: number): { value: unknown; nextIdx: number } {
  const firstIdx = nextMeaningfulLineIndex(lines, startIdx);
  if (firstIdx >= lines.length) {
    return { value: null, nextIdx: firstIdx };
  }

  const first = lines[firstIdx];
  const nodeIndent = expectedIndent ?? first.indent;
  if (first.indent < nodeIndent) {
    return { value: null, nextIdx: firstIdx };
  }

  if (isSequenceLine(first.trimmed)) {
    return parseYamlSequence(lines, firstIdx, first.indent);
  }
  if (findUnquotedColonIndex(first.trimmed) !== -1) {
    return parseYamlMapping(lines, firstIdx, first.indent);
  }
  return {
    value: parseYamlInlineValue(first.trimmed, first.lineNum),
    nextIdx: firstIdx + 1,
  };
}

function parseYamlSequence(lines: YamlLine[], startIdx: number, seqIndent: number): { value: unknown[]; nextIdx: number } {
  const items: unknown[] = [];
  let idx = startIdx;

  while (idx < lines.length) {
    idx = nextMeaningfulLineIndex(lines, idx);
    if (idx >= lines.length) break;

    const line = lines[idx];
    if (line.indent < seqIndent || !isSequenceLine(line.trimmed)) {
      break;
    }
    if (line.indent > seqIndent) {
      throw new Error(`YAML line ${line.lineNum}: unexpected indentation in sequence`);
    }

    const afterDash = line.trimmed.slice(1).trimStart();
    if (afterDash === '') {
      const nextIdx = nextMeaningfulLineIndex(lines, idx + 1);
      if (nextIdx >= lines.length || lines[nextIdx].indent <= seqIndent) {
        items.push(null);
        idx += 1;
      } else {
        const nested = parseYamlNode(lines, nextIdx, lines[nextIdx].indent);
        items.push(nested.value);
        idx = nested.nextIdx;
      }
      continue;
    }

    const blockHeader = isBlockScalarHeader(afterDash);
    if (blockHeader) {
      const block = parseBlockScalar(lines, idx + 1, seqIndent, blockHeader);
      items.push(block.value);
      idx = block.nextIdx;
      continue;
    }

    const colonIdx = findUnquotedColonIndex(afterDash);
    if (colonIdx !== -1) {
      const dashOffset = line.raw.indexOf('-', seqIndent);
      const afterDashSpaces = line.raw.slice(dashOffset + 1).match(/^\s*/)?.[0].length ?? 1;
      const mapIndent = dashOffset + 1 + afterDashSpaces;

      const syntheticFirst: YamlLine = {
        lineNum: line.lineNum,
        raw: ' '.repeat(mapIndent) + afterDash,
        unstripped: ' '.repeat(mapIndent) + afterDash,
        indent: mapIndent,
        trimmed: afterDash,
      };
      const patchedLines = [...lines];
      patchedLines[idx] = syntheticFirst;
      const nestedMap = parseYamlMapping(patchedLines, idx, mapIndent);
      items.push(nestedMap.value);
      idx = nestedMap.nextIdx;
      continue;
    }

    items.push(parseYamlInlineValue(afterDash, line.lineNum));
    idx += 1;
  }

  return { value: items, nextIdx: idx };
}

function parseYamlMapping(
  lines: YamlLine[],
  startIdx: number,
  mapIndent: number,
): { value: Record<string, unknown>; nextIdx: number } {
  const obj: Record<string, unknown> = {};
  let idx = startIdx;

  while (idx < lines.length) {
    idx = nextMeaningfulLineIndex(lines, idx);
    if (idx >= lines.length) break;

    const line = lines[idx];
    if (line.indent < mapIndent || isSequenceLine(line.trimmed)) {
      break;
    }
    if (line.indent > mapIndent) {
      throw new Error(`YAML line ${line.lineNum}: unexpected indentation in mapping`);
    }

    const colonIdx = findUnquotedColonIndex(line.trimmed);
    if (colonIdx === -1) {
      throw new Error(`YAML line ${line.lineNum}: expected key: value mapping entry`);
    }

    const rawKey = line.trimmed.slice(0, colonIdx).trim();
    const key = String(parseYamlInlineValue(rawKey, line.lineNum));
    const rest = line.trimmed.slice(colonIdx + 1).trim();

    if (rest === '') {
      const nextIdx = nextMeaningfulLineIndex(lines, idx + 1);
      if (
        nextIdx >= lines.length ||
        lines[nextIdx].indent < mapIndent ||
        (lines[nextIdx].indent === mapIndent && !isSequenceLine(lines[nextIdx].trimmed))
      ) {
        obj[key] = null;
        idx += 1;
      } else {
        const nested = parseYamlNode(lines, nextIdx, lines[nextIdx].indent);
        obj[key] = nested.value;
        idx = nested.nextIdx;
      }
      continue;
    }

    const blockHeader = isBlockScalarHeader(rest);
    if (blockHeader) {
      const block = parseBlockScalar(lines, idx + 1, mapIndent, blockHeader);
      obj[key] = block.value;
      idx = block.nextIdx;
      continue;
    }

    obj[key] = parseYamlInlineValue(rest, line.lineNum);
    idx += 1;
  }

  return { value: obj, nextIdx: idx };
}

/**
 * Parses a strict zero-dependency YAML subset (mappings, sequences, quoted strings, block scalars).
 */
export function parseYaml(source: string): unknown {
  const normalized = source.replace(/\r\n/g, '\n');
  const rawLines = normalized.split('\n');
  const lines: YamlLine[] = rawLines.map((raw, idx) => {
    const leadingMatch = raw.match(/^([ \t]*)/);
    const leading = leadingMatch ? leadingMatch[1] : '';
    if (leading.includes('\t')) {
      throw new Error(`YAML line ${idx + 1}: tabs are not allowed for indentation`);
    }
    const stripped = stripInlineYamlComment(raw);
    return {
      lineNum: idx + 1,
      raw: stripped,
      unstripped: raw,
      indent: leading.length,
      trimmed: stripped.trim(),
    };
  });

  const firstIdx = nextMeaningfulLineIndex(lines, 0);
  if (firstIdx >= lines.length) {
    return {};
  }
  const parsed = parseYamlNode(lines, firstIdx, lines[firstIdx].indent);
  const trailing = nextMeaningfulLineIndex(lines, parsed.nextIdx);
  if (trailing < lines.length) {
    throw new Error(`YAML line ${lines[trailing].lineNum}: unexpected trailing content`);
  }
  return parsed.value;
}

function collectYamlFiles(dirPath: string): string[] {
  if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) {
    return [];
  }
  const out: string[] = [];
  for (const entry of fs.readdirSync(dirPath, { withFileTypes: true })) {
    const absPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      out.push(...collectYamlFiles(absPath));
    } else if (entry.isFile() && entry.name.endsWith('.yaml')) {
      out.push(absPath);
    }
  }
  return out.sort();
}

function assertObject(val: unknown, relFile: string): Record<string, unknown> {
  if (typeof val !== 'object' || val === null || Array.isArray(val)) {
    throw new Error(`${relFile}: expected top-level YAML mapping`);
  }
  return val as Record<string, unknown>;
}

function assertExpectedId(obj: Record<string, unknown>, absPath: string, relFile: string): string {
  const id = obj.id;
  if (typeof id !== 'string' || id.trim().length === 0) {
    throw new Error(`${relFile}: missing non-empty string "id"`);
  }
  const expectedStem = path.basename(absPath, '.yaml');
  if (id !== expectedStem) {
    throw new Error(`${relFile}: YAML "id" (${id}) must match filename "${expectedStem}.yaml"`);
  }
  return id;
}

/**
 * Loads all structured YAML specs from docs/art/{profiles,backdrops,shotlists}/*.yaml.
 */
export function loadArtRegistry(rootDir: string = process.cwd()): ArtRegistry {
  const artDir = path.join(rootDir, 'docs', 'art');
  const profilesById = new Map<string, { profile: ArtVisualProfileSpec; filePath: string }>();
  const profileAssetsById = new Map<
    string,
    { profile: ArtVisualProfileSpec; asset: ArtProfileAssetSpec; filePath: string }
  >();
  const backdropsById = new Map<string, { backdrop: ArtBackdropSpec; filePath: string }>();
  const shotlistsById = new Map<string, { shotlist: ArtShotlistSpec; filePath: string }>();
  const videoMastersById = new Map<
    string,
    { master: ArtVideoMasterSpec; shotlist: ArtShotlistSpec; filePath: string }
  >();
  const renderableAssetsById = new Map<string, ResolvedRenderableArtAsset>();

  for (const absPath of collectYamlFiles(path.join(artDir, 'profiles'))) {
    const relFile = path.relative(rootDir, absPath).split(path.sep).join('/');
    const parsed = assertObject(parseYaml(fs.readFileSync(absPath, 'utf8')), relFile);
    const id = assertExpectedId(parsed, absPath, relFile);
    const profile = {
      ...(parsed as unknown as ArtVisualProfileSpec),
      assets: Array.isArray(parsed.assets) ? (parsed.assets as ArtProfileAssetSpec[]) : [],
    };
    if (profilesById.has(id)) {
      throw new Error(`${relFile}: duplicate Visual Profile id "${id}"`);
    }
    profilesById.set(id, { profile, filePath: relFile });

    for (const asset of profile.assets) {
      if (!asset || typeof asset.id !== 'string' || asset.id.trim().length === 0) {
        throw new Error(`${relFile}: profile asset entry missing non-empty "id"`);
      }
      if (profileAssetsById.has(asset.id) || backdropsById.has(asset.id)) {
        throw new Error(`${relFile}: duplicate art asset id "${asset.id}"`);
      }
      profileAssetsById.set(asset.id, { profile, asset, filePath: relFile });
      if (asset.prompt) {
        renderableAssetsById.set(asset.id, {
          id: asset.id,
          kind: asset.kind,
          status: asset.status,
          r2Key: asset.r2Key ?? `${asset.id}.png`,
          size: asset.size,
          background: asset.background,
          refs: asset.refs,
          prompt: asset.prompt,
          sourceFile: relFile,
        });
      }
    }
  }

  for (const absPath of collectYamlFiles(path.join(artDir, 'backdrops'))) {
    const relFile = path.relative(rootDir, absPath).split(path.sep).join('/');
    const parsed = assertObject(parseYaml(fs.readFileSync(absPath, 'utf8')), relFile);
    const id = assertExpectedId(parsed, absPath, relFile);
    const backdrop = parsed as unknown as ArtBackdropSpec;
    if (backdropsById.has(id) || profileAssetsById.has(id)) {
      throw new Error(`${relFile}: duplicate backdrop id "${id}"`);
    }
    backdropsById.set(id, { backdrop, filePath: relFile });
    if (backdrop.prompt) {
      renderableAssetsById.set(id, {
        id: backdrop.id,
        kind: 'backdrop',
        status: backdrop.status,
        r2Key: backdrop.r2Key,
        size: backdrop.size,
        renderSize: backdrop.renderSize,
        background: backdrop.background,
        refs: backdrop.refs,
        prompt: backdrop.prompt,
        sourceFile: relFile,
      });
    }
  }

  for (const absPath of collectYamlFiles(path.join(artDir, 'shotlists'))) {
    const relFile = path.relative(rootDir, absPath).split(path.sep).join('/');
    const parsed = assertObject(parseYaml(fs.readFileSync(absPath, 'utf8')), relFile);
    const id = assertExpectedId(parsed, absPath, relFile);
    const shotlist = parsed as unknown as ArtShotlistSpec;
    if (shotlistsById.has(id)) {
      throw new Error(`${relFile}: duplicate shotlist id "${id}"`);
    }
    shotlistsById.set(id, { shotlist, filePath: relFile });
    for (const master of shotlist.videoMasters ?? []) {
      if (videoMastersById.has(master.id)) {
        throw new Error(`${relFile}: duplicate video master id "${master.id}"`);
      }
      videoMastersById.set(master.id, { master, shotlist, filePath: relFile });
    }
  }

  return {
    rootDir,
    profilesById,
    profileAssetsById,
    backdropsById,
    shotlistsById,
    videoMastersById,
    renderableAssetsById,
  };
}

/**
 * Resolves a renderable asset spec by ID (portrait_*, fullbody_*, backdrop_*, intro_s01_*).
 */
export function resolveArtAssetSpec(
  assetId: string,
  rootDir: string = process.cwd(),
): ResolvedRenderableArtAsset | null {
  const registry = loadArtRegistry(rootDir);
  return registry.renderableAssetsById.get(assetId) ?? null;
}

/**
 * Lists sorted renderable asset IDs registered across docs/art/{profiles,backdrops}/*.yaml.
 */
export function listRenderableArtAssetIds(rootDir: string = process.cwd()): string[] {
  const registry = loadArtRegistry(rootDir);
  return [...registry.renderableAssetsById.keys()].sort();
}
