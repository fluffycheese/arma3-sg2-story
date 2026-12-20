/**
 * Episode 1 Scene 4: Major POI #2 Walled City of Nagada, Scribe Rescue & Talia's Study (Beat 5).
 * Zone: zone_abydos_nagada.
 */

import type { DialogueNodeSpec } from '../../../schema/manifest.ts';
import { ep01Line } from '../voice.ts';

export const scene4NagadaNodes: Record<string, DialogueNodeSpec> = {
  ep01_nagada_kasuf_open: {
    id: 'ep01_nagada_kasuf_open',
    sceneId: 'scene_4a_kasuf',
    zoneId: 'zone_abydos_nagada',
    triggerId: 'trig_ep01_poi2_kasuf',
    kind: 'narrative',
    speaker: 'vp_kasuf',
    portraitId: 'portrait_kasuf',
    backdropId: 'backdrop_portrait_abydos_nagada_a',
    engagementPosture: 'First Contact',
    lines: [
      ep01Line(
        'ep01_s4_l01',
        'vp_kasuf',
        'Kasuf',
        'Warriors in crimson armor stormed Nagada at midday. They dragged Talia and our scholars east toward the ancient quarry.',
        'Earnest word-by-word urgency clasping his robe beside the inner gate.',
      ),
      ep01Line(
        'ep01_s4_l02',
        'vp_kasuf',
        'Kasuf',
        'After we lost my children, Daniel loved Talia as his own sister. Do not let these strangers destroy what remains.',
        'Protective elder gravity holding steady without weeping.',
      ),
      ep01Line(
        'ep01_s4_l03',
        'vp_kasuf',
        'Kasuf',
        'Their heavy guard holds the main quarry mouth. Our hidden rock crack lies north, and only our scribes remember its mark.',
        'Direct urgent tactical guidance pointing toward the shadowed alley.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_kasuf_reply',
        label: "Answer Kasuf's plea",
        nextNodeId: 'ep01_nagada_kasuf_lanes',
      },
    ],
  },

  ep01_nagada_kasuf_lanes: {
    id: 'ep01_nagada_kasuf_lanes',
    sceneId: 'scene_4a_kasuf',
    zoneId: 'zone_abydos_nagada',
    triggerId: 'trig_ep01_poi2_kasuf',
    kind: 'player_lanes',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_nagada_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s4_l04',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Smoke is rising past the inner wall already. Tell us straight, Kasuf, and we get moving.',
        'Calm, focused leader tone keeping eyes on the alley smoke.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_kasuf_sardonic',
        label: 'Sardonic: "Another day, another kidnapping. At least we packed sunscreen."',
        lane: 'sardonic',
        nextNodeId: 'ep01_kasuf_say_sardonic',
      },
      {
        id: 'ep01_c_kasuf_diplomatic',
        label: 'Diplomatic: "Daniel trusted us with his family. We are bringing Talia home."',
        lane: 'diplomatic',
        nextNodeId: 'ep01_kasuf_say_diplomatic',
      },
      {
        id: 'ep01_c_kasuf_pragmatic',
        label: 'Pragmatic: "How many guns at the main gate, and who knows the back way?"',
        lane: 'pragmatic',
        nextNodeId: 'ep01_kasuf_say_pragmatic',
      },
    ],
  },

  ep01_kasuf_say_sardonic: {
    id: 'ep01_kasuf_say_sardonic',
    sceneId: 'scene_4a_kasuf',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_nagada_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s4_l05',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Another day, another kidnapping. At least we packed sunscreen.',
        'Dry, wry irony trying to ease the tension.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_kasuf_sardonic_react',
        label: "Hear Kasuf's reply",
        nextNodeId: 'ep01_kasuf_react_sardonic',
      },
    ],
  },

  ep01_kasuf_say_diplomatic: {
    id: 'ep01_kasuf_say_diplomatic',
    sceneId: 'scene_4a_kasuf',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_nagada_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s4_l06',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Daniel trusted us with his family. We are bringing Talia home.',
        'Earnest, resolute CSAR promise meeting Kasuf directly in the eye.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_kasuf_diplomatic_react',
        label: "Hear Kasuf's reply",
        nextNodeId: 'ep01_kasuf_react_diplomatic',
      },
    ],
  },

  ep01_kasuf_say_pragmatic: {
    id: 'ep01_kasuf_say_pragmatic',
    sceneId: 'scene_4a_kasuf',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_nagada_b',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s4_l07',
        'vp_mercer',
        'Maj. Cal Mercer',
        'How many guns at the main gate, and who knows the back way?',
        'Crisp, efficient tactical focus scanning the city streets.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_kasuf_pragmatic_react',
        label: "Hear Kasuf's reply",
        nextNodeId: 'ep01_kasuf_react_pragmatic',
      },
    ],
  },

  ep01_kasuf_react_sardonic: {
    id: 'ep01_kasuf_react_sardonic',
    sceneId: 'scene_4a_kasuf',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_kasuf',
    portraitId: 'portrait_kasuf',
    backdropId: 'backdrop_portrait_abydos_nagada_a',
    lines: [
      ep01Line(
        'ep01_s4_l08',
        'vp_kasuf',
        'Kasuf',
        'Do not joke today, Major. These red warriors do not laugh, and they burn every scroll they find inside our walls.',
        'Somber, firm rebuke gesturing toward the curling alley smoke.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_kasuf_sardonic_to_opt2',
        label: 'Follow the burning-scroll smoke to rescue the scribe (Optional POI #2)',
        nextNodeId: 'ep01_opt2_scribe_open',
      },
      {
        id: 'ep01_c_kasuf_sardonic_to_study',
        label: "Step inside Daniel and Sha're's quarters first",
        nextNodeId: 'ep01_talia_study_open',
      },
    ],
  },

  ep01_kasuf_react_diplomatic: {
    id: 'ep01_kasuf_react_diplomatic',
    sceneId: 'scene_4a_kasuf',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_kasuf',
    portraitId: 'portrait_kasuf',
    backdropId: 'backdrop_portrait_abydos_nagada_a',
    lines: [
      ep01Line(
        'ep01_s4_l09',
        'vp_kasuf',
        'Kasuf',
        'Daniel chose true brothers. Follow the smoke past the potter square; save our scribe and she shows you the cliff crack.',
        'Warm, grateful conviction pressing both hands together briefly.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_kasuf_diplomatic_to_opt2',
        label: 'Follow the burning-scroll smoke to rescue the scribe (Optional POI #2)',
        nextNodeId: 'ep01_opt2_scribe_open',
      },
      {
        id: 'ep01_c_kasuf_diplomatic_to_study',
        label: "Step inside Daniel and Sha're's quarters first",
        nextNodeId: 'ep01_talia_study_open',
      },
    ],
  },

  ep01_kasuf_react_pragmatic: {
    id: 'ep01_kasuf_react_pragmatic',
    sceneId: 'scene_4a_kasuf',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_kasuf',
    portraitId: 'portrait_kasuf',
    backdropId: 'backdrop_portrait_abydos_nagada_a',
    lines: [
      ep01Line(
        'ep01_s4_l10',
        'vp_kasuf',
        'Kasuf',
        'At least a full squad holds the mouth. Red patrols hunt our scribes in the alleys now; stop them for the hidden route.',
        'Direct, practical urgency pointing down the narrow mudbrick lane.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_kasuf_pragmatic_to_opt2',
        label: 'Follow the burning-scroll smoke to rescue the scribe (Optional POI #2)',
        nextNodeId: 'ep01_opt2_scribe_open',
      },
      {
        id: 'ep01_c_kasuf_pragmatic_to_study',
        label: "Step inside Daniel and Sha're's quarters first",
        nextNodeId: 'ep01_talia_study_open',
      },
    ],
  },

  ep01_opt2_scribe_open: {
    id: 'ep01_opt2_scribe_open',
    sceneId: 'scene_4b_opt2_scribe',
    zoneId: 'zone_abydos_nagada',
    triggerId: 'trig_ep01_opt2_scribe',
    kind: 'specialist_bottleneck',
    speaker: 'vp_ep01_scribe',
    portraitId: 'portrait_ep01_scribe_right',
    backdropId: 'backdrop_portrait_abydos_nagada_b',
    engagementPosture: 'Hostile',
    lines: [
      ep01Line(
        'ep01_s4_l11',
        'vp_ep01_scribe',
        'Nagada Scribe',
        'They tried to burn every map before dragging me away. Their officer dropped a broken clay seal near that brazier!',
        'Urgent, poised scholarly clarity catching her breath after the skirmish.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_scribe_sterling',
        label: '[Dr. Sterling] Translate the broken clay seal before securing the route',
        specialist: 'sterling',
        requiresConsciousNearby: ['sg2_sterling'],
        nextNodeId: 'ep01_scribe_sterling_interject',
      },
      {
        id: 'ep01_c_scribe_fallback',
        label: '[Fallback] Calm the scribe directly and get the quarry fissure landmark',
        fallback: true,
        nextNodeId: 'ep01_scribe_mercer_fallback',
      },
    ],
  },

  ep01_scribe_sterling_interject: {
    id: 'ep01_scribe_sterling_interject',
    sceneId: 'scene_4b_opt2_scribe',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_desert',
    backdropId: 'backdrop_portrait_abydos_nagada_a',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s4_l12',
        'vp_sterling',
        'Dr. Julian Sterling',
        "Whoa, hold on, that's not Apophis's serpent crest! It's a ram-headed builder mark for someone called Khnum. Huge find!",
        'Fast, breathless Northeast American discovery energy inspecting the clay.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_scribe_sterling_reply',
        label: "Hear the scribe's bypass directions",
        nextNodeId: 'ep01_scribe_react_scholar',
      },
    ],
  },

  ep01_scribe_mercer_fallback: {
    id: 'ep01_scribe_mercer_fallback',
    sceneId: 'scene_4b_opt2_scribe',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_nagada_a',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s4_l13',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Bag the clay scrap for the lab later. Right now, ma\'am, point us to that hidden rock entrance.',
        'Crisp, urgent CSAR focus pocketing the unbroken seal shard.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_scribe_fallback_reply',
        label: "Hear the scribe's bypass directions",
        nextNodeId: 'ep01_scribe_react_pragmatic',
      },
    ],
  },

  ep01_scribe_react_scholar: {
    id: 'ep01_scribe_react_scholar',
    sceneId: 'scene_4b_opt2_scribe',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_ep01_scribe',
    portraitId: 'portrait_ep01_scribe_right',
    backdropId: 'backdrop_portrait_abydos_nagada_b',
    lines: [
      ep01Line(
        'ep01_s4_l14',
        'vp_ep01_scribe',
        'Nagada Scribe',
        'You honor the written word, scholar. Take the shadowed north ridge past three stacked cairns to reach the hidden crack.',
        'Warm, grateful poise drawing the landmark sign into dusty stone.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_scribe_scholar_to_study',
        label: "Check Talia's study before leaving Nagada",
        nextNodeId: 'ep01_talia_study_open',
      },
    ],
  },

  ep01_scribe_react_pragmatic: {
    id: 'ep01_scribe_react_pragmatic',
    sceneId: 'scene_4b_opt2_scribe',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_ep01_scribe',
    portraitId: 'portrait_ep01_scribe_right',
    backdropId: 'backdrop_portrait_abydos_nagada_b',
    lines: [
      ep01Line(
        'ep01_s4_l15',
        'vp_ep01_scribe',
        'Nagada Scribe',
        'Go north along the outer cliff rim past three flat stones. Vault straight through that narrow crack before patrols turn back.',
        'Urgent, clipped clarity gesturing swiftly toward the eastern wall.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_scribe_pragmatic_to_study',
        label: "Check Talia's study before leaving Nagada",
        nextNodeId: 'ep01_talia_study_open',
      },
    ],
  },

  ep01_talia_study_open: {
    id: 'ep01_talia_study_open',
    sceneId: 'scene_4c_talia_study',
    zoneId: 'zone_abydos_nagada',
    triggerId: 'trig_ep01_talia_study',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_desert',
    backdropId: 'backdrop_portrait_abydos_study',
    lines: [
      ep01Line(
        'ep01_s4_l16',
        'vp_sterling',
        'Dr. Julian Sterling',
        "Look at those margin notes beside Daniel's textbooks. She indexed three ancient scripts by oil lamp. I couldn't do half this clean.",
        'Warm, genuine scholarly respect flipping gently through a papyrus leaf.',
        { pacingMode: 'reflective' },
      ),
      ep01Line(
        'ep01_s4_l17',
        'vp_boone',
        'Master Chief Mac Boone',
        'Empty wooden peg beside the doorway. Must have worn his old olive field jacket when they dragged her out.',
        'Quiet, steady protective focus staring briefly at the bare peg.',
        { pacingMode: 'reflective' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_study_reply',
        label: 'Respond inside the quiet study',
        nextNodeId: 'ep01_talia_study_lanes',
      },
    ],
  },

  ep01_talia_study_lanes: {
    id: 'ep01_talia_study_lanes',
    sceneId: 'scene_4c_talia_study',
    zoneId: 'zone_abydos_nagada',
    triggerId: 'trig_ep01_talia_study',
    kind: 'player_lanes',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_study',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s4_l18',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Neat desk, empty doorway, faded charm still warm on the sill. We are running out of quiet minutes.',
        'Quiet, restrained observation glancing around the small study room.',
        { pacingMode: 'reflective' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_study_sardonic',
        label: 'Sardonic: "Daniel leaves better notes than most Pentagon analysts."',
        lane: 'sardonic',
        nextNodeId: 'ep01_study_say_sardonic',
      },
      {
        id: 'ep01_c_study_diplomatic',
        label: 'Diplomatic: "Kid taught herself three languages by oil lamp. We are not leaving her."',
        lane: 'diplomatic',
        nextNodeId: 'ep01_study_say_diplomatic',
      },
      {
        id: 'ep01_c_study_pragmatic',
        label: 'Pragmatic: "Grab nothing that is not intel. Lock the door behind us."',
        lane: 'pragmatic',
        nextNodeId: 'ep01_study_say_pragmatic',
      },
    ],
  },

  ep01_study_say_sardonic: {
    id: 'ep01_study_say_sardonic',
    sceneId: 'scene_4c_talia_study',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_study',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s4_l19',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Daniel leaves better notes than most Pentagon analysts.',
        'Soft, dry smile easing the weight of the empty room.',
        { pacingMode: 'reflective' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_study_sardonic_react',
        label: "Hear Dr. Sterling's reply",
        nextNodeId: 'ep01_study_react_sardonic',
      },
    ],
  },

  ep01_study_say_diplomatic: {
    id: 'ep01_study_say_diplomatic',
    sceneId: 'scene_4c_talia_study',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_study',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s4_l20',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Kid taught herself three languages by oil lamp. We are not leaving her.',
        'Quiet, iron-clad CSAR resolve looking straight at Boone.',
        { pacingMode: 'reflective' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_study_diplomatic_react',
        label: "Hear Boone's reply",
        nextNodeId: 'ep01_study_react_diplomatic',
      },
    ],
  },

  ep01_study_say_pragmatic: {
    id: 'ep01_study_say_pragmatic',
    sceneId: 'scene_4c_talia_study',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_mercer',
    portraitId: 'portrait_mercer_desert',
    backdropId: 'backdrop_portrait_abydos_study',
    backdropFlip: true,
    lines: [
      ep01Line(
        'ep01_s4_l21',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Grab nothing that is not intel. Lock the door behind us.',
        'Crisp, respectful discipline signaling exit toward the rear arch.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_study_pragmatic_react',
        label: "Hear Dr. Sterling's reply",
        nextNodeId: 'ep01_study_react_pragmatic',
      },
    ],
  },

  ep01_study_react_sardonic: {
    id: 'ep01_study_react_sardonic',
    sceneId: 'scene_4c_talia_study',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_desert',
    backdropId: 'backdrop_portrait_abydos_study',
    lines: [
      ep01Line(
        'ep01_s4_l22',
        'vp_sterling',
        'Dr. Julian Sterling',
        "Honestly, half these charts aren't Daniel's. Talia's cross-references put my grad school fellows completely to shame.",
        'Warm, candid admiration closing the notebook with care.',
        { pacingMode: 'reflective' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_study_exit_sardonic',
        label: 'Exit Nagada toward the canyon approaches',
        nextNodeId: 'ep01_hostage_chase_open',
      },
    ],
  },

  ep01_study_react_diplomatic: {
    id: 'ep01_study_react_diplomatic',
    sceneId: 'scene_4c_talia_study',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_boone',
    portraitId: 'portrait_boone_desert',
    backdropId: 'backdrop_portrait_abydos_study',
    lines: [
      ep01Line(
        'ep01_s4_l23',
        'vp_boone',
        'Master Chief Mac Boone',
        "Copy that, Boss. Nobody stays in a dark cave tonight if I'm breathing. Move out.",
        'Quiet, tightly held paternal resolve adjusting his rifle sling.',
        { pacingMode: 'reflective' },
      ),
    ],
    choices: [
      {
        id: 'ep01_c_study_exit_diplomatic',
        label: 'Exit Nagada toward the canyon approaches',
        nextNodeId: 'ep01_hostage_chase_open',
      },
    ],
  },

  ep01_study_react_pragmatic: {
    id: 'ep01_study_react_pragmatic',
    sceneId: 'scene_4c_talia_study',
    zoneId: 'zone_abydos_nagada',
    kind: 'narrative',
    speaker: 'vp_sterling',
    portraitId: 'portrait_sterling_desert',
    backdropId: 'backdrop_portrait_abydos_study',
    lines: [
      ep01Line(
        'ep01_s4_l24',
        'vp_sterling',
        'Dr. Julian Sterling',
        "Right back where she set the oil lamp, exact angle. Simon's smiling behind me, I can feel it.",
        'Soft, caring precision setting the brass lamp down straight.',
      ),
    ],
    choices: [
      {
        id: 'ep01_c_study_exit_pragmatic',
        label: 'Exit Nagada toward the canyon approaches',
        nextNodeId: 'ep01_hostage_chase_open',
      },
    ],
  },
};
