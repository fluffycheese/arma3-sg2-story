/**
 * Gate 4: Zero Orphan Flags, Spatial Contract & Storyboard Mermaid Diagram.
 */

import fs from 'node:fs';
import path from 'node:path';
import { loadConsequenceRegistry } from '../../src/assets/consequence-registry.ts';

export const GATE_NUMBER = 4;
export const GATE_NAME = 'Gate 4';

const REQUIRED_EP00_UNITS = [
  'sg2_mercer',
  'sg2_sterling',
  'sg2_hale',
  'sg2_boone',
  'npc_hammond',
  'npc_fraiser',
];

const REQUIRED_EP00_ZONES = [
  'zone_sgc_elevator',
  'zone_sgc_armory',
  'zone_sgc_controlroom',
  'zone_sgc_malpbay',
  'zone_sgc_infirmary',
  'zone_sgc_briefing',
];

const REQUIRED_EP00_TRIGGERS = ['trig_ep00_observation_finale'];

export function runGate4(ctx) {
  const { rootDir, addViolation, readText, loadCompiledManifest } = ctx;
  const ep00DistRel = 'dist/episodes/ep00-manifest.json';
  const ep00DocRel = 'docs/episodes/ep00-prologue.md';

  const seasonDirExists = fs.existsSync(path.join(rootDir, 'docs/season-1'));
  if (seasonDirExists && !fs.existsSync(path.join(rootDir, 'docs/season-1/README.md'))) {
    addViolation(
      GATE_NAME,
      'Season Consequence Schema Docs',
      'docs/season-1/README.md',
      'Missing schema documentation docs/season-1/README.md',
    );
  }

  let consequenceRegistry = null;
  try {
    consequenceRegistry = loadConsequenceRegistry(rootDir);
  } catch (err) {
    addViolation(
      GATE_NAME,
      'Season Consequence Matrix Schema',
      'docs/season-1/consequences.yaml',
      err instanceof Error ? err.message : String(err),
    );
  }

  const ep00DocContent = readText(ep00DocRel);
  const ep00Manifest = loadCompiledManifest(ep00DistRel);

  if (ep00Manifest) {
    for (const [flagId, flagSpec] of Object.entries(ep00Manifest.worldStateFlags ?? {})) {
      if (!flagSpec.downstreamPayoff || flagSpec.downstreamPayoff.trim().length === 0) {
        addViolation(
          GATE_NAME,
          'Zero Orphan Flags',
          ep00DistRel,
          `Flag "${flagId}" is missing a downstreamPayoff`,
        );
      }
      const consequenceEntry = consequenceRegistry?.entriesById.get(flagId);
      if (consequenceRegistry && !consequenceEntry) {
        addViolation(
          GATE_NAME,
          'Season Consequence Matrix Parity',
          'docs/season-1/consequences.yaml',
          `Flag "${flagId}" is missing from Season 1 Consequence Matrix in docs/season-1/consequences.yaml`,
        );
      } else if (consequenceEntry && flagSpec.kind && consequenceEntry.kind !== flagSpec.kind) {
        addViolation(
          GATE_NAME,
          'Season Consequence Matrix Kind Parity',
          'docs/season-1/consequences.yaml',
          `Flag "${flagId}" kind "${flagSpec.kind}" mismatches docs/season-1/consequences.yaml ("${consequenceEntry.kind}")`,
        );
      }
      const epDocRowRe = new RegExp(`\\|\\s*\`${flagId}\`\\s*\\|[^\\n]+\\|[^\\n]+\\|[^\\n]+\\|`);
      if (!epDocRowRe.test(ep00DocContent)) {
        addViolation(
          GATE_NAME,
          'Episode Payoff Table Parity',
          ep00DocRel,
          `Flag "${flagId}" is missing from Episode 0 World State Flag Payoff Table in ${ep00DocRel}`,
        );
      }
    }

    const manifestUnits = new Set(ep00Manifest.spatialEntities?.units ?? []);
    const manifestZones = new Set(ep00Manifest.spatialEntities?.zones ?? []);
    const manifestTriggers = new Set(ep00Manifest.spatialEntities?.triggers ?? []);

    const spatialChecks = [
      {
        ids: REQUIRED_EP00_UNITS,
        manifestSet: manifestUnits,
        rule: 'Thin Spatial Map Units',
        label: 'Unit',
      },
      {
        ids: REQUIRED_EP00_ZONES,
        manifestSet: manifestZones,
        rule: 'Thin Spatial Map Zones',
        label: 'Zone',
      },
      {
        ids: REQUIRED_EP00_TRIGGERS,
        manifestSet: manifestTriggers,
        rule: 'Thin Spatial Map Triggers',
        label: 'Trigger',
      },
    ];

    for (const check of spatialChecks) {
      for (const id of check.ids) {
        if (!check.manifestSet.has(id)) {
          addViolation(
            GATE_NAME,
            check.rule,
            ep00DistRel,
            `Missing ${check.label.toLowerCase()} "${id}"`,
          );
        }
        if (!ep00DocContent.includes(`\`${id}\``)) {
          addViolation(
            GATE_NAME,
            'Storyboard Spatial ID Parity',
            ep00DocRel,
            `${check.label} "${id}" missing from ${ep00DocRel}`,
          );
        }
      }
    }
  }

  if (!ep00DocContent.includes('```mermaid') || !ep00DocContent.includes('flowchart TD')) {
    addViolation(
      GATE_NAME,
      'Storyboard Mermaid Diagram',
      ep00DocRel,
      `${ep00DocRel} must contain a Mermaid flowchart TD diagram`,
    );
  }
}
