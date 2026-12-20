/**
 * Gate 4: Zero Orphan Flags, Spatial Contract & Storyboard Mermaid Diagram.
 */

import fs from 'node:fs';
import path from 'node:path';
import { loadConsequenceRegistry } from '../../src/assets/consequence-registry.ts';

export const GATE_NUMBER = 4;
export const GATE_NAME = 'Gate 4';

const EPISODE_CONTRACTS = [
  {
    episodeLabel: 'Episode 0',
    distRel: 'dist/episodes/ep00-manifest.json',
    docRel: 'docs/episodes/ep00-prologue.md',
    alwaysCheck: true,
    requiredUnits: [
      'sg2_mercer',
      'sg2_sterling',
      'sg2_hale',
      'sg2_boone',
      'npc_hammond',
      'npc_fraiser',
    ],
    requiredZones: [
      'zone_sgc_elevator',
      'zone_sgc_armory',
      'zone_sgc_controlroom',
      'zone_sgc_malpbay',
      'zone_sgc_infirmary',
      'zone_sgc_briefing',
    ],
    requiredTriggers: ['trig_ep00_observation_finale'],
  },
  {
    episodeLabel: 'Episode 1',
    distRel: 'dist/episodes/ep01-manifest.json',
    docRel: 'docs/episodes/ep01-the-cartouche-quarry.md',
    alwaysCheck: false,
    requiredUnits: [
      'sg2_mercer',
      'sg2_boone',
      'sg2_hale',
      'sg2_sterling',
      'sg2_talia',
      'npc_hammond',
      'npc_kasuf',
      'npc_baken',
      'npc_abydos_greeter',
      'npc_abydos_watcher',
      'npc_nagada_scribe',
      'npc_abydos_hostage',
      'npc_ramguard_leader',
    ],
    requiredZones: [
      'zone_sgc_commissary',
      'zone_sgc_briefing',
      'zone_sgc_armory',
      'zone_sgc_gateroom',
      'zone_abydos_dunes',
      'zone_abydos_minecamp',
      'zone_abydos_nagada',
      'zone_abydos_forward_camp',
      'zone_abydos_quarry',
    ],
    requiredTriggers: [
      'trig_ep01_armory_kit',
      'trig_ep01_gate_outbound',
      'trig_ep01_gate_greeter',
      'trig_ep01_opt1_watcher',
      'trig_ep01_poi1_minecamp',
      'trig_ep01_sandstorm_start',
      'trig_ep01_sandstorm_clear',
      'trig_ep01_poi2_kasuf',
      'trig_ep01_opt2_scribe',
      'trig_ep01_talia_study',
      'trig_ep01_hostage_chase',
      'trig_ep01_opt3_forward_camp',
      'trig_ep01_poi3_main_entrance',
      'trig_ep01_poi3_stealth_fissure',
      'trig_ep01_vault_standoff',
      'trig_ep01_vault_pelkesh',
      'trig_ep01_dhd_sterling_pov',
      'trig_ep01_glider_banter',
      'trig_ep01_gate_return_holdout',
      'trig_ep01_debrief_commit',
    ],
    requiredFlags: [
      'flag_ep1_jaffa_intel',
      'flag_ep1_scholars_saved',
      'flag_ep1_talia_oath',
      'flag_ep1_sterling_cipher',
      'flag_ep1_silent_vault',
      'flag_ep1_garrison_alert',
      'unlock_khnum_pelkesh',
      'alliance_abydos_elders',
    ],
  },
];

function validateEpisodeGate4(ctx, contract, consequenceRegistry) {
  const { addViolation, readText, loadCompiledManifest } = ctx;
  const { episodeLabel, distRel, docRel, requiredUnits, requiredZones, requiredTriggers, requiredFlags } =
    contract;

  const docContent = readText(docRel);
  const manifest = loadCompiledManifest(distRel);

  if (manifest) {
    const flagMap = manifest.worldStateFlags ?? {};
    for (const reqFlagId of requiredFlags ?? []) {
      if (!flagMap[reqFlagId]) {
        addViolation(
          GATE_NAME,
          'Episode Flag Parity',
          distRel,
          `Required ${episodeLabel} flag "${reqFlagId}" is missing from ${distRel}`,
        );
      }
    }

    for (const [flagId, flagSpec] of Object.entries(flagMap)) {
      if (!flagSpec.downstreamPayoff || flagSpec.downstreamPayoff.trim().length === 0) {
        addViolation(
          GATE_NAME,
          'Zero Orphan Flags',
          distRel,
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
      if (!epDocRowRe.test(docContent)) {
        addViolation(
          GATE_NAME,
          'Episode Payoff Table Parity',
          docRel,
          `Flag "${flagId}" is missing from ${episodeLabel} World State Flag Payoff Table in ${docRel}`,
        );
      }
    }

    const manifestUnits = new Set(manifest.spatialEntities?.units ?? []);
    const manifestZones = new Set(manifest.spatialEntities?.zones ?? []);
    const manifestTriggers = new Set(manifest.spatialEntities?.triggers ?? []);

    const spatialChecks = [
      {
        ids: requiredUnits,
        manifestSet: manifestUnits,
        rule: 'Thin Spatial Map Units',
        label: 'Unit',
      },
      {
        ids: requiredZones,
        manifestSet: manifestZones,
        rule: 'Thin Spatial Map Zones',
        label: 'Zone',
      },
      {
        ids: requiredTriggers,
        manifestSet: manifestTriggers,
        rule: 'Thin Spatial Map Triggers',
        label: 'Trigger',
      },
    ];

    for (const check of spatialChecks) {
      if (requiredFlags && check.manifestSet.size !== check.ids.length) {
        addViolation(
          GATE_NAME,
          check.rule,
          distRel,
          `Expected exact ${check.ids.length} ${check.label.toLowerCase()}s, found ${check.manifestSet.size}`,
        );
      }
      for (const id of check.ids) {
        if (!check.manifestSet.has(id)) {
          addViolation(
            GATE_NAME,
            check.rule,
            distRel,
            `Missing ${check.label.toLowerCase()} "${id}"`,
          );
        }
        if (!docContent.includes(`\`${id}\``)) {
          addViolation(
            GATE_NAME,
            'Storyboard Spatial ID Parity',
            docRel,
            `${check.label} "${id}" missing from ${docRel}`,
          );
        }
      }
    }
  }

  if (!docContent.includes('```mermaid') || !docContent.includes('flowchart TD')) {
    addViolation(
      GATE_NAME,
      'Storyboard Mermaid Diagram',
      docRel,
      `${docRel} must contain a Mermaid flowchart TD diagram`,
    );
  }
}

export function runGate4(ctx) {
  const { rootDir, addViolation } = ctx;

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

  for (const contract of EPISODE_CONTRACTS) {
    if (
      contract.alwaysCheck ||
      fs.existsSync(path.join(rootDir, contract.distRel)) ||
      fs.existsSync(path.join(rootDir, contract.docRel))
    ) {
      validateEpisodeGate4(ctx, contract, consequenceRegistry);
    }
  }
}
