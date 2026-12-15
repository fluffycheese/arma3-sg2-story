/**
 * Gate 3: Dialogue Graph, Manifest Parity, Lanes, Specialists & Fallbacks.
 */

import fs from 'node:fs';
import path from 'node:path';
import { compileEpisodeManifest } from '../../src/build-manifests.ts';
import { ep00PrologueManifest } from '../../src/episodes/ep00/index.ts';
import { computeTtsCacheKey, validateEpisodeManifest } from '../../src/schema/manifest.ts';

export const GATE_NUMBER = 3;
export const GATE_NAME = 'Gate 3';

export function runGate3(ctx) {
  const { rootDir, addViolation } = ctx;
  const ep00DistRel = 'dist/episodes/ep00-manifest.json';
  const ep00DistPath = path.join(rootDir, ep00DistRel);
  const sourceManifest = ctx.ep00SourceManifest ?? ep00PrologueManifest;

  if (!fs.existsSync(ep00DistPath)) {
    addViolation(
      GATE_NAME,
      'Compiled Episode Manifest Existence',
      ep00DistRel,
      'Missing dist/episodes/ep00-manifest.json; run "npm run build"',
    );
    return;
  }

  const diskRaw = fs.readFileSync(ep00DistPath, 'utf8');
  const freshCompiled = compileEpisodeManifest(sourceManifest);
  const expectedRaw = `${JSON.stringify(freshCompiled, null, 2)}\n`;

  if (diskRaw !== expectedRaw) {
    addViolation(
      GATE_NAME,
      'Manifest Freshness Parity',
      ep00DistRel,
      'dist/episodes/ep00-manifest.json does not match a fresh compile of src/episodes/ep00/index.ts; run "npm run build"',
    );
  }

  let ep00Manifest = null;
  try {
    ep00Manifest = JSON.parse(diskRaw);
  } catch (err) {
    addViolation(
      GATE_NAME,
      'Manifest JSON Parsing',
      ep00DistRel,
      `Invalid JSON: ${err instanceof Error ? err.message : String(err)}`,
    );
    return;
  }

  const schemaErrors = validateEpisodeManifest(ep00Manifest);
  for (const err of schemaErrors) {
    addViolation(GATE_NAME, 'Manifest Schema Validation', ep00DistRel, err);
  }

  const nodes = Object.values(ep00Manifest.dialogueGraph?.nodes ?? {});
  const playerLaneNodes = nodes.filter((n) => n.kind === 'player_lanes');
  if (playerLaneNodes.length === 0) {
    addViolation(
      GATE_NAME,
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
          GATE_NAME,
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
          GATE_NAME,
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
        GATE_NAME,
        'Optional RPG Lore Exploration',
        ep00DistRel,
        'Expected at least one node with kind "inquiry_hub" for prologue_cold_open',
      );
    }
  } else {
    const bottleneckNodes = nodes.filter((n) => n.kind === 'specialist_bottleneck');
    if (bottleneckNodes.length === 0) {
      addViolation(
        GATE_NAME,
        'Specialist Bottlenecks & Fallbacks',
        ep00DistRel,
        'Expected at least one node with kind "specialist_bottleneck"',
      );
    }

    for (const requiredSpecialist of ['sterling', 'hale', 'boone']) {
      if (!observedSpecialists.has(requiredSpecialist)) {
        addViolation(
          GATE_NAME,
          'Specialist Interjection Balance',
          ep00DistRel,
          `Missing Specialist Interjection choice for "${requiredSpecialist}"`,
        );
      }
    }
  }
}
