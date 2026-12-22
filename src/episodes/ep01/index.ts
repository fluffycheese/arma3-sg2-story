/**
 * Episode 1 Dialogue Graph: "The Cartouche Quarry" (ep01)
 * Authoritative owner-split assembly compiled into dist/episodes/ep01-manifest.json.
 */

import type { EpisodeManifest } from '../../schema/manifest.ts';
import { ep01AssetLock } from './assets.ts';
import { ep01FieldBanter } from './field-banter.ts';
import { scene1SgcDispatchNodes } from './scenes/scene1-sgc-dispatch.ts';
import { scene2GateAndOpt1Nodes } from './scenes/scene2-gate-and-opt1.ts';
import { scene3MinecampNodes } from './scenes/scene3-minecamp.ts';
import { scene4NagadaNodes } from './scenes/scene4-nagada.ts';
import { scene5CanyonAndOpt3Nodes } from './scenes/scene5-canyon-and-opt3.ts';
import { scene6QuarryVaultNodes } from './scenes/scene6-quarry-vault.ts';
import { scene7RetreatAndDebriefNodes } from './scenes/scene7-retreat-and-debrief.ts';
import { ep01VoiceAssetLock, ep01VoiceProfiles } from './voice.ts';

export const ep01CartoucheQuarryManifest: EpisodeManifest = {
  schemaVersion: '1.0.0',
  episodeId: 'ep01',
  title: 'The Cartouche Quarry',
  canonAnchor:
    'Immediately following ep00 (roughly two to three weeks after Stargate SG-1 Season 1 Episode 3, The Enemy Within); Apophis raided Abydos three weeks earlier.',
  destination: 'Abydos (Great Dunes, Nagada & Quarry Mines)',
  protagonistUnitId: 'sg2_mercer',
  modVerificationStatus: 'verified',
  workshopDependencies: {
    seasonCore: [
      'cba_a3',
      'stargate_workshop_core',
      'sgc_identities_female_heads',
      'sgc_identities_female_base',
      'sgc_uniforms_base_and_tactical',
      'sgc_uniforms_tryk_fix',
      'sgc_uniforms_us_equipment_abbott',
      'sgc_uniforms_rds_civilians',
      'sgc_weapons_core',
      'sg2_gameplay_hatg',
      'sg2_movement_em',
      'sg2_movement_emr',
      'sg2_ai_lambs_suppression',
      'sg2_ui_dui_squad_radar',
    ],
    episodeAddon: ['ep01_terrain_abydos_great_dunes', 'ep01_abydos_ruins_props'],
  },
  openingCredits: {
    videoVariant: 'sterling',
    guestStarring: ['Kasuf', "First Prime Bak'en"],
  },
  commitTrigger: 'episode_debrief',

  voiceProfiles: ep01VoiceProfiles,

  spatialEntities: {
    units: [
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
    zones: [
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
    triggers: [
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
  },

  worldStateFlags: {
    flag_ep1_jaffa_intel: {
      id: 'flag_ep1_jaffa_intel',
      kind: 'world_state_flag',
      valueType: 'boolean',
      defaultValue: false,
      stagingNamespace: 'missionNamespace',
      commitTarget: 'profileNamespace',
      description: 'Marks Jaffa patrol routes gathered on Abydos (Optional POI #1 or #3).',
      downstreamPayoff:
        'Marks Jaffa patrol routes on Abydos, reduces Gate pursuit waves in Ep 1, and identifies House Khnum insignias in Ep 9 rebel parleys.',
    },
    flag_ep1_scholars_saved: {
      id: 'flag_ep1_scholars_saved',
      kind: 'world_state_flag',
      valueType: 'boolean',
      defaultValue: false,
      stagingNamespace: 'missionNamespace',
      commitTarget: 'profileNamespace',
      description: 'Saved Abydonian scholar hostages by entering the Quarry through the Hidden Stealth Fissure.',
      downstreamPayoff:
        'Saves Abydonian scholar hostages, preserving literacy allies for Ep 2+ translation checks and strengthening Abydonian backing in Ep 10.',
    },
    flag_ep1_talia_oath: {
      id: 'flag_ep1_talia_oath',
      kind: 'world_state_flag',
      valueType: 'boolean',
      defaultValue: false,
      stagingNamespace: 'missionNamespace',
      commitTarget: 'profileNamespace',
      description: "Talia's oath to rescue Sterling, ratified at Episode Debrief under the Teal'c precedent.",
      downstreamPayoff:
        "Permanently binds Talia into SG-2 Slot 4 via Hammond's Teal'c-precedent authorization, unlocking her cipher **Specialist Interjections** in Ep 2 to Ep 10.",
    },
    flag_ep1_sterling_cipher: {
      id: 'flag_ep1_sterling_cipher',
      kind: 'world_state_flag',
      valueType: 'enum',
      allowedValues: ['patrol_delay', 'route_intel', 'hazard_cipher'],
      defaultValue: 'patrol_delay',
      stagingNamespace: 'missionNamespace',
      commitTarget: 'profileNamespace',
      description: "Sterling's DHD vignette choice before stepping through the Abydos Stargate.",
      downstreamPayoff:
        "3-value enum (`patrol_delay` | `route_intel` | `hazard_cipher`; dropped Waterman pen nib always unlocks Ep 2 unconditionally): `patrol_delay` delays converging Ep 1 Gate pursuit waves and earns Bak'en's Ep 10 composure callback; `route_intel` unlocks Bak'en's staging slip intel in Ep 2; `hazard_cipher` grants early USAF/hieratic survival-code recognition across Ep 2 to Ep 8, preventing Ep 10 ambush traps.",
    },
    flag_ep1_silent_vault: {
      id: 'flag_ep1_silent_vault',
      kind: 'world_state_flag',
      valueType: 'boolean',
      defaultValue: false,
      stagingNamespace: 'missionNamespace',
      commitTarget: 'profileNamespace',
      description: "Hale cleanly decoupled Bak'en's dropped Pel'kesh without triggering a beacon surge.",
      downstreamPayoff:
        "Cleanly decouples Bak'en's `Pel'kesh` without triggering a beacon surge during the 500m Gate retreat and preserves signal telemetry for Ep 9.",
    },
    flag_ep1_garrison_alert: {
      id: 'flag_ep1_garrison_alert',
      kind: 'world_state_flag',
      valueType: 'boolean',
      defaultValue: false,
      stagingNamespace: 'missionNamespace',
      commitTarget: 'profileNamespace',
      description: "Mercer pried the Pel'kesh loose by hand, firing Bak'en's pulse beacon.",
      downstreamPayoff:
        "Triggers Bak'en's beacon during extraction, escalating Jaffa pursuit on Abydos and raising Khnum's dockyard readiness in Ep 2 / Ep 10.",
    },
    unlock_khnum_pelkesh: {
      id: 'unlock_khnum_pelkesh',
      kind: 'sgc_research_unlock',
      valueType: 'boolean',
      defaultValue: false,
      stagingNamespace: 'missionNamespace',
      commitTarget: 'profileNamespace',
      description: "Brought Bak'en's dropped Pel'kesh back to Cheyenne Mountain for SGC analysis.",
      downstreamPayoff:
        'Hale decodes passive House Khnum routing headers after-hours in Ep 5 / Ep 6 (laundered as *"anomalous Naquadah energy surveys"*), then cracks the full command seal at the Ep 10 briefing to transmit one short-range active forged Jaffa relocation order on P9X-777 for a stealthier Finale assault before the device burns out.',
    },
    alliance_abydos_elders: {
      id: 'alliance_abydos_elders',
      kind: 'off_world_alliance',
      valueType: 'boolean',
      defaultValue: false,
      stagingNamespace: 'missionNamespace',
      commitTarget: 'profileNamespace',
      description: "Left Bak'en's dropped Pel'kesh on Abydos with the elders or Watcher Cache.",
      downstreamPayoff:
        "Provides Abydonians prior warning against returning House Khnum forces without breaking canon, slips passive `Pel'kesh`-triggered Cartouche coordinates inside disguised personal dispatches to Talia plus Ra-diaspora laborer kinship tokens in Ep 5 / Ep 6, and secures Abydonian combat support in Ep 10.",
    },
  },

  recapSelector: {
    episodeId: 'ep01',
    title: 'The Cartouche Quarry (Abydos)',
    summary:
      'Episode 1 is the first Season Dossier-mutating deployment for SG-2 and launches directly without a prior recap quiz.',
    questions: [],
  },

  dialogueGraph: {
    entryNodeId: 'ep01_commissary_open',
    nodes: {
      ...scene1SgcDispatchNodes,
      ...scene2GateAndOpt1Nodes,
      ...scene3MinecampNodes,
      ...scene4NagadaNodes,
      ...scene5CanyonAndOpt3Nodes,
      ...scene6QuarryVaultNodes,
      ...scene7RetreatAndDebriefNodes,
    },
  },
  fieldBanter: ep01FieldBanter,
  assetLock: {
    ...ep01AssetLock,
    ...ep01VoiceAssetLock,
  },
};
