/**
 * Fast Gate 1 pre-commit subset checker:
 * zero em-dashes, strict .yaml extension, zero hardcoded home paths,
 * clean sibling repos, and zero committed secrets.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  checkSiblingReposClean,
  EM_DASH,
  EM_DASH_ENTITY,
  HARDCODED_HOME_PATH_RE,
  isGate1TextTarget,
} from './gates/lib.mjs';

const SECRET_ENV_KEYS = new Set([
  'CLOUDFLARE_ACCOUNT_ID',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'OPENAI_API_KEY',
  'OPENROUTER_API_KEY',
  'ELEVENLABS_API_KEY',
]);

const HIGH_CONFIDENCE_SECRET_PATTERNS = [
  {
    name: 'Private Key Header',
    regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH |PGP )?PRIVATE KEY-----/,
  },
  {
    name: 'OpenAI API Key Token',
    regex: /\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{32,}\b/,
  },
  {
    name: 'Stripe/Live Secret Token',
    regex: /\bsk_live_[A-Za-z0-9]{16,}\b/,
  },
  {
    name: 'AWS Access Key ID',
    regex: /\bAKIA[0-9A-Z]{16}\b/,
  },
];

function getStagedFiles(rootDir) {
  const out = execFileSync(
    'git',
    ['-C', rootDir, 'diff', '--cached', '--name-only', '--diff-filter=ACMR', '-z'],
    { encoding: 'utf8' },
  );
  return out
    .split('\0')
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

function isPrecommitTextFile(relFile) {
  return (
    isGate1TextTarget(relFile) ||
    relFile.startsWith('.githooks/') ||
    /\.(ts|js|mjs|sh|md|yaml|json|txt)$/.test(relFile)
  );
}

function readTargetContent(rootDir, relFile, readFromIndex) {
  if (readFromIndex) {
    try {
      return execFileSync('git', ['-C', rootDir, 'show', `:${relFile}`], {
        encoding: 'utf8',
      });
    } catch {
      // Fallback to working tree file if index blob is unavailable
    }
  }
  const absPath = path.join(rootDir, relFile);
  return fs.existsSync(absPath) ? fs.readFileSync(absPath, 'utf8') : '';
}

export function runPrecommitChecks(options = {}) {
  const rootDir = options.rootDir ?? process.cwd();
  const readFromIndex = options.files === undefined;
  const files = options.files ?? getStagedFiles(rootDir);
  const violations = [];

  const addViolation = (rule, file, message, line = null) => {
    violations.push({ gate: 'Gate 1 (pre-commit)', rule, file, line, message });
  };

  for (const rawFile of files) {
    const r = rawFile.split(path.sep).join('/');

    if (r.endsWith('.yml')) {
      addViolation('Strict .yaml Extension', r, 'Found .yml file; rename to .yaml');
    }

    if (r === '.env' || r.startsWith('.env.') || r.startsWith('.sg2-vault/')) {
      addViolation(
        'Zero Committed Secrets & Vault Binaries',
        r,
        `Refusing to commit "${r}" (credentials and .sg2-vault/ media belong outside Git)`,
      );
      continue;
    }

    if (!isPrecommitTextFile(r)) {
      continue;
    }

    const content = readTargetContent(rootDir, r, readFromIndex);
    const lines = content.split('\n');
    const isTestFile = r.startsWith('tests/');

    lines.forEach((lineText, idx) => {
      const lineNum = idx + 1;
      if (lineText.includes(EM_DASH) || lineText.includes(EM_DASH_ENTITY)) {
        addViolation(
          'Zero Em-Dashes',
          r,
          'Line contains an em-dash character or HTML em-dash entity',
          lineNum,
        );
      }
      if (HARDCODED_HOME_PATH_RE.test(lineText)) {
        addViolation(
          'Zero Hardcoded Home Paths',
          r,
          'Line contains a hardcoded user home directory path',
          lineNum,
        );
      }

      if (r === 'example.env') {
        const trimmed = lineText.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          const eqIdx = trimmed.indexOf('=');
          if (eqIdx > 0) {
            const key = trimmed.slice(0, eqIdx).trim();
            const val = trimmed.slice(eqIdx + 1).trim();
            if (SECRET_ENV_KEYS.has(key) && val !== '') {
              addViolation(
                'Zero Committed Secrets',
                r,
                `example.env must leave ${key} empty`,
                lineNum,
              );
            }
          }
        }
      } else if (!isTestFile) {
        for (const { name, regex } of HIGH_CONFIDENCE_SECRET_PATTERNS) {
          if (regex.test(lineText)) {
            addViolation(
              'Zero Committed Secrets',
              r,
              `Potential committed secret detected (${name})`,
              lineNum,
            );
          }
        }
      }
    });
  }

  if (!options.skipSiblingCheck) {
    for (const issue of checkSiblingReposClean(rootDir)) {
      addViolation('Read-Only Sibling Boundaries', issue.file, issue.message);
    }
  }

  return {
    passed: violations.length === 0,
    checkedFiles: files.length,
    violations,
  };
}

const isMainEntry =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href;

if (isMainEntry) {
  try {
    const result = runPrecommitChecks();
    if (!result.passed) {
      console.error(`\n[precommit] FAILED with ${result.violations.length} violation(s):\n`);
      for (const v of result.violations) {
        const loc = v.line !== null ? `${v.file}:${v.line}` : v.file;
        console.error(`  - [${v.rule}] ${loc} -> ${v.message}`);
      }
      process.exit(1);
    }
    console.log(`[precommit] PASS (${result.checkedFiles} staged file(s) checked).`);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[precommit] ERROR: ${message}`);
    process.exit(1);
  }
}
