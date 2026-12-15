/**
 * Deterministic Static Guardrails Audit (Gates 1-4) for arma3-sg2-story.
 * Enforces repository hygiene, 7-specialist guide budgets, sibling read-only boundaries,
 * glossary/ADR/Character, Voice, Art & Music Bible sync, Episode Manifest parity, zero likeness/composer prompts,
 * Brute-Force Fallbacks, zero orphan flags, and Thin Spatial Map entity ID parity.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { FORBIDDEN_MUSIC_HYGIENE_PATTERNS } from '../src/assets/render-music.ts';
import {
  FORBIDDEN_VOICE_ACTOR_PATTERNS,
  FORBIDDEN_VOICE_HYGIENE_PATTERNS,
} from '../src/assets/render-voice.ts';
import { compileEpisodeManifest } from '../src/build-manifests.ts';
import { ep00PrologueManifest } from '../src/episodes/ep00-prologue.ts';
import { computeTtsCacheKey, validateEpisodeManifest } from '../src/schema/manifest.ts';

const ROOT_DIR = process.cwd();
const IGNORED_DIRS = new Set(['node_modules', '.git', '.astro', 'build', '.sg2-vault']);
const EM_DASH = '\u2014';
const EM_DASH_ENTITY = '&' + 'mdash;';
const HARDCODED_HOME_PATH_RE = /(?:\/home\/[a-zA-Z0-9._-]+\/|\/Users\/[a-zA-Z0-9._-]+\/|[A-Za-z]:\\Users\\)/;
const PERMANENT_DOC_HANDOFF_REF_RE =
  /(?:TEMP-HANDOFF\.md|DOWNSTREAM-HANDOFF\.md|\bHANDOFF\.md\b|docs\/handoffs\/)/i;
const PERMANENT_DOC_EXACT = new Set([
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

function isPermanentMarkdownDoc(relPath) {
  const normalized = relPath.split(path.sep).join('/');
  if (normalized === 'docs/DOWNSTREAM-HANDOFF.md' || normalized.startsWith('docs/handoffs/')) {
    return false;
  }
  if (PERMANENT_DOC_EXACT.has(normalized)) return true;
  if (!normalized.endsWith('.md')) return false;
  return (
    normalized.startsWith('docs/adr/') ||
    normalized.startsWith('docs/agents/') ||
    normalized.startsWith('docs/episodes/')
  );
}

const violations = [];

function addViolation(gate, rule, file, detail, line) {
  violations.push({ gate, rule, file, detail, line });
}

function walkFiles(dir, out = []) {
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

function rel(filePath) {
  return path.relative(ROOT_DIR, filePath);
}

const allRepoFiles = walkFiles(ROOT_DIR);

// ============================================================================
// Gate 1: Hygiene, Symlinks, Agent Budgets, Zero Em-Dashes & Clean Sibling Repos
// ============================================================================
for (const linkName of ['CLAUDE.md', 'GEMINI.md']) {
  const linkPath = path.join(ROOT_DIR, linkName);
  if (!fs.existsSync(linkPath) || !fs.lstatSync(linkPath).isSymbolicLink()) {
    addViolation(
      'Gate 1',
      'Root Agent Symlinks',
      linkName,
      `${linkName} must be a symlink pointing to AGENTS.md`,
    );
  } else if (fs.readlinkSync(linkPath) !== 'AGENTS.md') {
    addViolation(
      'Gate 1',
      'Root Agent Symlinks',
      linkName,
      `${linkName} points to "${fs.readlinkSync(linkPath)}" instead of "AGENTS.md"`,
    );
  }
}

const REQUIRED_AGENT_GUIDES = [
  'LORE-MOD-RESEARCHER.md',
  'SHOWRUNNER-ARCHITECT.md',
  'DIALOGUE-WRITER.md',
  'VOICE-DIRECTOR.md',
  'ART-DIRECTOR.md',
  'MUSIC-DIRECTOR.md',
  'LORE-VALIDATOR.md',
  'COORDINATOR.md',
];
const MAX_AGENT_DOC_LINES = 140;
const MAX_AGENT_DOC_BYTES = 10240;

const agentsDir = path.join(ROOT_DIR, 'docs/agents');
const actualAgentGuides = fs.existsSync(agentsDir)
  ? fs.readdirSync(agentsDir).filter((f) => f.endsWith('.md')).sort()
  : [];

for (const unexpected of actualAgentGuides) {
  if (!REQUIRED_AGENT_GUIDES.includes(unexpected)) {
    addViolation(
      'Gate 1',
      'Canonical Agent Guides Only',
      `docs/agents/${unexpected}`,
      `Unexpected or obsolete agent guide "${unexpected}" found in docs/agents/`,
    );
  }
}

for (const guideName of REQUIRED_AGENT_GUIDES) {
  const guidePath = path.join(agentsDir, guideName);
  const r = rel(guidePath);
  if (!fs.existsSync(guidePath)) {
    addViolation(
      'Gate 1',
      'Required Agent Guides',
      r,
      `Missing required agent guide docs/agents/${guideName}`,
    );
    continue;
  }
  const content = fs.readFileSync(guidePath, 'utf8');
  const lineCount = content.split('\n').length;
  const byteSize = Buffer.byteLength(content, 'utf8');
  if (lineCount > MAX_AGENT_DOC_LINES || byteSize > MAX_AGENT_DOC_BYTES) {
    addViolation(
      'Gate 1',
      'Agent Guide Size Budget',
      r,
      `Exceeds ceiling (${lineCount} lines / ${byteSize} bytes; max ${MAX_AGENT_DOC_LINES} lines / ${MAX_AGENT_DOC_BYTES} bytes)`,
    );
  }
}

for (const bannedHandoff of ['HANDOFF.md', 'TEMP-HANDOFF.md']) {
  if (fs.existsSync(path.join(ROOT_DIR, bannedHandoff))) {
    addViolation(
      'Gate 1',
      'Banned Root Handoff Files',
      bannedHandoff,
      `Remove root throwaway handoff file "${bannedHandoff}"`,
    );
  }
}

const gitignorePath = path.join(ROOT_DIR, '.gitignore');
if (!fs.existsSync(gitignorePath)) {
  addViolation('Gate 1', 'Vault Gitignore Guard', '.gitignore', 'Missing .gitignore at repository root');
} else {
  const gitignoreLines = fs
    .readFileSync(gitignorePath, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim());
  if (!gitignoreLines.some((line) => line === '.sg2-vault' || line === '.sg2-vault/')) {
    addViolation(
      'Gate 1',
      'Vault Gitignore Guard',
      '.gitignore',
      '.gitignore must ignore ".sg2-vault/" so binary media assets are never committed',
    );
  }
  if (!gitignoreLines.includes('.env')) {
    addViolation(
      'Gate 1',
      'Vault Gitignore Guard',
      '.gitignore',
      '.gitignore must ignore ".env" so local R2 credentials are never committed',
    );
  }
}

const exampleEnvPath = path.join(ROOT_DIR, 'example.env');
if (!fs.existsSync(exampleEnvPath)) {
  addViolation('Gate 1', 'R2 Env Template Guard', 'example.env', 'Missing example.env at repository root');
} else {
  const envEntries = new Map();
  for (const rawLine of fs.readFileSync(exampleEnvPath, 'utf8').split(/\r?\n/)) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      envEntries.set(trimmed.slice(0, eqIdx).trim(), trimmed.slice(eqIdx + 1).trim());
    }
  }
  if (envEntries.get('SG2_R2_BUCKET') !== 'sg2-media-vault') {
    addViolation(
      'Gate 1',
      'R2 Env Template Guard',
      'example.env',
      'example.env must define SG2_R2_BUCKET=sg2-media-vault',
    );
  }
  for (const secretKey of [
    'CLOUDFLARE_ACCOUNT_ID',
    'R2_ACCESS_KEY_ID',
    'R2_SECRET_ACCESS_KEY',
    'OPENAI_API_KEY',
    'OPENROUTER_API_KEY',
    'ELEVENLABS_API_KEY',
  ]) {
    if (!envEntries.has(secretKey)) {
      addViolation(
        'Gate 1',
        'R2 Env Template Guard',
        'example.env',
        `example.env must define ${secretKey}=`,
      );
    } else if (envEntries.get(secretKey) !== '') {
      addViolation(
        'Gate 1',
        'R2 Env Template Guard',
        'example.env',
        `example.env must leave ${secretKey} empty (zero committed secrets)`,
      );
    }
  }
  const openAiImageModel = envEntries.get('OPENAI_IMAGE_MODEL');
  if (!openAiImageModel) {
    addViolation(
      'Gate 1',
      'OpenAI Image Env Template Guard',
      'example.env',
      'example.env must define a non-empty OPENAI_IMAGE_MODEL',
    );
  }
  for (const musicModelKey of ['OPENROUTER_MUSIC_PILOT_MODEL', 'OPENROUTER_MUSIC_MASTER_MODEL']) {
    if (!envEntries.get(musicModelKey)) {
      addViolation(
        'Gate 1',
        'OpenRouter Music Env Template Guard',
        'example.env',
        `example.env must define a non-empty ${musicModelKey}`,
      );
    }
  }
  if (!envEntries.get('ELEVENLABS_MUSIC_MODEL')) {
    addViolation(
      'Gate 1',
      'ElevenLabs Music Env Template Guard',
      'example.env',
      'example.env must define a non-empty ELEVENLABS_MUSIC_MODEL',
    );
  }
  if (!envEntries.get('OPENAI_TTS_MODEL')) {
    addViolation(
      'Gate 1',
      'OpenAI Voice Env Template Guard',
      'example.env',
      'example.env must define a non-empty OPENAI_TTS_MODEL',
    );
  }
}

for (const file of allRepoFiles) {
  const r = rel(file);
  if (r.endsWith('.yml')) {
    addViolation(
      'Gate 1',
      'Strict .yaml Extension',
      r,
      'Found .yml file; rename to .yaml',
    );
  }

  const isTextTarget =
    r === 'example.env' ||
    ((r.startsWith('src/') ||
      r.startsWith('docs/') ||
      r.startsWith('scripts/') ||
      r.startsWith('dist/') ||
      r.startsWith('tests/') ||
      (!r.includes('/') && /\.(md|json|yaml|txt)$/.test(r))) &&
      /\.(ts|js|mjs|md|yaml|json|txt)$/.test(r));

  if (isTextTarget) {
    const checkPermanentDoc = isPermanentMarkdownDoc(r);
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    lines.forEach((lineText, idx) => {
      if (lineText.includes(EM_DASH) || lineText.includes(EM_DASH_ENTITY)) {
        addViolation(
          'Gate 1',
          'Zero Em-Dashes',
          r,
          'Line contains an em-dash character or HTML em-dash entity',
          idx + 1,
        );
      }
      if (HARDCODED_HOME_PATH_RE.test(lineText)) {
        addViolation(
          'Gate 1',
          'Zero Hardcoded Home Paths',
          r,
          'Line contains a hardcoded user home directory path',
          idx + 1,
        );
      }
      if (checkPermanentDoc && PERMANENT_DOC_HANDOFF_REF_RE.test(lineText)) {
        addViolation(
          'Gate 1',
          'No Throwaway Handoff References in Permanent Docs',
          r,
          'Permanent doc references a throwaway handoff file or docs/handoffs/ path',
          idx + 1,
        );
      }
    });
  }
}

for (const siblingName of ['arma3-sg2-mod', 'arma3-sg2-portal']) {
  const siblingDir = path.resolve(ROOT_DIR, '..', siblingName);
  if (fs.existsSync(path.join(siblingDir, '.git'))) {
    try {
      const status = execFileSync('git', ['-C', siblingDir, 'status', '--porcelain'], {
        encoding: 'utf8',
      }).trim();
      if (status.length > 0) {
        addViolation(
          'Gate 1',
          'Read-Only Sibling Boundaries',
          `../${siblingName}`,
          `Sibling repo has dirty working tree:\n${status}`,
        );
      }
    } catch (err) {
      addViolation(
        'Gate 1',
        'Read-Only Sibling Boundaries',
        `../${siblingName}`,
        `Failed checking git status: ${err instanceof Error ? err.message : String(err)}`,
      );
    }
  }
}

// ============================================================================
// Gate 2: Glossary, ADRs, Voice & Art Bibles, Backlog & Handoff Sync
// ============================================================================
const contextPath = path.join(ROOT_DIR, 'CONTEXT.md');
const contextContent = fs.existsSync(contextPath) ? fs.readFileSync(contextPath, 'utf8') : '';
const contextTermMatches = [...contextContent.matchAll(/^\*\*([^*]+)\*\*:/gm)].map((m) =>
  m[1].trim(),
);
if (contextTermMatches.length < 35) {
  addViolation(
    'Gate 2',
    'Canonical Glossary Completeness',
    'CONTEXT.md',
    `Expected at least 35 canonical term headings (**Term**:), found ${contextTermMatches.length}`,
  );
}

const adrDir = path.join(ROOT_DIR, 'docs/adr');
const adrFiles = fs.existsSync(adrDir)
  ? fs
      .readdirSync(adrDir)
      .filter((f) => f.endsWith('.md'))
      .sort()
  : [];

for (const prefix of [
  '0001-',
  '0002-',
  '0003-',
  '0004-',
  '0005-',
  '0006-',
  '0007-',
  '0008-',
  '0009-',
  '0010-',
]) {
  if (!adrFiles.some((f) => f.startsWith(prefix))) {
    addViolation(
      'Gate 2',
      'Required ADRs',
      'docs/adr/',
      `Missing ADR file starting with "${prefix}"`,
    );
  }
}

const readmePath = path.join(ROOT_DIR, 'README.md');
if (!fs.existsSync(readmePath)) {
  addViolation('Gate 2', 'README ADR Index', 'README.md', 'Missing README.md at repository root');
} else {
  const readmeContent = fs.readFileSync(readmePath, 'utf8');
  for (const adr of adrFiles) {
    if (!readmeContent.includes(adr)) {
      addViolation(
        'Gate 2',
        'README ADR Index',
        'README.md',
        `ADR file "${adr}" is not listed in README.md`,
      );
    }
  }
}

for (const reqDoc of [
  'docs/VOICE-BIBLE.md',
  'docs/ART-BIBLE.md',
  'docs/MUSIC-BIBLE.md',
  'docs/BACKLOG.md',
]) {
  if (!fs.existsSync(path.join(ROOT_DIR, reqDoc))) {
    addViolation('Gate 2', 'Required Story Governance Docs', reqDoc, `Missing required file ${reqDoc}`);
  }
}

const voiceBiblePath = path.join(ROOT_DIR, 'docs/VOICE-BIBLE.md');
const voiceBibleContent = fs.existsSync(voiceBiblePath)
  ? fs.readFileSync(voiceBiblePath, 'utf8')
  : '';

const artBiblePath = path.join(ROOT_DIR, 'docs/ART-BIBLE.md');
const artBibleContent = fs.existsSync(artBiblePath)
  ? fs.readFileSync(artBiblePath, 'utf8')
  : '';

const musicBiblePath = path.join(ROOT_DIR, 'docs/MUSIC-BIBLE.md');
const musicBibleContent = fs.existsSync(musicBiblePath)
  ? fs.readFileSync(musicBiblePath, 'utf8')
  : '';

const FORBIDDEN_ART_LIKENESS_PATTERNS = [
  ...FORBIDDEN_VOICE_ACTOR_PATTERNS,
  /\bsounds\s+like\b/i,
  /\bimpersonate\b/i,
];

const VOICE_MIMICRY_PATTERNS = [
  /\bsounds\s+like\b/i,
  /\bimpersonate\b/i,
  /\bin\s+the\s+style\s+of\b/i,
  /\bvoice\s+of\b/i,
];
const VOICE_BIBLE_PROMPT_LINE_RE =
  /^\|\s*`vp_|^>\s*`?Affect:|^\s*-\s*\*\*`(?:actorPrompt|persona|defaultTone)`:\*\*/i;

if (voiceBibleContent) {
  voiceBibleContent.split('\n').forEach((lineText, idx) => {
    for (const pattern of FORBIDDEN_VOICE_ACTOR_PATTERNS) {
      const match = lineText.match(pattern);
      if (match) {
        addViolation(
          'Gate 2',
          'Voice Bible Zero-Likeness',
          'docs/VOICE-BIBLE.md',
          `Forbidden real-world actor name "${match[0]}" found in docs/VOICE-BIBLE.md`,
          idx + 1,
        );
      }
    }
    if (VOICE_BIBLE_PROMPT_LINE_RE.test(lineText)) {
      for (const pattern of VOICE_MIMICRY_PATTERNS) {
        const match = lineText.match(pattern);
        if (match) {
          addViolation(
            'Gate 2',
            'Voice Bible Zero-Mimicry',
            'docs/VOICE-BIBLE.md',
            `Forbidden mimicry phrase "${match[0]}" found in docs/VOICE-BIBLE.md prompt spec`,
            idx + 1,
          );
        }
      }
    }
  });
}

const episodesDir = path.join(ROOT_DIR, 'src/episodes');
if (fs.existsSync(episodesDir) && fs.statSync(episodesDir).isDirectory()) {
  const episodeTsFiles = walkFiles(episodesDir)
    .filter((filePath) => filePath.endsWith('.ts'))
    .sort();
  for (const epPath of episodeTsFiles) {
    const relEpPath = rel(epPath);
    const rawEp = fs.readFileSync(epPath, 'utf8');
    rawEp.split('\n').forEach((lineText, idx) => {
      for (const pattern of FORBIDDEN_VOICE_HYGIENE_PATTERNS) {
        const match = lineText.match(pattern);
        if (match) {
          addViolation(
            'Gate 2',
            'Episode Source Zero-Likeness & Zero-Mimicry',
            relEpPath,
            `Forbidden likeness, mimicry phrase, or em-dash "${match[0]}" found in ${relEpPath}`,
            idx + 1,
          );
        }
      }
    });
  }
}

if (artBibleContent) {
  artBibleContent.split('\n').forEach((lineText, idx) => {
    for (const pattern of FORBIDDEN_ART_LIKENESS_PATTERNS) {
      const match = lineText.match(pattern);
      if (match) {
        addViolation(
          'Gate 2',
          'Art Bible Zero-Likeness',
          'docs/ART-BIBLE.md',
          `Forbidden likeness or impersonation phrase "${match[0]}" found in docs/ART-BIBLE.md`,
          idx + 1,
        );
      }
    }
  });
}

if (musicBibleContent) {
  musicBibleContent.split('\n').forEach((lineText, idx) => {
    for (const pattern of FORBIDDEN_MUSIC_HYGIENE_PATTERNS) {
      const match = lineText.match(pattern);
      if (match) {
        addViolation(
          'Gate 2',
          'Music Bible Zero-Composer & Zero-Mimicry',
          'docs/MUSIC-BIBLE.md',
          `Forbidden composer, franchise title, or mimicry phrase "${match[0]}" found in docs/MUSIC-BIBLE.md`,
          idx + 1,
        );
      }
    }
  });
}

const docsMusicDir = path.join(ROOT_DIR, 'docs/music');
if (fs.existsSync(docsMusicDir) && fs.statSync(docsMusicDir).isDirectory()) {
  const musicJsonFiles = walkFiles(docsMusicDir)
    .filter((filePath) => filePath.endsWith('.json'))
    .sort();
  for (const jsonPath of musicJsonFiles) {
    const relJsonPath = rel(jsonPath);
    const rawJson = fs.readFileSync(jsonPath, 'utf8');
    rawJson.split('\n').forEach((lineText, idx) => {
      for (const pattern of FORBIDDEN_MUSIC_HYGIENE_PATTERNS) {
        const match = lineText.match(pattern);
        if (match) {
          addViolation(
            'Gate 2',
            'Music Plan Zero-Composer & Zero-Mimicry',
            relJsonPath,
            `Forbidden composer, franchise title, or mimicry phrase "${match[0]}" found in ${relJsonPath}`,
            idx + 1,
          );
        }
      }
    });
  }
}

const docsVideoDir = path.join(ROOT_DIR, 'docs/video');
if (fs.existsSync(docsVideoDir) && fs.statSync(docsVideoDir).isDirectory()) {
  const videoJsonFiles = walkFiles(docsVideoDir)
    .filter((filePath) => filePath.endsWith('.json'))
    .sort();
  for (const jsonPath of videoJsonFiles) {
    const relJsonPath = rel(jsonPath);
    const rawJson = fs.readFileSync(jsonPath, 'utf8');
    rawJson.split('\n').forEach((lineText, idx) => {
      for (const pattern of FORBIDDEN_ART_LIKENESS_PATTERNS) {
        const match = lineText.match(pattern);
        if (match) {
          addViolation(
            'Gate 2',
            'Video Plan Zero-Likeness',
            relJsonPath,
            `Forbidden likeness or impersonation phrase "${match[0]}" found in ${relJsonPath}`,
            idx + 1,
          );
        }
      }
      for (const pattern of FORBIDDEN_MUSIC_HYGIENE_PATTERNS) {
        const match = lineText.match(pattern);
        if (match) {
          addViolation(
            'Gate 2',
            'Video Plan Zero-Composer & Zero-Mimicry',
            relJsonPath,
            `Forbidden composer, franchise title, or mimicry phrase "${match[0]}" found in ${relJsonPath}`,
            idx + 1,
          );
        }
      }
    });
  }
}

const docsVoiceDir = path.join(ROOT_DIR, 'docs/voice');
if (fs.existsSync(docsVoiceDir) && fs.statSync(docsVoiceDir).isDirectory()) {
  const voiceJsonFiles = walkFiles(docsVoiceDir)
    .filter((filePath) => filePath.endsWith('.json'))
    .sort();
  for (const jsonPath of voiceJsonFiles) {
    const relJsonPath = rel(jsonPath);
    const rawJson = fs.readFileSync(jsonPath, 'utf8');
    rawJson.split('\n').forEach((lineText, idx) => {
      for (const pattern of FORBIDDEN_VOICE_HYGIENE_PATTERNS) {
        const match = lineText.match(pattern);
        if (match) {
          addViolation(
            'Gate 2',
            'Voice Plan Zero-Likeness & Zero-Mimicry',
            relJsonPath,
            `Forbidden likeness, mimicry phrase, or em-dash "${match[0]}" found in ${relJsonPath}`,
            idx + 1,
          );
        }
      }
    });
  }
}

// ============================================================================
// Gate 3: Dialogue Graph, Manifest Parity, Lanes, Specialists & Fallbacks
// ============================================================================
const ep00DistRel = 'dist/episodes/ep00-manifest.json';
const ep00DistPath = path.join(ROOT_DIR, ep00DistRel);
let ep00Manifest = null;

if (!fs.existsSync(ep00DistPath)) {
  addViolation(
    'Gate 3',
    'Compiled Episode Manifest Existence',
    ep00DistRel,
    'Missing dist/episodes/ep00-manifest.json; run "npm run build"',
  );
} else {
  const diskRaw = fs.readFileSync(ep00DistPath, 'utf8');
  const freshCompiled = compileEpisodeManifest(ep00PrologueManifest);
  const expectedRaw = `${JSON.stringify(freshCompiled, null, 2)}\n`;

  if (diskRaw !== expectedRaw) {
    addViolation(
      'Gate 3',
      'Manifest Freshness Parity',
      ep00DistRel,
      'dist/episodes/ep00-manifest.json does not match a fresh compile of src/episodes/ep00-prologue.ts; run "npm run build"',
    );
  }

  try {
    ep00Manifest = JSON.parse(diskRaw);
  } catch (err) {
    addViolation(
      'Gate 3',
      'Manifest JSON Parsing',
      ep00DistRel,
      `Invalid JSON: ${err instanceof Error ? err.message : String(err)}`,
    );
  }
}

if (ep00Manifest) {
  const schemaErrors = validateEpisodeManifest(ep00Manifest);
  for (const err of schemaErrors) {
    addViolation('Gate 3', 'Manifest Schema Validation', ep00DistRel, err);
  }

  // Verify Gate 2 Voice Profile & Culture Voice Guide parity against docs/VOICE-BIBLE.md
  for (const [vpId, vp] of Object.entries(ep00Manifest.voiceProfiles ?? {})) {
    if (!voiceBibleContent.includes(`\`${vpId}\``)) {
      addViolation(
        'Gate 2',
        'Voice Bible Profile Parity',
        'docs/VOICE-BIBLE.md',
        `Voice Profile "${vpId}" from ${ep00DistRel} is not documented in docs/VOICE-BIBLE.md`,
      );
    }
    if (vp.cultureVoiceId && !voiceBibleContent.includes(`\`${vp.cultureVoiceId}\``)) {
      addViolation(
        'Gate 2',
        'Voice Bible Culture Guide Parity',
        'docs/VOICE-BIBLE.md',
        `Culture Voice Guide "${vp.cultureVoiceId}" referenced by "${vpId}" is not documented in docs/VOICE-BIBLE.md`,
      );
    }
  }

  // Verify 3-lane coverage, specialist coverage (sterling, hale, boone), fallbacks, portrait parity, and TTS hashes
  const nodes = Object.values(ep00Manifest.dialogueGraph?.nodes ?? {});
  const referencedPortraits = new Set();
  for (const node of nodes) {
    if (node.portraitId) {
      referencedPortraits.add(node.portraitId);
    }
  }
  for (const [assetKey, entry] of Object.entries(ep00Manifest.assetLock ?? {})) {
    if (entry?.kind === 'portrait') {
      referencedPortraits.add(assetKey);
    }
  }
  for (const portraitId of [...referencedPortraits].sort()) {
    if (!artBibleContent.includes(`\`${portraitId}\``)) {
      addViolation(
        'Gate 2',
        'Art Bible Portrait Parity',
        'docs/ART-BIBLE.md',
        `Portrait "${portraitId}" from ${ep00DistRel} is not documented in docs/ART-BIBLE.md`,
      );
    }
  }

  const referencedBackdrops = new Set();
  for (const [assetKey, entry] of Object.entries(ep00Manifest.assetLock ?? {})) {
    if (entry?.kind === 'backdrop') {
      referencedBackdrops.add(assetKey);
    }
  }
  for (const node of nodes) {
    if (node.backdropId) {
      referencedBackdrops.add(node.backdropId);
    }
    for (const line of node.lines ?? []) {
      if (line.backdropId) {
        referencedBackdrops.add(line.backdropId);
      }
    }
  }
  for (const backdropId of [...referencedBackdrops].sort()) {
    if (!artBibleContent.includes(`\`${backdropId}\``)) {
      addViolation(
        'Gate 2',
        'Art Bible Backdrop Parity',
        'docs/ART-BIBLE.md',
        `Backdrop "${backdropId}" from ${ep00DistRel} is not documented in docs/ART-BIBLE.md`,
      );
    }
  }

  const referencedMusicTracks = new Set();
  for (const [assetKey, entry] of Object.entries(ep00Manifest.assetLock ?? {})) {
    if (entry?.kind === 'music_track') {
      referencedMusicTracks.add(assetKey);
    }
  }
  for (const trackId of [...referencedMusicTracks].sort()) {
    if (!musicBibleContent.includes(`\`${trackId}\``)) {
      addViolation(
        'Gate 2',
        'Music Bible Asset Parity',
        'docs/MUSIC-BIBLE.md',
        `Music track "${trackId}" from ${ep00DistRel} is not documented in docs/MUSIC-BIBLE.md`,
      );
    }
  }

  const referencedVideoClips = new Set();
  for (const [assetKey, entry] of Object.entries(ep00Manifest.assetLock ?? {})) {
    if (entry?.kind === 'video_clip') {
      referencedVideoClips.add(assetKey);
    }
  }
  for (const videoId of [...referencedVideoClips].sort()) {
    if (!artBibleContent.includes(`\`${videoId}\``)) {
      addViolation(
        'Gate 2',
        'Art Bible Video Clip Parity',
        'docs/ART-BIBLE.md',
        `Video clip "${videoId}" from ${ep00DistRel} is not documented in docs/ART-BIBLE.md`,
      );
    }
  }

  const playerLaneNodes = nodes.filter((n) => n.kind === 'player_lanes');
  if (playerLaneNodes.length === 0) {
    addViolation(
      'Gate 3',
      'Three-Lane Player Agency',
      ep00DistRel,
      'Expected at least one node with kind "player_lanes"',
    );
  }
  for (const laneNode of playerLaneNodes) {
    const laneChoices = laneNode.choices ?? [];
    if (laneChoices.length >= 2) {
      const distinctTargets = new Set(laneChoices.map((c) => c.nextNodeId));
      const distinctFlagMutations = new Set(
        laneChoices.map((c) => {
          const flags = c.setFlags ?? {};
          const sortedEntries = Object.entries(flags).sort(([a], [b]) => a.localeCompare(b));
          return JSON.stringify(Object.fromEntries(sortedEntries));
        }),
      );
      if (distinctTargets.size < 2 && distinctFlagMutations.size < 2) {
        addViolation(
          'Gate 3',
          'Player Lanes Voiced Reactivity',
          ep00DistRel,
          `Node "${laneNode.id}" (player_lanes) choices silently converge onto identical nextNodeId "${laneChoices[0].nextNodeId}" with identical/empty setFlags (require at least 2 distinct nextNodeId targets or 2 distinct setFlags mutations per ADR-0011)`,
        );
      }
    }
  }

  const observedSpecialists = new Set();
  for (const node of nodes) {
    for (const choice of node.choices ?? []) {
      if (choice.specialist) {
        observedSpecialists.add(choice.specialist);
      }
    }
    for (const line of node.lines ?? []) {
      const expectedKey = computeTtsCacheKey(
        line.voiceProfile,
        line.text,
        line.toneInstruction,
        line.audioEffect,
      );
      if (line.ttsCacheKey !== expectedKey) {
        addViolation(
          'Gate 3',
          'SHA-256 TTS Cache Key Integrity',
          ep00DistRel,
          `Line "${line.id}" has stale ttsCacheKey "${line.ttsCacheKey}"`,
        );
      }
    }
  }

  if (ep00Manifest.commitTrigger === 'prologue_cold_open') {
    const inquiryHubNodes = nodes.filter((n) => n.kind === 'inquiry_hub');
    if (inquiryHubNodes.length === 0) {
      addViolation(
        'Gate 3',
        'Optional RPG Lore Exploration',
        ep00DistRel,
        'Expected at least one node with kind "inquiry_hub" for prologue_cold_open',
      );
    }
  } else {
    const bottleneckNodes = nodes.filter((n) => n.kind === 'specialist_bottleneck');
    if (bottleneckNodes.length === 0) {
      addViolation(
        'Gate 3',
        'Specialist Bottlenecks & Fallbacks',
        ep00DistRel,
        'Expected at least one node with kind "specialist_bottleneck"',
      );
    }

    for (const requiredSpecialist of ['sterling', 'hale', 'boone']) {
      if (!observedSpecialists.has(requiredSpecialist)) {
        addViolation(
          'Gate 3',
          'Specialist Interjection Balance',
          ep00DistRel,
          `Missing Specialist Interjection choice for "${requiredSpecialist}"`,
        );
      }
    }
  }
}

// ============================================================================
// Gate 4: Zero Orphan Flags, Spatial Contract & Storyboard Mermaid Diagram
// ============================================================================
const seasonBiblePath = path.join(ROOT_DIR, 'docs/SEASON-1-BIBLE.md');
const seasonBibleContent = fs.existsSync(seasonBiblePath)
  ? fs.readFileSync(seasonBiblePath, 'utf8')
  : '';
const ep00DocPath = path.join(ROOT_DIR, 'docs/episodes/ep00-prologue.md');
const ep00DocContent = fs.existsSync(ep00DocPath) ? fs.readFileSync(ep00DocPath, 'utf8') : '';

if (ep00Manifest) {
  for (const [flagId, flagSpec] of Object.entries(ep00Manifest.worldStateFlags ?? {})) {
    if (!flagSpec.downstreamPayoff || flagSpec.downstreamPayoff.trim().length === 0) {
      addViolation(
        'Gate 4',
        'Zero Orphan Flags',
        ep00DistRel,
        `Flag "${flagId}" is missing a downstreamPayoff`,
      );
    }
    const seasonRowRe = new RegExp(`\\|\\s*\`${flagId}\`\\s*\\|[^\\n]+\\|[^\\n]+\\|[^\\n]+\\|`);
    if (!seasonRowRe.test(seasonBibleContent)) {
      addViolation(
        'Gate 4',
        'Season Consequence Matrix Parity',
        'docs/SEASON-1-BIBLE.md',
        `Flag "${flagId}" is missing from Season 1 Consequence Matrix table in docs/SEASON-1-BIBLE.md`,
      );
    }
    const epDocRowRe = new RegExp(`\\|\\s*\`${flagId}\`\\s*\\|[^\\n]+\\|[^\\n]+\\|[^\\n]+\\|`);
    if (!epDocRowRe.test(ep00DocContent)) {
      addViolation(
        'Gate 4',
        'Episode Payoff Table Parity',
        'docs/episodes/ep00-prologue.md',
        `Flag "${flagId}" is missing from Episode 0 World State Flag Payoff Table in docs/episodes/ep00-prologue.md`,
      );
    }
  }

  const requiredUnits = [
    'sg2_mercer',
    'sg2_sterling',
    'sg2_hale',
    'sg2_boone',
    'npc_hammond',
    'npc_fraiser',
  ];
  const requiredZones = [
    'zone_sgc_elevator',
    'zone_sgc_armory',
    'zone_sgc_controlroom',
    'zone_sgc_malpbay',
    'zone_sgc_infirmary',
    'zone_sgc_briefing',
  ];
  const requiredTriggers = ['trig_ep00_observation_finale'];

  const manifestUnits = new Set(ep00Manifest.spatialEntities?.units ?? []);
  const manifestZones = new Set(ep00Manifest.spatialEntities?.zones ?? []);
  const manifestTriggers = new Set(ep00Manifest.spatialEntities?.triggers ?? []);

  for (const id of requiredUnits) {
    if (!manifestUnits.has(id)) {
      addViolation('Gate 4', 'Thin Spatial Map Units', ep00DistRel, `Missing unit "${id}"`);
    }
    if (!ep00DocContent.includes(`\`${id}\``)) {
      addViolation(
        'Gate 4',
        'Storyboard Spatial ID Parity',
        'docs/episodes/ep00-prologue.md',
        `Unit "${id}" missing from docs/episodes/ep00-prologue.md`,
      );
    }
  }

  for (const id of requiredZones) {
    if (!manifestZones.has(id)) {
      addViolation('Gate 4', 'Thin Spatial Map Zones', ep00DistRel, `Missing zone "${id}"`);
    }
    if (!ep00DocContent.includes(`\`${id}\``)) {
      addViolation(
        'Gate 4',
        'Storyboard Spatial ID Parity',
        'docs/episodes/ep00-prologue.md',
        `Zone "${id}" missing from docs/episodes/ep00-prologue.md`,
      );
    }
  }

  for (const id of requiredTriggers) {
    if (!manifestTriggers.has(id)) {
      addViolation('Gate 4', 'Thin Spatial Map Triggers', ep00DistRel, `Missing trigger "${id}"`);
    }
    if (!ep00DocContent.includes(`\`${id}\``)) {
      addViolation(
        'Gate 4',
        'Storyboard Spatial ID Parity',
        'docs/episodes/ep00-prologue.md',
        `Trigger "${id}" missing from docs/episodes/ep00-prologue.md`,
      );
    }
  }
}

if (!ep00DocContent.includes('```mermaid') || !ep00DocContent.includes('flowchart TD')) {
  addViolation(
    'Gate 4',
    'Storyboard Mermaid Diagram',
    'docs/episodes/ep00-prologue.md',
    'docs/episodes/ep00-prologue.md must contain a Mermaid flowchart TD diagram',
  );
}

if (violations.length > 0) {
  console.error(`\n[audit:gates] FAILED with ${violations.length} violation(s):\n`);
  for (const v of violations) {
    const loc = v.line ? `${v.file}:${v.line}` : v.file;
    console.error(`  - [${v.gate} | ${v.rule}] ${loc} -> ${v.detail}`);
  }
  process.exit(1);
}

console.log('[audit:gates] PASS: All Gates (1-4) passed.');
