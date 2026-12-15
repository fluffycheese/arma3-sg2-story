/**
 * Gate 1: Hygiene, Root Symlinks, Agent Guide Byte Budgets, Strict .yaml,
 * Zero Em-Dashes, Zero Hardcoded Home Paths & Clean Sibling Repos.
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  checkSiblingReposClean,
  deriveRequiredAgentGuides,
  EM_DASH,
  EM_DASH_ENTITY,
  HARDCODED_HOME_PATH_RE,
  isGate1TextTarget,
  isPermanentMarkdownDoc,
  MAX_AGENT_DOC_BYTES,
  PERMANENT_DOC_HANDOFF_REF_RE,
  relPath,
} from './lib.mjs';

export const GATE_NUMBER = 1;
export const GATE_NAME = 'Gate 1';

const REQUIRED_ENV_SECRETS = [
  'CLOUDFLARE_ACCOUNT_ID',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'OPENAI_API_KEY',
  'OPENROUTER_API_KEY',
  'ELEVENLABS_API_KEY',
];

export function runGate1(ctx) {
  const { rootDir, addViolation, getAllRepoFiles, readText } = ctx;

  for (const linkName of ['CLAUDE.md', 'GEMINI.md']) {
    const linkPath = path.join(rootDir, linkName);
    if (!fs.existsSync(linkPath) || !fs.lstatSync(linkPath).isSymbolicLink()) {
      addViolation(
        GATE_NAME,
        'Root Agent Symlinks',
        linkName,
        `${linkName} must be a symlink pointing to AGENTS.md`,
      );
    } else if (fs.readlinkSync(linkPath) !== 'AGENTS.md') {
      addViolation(
        GATE_NAME,
        'Root Agent Symlinks',
        linkName,
        `${linkName} points to "${fs.readlinkSync(linkPath)}" instead of "AGENTS.md"`,
      );
    }
  }

  const agentsContent = readText('AGENTS.md');
  const requiredGuides = deriveRequiredAgentGuides(agentsContent);
  if (requiredGuides.length === 0) {
    addViolation(
      GATE_NAME,
      'Required Agent Guides',
      'AGENTS.md',
      'AGENTS.md must reference canonical docs/agents/*.md guides',
    );
  }

  const agentsDir = path.join(rootDir, 'docs/agents');
  const actualAgentGuides = fs.existsSync(agentsDir)
    ? fs.readdirSync(agentsDir).filter((f) => f.endsWith('.md')).sort()
    : [];

  for (const unexpected of actualAgentGuides) {
    if (requiredGuides.length > 0 && !requiredGuides.includes(unexpected)) {
      addViolation(
        GATE_NAME,
        'Canonical Agent Guides Only',
        `docs/agents/${unexpected}`,
        `Unexpected or obsolete agent guide "${unexpected}" found in docs/agents/`,
      );
    }
  }

  for (const guideName of requiredGuides) {
    const guideRel = `docs/agents/${guideName}`;
    const guidePath = path.join(agentsDir, guideName);
    if (!fs.existsSync(guidePath)) {
      addViolation(
        GATE_NAME,
        'Required Agent Guides',
        guideRel,
        `Missing required agent guide ${guideRel}`,
      );
      continue;
    }
    const content = fs.readFileSync(guidePath, 'utf8');
    const byteSize = Buffer.byteLength(content, 'utf8');
    if (byteSize > MAX_AGENT_DOC_BYTES) {
      addViolation(
        GATE_NAME,
        'Agent Guide Size Budget',
        guideRel,
        `Exceeds ceiling (${byteSize} bytes; max ${MAX_AGENT_DOC_BYTES} bytes)`,
      );
    }
  }

  for (const bannedHandoff of ['HANDOFF.md', 'TEMP-HANDOFF.md']) {
    if (fs.existsSync(path.join(rootDir, bannedHandoff))) {
      addViolation(
        GATE_NAME,
        'Banned Root Handoff Files',
        bannedHandoff,
        `Remove root throwaway handoff file "${bannedHandoff}"`,
      );
    }
  }

  const gitignorePath = path.join(rootDir, '.gitignore');
  if (!fs.existsSync(gitignorePath)) {
    addViolation(
      GATE_NAME,
      'Vault Gitignore Guard',
      '.gitignore',
      'Missing .gitignore at repository root',
    );
  } else {
    const gitignoreLines = fs
      .readFileSync(gitignorePath, 'utf8')
      .split(/\r?\n/)
      .map((line) => line.trim());
    if (!gitignoreLines.some((line) => line === '.sg2-vault' || line === '.sg2-vault/')) {
      addViolation(
        GATE_NAME,
        'Vault Gitignore Guard',
        '.gitignore',
        '.gitignore must ignore ".sg2-vault/" so binary media assets are never committed',
      );
    }
    if (!gitignoreLines.includes('.env')) {
      addViolation(
        GATE_NAME,
        'Vault Gitignore Guard',
        '.gitignore',
        '.gitignore must ignore ".env" so local R2 credentials are never committed',
      );
    }
  }

  const exampleEnvPath = path.join(rootDir, 'example.env');
  if (!fs.existsSync(exampleEnvPath)) {
    addViolation(
      GATE_NAME,
      'R2 Env Template Guard',
      'example.env',
      'Missing example.env at repository root',
    );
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
        GATE_NAME,
        'R2 Env Template Guard',
        'example.env',
        'example.env must define SG2_R2_BUCKET=sg2-media-vault',
      );
    }
    for (const secretKey of REQUIRED_ENV_SECRETS) {
      if (!envEntries.has(secretKey)) {
        addViolation(
          GATE_NAME,
          'R2 Env Template Guard',
          'example.env',
          `example.env must define ${secretKey}=`,
        );
      } else if (envEntries.get(secretKey) !== '') {
        addViolation(
          GATE_NAME,
          'R2 Env Template Guard',
          'example.env',
          `example.env must leave ${secretKey} empty (zero committed secrets)`,
        );
      }
    }
    if (!envEntries.get('OPENAI_IMAGE_MODEL')) {
      addViolation(
        GATE_NAME,
        'OpenAI Image Env Template Guard',
        'example.env',
        'example.env must define a non-empty OPENAI_IMAGE_MODEL',
      );
    }
    for (const musicModelKey of ['OPENROUTER_MUSIC_PILOT_MODEL', 'OPENROUTER_MUSIC_MASTER_MODEL']) {
      if (!envEntries.get(musicModelKey)) {
        addViolation(
          GATE_NAME,
          'OpenRouter Music Env Template Guard',
          'example.env',
          `example.env must define a non-empty ${musicModelKey}`,
        );
      }
    }
    if (!envEntries.get('ELEVENLABS_MUSIC_MODEL')) {
      addViolation(
        GATE_NAME,
        'ElevenLabs Music Env Template Guard',
        'example.env',
        'example.env must define a non-empty ELEVENLABS_MUSIC_MODEL',
      );
    }
    if (!envEntries.get('OPENAI_TTS_MODEL')) {
      addViolation(
        GATE_NAME,
        'OpenAI Voice Env Template Guard',
        'example.env',
        'example.env must define a non-empty OPENAI_TTS_MODEL',
      );
    }
  }

  for (const file of getAllRepoFiles()) {
    const r = relPath(rootDir, file);
    if (r.endsWith('.yml')) {
      addViolation(GATE_NAME, 'Strict .yaml Extension', r, 'Found .yml file; rename to .yaml');
    }

    if (isGate1TextTarget(r)) {
      const checkPermanentDoc = isPermanentMarkdownDoc(r);
      const lines = fs.readFileSync(file, 'utf8').split('\n');
      lines.forEach((lineText, idx) => {
        if (lineText.includes(EM_DASH) || lineText.includes(EM_DASH_ENTITY)) {
          addViolation(
            GATE_NAME,
            'Zero Em-Dashes',
            r,
            'Line contains an em-dash character or HTML em-dash entity',
            idx + 1,
          );
        }
        if (HARDCODED_HOME_PATH_RE.test(lineText)) {
          addViolation(
            GATE_NAME,
            'Zero Hardcoded Home Paths',
            r,
            'Line contains a hardcoded user home directory path',
            idx + 1,
          );
        }
        if (checkPermanentDoc && PERMANENT_DOC_HANDOFF_REF_RE.test(lineText)) {
          addViolation(
            GATE_NAME,
            'No Throwaway Handoff References in Permanent Docs',
            r,
            'Permanent doc references a throwaway handoff file or docs/handoffs/ path',
            idx + 1,
          );
        }
      });
    }
  }

  if (!ctx.skipSiblingCheck) {
    for (const issue of checkSiblingReposClean(rootDir)) {
      addViolation(GATE_NAME, 'Read-Only Sibling Boundaries', issue.file, issue.message);
    }
  }
}
