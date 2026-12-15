/**
 * Episode 0 Teaser Prologue Dialogue Graph: "Prologue: The Second Chance" (ep00)
 * Authoritative owner-split assembly compiled into dist/episodes/ep00-manifest.json.
 */

import type { EpisodeManifest } from '../../schema/manifest.ts';
import { ep00AssetLock } from './assets.ts';
import { scene0ElevatorNodes } from './scenes/scene0-elevator.ts';
import { scene1aArmoryNodes } from './scenes/scene1a-armory.ts';
import { scene1bControlroomNodes } from './scenes/scene1b-controlroom.ts';
import { scene1cMalpbayNodes } from './scenes/scene1c-malpbay.ts';
import { scene2InfirmaryNodes } from './scenes/scene2-infirmary.ts';
import { scene3BriefingNodes } from './scenes/scene3-briefing.ts';
import { scene4ObservationNodes } from './scenes/scene4-observation.ts';
import { ep00VoiceAssetLock, ep00VoiceProfiles } from './voice.ts';

export const ep00PrologueManifest: EpisodeManifest = {
  schemaVersion: '1.0.0',
  episodeId: 'ep00',
  title: 'Prologue: The Second Chance',
  canonAnchor:
    'Roughly two to three weeks after Stargate SG-1 Season 1 Episode 3 (The Enemy Within); Kawalsky lost, four-person SG team directive active.',
  destination: 'SGC Hub (Cheyenne Mountain)',
  protagonistUnitId: 'sg2_mercer',
  modVerificationStatus: 'core_only',
  workshopDependencies: {
    seasonCore: ['cba_a3', 'stargate_workshop_core'],
    episodeAddon: [],
  },
  commitTrigger: 'prologue_cold_open',

  voiceProfiles: ep00VoiceProfiles,

  spatialEntities: {
    units: [
      'sg2_mercer',
      'sg2_boone',
      'sg2_sterling',
      'sg2_hale',
      'npc_fraiser',
      'npc_hammond',
    ],
    zones: [
      'zone_sgc_elevator',
      'zone_sgc_armory',
      'zone_sgc_controlroom',
      'zone_sgc_malpbay',
      'zone_sgc_infirmary',
      'zone_sgc_briefing',
    ],
    triggers: ['trig_ep00_observation_finale'],
  },

  worldStateFlags: {},

  recapSelector: {
    episodeId: 'ep00',
    title: 'Prologue: The Second Chance (SGC Hub)',
    summary:
      "Episode 0 is a consequence-free Cheyenne Mountain Prologue introducing SG-2 and the Stargate baseline prior to SG-2's first deployment in Episode 1.",
    questions: [],
  },

  dialogueGraph: {
    entryNodeId: 'ep00_elevator_summons',
    nodes: {
      ...scene0ElevatorNodes,
      ...scene1aArmoryNodes,
      ...scene1bControlroomNodes,
      ...scene1cMalpbayNodes,
      ...scene2InfirmaryNodes,
      ...scene3BriefingNodes,
      ...scene4ObservationNodes,
    },
  },
  assetLock: {
    ...ep00AssetLock,
    ...ep00VoiceAssetLock,
  },
};
