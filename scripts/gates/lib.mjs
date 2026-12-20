/**
 * Shared helpers and constants for deterministic static audit gates (Gates 1-4)
 * and the pre-commit Gate 1 subset hook.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const IGNORED_DIRS = new Set(['node_modules', '.git', '.astro', 'build', '.sg2-vault']);
export const EM_DASH = '\u2014';
export const EM_DASH_ENTITY = '&' + 'mdash;';
export const HARDCODED_HOME_PATH_RE =
  /(?:\/home\/[a-zA-Z0-9._-]+\/|\/Users\/[a-zA-Z0-9._-]+\/|[A-Za-z]:\\Users\\)/;
export const PERMANENT_DOC_HANDOFF_REF_RE =
  /(?:TEMP-HANDOFF\.md|DOWNSTREAM-HANDOFF\.md|\bHANDOFF\.md\b|docs\/handoffs\/)/i;
export const PERMANENT_DOC_EXACT = new Set([
  'README.md',
  'AGENTS.md',
  'CONTEXT.md',
  'docs/CHARACTER-BIBLE.md',
  'docs/VOICE-BIBLE.md',
  'docs/ART-BIBLE.md',
  'docs/MUSIC-BIBLE.md',
  'docs/SEASON-1-BIBLE.md',
  'docs/BACKLOG.md',
]);
export const MAX_AGENT_DOC_BYTES = 10240;
export const SIBLING_REPOS = ['arma3-sg2-mod', 'arma3-sg2-portal'];

export function isPermanentMarkdownDoc(relPath) {
  const normalized = relPath.split(path.sep).join('/');
  if (normalized === 'docs/DOWNSTREAM-HANDOFF.md' || normalized.startsWith('docs/handoffs/')) {
    return false;
  }
  if (PERMANENT_DOC_EXACT.has(normalized)) return true;
  if (!normalized.endsWith('.md')) return false;
  return (
    normalized.startsWith('docs/adr/') ||
    normalized.startsWith('docs/agents/') ||
    normalized.startsWith('docs/art/') ||
    normalized.startsWith('docs/voice/') ||
    normalized.startsWith('docs/music/') ||
    normalized.startsWith('docs/season-1/') ||
    normalized.startsWith('docs/episodes/')
  );
}

export function isGate1TextTarget(relPath) {
  const r = relPath.split(path.sep).join('/');
  return (
    r === 'example.env' ||
    ((r.startsWith('src/') ||
      r.startsWith('docs/') ||
      r.startsWith('scripts/') ||
      r.startsWith('dist/') ||
      r.startsWith('tests/') ||
      (!r.includes('/') && /\.(md|json|yaml|txt)$/.test(r))) &&
      /\.(ts|js|mjs|md|yaml|json|txt)$/.test(r))
  );
}

export function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORED_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, out);
    } else if (entry.isFile()) {
      out.push(fullPath);
    }
  }
  return out;
}

export function relPath(rootDir, filePath) {
  return path.relative(rootDir, filePath).split(path.sep).join('/');
}

export function createGateContext(options = {}) {
  const rootDir = options.rootDir ?? process.cwd();
  const violations = [];
  let cachedRepoFiles = null;
  const manifestCache = new Map();
  const textCache = new Map();

  function addViolation(gate, rule, file, message, line = null) {
    violations.push({
      gate,
      rule,
      file,
      line: typeof line === 'number' ? line : null,
      message,
    });
  }

  function getAllRepoFiles() {
    if (!cachedRepoFiles) {
      cachedRepoFiles = walkFiles(rootDir).sort();
    }
    return cachedRepoFiles;
  }

  function readText(relFile) {
    if (textCache.has(relFile)) {
      return textCache.get(relFile);
    }
    const absPath = path.join(rootDir, relFile);
    const content = fs.existsSync(absPath) ? fs.readFileSync(absPath, 'utf8') : '';
    textCache.set(relFile, content);
    return content;
  }

  function loadCompiledManifest(manifestRel = 'dist/episodes/ep00-manifest.json') {
    if (manifestCache.has(manifestRel)) {
      return manifestCache.get(manifestRel);
    }
    const absPath = path.join(rootDir, manifestRel);
    let parsed = null;
    if (fs.existsSync(absPath)) {
      try {
        parsed = JSON.parse(fs.readFileSync(absPath, 'utf8'));
      } catch {
        parsed = null;
      }
    }
    manifestCache.set(manifestRel, parsed);
    return parsed;
  }

  return {
    rootDir,
    ep00SourceManifest: options.ep00SourceManifest,
    ep01SourceManifest: options.ep01SourceManifest,
    skipSiblingCheck: Boolean(options.skipSiblingCheck),
    violations,
    addViolation,
    getAllRepoFiles,
    readText,
    loadCompiledManifest,
  };
}

export function scanLinesForPatterns({
  content,
  relFile,
  patterns,
  gate,
  rule,
  formatMessage,
  addViolation,
}) {
  if (!content) return;
  const lines = content.split('\n');
  lines.forEach((lineText, idx) => {
    for (const pattern of patterns) {
      const match = lineText.match(pattern);
      if (match) {
        addViolation(gate, rule, relFile, formatMessage(match[0], relFile), idx + 1);
      }
    }
  });
}

export function scanDirectoryFilesForPatterns({
  rootDir,
  dirRel,
  ext,
  patterns,
  gate,
  rule,
  formatMessage,
  addViolation,
}) {
  const absDir = path.join(rootDir, dirRel);
  if (!fs.existsSync(absDir) || !fs.statSync(absDir).isDirectory()) return;
  const targetFiles = walkFiles(absDir)
    .filter((filePath) => filePath.endsWith(ext))
    .sort();
  for (const filePath of targetFiles) {
    const r = relPath(rootDir, filePath);
    const content = fs.readFileSync(filePath, 'utf8');
    scanLinesForPatterns({
      content,
      relFile: r,
      patterns,
      gate,
      rule,
      formatMessage,
      addViolation,
    });
  }
}

export function checkSiblingReposClean(rootDir) {
  const issues = [];
  for (const siblingName of SIBLING_REPOS) {
    const siblingDir = path.resolve(rootDir, '..', siblingName);
    if (!fs.existsSync(path.join(siblingDir, '.git'))) {
      continue;
    }
    try {
      const status = execFileSync('git', ['-C', siblingDir, 'status', '--porcelain'], {
        encoding: 'utf8',
      }).trim();
      if (status.length > 0) {
        issues.push({
          file: `../${siblingName}`,
          message: `Sibling repo has dirty working tree:\n${status}`,
        });
      }
    } catch (err) {
      issues.push({
        file: `../${siblingName}`,
        message: `Failed checking git status: ${err instanceof Error ? err.message : String(err)}`,
      });
    }
  }
  return issues;
}

export function deriveRequiredAgentGuides(agentsContent) {
  const matches = [...agentsContent.matchAll(/docs\/agents\/([A-Z0-9-]+\.md)/g)].map((m) => m[1]);
  return [...new Set(matches)].sort();
}

export function deriveExpectedCanonicalTermCount(agentsContent) {
  const match = agentsContent.match(/\b(\d+)\s+canonical\s+(?:domain\s+)?terms\b/i);
  return match ? Number(match[1]) : null;
}

export function deriveAdrNumberingInfo(adrFiles) {
  const parsed = [];
  const invalid = [];
  for (const file of adrFiles) {
    const match = file.match(/^(\d{4})-[a-z0-9-]+\.md$/);
    if (!match) {
      invalid.push(file);
    } else {
      parsed.push({ file, num: Number(match[1]), prefix: `${match[1]}-` });
    }
  }
  return { parsed, invalid };
}
