/**
 * Gate 3: Dialogue Graph, Manifest Parity, Lanes, Specialists & Fallbacks.
 */

import fs from 'node:fs';
import path from 'node:path';
import { compileEpisodeManifest } from '../../src/build-manifests.ts';
import { ep00PrologueManifest } from '../../src/episodes/ep00/index.ts';
import { ep01CartoucheQuarryManifest } from '../../src/episodes/ep01/index.ts';
import { computeTtsCacheKey, validateEpisodeManifest } from '../../src/schema/manifest.ts';

export const GATE_NUMBER = 3;
export const GATE_NAME = 'Gate 3';

function validateEpisodeGate3(ctx, { distRel, sourceRel, sourceManifest }) {
  const { rootDir, addViolation } = ctx;
  const distPath = path.join(rootDir, distRel);

  if (!fs.existsSync(distPath)) {
    addViolation(
      GATE_NAME,
      'Compiled Episode Manifest Existence',
      distRel,
      `Missing ${distRel}; run "npm run build"`,
    );
    return;
  }

  const diskRaw = fs.readFileSync(distPath, 'utf8');
  const freshCompiled = compileEpisodeManifest(sourceManifest);
  const expectedRaw = `${JSON.stringify(freshCompiled, null, 2)}\n`;

  if (diskRaw !== expectedRaw) {
    addViolation(
      GATE_NAME,
      'Manifest Freshness Parity',
      distRel,
      `${distRel} does not match a fresh compile of ${sourceRel}; run "npm run build"`,
    );
  }

  let manifest = null;
  try {
    manifest = JSON.parse(diskRaw);
  } catch (err) {
    addViolation(
      GATE_NAME,
      'Manifest JSON Parsing',
      distRel,
      `Invalid JSON: ${err instanceof Error ? err.message : String(err)}`,
    );
    return;
  }

  const schemaErrors = validateEpisodeManifest(manifest);
  for (const err of schemaErrors) {
    addViolation(GATE_NAME, 'Manifest Schema Validation', distRel, err);
  }

  const nodes = Object.values(manifest.dialogueGraph?.nodes ?? {});
  const playerLaneNodes = nodes.filter((n) => n.kind === 'player_lanes');
  if (playerLaneNodes.length === 0) {
    addViolation(
      GATE_NAME,
      'Three-Lane Player Agency',
      distRel,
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
          GATE_NAME,
          'Player Lanes Voiced Reactivity',
          distRel,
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
          GATE_NAME,
          'SHA-256 TTS Cache Key Integrity',
          distRel,
          `Line "${line.id}" has stale ttsCacheKey "${line.ttsCacheKey}"`,
        );
      }
    }
  }

  for (const banter of manifest.fieldBanter ?? []) {
    for (const line of banter.lines ?? []) {
      const expectedKey = computeTtsCacheKey(
        line.voiceProfile,
        line.text,
        line.toneInstruction,
        line.audioEffect,
      );
      if (line.ttsCacheKey !== expectedKey) {
        addViolation(
          GATE_NAME,
          'SHA-256 TTS Cache Key Integrity',
          distRel,
          `Field banter line "${line.id}" has stale ttsCacheKey "${line.ttsCacheKey}"`,
        );
      }
    }
  }

  if (manifest.commitTrigger === 'prologue_cold_open') {
    const inquiryHubNodes = nodes.filter((n) => n.kind === 'inquiry_hub');
    if (inquiryHubNodes.length === 0) {
      addViolation(
        GATE_NAME,
        'Optional RPG Lore Exploration',
        distRel,
        'Expected at least one node with kind "inquiry_hub" for prologue_cold_open',
      );
    }
  } else {
    const bottleneckNodes = nodes.filter((n) => n.kind === 'specialist_bottleneck');
    if (bottleneckNodes.length === 0) {
      addViolation(
        GATE_NAME,
        'Specialist Bottlenecks & Fallbacks',
        distRel,
        'Expected at least one node with kind "specialist_bottleneck"',
      );
    }

    for (const requiredSpecialist of ['sterling', 'hale', 'boone']) {
      if (!observedSpecialists.has(requiredSpecialist)) {
        addViolation(
          GATE_NAME,
          'Specialist Interjection Balance',
          distRel,
          `Missing Specialist Interjection choice for "${requiredSpecialist}"`,
        );
      }
    }
  }
}

export function runGate3(ctx) {
  const { rootDir } = ctx;
  const targets = [
    {
      distRel: 'dist/episodes/ep00-manifest.json',
      sourceRel: 'src/episodes/ep00/index.ts',
      sourceManifest: ctx.ep00SourceManifest ?? ep00PrologueManifest,
    },
  ];

  const ep01DistRel = 'dist/episodes/ep01-manifest.json';
  const ep01SourceRel = 'src/episodes/ep01/index.ts';
  if (
    ctx.ep01SourceManifest !== undefined ||
    fs.existsSync(path.join(rootDir, ep01SourceRel)) ||
    fs.existsSync(path.join(rootDir, ep01DistRel))
  ) {
    targets.push({
      distRel: ep01DistRel,
      sourceRel: ep01SourceRel,
      sourceManifest: ctx.ep01SourceManifest ?? ep01CartoucheQuarryManifest,
    });
  }

  for (const target of targets) {
    validateEpisodeGate3(ctx, target);
  }
}
