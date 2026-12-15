/**
 * Zero-Dependency YAML Subset Parser & Registry File Helpers (ADR-0012).
 * Shared by Art, Voice, Music, and Consequence registry loaders.
 * Compatible with Node.js v26 native TypeScript type-stripping.
 *
 * SUPPORTED SUBSET (a strict superset of what docs/**\/*.yaml uses today):
 * - Block mappings (`key: value`) with plain or quoted scalar keys.
 * - Block sequences (`- item`), sequences of mappings (`- key: value`), and
 *   arbitrary nesting, using consistent space indentation.
 * - Scalars: plain, double-quoted (escapes \" \\ \/ \b \f \n \r \t \uXXXX),
 *   single-quoted ('' escape), strict decimal numbers (`-?int` or `-?int.frac`),
 *   true/false, null/~, and empty values (parsed as null).
 * - Literal and folded block scalars with clip or strip chomping: | |- > >-.
 * - Single-line flow sequences and flow mappings of scalars: [] [a, "b"] {k: v}.
 * - Full-line comments, inline comments (`#` after whitespace), and a single
 *   optional leading `---` document marker.
 *
 * UNSUPPORTED (throws an Error naming the file, when known, and the line):
 * anchors (&) and aliases (*), merge keys (<<), tags (! and !!), directives (%),
 * multi-document streams (`---` after content, `...`), complex keys (?),
 * compact nested sequences (`- - a`), keep chomping (+) and explicit indentation
 * indicators on block scalars, folded block scalars with more-indented lines,
 * multi-line flow collections, multi-line plain or quoted scalars, flow keys,
 * tab indentation, duplicate keys, and inconsistent indentation.
 *
 * NOTE: only strict decimals become numbers. Other numeric-looking plain scalars
 * (0x1F, 1e3, .5, 007, .inf, short hex hashes like 67145e2) stay strings, which
 * differs from full YAML; quote them for portability with other parsers.
 */

import fs from 'node:fs';
import path from 'node:path';

interface YamlLine {
  lineNum: number;
  raw: string;
  unstripped: string;
  indent: number;
  trimmed: string;
}

type BlockScalarHeader = { style: '|' | '>'; chomp: 'clip' | 'strip' };

const STRICT_NUMBER_RE = /^-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?$/;

function fail(lineNum: number, message: string): never {
  throw new Error(`YAML line ${lineNum}: ${message}`);
}

/**
 * A quote character only opens a quoted scalar at the start of a scalar
 * (line start, after `: `, `- `, `? `, or a flow indicator). Apostrophes
 * inside plain scalars such as `Goa'uld` are literal text.
 */
function isQuoteStart(text: string, i: number): boolean {
  let j = i - 1;
  while (j >= 0 && text[j] === ' ') j -= 1;
  if (j < 0) return true;
  const prev = text[j];
  if (prev === '[' || prev === '{' || prev === ',') return true;
  if (j === i - 1) return false;
  if (prev === ':') return true;
  if (prev === '-' || prev === '?') return j === 0 || text[j - 1] === ' ';
  return false;
}

/**
 * Returns the first index where predicate(i) holds outside quoted scalars, or -1.
 */
function scanOutsideQuotes(text: string, predicate: (i: number) => boolean): number {
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inDouble) {
      if (ch === '\\') i += 1;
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
    if ((ch === '"' || ch === "'") && isQuoteStart(text, i)) {
      if (ch === '"') inDouble = true;
      else inSingle = true;
      continue;
    }
    if (predicate(i)) return i;
  }
  return -1;
}

function stripInlineYamlComment(line: string): string {
  const idx = scanOutsideQuotes(line, (i) => line[i] === '#' && (i === 0 || /\s/.test(line[i - 1])));
  return idx === -1 ? line : line.slice(0, idx).trimEnd();
}

function findUnquotedColonIndex(text: string): number {
  return scanOutsideQuotes(
    text,
    (i) => text[i] === ':' && (i + 1 >= text.length || /\s/.test(text[i + 1])),
  );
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
      fail(lineNum, 'trailing backslash inside double-quoted string');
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
        fail(lineNum, 'invalid \\uXXXX escape');
      }
      out += String.fromCharCode(Number.parseInt(hex, 16));
      i += 4;
    } else {
      fail(lineNum, `unsupported escape \\${next}`);
    }
  }
  return out;
}

function parseDoubleQuoted(text: string, lineNum: number): string {
  for (let i = 1; i < text.length; i += 1) {
    if (text[i] === '\\') {
      i += 1;
    } else if (text[i] === '"') {
      if (i !== text.length - 1) {
        fail(lineNum, `unexpected content after double-quoted string: ${text.slice(i + 1).trim()}`);
      }
      return unescapeDoubleQuoted(text.slice(1, i), lineNum);
    }
  }
  return fail(lineNum, 'unterminated double-quoted string (multi-line quoted scalars are not supported)');
}

function parseSingleQuoted(text: string, lineNum: number): string {
  for (let i = 1; i < text.length; i += 1) {
    if (text[i] !== "'") continue;
    if (text[i + 1] === "'") {
      i += 1;
      continue;
    }
    if (i !== text.length - 1) {
      fail(lineNum, `unexpected content after single-quoted string: ${text.slice(i + 1).trim()}`);
    }
    return text.slice(1, i).replace(/''/g, "'");
  }
  return fail(lineNum, 'unterminated single-quoted string (multi-line quoted scalars are not supported)');
}

function splitTopLevelCsv(inner: string, lineNum: number): string[] {
  const items: string[] = [];
  let depth = 0;
  let start = 0;
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];
    if (inDouble) {
      if (ch === '\\') i += 1;
      else if (ch === '"') inDouble = false;
      continue;
    }
    if (inSingle) {
      if (ch === "'") {
        if (inner[i + 1] === "'") i += 1;
        else inSingle = false;
      }
      continue;
    }
    if ((ch === '"' || ch === "'") && isQuoteStart(inner, i)) {
      if (ch === '"') inDouble = true;
      else inSingle = true;
    } else if (ch === '[' || ch === '{') {
      depth += 1;
    } else if (ch === ']' || ch === '}') {
      depth -= 1;
      if (depth < 0) {
        fail(lineNum, `unbalanced closing bracket "${ch}"`);
      }
    } else if (ch === ',' && depth === 0) {
      items.push(inner.slice(start, i).trim());
      start = i + 1;
    }
  }

  if (inSingle || inDouble || depth !== 0) {
    fail(lineNum, 'unterminated inline collection or quote');
  }
  const last = inner.slice(start).trim();
  if (last.length > 0) {
    items.push(last);
  }
  if (items.some((item) => item === '')) {
    fail(lineNum, 'empty entry in flow collection');
  }
  return items;
}

function setUniqueKey(obj: Record<string, unknown>, key: string, value: unknown, lineNum: number): void {
  if (Object.prototype.hasOwnProperty.call(obj, key)) {
    fail(lineNum, `duplicate key "${key}" in the same mapping`);
  }
  Object.defineProperty(obj, key, { value, enumerable: true, writable: true, configurable: true });
}

function parseKey(rawKey: string, lineNum: number): string {
  const trimmed = rawKey.trim();
  if (trimmed === '') {
    fail(lineNum, 'empty mapping key');
  }
  if (trimmed === '<<') {
    fail(lineNum, 'merge keys (<<) are not supported');
  }
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    fail(lineNum, 'flow collections as mapping keys are not supported');
  }
  if (trimmed.startsWith('? ') || trimmed === '?') {
    fail(lineNum, 'complex mapping keys (?) are not supported');
  }
  return String(parseScalar(trimmed, lineNum, 'block'));
}

function parseScalar(raw: string, lineNum: number, context: 'block' | 'flow'): unknown {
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

  const first = trimmed[0];
  if (context === 'flow' && (first === '[' || first === '{')) {
    fail(lineNum, `nested flow collections are not supported: ${trimmed}`);
  }
  if (first === '"') return parseDoubleQuoted(trimmed, lineNum);
  if (first === "'") return parseSingleQuoted(trimmed, lineNum);
  if (first === '[') {
    if (!trimmed.endsWith(']')) {
      fail(lineNum, 'unterminated flow sequence (multi-line flow collections are not supported)');
    }
    const inner = trimmed.slice(1, -1).trim();
    if (!inner) return [];
    return splitTopLevelCsv(inner, lineNum).map((part) => {
      if (findUnquotedColonIndex(part) !== -1) {
        fail(lineNum, `implicit mapping inside flow sequence is not supported: ${part}`);
      }
      return parseScalar(part, lineNum, 'flow');
    });
  }
  if (first === '{') {
    if (!trimmed.endsWith('}')) {
      fail(lineNum, 'unterminated flow mapping (multi-line flow collections are not supported)');
    }
    const inner = trimmed.slice(1, -1).trim();
    const out: Record<string, unknown> = {};
    if (!inner) return out;
    for (const pair of splitTopLevelCsv(inner, lineNum)) {
      const colonIdx = findUnquotedColonIndex(pair);
      if (colonIdx === -1) {
        fail(lineNum, `invalid inline mapping entry "${pair}"`);
      }
      const key = parseKey(pair.slice(0, colonIdx), lineNum);
      setUniqueKey(out, key, parseScalar(pair.slice(colonIdx + 1), lineNum, 'flow'), lineNum);
    }
    return out;
  }
  if (first === '&') fail(lineNum, `anchors (&) are not supported: ${trimmed}`);
  if (first === '*') fail(lineNum, `aliases (*) are not supported: ${trimmed}`);
  if (first === '!') fail(lineNum, `tags (! and !!) are not supported: ${trimmed}`);
  if (first === '%') fail(lineNum, `directives (%) are not supported: ${trimmed}`);
  if (first === '@' || first === '`') fail(lineNum, `reserved indicator "${first}" cannot start a plain scalar`);
  if (first === '|' || first === '>') {
    fail(lineNum, `unsupported block scalar header or misplaced indicator: ${trimmed}`);
  }
  if (trimmed === '-' || trimmed.startsWith('- ')) {
    fail(lineNum, 'block sequence entries are not allowed inline here (compact nested sequences are not supported)');
  }
  if (trimmed === '?' || trimmed.startsWith('? ')) {
    fail(lineNum, 'complex mapping keys (?) are not supported');
  }
  if (context === 'flow' && /[[\]{}]/.test(trimmed)) {
    fail(lineNum, `nested flow collections are not supported: ${trimmed}`);
  }
  if (context === 'block' && findUnquotedColonIndex(trimmed) !== -1) {
    fail(lineNum, `unquoted ": " inside a plain scalar value (quote it): ${trimmed}`);
  }
  if (STRICT_NUMBER_RE.test(trimmed)) {
    return Number(trimmed);
  }
  return trimmed;
}

function parseBlockScalarHeader(text: string, lineNum: number): BlockScalarHeader | null {
  const match = text.match(/^([|>])([-+0-9]*)$/);
  if (!match) return null;
  const mod = match[2];
  if (mod.includes('+')) {
    fail(lineNum, `keep chomping (+) on block scalars is not supported: ${text}`);
  }
  if (/[0-9]/.test(mod)) {
    fail(lineNum, `explicit indentation indicators on block scalars are not supported: ${text}`);
  }
  if (mod !== '' && mod !== '-') {
    fail(lineNum, `invalid block scalar header: ${text}`);
  }
  return { style: match[1] as '|' | '>', chomp: mod === '-' ? 'strip' : 'clip' };
}

function parseBlockScalar(
  lines: YamlLine[],
  startIdx: number,
  parentIndent: number,
  header: BlockScalarHeader,
  headerLineNum: number,
): { value: string; nextIdx: number } {
  let contentIndent: number | null = null;
  const collected: string[] = [];
  let idx = startIdx;

  while (idx < lines.length) {
    const line = lines[idx];
    if (line.unstripped.trim() === '') {
      collected.push('');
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
    collected.push(line.unstripped.slice(contentIndent));
    idx += 1;
  }

  while (collected.length > 0 && collected[collected.length - 1] === '') {
    collected.pop();
  }
  if (collected.length === 0) {
    return { value: '', nextIdx: idx };
  }

  let rendered: string;
  if (header.style === '|') {
    rendered = collected.join('\n');
  } else {
    if (collected.some((l) => l.startsWith(' ') || l.startsWith('\t'))) {
      fail(headerLineNum, 'folded block scalars (>) with more-indented lines are not supported');
    }
    const parts: string[] = [];
    for (let i = 0; i < collected.length; i += 1) {
      const curr = collected[i];
      if (curr === '') {
        parts.push('\n');
      } else if (i > 0 && collected[i - 1] !== '') {
        parts.push(` ${curr}`);
      } else {
        parts.push(curr);
      }
    }
    rendered = parts.join('');
  }

  if (header.chomp === 'clip') {
    rendered += '\n';
  }
  return { value: rendered, nextIdx: idx };
}

function nextMeaningfulLineIndex(lines: YamlLine[], idx: number): number {
  let cursor = idx;
  while (cursor < lines.length && lines[cursor].trimmed === '') {
    cursor += 1;
  }
  return cursor;
}

function isSequenceLine(trimmed: string): boolean {
  return trimmed === '-' || trimmed.startsWith('- ');
}

function parseYamlNode(
  lines: YamlLine[],
  startIdx: number,
  expectedIndent?: number,
): { value: unknown; nextIdx: number } {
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
    value: parseScalar(first.trimmed, first.lineNum, 'block'),
    nextIdx: firstIdx + 1,
  };
}

function parseYamlSequence(
  lines: YamlLine[],
  startIdx: number,
  seqIndent: number,
): { value: unknown[]; nextIdx: number } {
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
      fail(line.lineNum, 'inconsistent indentation in sequence');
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

    const blockHeader = parseBlockScalarHeader(afterDash, line.lineNum);
    if (blockHeader) {
      const block = parseBlockScalar(lines, idx + 1, seqIndent, blockHeader, line.lineNum);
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

    items.push(parseScalar(afterDash, line.lineNum, 'block'));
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
      fail(line.lineNum, 'inconsistent indentation in mapping');
    }

    const colonIdx = findUnquotedColonIndex(line.trimmed);
    if (colonIdx === -1) {
      fail(
        line.lineNum,
        'expected "key: value" mapping entry (multi-line plain scalars are not supported)',
      );
    }

    const key = parseKey(line.trimmed.slice(0, colonIdx), line.lineNum);
    const rest = line.trimmed.slice(colonIdx + 1).trim();

    if (rest === '') {
      const nextIdx = nextMeaningfulLineIndex(lines, idx + 1);
      if (
        nextIdx >= lines.length ||
        lines[nextIdx].indent < mapIndent ||
        (lines[nextIdx].indent === mapIndent && !isSequenceLine(lines[nextIdx].trimmed))
      ) {
        setUniqueKey(obj, key, null, line.lineNum);
        idx += 1;
      } else {
        const nested = parseYamlNode(lines, nextIdx, lines[nextIdx].indent);
        setUniqueKey(obj, key, nested.value, line.lineNum);
        idx = nested.nextIdx;
      }
      continue;
    }

    const blockHeader = parseBlockScalarHeader(rest, line.lineNum);
    if (blockHeader) {
      const block = parseBlockScalar(lines, idx + 1, mapIndent, blockHeader, line.lineNum);
      setUniqueKey(obj, key, block.value, line.lineNum);
      idx = block.nextIdx;
      continue;
    }

    setUniqueKey(obj, key, parseScalar(rest, line.lineNum, 'block'), line.lineNum);
    idx += 1;
  }

  return { value: obj, nextIdx: idx };
}

function tokenizeLines(source: string): YamlLine[] {
  const rawLines = source.replace(/\r\n/g, '\n').split('\n');
  let seenContent = false;

  return rawLines.map((raw, idx) => {
    const lineNum = idx + 1;
    const leading = raw.match(/^[ \t]*/)?.[0] ?? '';
    if (leading.includes('\t')) {
      fail(lineNum, 'tabs are not allowed for indentation');
    }
    if (/^ *(?:- +)*-\t/.test(raw)) {
      fail(lineNum, 'tabs are not allowed after a sequence dash');
    }
    if (/^\.\.\.(?:\s|$)/.test(raw)) {
      fail(lineNum, 'document end markers (...) are not supported');
    }
    if (raw.startsWith('%')) {
      fail(lineNum, 'directives (%) are not supported');
    }

    let stripped = stripInlineYamlComment(raw);
    if (/^---(?:\s|$)/.test(raw)) {
      if (seenContent) {
        fail(lineNum, 'multi-document streams (--- after content) are not supported');
      }
      if (stripped.slice(3).trim() !== '') {
        fail(lineNum, 'content on the --- document marker line is not supported');
      }
      stripped = '';
    }
    const trimmed = stripped.trim();
    if (trimmed !== '') seenContent = true;

    return { lineNum, raw: stripped, unstripped: raw, indent: leading.length, trimmed };
  });
}

/**
 * Parses the strict zero-dependency YAML subset documented at the top of this file.
 * Unsupported constructs throw an Error prefixed with fileName (when given) and the line number.
 */
export function parseYaml(source: string, fileName?: string): unknown {
  try {
    const lines = tokenizeLines(source);
    const firstIdx = nextMeaningfulLineIndex(lines, 0);
    if (firstIdx >= lines.length) {
      return {};
    }
    const parsed = parseYamlNode(lines, firstIdx, lines[firstIdx].indent);
    const trailing = nextMeaningfulLineIndex(lines, parsed.nextIdx);
    if (trailing < lines.length) {
      fail(lines[trailing].lineNum, 'inconsistent indentation or unexpected trailing content');
    }
    return parsed.value;
  } catch (err) {
    if (fileName && err instanceof Error) {
      throw new Error(`${fileName}: ${err.message}`, { cause: err });
    }
    throw err;
  }
}

/**
 * Recursively collects sorted .yaml file paths under dirPath.
 */
export function collectYamlFiles(dirPath: string): string[] {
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

/**
 * Asserts a parsed YAML value is a non-null plain object mapping.
 */
export function assertObject(val: unknown, relFile: string): Record<string, unknown> {
  if (typeof val !== 'object' || val === null || Array.isArray(val)) {
    throw new Error(`${relFile}: expected top-level YAML mapping`);
  }
  return val as Record<string, unknown>;
}

/**
 * Asserts the YAML mapping defines a non-empty string "id" matching its filename stem.
 */
export function assertExpectedId(
  obj: Record<string, unknown>,
  absPath: string,
  relFile: string,
): string {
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
 * Reads and validates a YAML mapping file whose "id" matches its filename stem.
 */
export function readStemmedYamlObject(
  rootDir: string,
  absPath: string,
): { id: string; relFile: string; obj: Record<string, unknown> } {
  const relFile = path.relative(rootDir, absPath).split(path.sep).join('/');
  const obj = assertObject(parseYaml(fs.readFileSync(absPath, 'utf8'), relFile), relFile);
  const id = assertExpectedId(obj, absPath, relFile);
  return { id, relFile, obj };
}
