/**
 * Episode 0 Teaser Prologue Dialogue Graph: "Prologue: The Second Chance" (ep00)
 * Authoritative source compiled into dist/episodes/ep00-manifest.json.
 */

import {
  computeTtsCacheKey,
  type DialogueLineSpec,
  type EpisodeManifest,
} from '../schema/manifest.ts';

function line(
  id: string,
  voiceProfile: string,
  speakerName: string,
  text: string,
  toneInstruction: string,
  overrides?: Pick<
    DialogueLineSpec,
    'backdropId' | 'backdropFlip' | 'audioEffect' | 'pacingMode' | 'curatedAudioSha256'
  >,
): DialogueLineSpec {
  return {
    id,
    voiceProfile,
    speakerName,
    text,
    toneInstruction,
    ttsCacheKey: computeTtsCacheKey(voiceProfile, text, toneInstruction, overrides?.audioEffect),
    ...(overrides ?? {}),
  };
}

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

  voiceProfiles: {
    vp_mercer: {
      id: 'vp_mercer',
      characterName: 'Major Callum "Cal" Mercer',
      unitId: 'sg2_mercer',
      role: 'SG-2 Commanding Officer (USAF Special Tactics / CSAR)',
      castingTier: 'regular',
      cultureVoiceId: 'culture_sgc_usaf',
      ageRange: '38-44',
      gender: 'male',
      timbre: 'measured dry baritone',
      accent: 'Mid-Atlantic / Western American',
      cadence: 'alert dry deadpan',
      deliveryTraits: ['dry understatement', 'calm tactical poise', 'anti-bureaucratic irony'],
      actorPrompt:
        "Affect: Late-30s American special-operations commander with a clear, dry mid-baritone, quick-witted understated wry humor, and zero narrator polish. Accent: Everyday Mid-Atlantic to Western American English with natural relaxed vowels. Cadence: Alert, brisk everyday conversational tempo (~195-210 WPM) with crisp natural flow, zero sluggishness, and a natural pitch drop at sentence ends. Diction: Casual contractions like don't, let's, and I'd with natural conversational phrasing and zero announcer stiffness. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.",
      openaiVoice: 'cedar',
      elevenlabsVoiceId: 'nNStecqvSG4ppEeXtuVl',
      persona:
        'Measured dry mid-baritone, Mid-Atlantic/Western American cadence, alert conversational deadpan inflection, calm under tactical pressure.',
      defaultTone: 'Dry, grounded CSAR commander with deadpan understatement.',
    },
    vp_hammond: {
      id: 'vp_hammond',
      characterName: 'Major General George S. Hammond',
      unitId: 'npc_hammond',
      role: 'Stargate Command (SGC) Commander',
      castingTier: 'regular',
      cultureVoiceId: 'culture_sgc_usaf',
      ageRange: '58-64',
      gender: 'male',
      timbre: 'gentle soft-spoken older baritone',
      accent: 'refined East Texas American',
      cadence: 'calm unpretentious desk warmth',
      deliveryTraits: ['polite institutional authority', 'measured diplomatic poise', 'exacting expectations'],
      actorPrompt:
        'Affect: Kind, soft-spoken 60-year-old civilian-sounding grandfatherly administrator talking quietly across a wooden office desk with understated human warmth, calm fatherly care, and zero machismo, zero bravado, and zero theatrical booming. Accent: Gentle, polite everyday East Texas vowel warmth with natural conversational ease, never a heavy drawl or gruff military bark. Cadence: Alert, natural everyday office conversation (~195-210 WPM) with relaxed breathing and unforced sincerity. Diction: Plainspoken conversational English, natural contractions, soft clean consonants, and zero gravelly rasp or announcer projection. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.',
      openaiVoice: 'ash',
      elevenlabsVoiceId: 'quJbpUH5igRtUztttjLt',
      persona:
        'Authoritative Texas command baritone, steady diplomatic gravity, crisp operational authority.',
      defaultTone: 'Firm, fatherly yet exacting Air Force general.',
    },
    vp_sterling: {
      id: 'vp_sterling',
      characterName: 'Dr. Julian "Jules" Sterling',
      unitId: 'sg2_sterling',
      role: 'Civilian Near-Eastern Philologist (Original SG-2 Slot 4)',
      castingTier: 'regular',
      cultureVoiceId: 'culture_sgc_civilian_academic',
      ageRange: '35-42',
      gender: 'male',
      timbre: 'warm boyish light tenor',
      accent: 'Northeast American academic',
      cadence: 'fast eager conversational bounce',
      deliveryTraits: ['precise scholarly diction', 'exasperated sighs at military slang', 'quiet resolve under pressure'],
      actorPrompt:
        "Affect: Excited, coffee-fueled 36-year-old field archaeologist and ancient-languages geek talking fast to a friend in a cluttered basement lab with warm boyish light-tenor energy, genuine human enthusiasm, and zero museum-narrator stiffness or pompous stage formality. Accent: Everyday educated Northeast American English with natural relaxed vowels and zero stuffy aristocratic affectation. Cadence: Fast, lively, spontaneous conversational tempo (~200-215 WPM) that tumbles eagerly into discoveries with natural quick breaths. Diction: Casual everyday contractions like don't, I've, that's, and isn't with warm human spontaneity and zero elocution-coach over-enunciation. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.",
      openaiVoice: 'fable',
      elevenlabsVoiceId: 'RBMgyiY9qGVegc31DuA0',
      persona:
        'Warm boyish Northeast American academic light tenor, fast eager conversational bounce, natural contractions, and genuine archaeological enthusiasm.',
      defaultTone: 'Brisk, spontaneous, coffee-fueled archaeologist enthusiasm.',
    },
    vp_hale: {
      id: 'vp_hale',
      characterName: 'Captain Simon Hale',
      unitId: 'sg2_hale',
      role: 'Combat Engineer & Applied Naquadah Physicist',
      castingTier: 'regular',
      cultureVoiceId: 'culture_sgc_usaf',
      ageRange: '27-32',
      gender: 'male',
      timbre: 'crisp rapid tenor',
      accent: 'flat analytical American',
      cadence: 'clipped, hyper-precise',
      deliveryTraits: ['exact numerical enunciation', 'literal interpretation of metaphors', 'audible irritation at asymmetry'],
      actorPrompt:
        'Affect: Late-20s applied physicist and electronics lab engineer with a bright, crisp tenor, dry literal detachment, and mild impatience toward sloppy measurements. Accent: Clean, flat everyday mid-continent American English with zero regional drawl and zero military bravado. Cadence: Fast, alert lab-bench tempo (~200-215 WPM) with quick matter-of-fact delivery and clipped transitions. Diction: Precise rapid numbers, crisp word endings, casual contractions, and blunt literal phrasing like a sleep-deprived grad-lab perfectionist. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.',
      openaiVoice: 'echo',
      elevenlabsVoiceId: '3v71teRjgz8cDEajHEs7',
      persona:
        'Crisp, slightly rapid tenor, flatly analytical cadence, clipped precision on numbers and measurements, audible irritation at asymmetrical layouts.',
      defaultTone: 'Rapid, exact, hyper-analytical lab engineer.',
    },
    vp_boone: {
      id: 'vp_boone',
      characterName: 'Master Chief Marcus "Mac" Boone',
      unitId: 'sg2_boone',
      role: 'Heavy Tactical & Recon Specialist (Retired DEVGRU)',
      castingTier: 'regular',
      cultureVoiceId: 'culture_sgc_usaf',
      ageRange: '46-52',
      gender: 'male',
      timbre: 'solid low-mid baritone with subtle lived-in texture',
      accent: 'weathered American NCO',
      cadence: 'alert economical tactical cadence',
      deliveryTraits: ['dry gallows humor', 'quiet hyper-vigilant intensity', 'protective NCO edge'],
      actorPrompt:
        'Affect: Late-40s career Navy special-warfare senior NCO with a solid, grounded low-mid baritone, subtle lived-in texture (never exaggerated gravel or throat rasp), watchful protective edge, and dry gallows humor. Accent: Weathered coastal working-class American English. Cadence: Alert, brisk, no-nonsense tactical tempo (~195-210 WPM) with steady composure and zero movie-trailer booming. Diction: Clipped economical NCO phrasing, blunt brevity, and clean natural articulation without shouting. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.',
      openaiVoice: 'onyx',
      elevenlabsVoiceId: 'BHRX6SmS1WQBX9ZBq2Gp',
      persona:
        'Solid, grounded low-mid baritone with subtle lived-in texture, brisk tactical composure, and dry gallows humor that tightens during PTSD trigger moments.',
      defaultTone: 'Grounded senior NCO composure with clipped brevity and dry gallows humor.',
    },
    vp_fraiser: {
      id: 'vp_fraiser',
      characterName: 'Dr. Janet Fraiser',
      unitId: 'npc_fraiser',
      role: 'SGC Chief Medical Officer',
      castingTier: 'regular',
      cultureVoiceId: 'culture_sgc_civilian_academic',
      ageRange: '32-38',
      gender: 'female',
      timbre: 'clear grounded alto',
      accent: 'neutral North American',
      cadence: 'direct, warm clinical poise',
      deliveryTraits: ['bedside warmth', 'decisive medical authority', 'unflinching candor'],
      actorPrompt:
        'Affect: Mid-30s chief physician and emergency trauma doctor with a warm, grounded clear alto, real bedside empathy, and brisk no-nonsense protective authority, zero broadcast narrator stiffness. Accent: Everyday educated North American English with natural relaxed vowels. Cadence: Alert, brisk clinic conversational pace (~195-210 WPM) with direct unhedged turns and crisp natural rhythm. Diction: Plainspoken medical candor, natural everyday contractions, and warm human brevity without gravelly edge or theatrical drama. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.',
      openaiVoice: 'nova',
      elevenlabsVoiceId: 'jlqgXVX8dzOYS1eqG0KG',
      persona:
        'Clear, grounded clinical alto with warm authority, direct bedside candor, unshakeable medical resolve.',
      defaultTone: 'Warm, decisive clinical candor.',
    },
  },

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
      ep00_elevator_summons: {
        id: 'ep00_elevator_summons',
        sceneId: 'scene_0_elevator',
        zoneId: 'zone_sgc_elevator',
        kind: 'narrative',
        speaker: 'vp_hammond',
        portraitId: 'portrait_hammond',
        backdropId: 'backdrop_portrait_sgc_controlroom_idle',
        lines: [
          line(
            'ep00_l001',
            'vp_hammond',
            'Maj. Gen. Hammond',
            "Major Mercer, all-SG-leaders orientation convenes on Level 27 at 0800 hours. Wrap up SG-2's morning rounds before reporting.",
            'Crisp, resonant command authority delivering a clean morning schedule directive.',
            {
              audioEffect: 'sgc_intercom',
              backdropId: 'backdrop_portrait_sgc_controlroom_idle',
              curatedAudioSha256: '86a7e0611d27f120c685b00d43d9dd727f818dcb91d29adacd4d3867b71fd8db',
            },
          ),
          line(
            'ep00_l002',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'Check your specialists in the Armory, Control Room, and MALP Bay, then clear your medical folders with Dr. Fraiser.',
            'Measured, purposeful command instruction wrapping up a concise morning dispatch.',
            {
              audioEffect: 'sgc_intercom',
              backdropId: 'backdrop_portrait_sgc_controlroom_idle',
              curatedAudioSha256: 'ccc83f88c94ba1ec5896bee1b8d5709ecde764b6539f8c64382e0ab559ed3507',
            },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_elevator_opener',
            label: 'Step off the Level 28 elevator toward the Armory corridor',
            nextNodeId: 'ep00_armory_boone',
          },
        ],
      },

      ep00_armory_boone: {
        id: 'ep00_armory_boone',
        sceneId: 'scene_1a_armory',
        zoneId: 'zone_sgc_armory',
        kind: 'narrative',
        speaker: 'vp_boone',
        portraitId: 'portrait_boone',
        backdropId: 'backdrop_portrait_sgc_armory_a',
        lines: [
          line(
            'ep00_l004',
            'vp_boone',
            'Master Chief Mac Boone',
            'Two weeks on the sub-level range, and that Chulak scale vest finally cracked under steel-core armor-piercing rounds.',
            'Brisk, weathered senior NCO report inspecting captured armor.',
            { curatedAudioSha256: '526d3f0798a0225e975370a015072473f1aaa2743bde1af9820b0e62c3045215' },
          ),
          line(
            'ep00_l005',
            'vp_boone',
            'Master Chief Mac Boone',
            "Teal'c spent an hour walking me through their flanking habits. Those Ma'tok staffs hit hard, never fast.",
            'Alert, matter-of-fact tactical assessment.',
            { curatedAudioSha256: 'd4c23d40dc02e2e92cae2f1f3988d789bea17ed7fda6df0e5861ac018f980b24' },
          ),
          line(
            'ep00_l006',
            'vp_boone',
            'Master Chief Mac Boone',
            'By the way, your new Smithsonian linguist strapped Kevlar over Harris tweed with three gold fountain pens.',
            'Dry NCO gallows humor, shaking his head at the armory rack.',
            { curatedAudioSha256: 'f419c061c0a714cddeddeeb422a041544d8955a1ce4db42f40cc438f41b0045d' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_armory_reply',
            label: "Answer Boone's warning about Dr. Sterling",
            nextNodeId: 'ep00_armory_mercer_lanes',
          },
        ],
      },

      ep00_armory_mercer_lanes: {
        id: 'ep00_armory_mercer_lanes',
        sceneId: 'scene_1a_armory',
        zoneId: 'zone_sgc_armory',
        kind: 'player_lanes',
        speaker: 'vp_mercer',
        portraitId: 'portrait_mercer',
        backdropId: 'backdrop_portrait_sgc_armory_a',
        backdropFlip: true,
        lines: [
          line(
            'ep00_l007',
            'vp_mercer',
            'Maj. Cal Mercer',
            "Nobody told Dr. Sterling this unit runs tactical vests instead of faculty blazers? Let's hope he shoots straight.",
            'Dry, amused understatement leaning against the locker frame.',
            { curatedAudioSha256: '8f30f66fa7d48466e7321555aadb785274b6032d3b7e3e52056fcb0c55d1ebbc' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_armory_sardonic',
            label: 'Sardonic: "Tell me those pens are at least tactical ballistics grade, Mac."',
            lane: 'sardonic',
            nextNodeId: 'ep00_armory_react_sardonic',
          },
          {
            id: 'ep00_c_armory_diplomatic',
            label: 'Diplomatic: "The professor knows ancient empires better than we do, Mac. Keep him upright."',
            lane: 'diplomatic',
            nextNodeId: 'ep00_armory_react_diplomatic',
          },
          {
            id: 'ep00_c_armory_pragmatic',
            label: 'Pragmatic: "Good work on the range data. Strip his excess kit before we step off."',
            lane: 'pragmatic',
            nextNodeId: 'ep00_armory_react_pragmatic',
          },
        ],
      },

      ep00_armory_react_sardonic: {
        id: 'ep00_armory_react_sardonic',
        sceneId: 'scene_1a_armory',
        zoneId: 'zone_sgc_armory',
        kind: 'narrative',
        speaker: 'vp_boone',
        portraitId: 'portrait_boone',
        backdropId: 'backdrop_portrait_sgc_armory_a',
        lines: [
          line(
            'ep00_l063',
            'vp_boone',
            'Master Chief Mac Boone',
            "Gold nibs won't stop a plasma bolt, Major, though I did tape two spare magazines inside his map satchel.",
            'Dry NCO gallows humor sliding a spare magazine onto the bench.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_armory_exit_sardonic',
            label: 'Head to the Control Room to check on Dr. Sterling',
            nextNodeId: 'ep00_controlroom_sterling',
          },
        ],
      },

      ep00_armory_react_diplomatic: {
        id: 'ep00_armory_react_diplomatic',
        sceneId: 'scene_1a_armory',
        zoneId: 'zone_sgc_armory',
        kind: 'narrative',
        speaker: 'vp_boone',
        portraitId: 'portrait_boone',
        backdropId: 'backdrop_portrait_sgc_armory_a',
        lines: [
          line(
            'ep00_l064',
            'vp_boone',
            'Master Chief Mac Boone',
            'He stays two paces off my left shoulder until our carbines clear the ridge. Nobody drops a scholar on my watch.',
            'Steady, protective NCO resolve locking down the rifle rack.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_armory_exit_diplomatic',
            label: 'Head to the Control Room to check on Dr. Sterling',
            nextNodeId: 'ep00_controlroom_sterling',
          },
        ],
      },

      ep00_armory_react_pragmatic: {
        id: 'ep00_armory_react_pragmatic',
        sceneId: 'scene_1a_armory',
        zoneId: 'zone_sgc_armory',
        kind: 'narrative',
        speaker: 'vp_boone',
        portraitId: 'portrait_boone',
        backdropId: 'backdrop_portrait_sgc_armory_a',
        lines: [
          line(
            'ep00_l065',
            'vp_boone',
            'Master Chief Mac Boone',
            'Already pulled the brass paperweight out of his pack, Major. Wait until you see him try keeping up in tweed.',
            'Brisk, practical NCO brevity closing the armory checklist.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_armory_exit_pragmatic',
            label: 'Head to the Control Room to check on Dr. Sterling',
            nextNodeId: 'ep00_controlroom_sterling',
          },
        ],
      },

      ep00_controlroom_sterling: {
        id: 'ep00_controlroom_sterling',
        sceneId: 'scene_1b_controlroom',
        zoneId: 'zone_sgc_controlroom',
        kind: 'narrative',
        speaker: 'vp_sterling',
        portraitId: 'portrait_sterling',
        backdropId: 'backdrop_portrait_sgc_controlroom_idle',
        lines: [
          line(
            'ep00_l013',
            'vp_sterling',
            'Dr. Jules Sterling',
            "Thirty-nine constellation glyphs on that dormant ring, Major, and every stroke matches Dr. Jackson's Abydos Cartouche rubbings.",
            'Animated scholarly fascination peering through the Control Room blast glass.',
            { curatedAudioSha256: 'ed50be40eed31b218c10e2c884253caaa6e9f921c677cdc5e34c895627fd1910' },
          ),
          line(
            'ep00_l014',
            'vp_sterling',
            'Dr. Jules Sterling',
            'Sadly, Quartermaster Davis strapped Kevlar straight across my tweed pocket and bent my best Waterman gold nib.',
            'Fussy, faintly indignant academic complaint.',
            { curatedAudioSha256: '32a9cd02dca2492098507c8c92516dffd52fb2907674a5ec0ac0ea91c4bcf376' },
          ),
          line(
            'ep00_l015',
            'vp_sterling',
            'Dr. Jules Sterling',
            'At least Captain Hale sat through my base-eight harmonics sketch over Tuesday lunch, even when my pudding went cold.',
            'Warm, appreciative collegial aside.',
            { curatedAudioSha256: '16c2850bafe0a7ca8735b8c49472e40cef52745aff06ae9f9ad06171ee0e5204' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_ctrl_reply',
            label: 'Respond to Dr. Sterling beside the Control Room window',
            nextNodeId: 'ep00_controlroom_mercer_lanes',
          },
        ],
      },

      ep00_controlroom_mercer_lanes: {
        id: 'ep00_controlroom_mercer_lanes',
        sceneId: 'scene_1b_controlroom',
        zoneId: 'zone_sgc_controlroom',
        kind: 'player_lanes',
        speaker: 'vp_mercer',
        portraitId: 'portrait_mercer',
        backdropId: 'backdrop_portrait_sgc_controlroom_idle',
        lines: [
          line(
            'ep00_l016',
            'vp_mercer',
            'Maj. Cal Mercer',
            'Promise me one thing, Doc. If you ever get turned around out there, leave breadcrumbs we can read.',
            'Dry, playful command banter masking genuine CSAR instinct.',
            { curatedAudioSha256: 'f6deff001f81b6a303987dd2d25c9d6b5e5531ec83a474d4d6a5f79223d896e5' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_ctrl_sardonic',
            label: 'Sardonic: "Preferably not written in bent fountain pen on someone\'s priceless stone tablet, Jules."',
            lane: 'sardonic',
            nextNodeId: 'ep00_controlroom_react_sardonic',
          },
          {
            id: 'ep00_c_ctrl_diplomatic',
            label: 'Diplomatic: "Glad you and Simon hit it off. Good brains keep teams alive out there."',
            lane: 'diplomatic',
            nextNodeId: 'ep00_controlroom_react_diplomatic',
          },
          {
            id: 'ep00_c_ctrl_pragmatic',
            label: 'Pragmatic: "Memorize the Gate glyphs, stash a spare pen, and follow Boone\'s boots."',
            lane: 'pragmatic',
            nextNodeId: 'ep00_controlroom_react_pragmatic',
          },
        ],
      },

      ep00_controlroom_react_sardonic: {
        id: 'ep00_controlroom_react_sardonic',
        sceneId: 'scene_1b_controlroom',
        zoneId: 'zone_sgc_controlroom',
        kind: 'narrative',
        speaker: 'vp_sterling',
        portraitId: 'portrait_sterling',
        backdropId: 'backdrop_portrait_sgc_controlroom_idle',
        lines: [
          line(
            'ep00_l066',
            'vp_sterling',
            'Dr. Jules Sterling',
            "I wouldn't ruin an ancient stone tablet with ink, Major. That's why I packed archival graphite pencils inside my vest.",
            'Quick, defensive-playful archaeologist banter with a boyish grin.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_ctrl_exit_sardonic',
            label: 'Cross the Gate Room floor to the MALP Maintenance Bay',
            nextNodeId: 'ep00_malpbay_hale',
          },
        ],
      },

      ep00_controlroom_react_diplomatic: {
        id: 'ep00_controlroom_react_diplomatic',
        sceneId: 'scene_1b_controlroom',
        zoneId: 'zone_sgc_controlroom',
        kind: 'narrative',
        speaker: 'vp_sterling',
        portraitId: 'portrait_sterling',
        backdropId: 'backdrop_portrait_sgc_controlroom_idle',
        lines: [
          line(
            'ep00_l067',
            'vp_sterling',
            'Dr. Jules Sterling',
            "Simon's brilliant once you get past the stern glare. Half the margin equations on that Cartouche only clicked because he checked my math.",
            'Warm, enthusiastic collegial energy glancing toward the Gate floor.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_ctrl_exit_diplomatic',
            label: 'Cross the Gate Room floor to the MALP Maintenance Bay',
            nextNodeId: 'ep00_malpbay_hale',
          },
        ],
      },

      ep00_controlroom_react_pragmatic: {
        id: 'ep00_controlroom_react_pragmatic',
        sceneId: 'scene_1b_controlroom',
        zoneId: 'zone_sgc_controlroom',
        kind: 'narrative',
        speaker: 'vp_sterling',
        portraitId: 'portrait_sterling',
        backdropId: 'backdrop_portrait_sgc_controlroom_idle',
        lines: [
          line(
            'ep00_l068',
            'vp_sterling',
            'Dr. Jules Sterling',
            "I've already sketched all thirty-nine constellation symbols twice, Major, and my spare fountain pen is tucked right behind my radio.",
            'Eager, fast-talking academic readiness tapping his vest pocket.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_ctrl_exit_pragmatic',
            label: 'Cross the Gate Room floor to the MALP Maintenance Bay',
            nextNodeId: 'ep00_malpbay_hale',
          },
        ],
      },

      ep00_malpbay_hale: {
        id: 'ep00_malpbay_hale',
        sceneId: 'scene_1c_malpbay',
        zoneId: 'zone_sgc_malpbay',
        kind: 'narrative',
        speaker: 'vp_hale',
        portraitId: 'portrait_hale',
        backdropId: 'backdrop_portrait_sgc_malpbay',
        lines: [
          line(
            'ep00_l022',
            'vp_hale',
            'Capt. Simon Hale',
            'This MALP sensor housing carries a twelve-Hertz radial asymmetry. Whoever machined these mounts ignored basic radial balance.',
            'Rapid, clipped analytical frustration adjusting diagnostic probes.',
            { curatedAudioSha256: 'f95434b345a9ecd4b1cda9b0a11d702131f08caef8a35b14a98704d3a88cffb9' },
          ),
          line(
            'ep00_l023',
            'vp_hale',
            'Capt. Simon Hale',
            'General Hammond wants us upstairs in two minutes. Technically one hundred and fourteen seconds accounting for elevator transit.',
            'Flat, literal timing precision without glancing up from the oscilloscope.',
            { curatedAudioSha256: '7938f896f8eb980f31d3f6d959030ea98593aebd60a755adcc973a6f1335c269' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_malp_reply',
            label: "Acknowledge Hale's exact countdown",
            nextNodeId: 'ep00_malpbay_mercer_lanes',
          },
        ],
      },

      ep00_malpbay_mercer_lanes: {
        id: 'ep00_malpbay_mercer_lanes',
        sceneId: 'scene_1c_malpbay',
        zoneId: 'zone_sgc_malpbay',
        kind: 'player_lanes',
        speaker: 'vp_mercer',
        portraitId: 'portrait_mercer',
        backdropId: 'backdrop_portrait_sgc_malpbay',
        backdropFlip: true,
        lines: [
          line(
            'ep00_l024',
            'vp_mercer',
            'Maj. Cal Mercer',
            'One hundred and fourteen seconds. Nice knowing somebody on this squad runs a calibrated stopwatch inside his skull.',
            'Dry, appreciative half-smirk.',
            { curatedAudioSha256: '6a34b06c7a154ede723fa297f688cc8d65fbc2311b029749790d2a13bf0ff39d' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_malp_sardonic',
            label: 'Sardonic: "Tell the elevator operator, Simon. Just don\'t bring the rover into Dr. Fraiser\'s clinic."',
            lane: 'sardonic',
            nextNodeId: 'ep00_malpbay_react_sardonic',
          },
          {
            id: 'ep00_c_malp_diplomatic',
            label: 'Diplomatic: "Precision is why I picked you, Captain. Keep calling those numbers straight."',
            lane: 'diplomatic',
            nextNodeId: 'ep00_malpbay_react_diplomatic',
          },
          {
            id: 'ep00_c_malp_pragmatic',
            label: 'Pragmatic: "Button up that housing and sync all four GDO beacons before briefing."',
            lane: 'pragmatic',
            nextNodeId: 'ep00_malpbay_react_pragmatic',
          },
        ],
      },

      ep00_malpbay_react_sardonic: {
        id: 'ep00_malpbay_react_sardonic',
        sceneId: 'scene_1c_malpbay',
        zoneId: 'zone_sgc_malpbay',
        kind: 'narrative',
        speaker: 'vp_hale',
        portraitId: 'portrait_hale',
        backdropId: 'backdrop_portrait_sgc_malpbay',
        lines: [
          line(
            'ep00_l069',
            'vp_hale',
            'Capt. Simon Hale',
            "That six-wheeled chassis is forty-two inches wide, Major. Dr. Fraiser's clinic doorframe clears thirty-six inches, so I couldn't fit it inside anyway.",
            'Flat, literal analytical clarification checking the rover track width without blinking.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_malp_exit_sardonic',
            label: 'Report to Dr. Fraiser in the Infirmary',
            nextNodeId: 'ep00_infirmary_fraiser',
          },
        ],
      },

      ep00_malpbay_react_diplomatic: {
        id: 'ep00_malpbay_react_diplomatic',
        sceneId: 'scene_1c_malpbay',
        zoneId: 'zone_sgc_malpbay',
        kind: 'narrative',
        speaker: 'vp_hale',
        portraitId: 'portrait_hale',
        backdropId: 'backdrop_portrait_sgc_malpbay',
        lines: [
          line(
            'ep00_l070',
            'vp_hale',
            'Capt. Simon Hale',
            'Sloppy math breaks hardware on alien terrain, Major. Jules respects clean numbers too, which makes this squad easier to tolerate.',
            'Clipped, matter-of-fact candor with a brief nod of dry respect.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_malp_exit_diplomatic',
            label: 'Report to Dr. Fraiser in the Infirmary',
            nextNodeId: 'ep00_infirmary_fraiser',
          },
        ],
      },

      ep00_malpbay_react_pragmatic: {
        id: 'ep00_malpbay_react_pragmatic',
        sceneId: 'scene_1c_malpbay',
        zoneId: 'zone_sgc_malpbay',
        kind: 'narrative',
        speaker: 'vp_hale',
        portraitId: 'portrait_hale',
        backdropId: 'backdrop_portrait_sgc_malpbay',
        lines: [
          line(
            'ep00_l071',
            'vp_hale',
            'Capt. Simon Hale',
            "Mounting bolts are torqued to spec and all four GDO codes match the mainframe. I'll meet you upstairs in eighty-eight seconds.",
            'Rapid, precise engineering sign-off snapping the diagnostic case shut.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_malp_exit_pragmatic',
            label: 'Report to Dr. Fraiser in the Infirmary',
            nextNodeId: 'ep00_infirmary_fraiser',
          },
        ],
      },

      ep00_infirmary_fraiser: {
        id: 'ep00_infirmary_fraiser',
        sceneId: 'scene_2_infirmary',
        zoneId: 'zone_sgc_infirmary',
        kind: 'narrative',
        speaker: 'vp_fraiser',
        portraitId: 'portrait_fraiser',
        backdropId: 'backdrop_portrait_sgc_infirmary_c',
        lines: [
          line(
            'ep00_l030',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            'All four two-week physicals are stamped green, Major. Shut that exam door before you step out of my clinic.',
            'Warm clinical poise shifting cleanly into closed-door candor.',
            { curatedAudioSha256: '41df72450271a906f5cb008c43603ce9a0f748ac1ff865add5f1b5df1d73a375' },
          ),
          line(
            'ep00_l031',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            'General Hammond let you hand-pick an unorthodox roster. As Chief Medical Officer, I want straight answers on three files.',
            'Firm, protective medical authority.',
            { curatedAudioSha256: '6911be34e6f40aa000f09a15344120489ba5d08ebb673656c2eaf08f2826c978' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_inf_to_hub',
            label: 'Review the SG-2 medical and psych folders with Dr. Fraiser',
            nextNodeId: 'ep00_infirmary_hub',
          },
        ],
      },

      ep00_infirmary_hub: {
        id: 'ep00_infirmary_hub',
        sceneId: 'scene_2_infirmary',
        zoneId: 'zone_sgc_infirmary',
        kind: 'inquiry_hub',
        speaker: 'vp_fraiser',
        portraitId: 'portrait_fraiser',
        backdropId: 'backdrop_portrait_sgc_infirmary_c',
        lines: [
          line(
            'ep00_l032',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            'Which SG-2 file should we pull first, Major, or are you ready to defend your selections?',
            'Direct, unhedged clinical inquiry.',
            { curatedAudioSha256: 'c25959f7ad92ae655cea3ae11cdbf471a7459d4f34fbd8b57ffc073c51a3bcb8' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_inf_topic_hale',
            label: "Inspect Capt. Simon Hale's sensory thresholds",
            nextNodeId: 'ep00_infirmary_topic_hale',
          },
          {
            id: 'ep00_c_inf_topic_boone',
            label: "Inspect Master Chief Mac Boone's bereavement and triggers",
            nextNodeId: 'ep00_infirmary_topic_boone',
          },
          {
            id: 'ep00_c_inf_topic_sterling',
            label: "Inspect Dr. Julian Sterling's field readiness",
            nextNodeId: 'ep00_infirmary_topic_sterling',
          },
          {
            id: 'ep00_c_inf_defend',
            label: "Defend SG-2's roster directly",
            nextNodeId: 'ep00_infirmary_defense',
          },
        ],
      },

      ep00_infirmary_topic_hale: {
        id: 'ep00_infirmary_topic_hale',
        sceneId: 'scene_2_infirmary',
        zoneId: 'zone_sgc_infirmary',
        kind: 'narrative',
        speaker: 'vp_fraiser',
        portraitId: 'portrait_fraiser',
        backdropId: 'backdrop_portrait_sgc_infirmary_c',
        lines: [
          line(
            'ep00_l033',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            "Simon's symmetry compulsion makes him brilliant in a quiet lab, yet heavy crossfire spikes his sensory overload fast.",
            'Plainspoken medical candor.',
            { curatedAudioSha256: 'da356da772b43ec26a35838f78871bffe27c81a47a438c096971ae221bbb68f7' },
          ),
          line(
            'ep00_l034',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            'He locks onto crooked gear if nobody breaks his spiral. Keep tasks tidy and give crisp verbal orders.',
            'Practical operational guidance from the CMO.',
            { curatedAudioSha256: '615f6e03a69abb433db34035ef3200acb394a408437300e4c402957c3bb92de4' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_inf_back_1',
            label: 'Return to Infirmary medical folders',
            nextNodeId: 'ep00_infirmary_hub',
          },
        ],
      },

      ep00_infirmary_topic_boone: {
        id: 'ep00_infirmary_topic_boone',
        sceneId: 'scene_2_infirmary',
        zoneId: 'zone_sgc_infirmary',
        kind: 'narrative',
        speaker: 'vp_fraiser',
        portraitId: 'portrait_fraiser',
        backdropId: 'backdrop_portrait_sgc_infirmary_c',
        lines: [
          line(
            'ep00_l035',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            'Mac lost his twelve-year-old daughter while unreachable on a DEVGRU mission. He carries chronic insomnia and deep survivor guilt.',
            'Quiet, compassionate medical gravity without melodrama.',
            { pacingMode: 'reflective', curatedAudioSha256: 'c40a184f83a36a59507556813e53e438729b2418924b8e7a683a40ccfeba5dd9' },
          ),
          line(
            'ep00_l036',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            "Watch him around captive holding pens and endangered kids. Do not let him volunteer as anyone's human shield.",
            'Firm, protective clinical boundary.',
            { pacingMode: 'reflective', curatedAudioSha256: 'ed94e03fe5c671862f0a1cac96abf86877b5e04c66ed1bfb4f2b9a2620f37cb1' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_inf_back_2',
            label: 'Return to Infirmary medical folders',
            nextNodeId: 'ep00_infirmary_hub',
          },
        ],
      },

      ep00_infirmary_topic_sterling: {
        id: 'ep00_infirmary_topic_sterling',
        sceneId: 'scene_2_infirmary',
        zoneId: 'zone_sgc_infirmary',
        kind: 'narrative',
        speaker: 'vp_fraiser',
        portraitId: 'portrait_fraiser',
        backdropId: 'backdrop_portrait_sgc_infirmary_c',
        lines: [
          line(
            'ep00_l037',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            'Julian cleared baseline labs, barely, yet he brings zero combat conditioning and still wears tweed beneath Kevlar armor.',
            'Direct, mildly exasperated clinical assessment.',
            { curatedAudioSha256: 'c5b31f8b2a10c13dfc3515720578a4f23f4f9364d2a245aff189823246d5a3fc' },
          ),
          line(
            'ep00_l038',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            'One panicked sprint over rough rock could drop a museum scholar before anyone even draws a sidearm.',
            'Candid medical realism.',
            { curatedAudioSha256: 'c0a257bc2b51831f973d6e61f72618aed856073f6de9be6f850ce42b45a18509' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_inf_back_3',
            label: 'Return to Infirmary medical folders',
            nextNodeId: 'ep00_infirmary_hub',
          },
        ],
      },

      ep00_infirmary_defense: {
        id: 'ep00_infirmary_defense',
        sceneId: 'scene_2_infirmary',
        zoneId: 'zone_sgc_infirmary',
        kind: 'player_lanes',
        speaker: 'vp_mercer',
        portraitId: 'portrait_mercer',
        backdropId: 'backdrop_portrait_sgc_infirmary_a',
        backdropFlip: true,
        lines: [
          line(
            'ep00_l039',
            'vp_mercer',
            'Maj. Cal Mercer',
            'Every file on your desk has sharp edges, Janet. You still stamped them green. Why push back now?',
            'Steady, respectful command pushback across the exam room.',
            { curatedAudioSha256: 'e2fdb3462f69a28fdd6aa07814e4c4a9cc096585d9c8832a1309f1204342f4c4' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_inf_sardonic',
            label: 'Sardonic: "Relax, Doc. Nobody ever accused the Air Force of building squads out of choirboys."',
            lane: 'sardonic',
            nextNodeId: 'ep00_infirmary_react_sardonic',
          },
          {
            id: 'ep00_c_inf_diplomatic',
            label: 'Diplomatic: "I picked brains and grit over brass checklists. I will watch every redline you flagged."',
            lane: 'diplomatic',
            nextNodeId: 'ep00_infirmary_react_diplomatic',
          },
          {
            id: 'ep00_c_inf_pragmatic',
            label: 'Pragmatic: "Give me their exact clinical thresholds, and I will keep all three inside safe limits."',
            lane: 'pragmatic',
            nextNodeId: 'ep00_infirmary_react_pragmatic',
          },
        ],
      },

      ep00_infirmary_react_sardonic: {
        id: 'ep00_infirmary_react_sardonic',
        sceneId: 'scene_2_infirmary',
        zoneId: 'zone_sgc_infirmary',
        kind: 'narrative',
        speaker: 'vp_fraiser',
        portraitId: 'portrait_fraiser',
        backdropId: 'backdrop_portrait_sgc_infirmary_c',
        lines: [
          line(
            'ep00_l040',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            'Spare me the pilot bravado, Major. Bring all three back walking upright, or I will ground you myself.',
            'Crisp, unblinking CMO authority overriding swagger.',
            { curatedAudioSha256: 'd278f78065b43bd2061017cd85d38e606edae475613eb6a5517bff3123933406' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_inf_exit_sardonic',
            label: 'Head upstairs to Level 27 Briefing Room for 0800 orientation',
            nextNodeId: 'ep00_briefing_seminar_open',
          },
        ],
      },

      ep00_infirmary_react_diplomatic: {
        id: 'ep00_infirmary_react_diplomatic',
        sceneId: 'scene_2_infirmary',
        zoneId: 'zone_sgc_infirmary',
        kind: 'narrative',
        speaker: 'vp_fraiser',
        portraitId: 'portrait_fraiser',
        backdropId: 'backdrop_portrait_sgc_infirmary_c',
        lines: [
          line(
            'ep00_l041',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            'Fair enough, Cal. Just remember my clinic fixes almost everything except an empty Gate Room ramp. Watch them.',
            'Warm bedside sincerity laced with real concern.',
            { curatedAudioSha256: 'b07cbf7c6a1e573a018e5c32a5501494ce4a1d4abebdade88762eb3deef62bf2' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_inf_exit_diplomatic',
            label: 'Head upstairs to Level 27 Briefing Room for 0800 orientation',
            nextNodeId: 'ep00_briefing_seminar_open',
          },
        ],
      },

      ep00_infirmary_react_pragmatic: {
        id: 'ep00_infirmary_react_pragmatic',
        sceneId: 'scene_2_infirmary',
        zoneId: 'zone_sgc_infirmary',
        kind: 'narrative',
        speaker: 'vp_fraiser',
        portraitId: 'portrait_fraiser',
        backdropId: 'backdrop_portrait_sgc_infirmary_c',
        lines: [
          line(
            'ep00_l042',
            'vp_fraiser',
            'Dr. Janet Fraiser',
            'Clinical thresholds are logged in your packet. Stick to them, Major, because those three will follow your lead.',
            'Direct, practical medical sign-off.',
            { curatedAudioSha256: 'f5feafbdc0441fa3f5e5396e4dfdd8ca0e450e9b83964ac923ba8691bf60246c' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_inf_exit_pragmatic',
            label: 'Head upstairs to Level 27 Briefing Room for 0800 orientation',
            nextNodeId: 'ep00_briefing_seminar_open',
          },
        ],
      },

      ep00_briefing_seminar_open: {
        id: 'ep00_briefing_seminar_open',
        sceneId: 'scene_3_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_hammond',
        portraitId: 'portrait_hammond',
        backdropId: 'backdrop_portrait_sgc_briefing_head',
        lines: [
          line(
            'ep00_l043',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'Take your seats, commanders. Under the Presidential directive, nine four-person SG teams stand active on our roster today.',
            'Measured institutional authority addressing the packed Briefing Room table.',
            { curatedAudioSha256: '4e1ff25b5330c2434693dae760198ccb253fb031840fdc62a998b2cd1588d719' },
          ),
          line(
            'ep00_l044',
            'vp_hammond',
            'Maj. Gen. Hammond',
            "SG-1 is off-world. Before I assign initial deployments, SG-2's specialists will brief our shared operational baseline.",
            'Crisp, purposeful briefing cadence.',
            { curatedAudioSha256: 'ab1232f1832774b0147bfcb846bcf7cde8c098b139f500fc1e7cc7d41bc11b39' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_brief_to_hub',
            label: 'Open the 8-Commander Orientation Seminar topics',
            nextNodeId: 'ep00_briefing_seminar_hub',
          },
        ],
      },

      ep00_briefing_seminar_hub: {
        id: 'ep00_briefing_seminar_hub',
        sceneId: 'scene_3_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'inquiry_hub',
        speaker: 'vp_hammond',
        portraitId: 'portrait_hammond',
        backdropId: 'backdrop_portrait_sgc_briefing_head',
        lines: [
          line(
            'ep00_l045',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'Select any topic around the table, commanders, or signal when your units are ready for deployment orders.',
            'Firm, hospitable seminar moderation.',
            { curatedAudioSha256: '0b2d169eb9e34e78a9fe7cdbfd1db41cb7370423d9a1b89076381fbf61fdbfe4' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_brief_topic_physics',
            label: 'Wormhole Physics & Telemetry (Capt. Simon Hale)',
            nextNodeId: 'ep00_briefing_topic_physics',
          },
          {
            id: 'ep00_c_brief_topic_jaffa',
            label: 'Jaffa Weapons, Armor & Symbiotes (Master Chief Mac Boone)',
            nextNodeId: 'ep00_briefing_topic_jaffa',
          },
          {
            id: 'ep00_c_brief_topic_goauld',
            label: "The Goa'uld System Lords, Ra & The Cartouche (Dr. Julian Sterling)",
            nextNodeId: 'ep00_briefing_topic_goauld',
          },
          {
            id: 'ep00_c_brief_topic_kawalsky',
            label: 'Major Kawalsky & Containment Protocol (Gen. George Hammond)',
            nextNodeId: 'ep00_briefing_topic_kawalsky',
          },
          {
            id: 'ep00_c_brief_to_orders',
            label: 'Proceed to Deployment Orders',
            nextNodeId: 'ep00_briefing_orders',
          },
        ],
      },

      ep00_briefing_topic_physics: {
        id: 'ep00_briefing_topic_physics',
        sceneId: 'scene_3_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_hale',
        portraitId: 'portrait_hale',
        backdropId: 'backdrop_portrait_sgc_briefing_podium',
        lines: [
          line(
            'ep00_l046',
            'vp_hale',
            'Capt. Simon Hale',
            'Matter transits one way only inside a thirty-eight-minute ceiling. Radio signals still cross both directions cleanly.',
            'Rapid, exact briefing lecture.',
            { curatedAudioSha256: '72a78bc2ab15d74dda44a5f4be14124d4ade3bbca93c7c2d3af2ac8de2681126' },
          ),
          line(
            'ep00_l047',
            'vp_hale',
            'Capt. Simon Hale',
            'That ring is pure Naquadah. Wait for MALP clearance, then transmit your GDO code before approaching our Iris.',
            'Clipped, matter-of-fact technical protocol.',
            { curatedAudioSha256: '0332b65fc69f6ebd9110c230d2f098ce9b11195279dfe6e770e14baf99a5df99' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_brief_back_1',
            label: 'Return to Orientation Seminar topics',
            nextNodeId: 'ep00_briefing_seminar_hub',
          },
        ],
      },

      ep00_briefing_topic_jaffa: {
        id: 'ep00_briefing_topic_jaffa',
        sceneId: 'scene_3_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_boone',
        portraitId: 'portrait_boone',
        backdropId: 'backdrop_portrait_sgc_briefing_podium',
        lines: [
          line(
            'ep00_l048',
            'vp_boone',
            'Master Chief Mac Boone',
            "Ma'tok staffs blast craters for terror, not aim, while Jaffa stun grenades blind whole rooms. Scale armor cracks under carbine bursts.",
            'Brisk, no-nonsense tactical doctrine briefing.',
          ),
          line(
            'ep00_l049',
            'vp_boone',
            'Master Chief Mac Boone',
            "Teal'c confirmed their pouches carry larval parasites granting strength. Doc, leave that tweed jacket behind during real firefights.",
            'Economical NCO warning finishing with a dry glance toward Sterling.',
            { curatedAudioSha256: 'e79151d82dddd632c0f6d81910e352bfc95d8353eebe6b40fc9d13adcb403aef' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_brief_back_2',
            label: 'Return to Orientation Seminar topics',
            nextNodeId: 'ep00_briefing_seminar_hub',
          },
        ],
      },

      ep00_briefing_topic_goauld: {
        id: 'ep00_briefing_topic_goauld',
        sceneId: 'scene_3_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_sterling',
        portraitId: 'portrait_sterling',
        backdropId: 'backdrop_portrait_sgc_briefing_podium',
        lines: [
          line(
            'ep00_l050',
            'vp_sterling',
            'Dr. Jules Sterling',
            'System Lords are parasitic snakes ruling scattered human worlds as living gods. Ra fell above Abydos last year.',
            'Crisp, articulate academic overview.',
            { curatedAudioSha256: '0c5271666eb1e9874e40fbc111d0e9df70f5c9b94daf23cc1f2da674388041f1' },
          ),
          line(
            'ep00_l051',
            'vp_sterling',
            'Dr. Jules Sterling',
            "Our Cartouche holds hundreds of forgotten gate coordinates across Goa'uld space. Most peoples remember only ancient fear.",
            'Earnest scholarly clarity.',
            { curatedAudioSha256: '9b1deddcf1d691194351c50054f2b46745e4bdf81aa070b39b91ab58179eba31' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_brief_back_3',
            label: 'Return to Orientation Seminar topics',
            nextNodeId: 'ep00_briefing_seminar_hub',
          },
        ],
      },

      ep00_briefing_topic_kawalsky: {
        id: 'ep00_briefing_topic_kawalsky',
        sceneId: 'scene_3_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_hammond',
        portraitId: 'portrait_hammond',
        backdropId: 'backdrop_portrait_sgc_briefing_head',
        lines: [
          line(
            'ep00_l052',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'Weeks ago, a hidden parasite rode Major Kawalsky home inside his skull and died on our surgical table.',
            'Quiet, solemn command gravity honoring a fallen officer.',
            { pacingMode: 'reflective', curatedAudioSha256: 'c924c4633ed862ae1f95e20b1ec47b46877251c60bcd589dab5bdcc60b3ac263' },
          ),
          line(
            'ep00_l053',
            'vp_hammond',
            'Maj. Gen. Hammond',
            "That is why our Iris stays sealed and Dr. Fraiser's quarantine orders hold absolute force across every team.",
            'Firm, non-negotiable institutional rule.',
            { curatedAudioSha256: '934cfb9d4dec23b85108d07e1778809808d1eb5d404830ed9dd70d4ff1af0c88' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_brief_back_4',
            label: 'Return to Orientation Seminar topics',
            nextNodeId: 'ep00_briefing_seminar_hub',
          },
        ],
      },

      ep00_briefing_orders: {
        id: 'ep00_briefing_orders',
        sceneId: 'scene_3_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_hammond',
        portraitId: 'portrait_hammond',
        backdropId: 'backdrop_portrait_sgc_briefing_head',
        lines: [
          line(
            'ep00_l054',
            'vp_hammond',
            'Maj. Gen. Hammond',
            "SG-1's scouting reports list Abydos under friendly local stewardship. Routine off-world orientation begins there, and SG-2 deploys first.",
            'Decisive, encouraging command dispatch.',
            { curatedAudioSha256: '34f83b353989ac0ca7c6b66a3f0962a71c02f0cffdc7b508be89db79cf758d57' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_orders_reply',
            label: "Accept SG-2's first deployment orders",
            nextNodeId: 'ep00_briefing_orders_reply',
          },
        ],
      },

      ep00_briefing_orders_reply: {
        id: 'ep00_briefing_orders_reply',
        sceneId: 'scene_3_briefing',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_mercer',
        portraitId: 'portrait_mercer',
        backdropId: 'backdrop_portrait_sgc_briefing_window',
        lines: [
          line(
            'ep00_l055',
            'vp_mercer',
            'Maj. Cal Mercer',
            'Friendly desert, routine survey walk, and four rookies stepping through a star gate. Sounds almost simple, General.',
            'Dry, understated confidence nodding toward his squad.',
            { curatedAudioSha256: '7c8f527780aa351d335287e7a55bbd9ef5d295645c65ec0b0a637577290cda40' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_orders_ack_to_private',
            label: 'Remain seated as General Hammond clears the Briefing Room',
            nextNodeId: 'ep00_briefing_private_hammond',
          },
        ],
      },

      ep00_briefing_private_hammond: {
        id: 'ep00_briefing_private_hammond',
        sceneId: 'scene_4_observation_finale',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_hammond',
        portraitId: 'portrait_hammond',
        backdropId: 'backdrop_portrait_sgc_briefing_head',
        lines: [
          line(
            'ep00_l056',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'Team leaders, dismissed. Major Mercer, hold up a minute while the rest of SG-2 clears the stairwell.',
            'Measured authority clearing the Briefing Room.',
            { curatedAudioSha256: 'd496a307c841486e0d778b623613c5560fcc93c73ed06361752bf67b4b319217' },
          ),
          line(
            'ep00_l057',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'After we lost Kawalsky, I disbanded his SG-2 and pulled your red-flagged Khafji file from base security.',
            'Direct, candid private appraisal.',
            { curatedAudioSha256: '8cd9b0a897e0a4392e11f8b0523e64a19454b0d1dfd1a743433613536724d63a' },
          ),
          line(
            'ep00_l058',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'You flew back into a kill box for a local interpreter, Major. Washington demands obedience; I need judgment.',
            'Quiet fatherly gravity emphasizing why Mercer was chosen.',
            { pacingMode: 'reflective', curatedAudioSha256: '2c5264d54e242890cab599f5904be7daaa13e803835ed387253c7b52ddba1dc0' },
          ),
          line(
            'ep00_l059',
            'vp_hammond',
            'Maj. Gen. Hammond',
            "Pentagon oversight keeps a tight lens on this room, yet Fraiser signed your squad green. Don't waste it.",
            'Exacting institutional candor.',
            { curatedAudioSha256: '31f5d315e3f3cf9ee0c01a5bd6f3cd7e139113cf8731d23836cb92111fb08f66' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_to_observation_window',
            label: 'Step with General Hammond toward the Gate Room Observation Window',
            nextNodeId: 'ep00_briefing_observation_window',
          },
        ],
      },

      ep00_briefing_observation_window: {
        id: 'ep00_briefing_observation_window',
        sceneId: 'scene_4_observation_finale',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_hammond',
        portraitId: 'portrait_hammond',
        backdropId: 'backdrop_portrait_sgc_briefing_window',
        lines: [
          line(
            'ep00_l060',
            'vp_hammond',
            'Maj. Gen. Hammond',
            'Scheduled probe check-in on the lower ramp. Step to the window, Major. That ring is your desk now.',
            'Calm, proud command presence looking down into the Gate Room.',
            { curatedAudioSha256: '65a917d40779e726cdd3ee939df95de3abbf37097c8853c010f6ddc666e4fcfe' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_obs_reply',
            label: 'Watch the Stargate spin up below the Observation Window',
            nextNodeId: 'ep00_briefing_observation_quip',
          },
        ],
      },

      ep00_briefing_observation_quip: {
        id: 'ep00_briefing_observation_quip',
        sceneId: 'scene_4_observation_finale',
        zoneId: 'zone_sgc_briefing',
        kind: 'player_lanes',
        speaker: 'vp_mercer',
        portraitId: 'portrait_mercer',
        backdropId: 'backdrop_portrait_sgc_briefing_window',
        lines: [
          line(
            'ep00_l061',
            'vp_mercer',
            'Maj. Cal Mercer',
            'Klaxons howling, chevrons locking below. Funny how a sub-level desk suddenly feels light-years away.',
            'Brisk, dry CSAR irony above the spinning Gate.',
            { pacingMode: 'high_octane', curatedAudioSha256: 'a17d820585b5f77a1670cb889c36fa56c91360742106a7c1272fdda25bdaf1db' },
          ),
        ],
        choices: [
          {
            id: 'ep00_c_obs_sardonic',
            label: 'Sardonic: "At least the view beats staring at Sub-Level 19 elevator doors, General."',
            lane: 'sardonic',
            nextNodeId: 'ep00_observation_react_sardonic',
          },
          {
            id: 'ep00_c_obs_diplomatic',
            label: 'Diplomatic: "Thank you for the second chance, sir. I won\'t leave anyone behind out there."',
            lane: 'diplomatic',
            nextNodeId: 'ep00_observation_react_diplomatic',
          },
          {
            id: 'ep00_c_obs_pragmatic',
            label: 'Pragmatic: "Four out, four back, General. SG-2 will be ready when that light turns blue."',
            lane: 'pragmatic',
            nextNodeId: 'ep00_observation_react_pragmatic',
          },
        ],
      },

      ep00_observation_react_sardonic: {
        id: 'ep00_observation_react_sardonic',
        sceneId: 'scene_4_observation_finale',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_hammond',
        portraitId: 'portrait_hammond',
        backdropId: 'backdrop_portrait_sgc_briefing_window',
        lines: [
          line(
            'ep00_l072',
            'vp_hammond',
            'Maj. Gen. Hammond',
            "I figured you'd had enough concrete hallways for one tour, Major. Just promise me you'll keep your humor when things get strange.",
            'Gentle, soft-spoken East Texas warmth with an unforced quiet smile.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_obs_exit_sardonic',
            label: 'Watch the final chevron lock into place',
            nextNodeId: 'ep00_observation_finale_commit',
          },
        ],
      },

      ep00_observation_react_diplomatic: {
        id: 'ep00_observation_react_diplomatic',
        sceneId: 'scene_4_observation_finale',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_hammond',
        portraitId: 'portrait_hammond',
        backdropId: 'backdrop_portrait_sgc_briefing_window',
        lines: [
          line(
            'ep00_l073',
            'vp_hammond',
            'Maj. Gen. Hammond',
            "That creed is exactly why your name went on SG-2's orders, Cal. Bring every last one of your people home safe.",
            'Warm, quiet grandfatherly sincerity looking out over the Gate Room.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_obs_exit_diplomatic',
            label: 'Watch the final chevron lock into place',
            nextNodeId: 'ep00_observation_finale_commit',
          },
        ],
      },

      ep00_observation_react_pragmatic: {
        id: 'ep00_observation_react_pragmatic',
        sceneId: 'scene_4_observation_finale',
        zoneId: 'zone_sgc_briefing',
        kind: 'narrative',
        speaker: 'vp_hammond',
        portraitId: 'portrait_hammond',
        backdropId: 'backdrop_portrait_sgc_briefing_window',
        lines: [
          line(
            'ep00_l074',
            'vp_hammond',
            'Maj. Gen. Hammond',
            "Glad to hear it, Major. Grab a good night's sleep upstairs, because tomorrow morning that Gate opens for SG-2.",
            'Calm, encouraging desk warmth as the chevrons lock below.',
          ),
        ],
        choices: [
          {
            id: 'ep00_c_obs_exit_pragmatic',
            label: 'Watch the final chevron lock into place',
            nextNodeId: 'ep00_observation_finale_commit',
          },
        ],
      },

      ep00_observation_finale_commit: {
        id: 'ep00_observation_finale_commit',
        sceneId: 'scene_4_observation_finale',
        zoneId: 'zone_sgc_briefing',
        triggerId: 'trig_ep00_observation_finale',
        kind: 'terminal',
        speaker: 'vp_mercer',
        portraitId: 'portrait_mercer',
        backdropId: 'backdrop_scene_sgc_observation_finale',
        isTerminal: true,
        commitsSeasonDossier: true,
        lines: [
          line(
            'ep00_l062',
            'vp_mercer',
            'Maj. Cal Mercer',
            'Thirty-nine symbols on an ancient ring. Tomorrow morning, SG-2 finds out what waits on the far side.',
            'Quiet, resolute command reflection as the blue Event Horizon blooms below.',
            { pacingMode: 'reflective', curatedAudioSha256: '60db56e834c6de17ca102e472018239b3ece60cc836eb723849b2c86d8106a8f' },
          ),
        ],
        choices: [],
      },
    },
  },
  assetLock: {
    portrait_mercer: {
      sha256: 'cbb3265c123f105332230d2bf3f84e526a015eb5ebe34517db96f06cba3ec3ca',
      kind: 'portrait',
      r2Key: 'portraits/portrait_mercer.png',
      mimeType: 'image/png',
    },
    portrait_boone: {
      sha256: '0b5d6105ee123daecb7b755317dc6014ba9dc2fb8f0457a2226688a8e738eb41',
      kind: 'portrait',
      r2Key: 'portraits/portrait_boone.png',
      mimeType: 'image/png',
    },
    portrait_fraiser: {
      sha256: '9940872190b40409dd210af19a82b6055e652ed2a253176fe371777f1f97b976',
      kind: 'portrait',
      r2Key: 'portraits/portrait_fraiser.png',
      mimeType: 'image/png',
    },
    portrait_hale: {
      sha256: 'fba101f6f1ad63103829068a310f9c2cc0b495a7bdbc3765104810e4ed94c0cd',
      kind: 'portrait',
      r2Key: 'portraits/portrait_hale.png',
      mimeType: 'image/png',
    },
    portrait_hammond: {
      sha256: '3e80dff3f7c4b38e9c99ba0ae9d73fd77f8cf1df5be2889f456639ea3807d832',
      kind: 'portrait',
      r2Key: 'portraits/portrait_hammond.png',
      mimeType: 'image/png',
    },
    portrait_sterling: {
      sha256: '703b76920fbe4f8dd4641afc77f9f8d95d033a16704d3f1b6fa7c60cabec8d3d',
      kind: 'portrait',
      r2Key: 'portraits/portrait_sterling.png',
      mimeType: 'image/png',
    },
    portrait_talia: {
      sha256: '59d4439a6ef8dd4fa5c19d7f38e7bcc32c5ec9c078c6529bd9e413395bb5d53c',
      kind: 'portrait',
      r2Key: 'portraits/portrait_talia.png',
      mimeType: 'image/png',
    },
    fullbody_mercer_temperate: {
      sha256: '4f25c5992c9460324f430432774ce450c06522c3325e899c7a3470a01cd88787',
      kind: 'character_ref',
      r2Key: 'character_refs/fullbody_mercer_temperate.png',
      mimeType: 'image/png',
    },
    fullbody_sterling_temperate: {
      sha256: '2cd9052e08f679dc6e7930681e767631b51287129feac85569682ea463c7d381',
      kind: 'character_ref',
      r2Key: 'character_refs/fullbody_sterling_temperate.png',
      mimeType: 'image/png',
    },
    fullbody_talia_temperate: {
      sha256: '191058998c8f0ecc3b35e5a81e718cf4a14a937d14cd8e3dcd038dbee4ba8915',
      kind: 'character_ref',
      r2Key: 'character_refs/fullbody_talia_temperate.png',
      mimeType: 'image/png',
    },
    fullbody_hale_temperate: {
      sha256: 'df0b7b23a804959f4da980a5f822ed6fd37cd3c4d52adfc233dc1d06d353079a',
      kind: 'character_ref',
      r2Key: 'character_refs/fullbody_hale_temperate.png',
      mimeType: 'image/png',
    },
    fullbody_boone_temperate: {
      sha256: 'ea648c4c7530c64e778e85953cb518abc87fae9237eb4bf6486714486656c714',
      kind: 'character_ref',
      r2Key: 'character_refs/fullbody_boone_temperate.png',
      mimeType: 'image/png',
    },
    fullbody_hammond_onbase: {
      sha256: '14bc4f4852512f60deec75e59d18d0384d2f958226102aeb8b426ca83870931d',
      kind: 'character_ref',
      r2Key: 'character_refs/fullbody_hammond_onbase.png',
      mimeType: 'image/png',
    },
    fullbody_fraiser_onbase: {
      sha256: '05f280a9ea84376aef5e24451caa462d6e7e9ffbf922758aef35032147cd7ba4',
      kind: 'character_ref',
      r2Key: 'character_refs/fullbody_fraiser_onbase.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_briefing_head: {
      sha256: '4627c95643ba0aa147b17ee1a179e9e3cb7ca90256bf62671541080a7df589aa',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_briefing_head.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_briefing_window: {
      sha256: 'c1ff1c5f48bdd8102db4beb6ee354f4c2e44f8ea7c398e9725c1512737576f87',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_briefing_window.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_briefing_stairs: {
      sha256: 'c61850208793baccae6edd92c20f34cd14ec259ee59fec1144364530c420d28a',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_briefing_stairs.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_briefing_podium: {
      sha256: 'ff99e46346f87060ecd49137c2e9db513f3e7cd2568564c8d5508d6200a30819',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_briefing_podium.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_infirmary_a: {
      sha256: '4724516027842712041691d0f9bff0f39aba9d456d3e993f89e5ff0536e6c9fc',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_infirmary_a.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_infirmary_b: {
      sha256: '8af16068fab973d7fc3572325749cfa53c4e9775d9d25d935d25dcaba573d06d',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_infirmary_b.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_infirmary_c: {
      sha256: '87de66d61b9242a42514a849fab68d7c6a9a81a4642e12f488526b6854c4eda5',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_infirmary_c.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_armory_a: {
      sha256: 'a6287cd050d4f1226677b507edb3944478b8e6daa190087ea2e6499614d32872',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_armory_a.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_armory_b: {
      sha256: 'd4176f8cddfcaf1a1ab9c303d1d0d2f80a166d49206eb0aa486e357bd39ccd7a',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_armory_b.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_gateroom_left: {
      sha256: '39fc1ced8bb3b030207e10d508d4c1ac43119b73e9b879bd2848d22f487381a8',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_gateroom_left.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_gateroom_right: {
      sha256: 'f34b032b602a9fdb1fc1a0106ef84052ca4aae873cd3515bdc1e7f3224964f07',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_gateroom_right.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_controlroom: {
      sha256: '621c5e8c00a5c0679a29e5cf578fa2ba559c4f078373dccdcb0abaa92caacfbb',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_controlroom.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_controlroom_idle: {
      sha256: '9128770e655583367d85a52ab8eb2ae30780c27f519c96c237121f6fa71312ed',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_controlroom_idle.png',
      mimeType: 'image/png',
    },
    backdrop_portrait_sgc_malpbay: {
      sha256: '5e6f43846f07476a81067cc414e72c178a842454dfaf49bb713ee81e5825ddde',
      kind: 'backdrop',
      r2Key: 'backdrops/portrait/sgc_malpbay.png',
      mimeType: 'image/png',
    },
    backdrop_scene_sgc_gate_hero_sterling: {
      sha256: '1d4fbc42a55e49fc4853e563cef01816164654fe379e6108dd64a993af305807',
      kind: 'backdrop',
      r2Key: 'backdrops/scenes/sgc_gate_hero_sterling.png',
      mimeType: 'image/png',
    },
    backdrop_scene_sgc_gate_hero_talia: {
      sha256: 'c82eb1775454b0ee40563acb15fd98807511f2fec5288cda2c62010967013b08',
      kind: 'backdrop',
      r2Key: 'backdrops/scenes/sgc_gate_hero_talia.png',
      mimeType: 'image/png',
    },
    backdrop_scene_ep01_abydos_pyramid: {
      sha256: '40e7244da73ea09c28201f3b58e501dedf27e385d3d844ecb85dd4b82344c355',
      kind: 'backdrop',
      r2Key: 'backdrops/scenes/ep01_abydos_pyramid.png',
      mimeType: 'image/png',
    },
    backdrop_scene_ep02_forest_mine: {
      sha256: '370a3878f95ef1ad41333a426e71ee0cd24dfbbf7f964532f0d1f1901a0e70f3',
      kind: 'backdrop',
      r2Key: 'backdrops/scenes/ep02_forest_mine.png',
      mimeType: 'image/png',
    },
    backdrop_scene_ep08_arctic_hatak: {
      sha256: '1c24cd8c18e9db9ae50153d763b593e16150a5756477799a9eab61d462b33be9',
      kind: 'backdrop',
      r2Key: 'backdrops/scenes/ep08_arctic_hatak.png',
      mimeType: 'image/png',
    },
    backdrop_scene_ep10_volcanic_shipyard: {
      sha256: '3185076ef18246c2348711837de111fcb9b8d59cfb92926be066dba160655412',
      kind: 'backdrop',
      r2Key: 'backdrops/scenes/ep10_volcanic_shipyard.png',
      mimeType: 'image/png',
    },
    backdrop_scene_sgc_observation_finale: {
      sha256: '8451c25d9ccb093177ed58415fd3c4b50900fe5f3f174921178b1c84efdad463',
      kind: 'backdrop',
      r2Key: 'backdrops/scenes/sgc_observation_finale.png',
      mimeType: 'image/png',
    },
    theme_sg2_opening: {
      sha256: '553daf33b3817a8f3d62eecd2a04aea0326e1b6deac4c99fc5edf578378866d1',
      kind: 'music_track',
      r2Key: 'music/theme_sg2_opening.mp3',
      mimeType: 'audio/mpeg',
    },
    intro_s01_gate_glyphs_01: {
      sha256: '2c279cf9418fd0cc3ffc862e4f28797f6d817adb46d22fed616ee574854dbac3',
      kind: 'backdrop',
      r2Key: 'backdrops/intro/intro_s01_gate_glyphs_01.png',
      mimeType: 'image/png',
    },
    intro_s01_gate_glyphs_02: {
      sha256: '84f971a431a89e2db34d0bb532e407d10a48576b93a9bc0bf16cec91becf3bdd',
      kind: 'backdrop',
      r2Key: 'backdrops/intro/intro_s01_gate_glyphs_02.png',
      mimeType: 'image/png',
    },
    intro_s01_gate_glyphs_03: {
      sha256: 'b218e098feb18d7ea24a7a6a565d98918728d45a16d9ae97376f3af0598e020b',
      kind: 'backdrop',
      r2Key: 'backdrops/intro/intro_s01_gate_glyphs_03.png',
      mimeType: 'image/png',
    },
    intro_s01_gate_origin_03: {
      sha256: '3c9ff3ee3bf658dba12ef223c3703c73c06744071b99fe5beeccffa53df6a68d',
      kind: 'backdrop',
      r2Key: 'backdrops/intro/intro_s01_gate_origin_03.png',
      mimeType: 'image/png',
    },
    intro_s01_gate_glyphs_05: {
      sha256: '6186b96149b9aaa4bbe87875f8e436d9c40761f5f1d9a514b30423bc94a75af6',
      kind: 'backdrop',
      r2Key: 'backdrops/intro/intro_s01_gate_glyphs_05.png',
      mimeType: 'image/png',
    },
    intro_s01_gate_chevron_04: {
      sha256: '8cf7c5e24c276ac62f0cb2112359b680116f857559eb6ab0d8f8b9f01b8a219f',
      kind: 'backdrop',
      r2Key: 'backdrops/intro/intro_s01_gate_chevron_04.png',
      mimeType: 'image/png',
    },
    intro_s01_khnum_pharaoh_bust_05: {
      sha256: 'cbb77da87929e5fcc37741bd6bb054f941047ea407c2fd28abea1c81d52fadc6',
      kind: 'backdrop',
      r2Key: 'backdrops/intro/intro_s01_khnum_pharaoh_bust_05.png',
      mimeType: 'image/png',
    },
    intro_s01_sterling: {
      sha256: '9136d6db1b92f8f5d3dd9e92c9355a179da95685cac09bbf827af5fa9424325f',
      kind: 'video_clip',
      r2Key: 'video/intro_s01_sterling.mp4',
      mimeType: 'video/mp4',
    },
    intro_s01_talia: {
      sha256: '1b519a9da2fa239be177e5498b33f5002c1c0189edfc0508142fe5bf269eee94',
      kind: 'video_clip',
      r2Key: 'video/intro_s01_talia.mp4',
      mimeType: 'video/mp4',
    },
    voice_ep00_l001: {
      sha256: '86a7e0611d27f120c685b00d43d9dd727f818dcb91d29adacd4d3867b71fd8db',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l001.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l002: {
      sha256: 'ccc83f88c94ba1ec5896bee1b8d5709ecde764b6539f8c64382e0ab559ed3507',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l002.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l004: {
      sha256: '526d3f0798a0225e975370a015072473f1aaa2743bde1af9820b0e62c3045215',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l004.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l005: {
      sha256: 'd4c23d40dc02e2e92cae2f1f3988d789bea17ed7fda6df0e5861ac018f980b24',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l005.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l006: {
      sha256: 'f419c061c0a714cddeddeeb422a041544d8955a1ce4db42f40cc438f41b0045d',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l006.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l007: {
      sha256: '8f30f66fa7d48466e7321555aadb785274b6032d3b7e3e52056fcb0c55d1ebbc',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l007.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l013: {
      sha256: 'ed50be40eed31b218c10e2c884253caaa6e9f921c677cdc5e34c895627fd1910',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l013.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l014: {
      sha256: '32a9cd02dca2492098507c8c92516dffd52fb2907674a5ec0ac0ea91c4bcf376',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l014.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l015: {
      sha256: '16c2850bafe0a7ca8735b8c49472e40cef52745aff06ae9f9ad06171ee0e5204',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l015.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l016: {
      sha256: 'f6deff001f81b6a303987dd2d25c9d6b5e5531ec83a474d4d6a5f79223d896e5',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l016.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l022: {
      sha256: 'f95434b345a9ecd4b1cda9b0a11d702131f08caef8a35b14a98704d3a88cffb9',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l022.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l023: {
      sha256: '7938f896f8eb980f31d3f6d959030ea98593aebd60a755adcc973a6f1335c269',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l023.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l024: {
      sha256: '6a34b06c7a154ede723fa297f688cc8d65fbc2311b029749790d2a13bf0ff39d',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l024.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l030: {
      sha256: '41df72450271a906f5cb008c43603ce9a0f748ac1ff865add5f1b5df1d73a375',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l030.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l031: {
      sha256: '6911be34e6f40aa000f09a15344120489ba5d08ebb673656c2eaf08f2826c978',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l031.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l032: {
      sha256: 'c25959f7ad92ae655cea3ae11cdbf471a7459d4f34fbd8b57ffc073c51a3bcb8',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l032.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l033: {
      sha256: 'da356da772b43ec26a35838f78871bffe27c81a47a438c096971ae221bbb68f7',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l033.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l034: {
      sha256: '615f6e03a69abb433db34035ef3200acb394a408437300e4c402957c3bb92de4',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l034.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l035: {
      sha256: 'c40a184f83a36a59507556813e53e438729b2418924b8e7a683a40ccfeba5dd9',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l035.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l036: {
      sha256: 'ed94e03fe5c671862f0a1cac96abf86877b5e04c66ed1bfb4f2b9a2620f37cb1',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l036.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l037: {
      sha256: 'c5b31f8b2a10c13dfc3515720578a4f23f4f9364d2a245aff189823246d5a3fc',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l037.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l038: {
      sha256: 'c0a257bc2b51831f973d6e61f72618aed856073f6de9be6f850ce42b45a18509',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l038.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l039: {
      sha256: 'e2fdb3462f69a28fdd6aa07814e4c4a9cc096585d9c8832a1309f1204342f4c4',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l039.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l040: {
      sha256: 'd278f78065b43bd2061017cd85d38e606edae475613eb6a5517bff3123933406',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l040.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l041: {
      sha256: 'b07cbf7c6a1e573a018e5c32a5501494ce4a1d4abebdade88762eb3deef62bf2',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l041.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l042: {
      sha256: 'f5feafbdc0441fa3f5e5396e4dfdd8ca0e450e9b83964ac923ba8691bf60246c',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l042.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l043: {
      sha256: '4e1ff25b5330c2434693dae760198ccb253fb031840fdc62a998b2cd1588d719',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l043.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l044: {
      sha256: 'ab1232f1832774b0147bfcb846bcf7cde8c098b139f500fc1e7cc7d41bc11b39',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l044.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l045: {
      sha256: '0b2d169eb9e34e78a9fe7cdbfd1db41cb7370423d9a1b89076381fbf61fdbfe4',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l045.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l046: {
      sha256: '72a78bc2ab15d74dda44a5f4be14124d4ade3bbca93c7c2d3af2ac8de2681126',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l046.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l047: {
      sha256: '0332b65fc69f6ebd9110c230d2f098ce9b11195279dfe6e770e14baf99a5df99',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l047.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l049: {
      sha256: 'e79151d82dddd632c0f6d81910e352bfc95d8353eebe6b40fc9d13adcb403aef',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l049.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l050: {
      sha256: '0c5271666eb1e9874e40fbc111d0e9df70f5c9b94daf23cc1f2da674388041f1',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l050.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l051: {
      sha256: '9b1deddcf1d691194351c50054f2b46745e4bdf81aa070b39b91ab58179eba31',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l051.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l052: {
      sha256: 'c924c4633ed862ae1f95e20b1ec47b46877251c60bcd589dab5bdcc60b3ac263',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l052.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l053: {
      sha256: '934cfb9d4dec23b85108d07e1778809808d1eb5d404830ed9dd70d4ff1af0c88',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l053.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l054: {
      sha256: '34f83b353989ac0ca7c6b66a3f0962a71c02f0cffdc7b508be89db79cf758d57',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l054.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l055: {
      sha256: '7c8f527780aa351d335287e7a55bbd9ef5d295645c65ec0b0a637577290cda40',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l055.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l056: {
      sha256: 'd496a307c841486e0d778b623613c5560fcc93c73ed06361752bf67b4b319217',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l056.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l057: {
      sha256: '8cd9b0a897e0a4392e11f8b0523e64a19454b0d1dfd1a743433613536724d63a',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l057.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l058: {
      sha256: '2c5264d54e242890cab599f5904be7daaa13e803835ed387253c7b52ddba1dc0',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l058.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l059: {
      sha256: '31f5d315e3f3cf9ee0c01a5bd6f3cd7e139113cf8731d23836cb92111fb08f66',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l059.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l060: {
      sha256: '65a917d40779e726cdd3ee939df95de3abbf37097c8853c010f6ddc666e4fcfe',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l060.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l061: {
      sha256: 'a17d820585b5f77a1670cb889c36fa56c91360742106a7c1272fdda25bdaf1db',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l061.wav',
      mimeType: 'audio/wav',
    },
    voice_ep00_l062: {
      sha256: '60db56e834c6de17ca102e472018239b3ece60cc836eb723849b2c86d8106a8f',
      kind: 'voice_audio',
      r2Key: 'voice/ep00/ep00_l062.wav',
      mimeType: 'audio/wav',
    },
  },
};
