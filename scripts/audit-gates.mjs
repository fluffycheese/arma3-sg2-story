/**
 * Deterministic Static Guardrails Audit Runner (Gates 1-4) for arma3-sg2-story.
 * Supports `--gate <1..4>` (repeatable or comma-separated) and `--json`.
 */

import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { runGate1 } from './gates/gate1.mjs';
import { runGate2 } from './gates/gate2.mjs';
import { runGate3 } from './gates/gate3.mjs';
import { runGate4 } from './gates/gate4.mjs';
import { createGateContext } from './gates/lib.mjs';

const GATE_RUNNERS = new Map([
  [1, runGate1],
  [2, runGate2],
  [3, runGate3],
  [4, runGate4],
]);

export function parseAuditGatesCliArgs(argv) {
  const gateNumbers = [];
  let json = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg === '--json') {
      json = true;
    } else if (arg === '--gate' || arg.startsWith('--gate=')) {
      let rawVal;
      if (arg.startsWith('--gate=')) {
        rawVal = arg.slice('--gate='.length);
      } else {
        if (i + 1 >= argv.length || argv[i + 1].startsWith('--')) {
          throw new Error('Missing value for CLI flag "--gate" (expected 1..4)');
        }
        rawVal = argv[i + 1];
        i += 1;
      }

      const tokens = rawVal
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0);
      if (tokens.length === 0) {
        throw new Error(`Invalid --gate value "${rawVal}": expected gate number(s) 1..4`);
      }
      for (const token of tokens) {
        if (!/^[1-4]$/.test(token)) {
          throw new Error(`Invalid gate "${token}": expected 1, 2, 3, or 4`);
        }
        const num = Number(token);
        if (!gateNumbers.includes(num)) {
          gateNumbers.push(num);
        }
      }
    } else {
      throw new Error(`Unknown audit:gates argument "${arg}"`);
    }
  }

  return {
    gates: gateNumbers.length > 0 ? gateNumbers.sort((a, b) => a - b) : [1, 2, 3, 4],
    json,
    help,
  };
}

export function runAuditGates(options = {}) {
  const gates = options.gates && options.gates.length > 0 ? options.gates : [1, 2, 3, 4];
  const ctx = createGateContext(options);

  for (const gateNum of gates) {
    const runner = GATE_RUNNERS.get(gateNum);
    if (!runner) {
      throw new Error(`Invalid gate "${String(gateNum)}": expected 1, 2, 3, or 4`);
    }
    runner(ctx);
  }

  return {
    gates,
    passed: ctx.violations.length === 0,
    violations: ctx.violations,
  };
}

function printHelp() {
  console.log(
    [
      'Usage: node scripts/audit-gates.mjs [options]',
      '',
      'Options:',
      '  --gate <1..4>   Run specific gate(s); repeatable or comma-separated (default: 1,2,3,4)',
      '  --json          Emit violations as a JSON array [{gate, rule, file, line, message}]',
      '  --help, -h      Show this help message',
    ].join('\n'),
  );
}

const isMainEntry =
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href;

if (isMainEntry) {
  try {
    const parsed = parseAuditGatesCliArgs(process.argv.slice(2));
    if (parsed.help) {
      printHelp();
      process.exit(0);
    }

    const result = runAuditGates({ gates: parsed.gates });

    if (parsed.json) {
      console.log(JSON.stringify(result.violations, null, 2));
      if (!result.passed) {
        process.exit(1);
      }
    } else if (!result.passed) {
      console.error(`\n[audit:gates] FAILED with ${result.violations.length} violation(s):\n`);
      for (const v of result.violations) {
        const loc = v.line !== null ? `${v.file}:${v.line}` : v.file;
        console.error(`  - [${v.gate} | ${v.rule}] ${loc} -> ${v.message}`);
      }
      process.exit(1);
    } else {
      const label =
        result.gates.length === 4 ? 'All Gates (1-4)' : `Gate(s) (${result.gates.join(', ')})`;
      console.log(`[audit:gates] PASS: ${label} passed.`);
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[audit:gates] ERROR: ${message}`);
    process.exit(1);
  }
}
