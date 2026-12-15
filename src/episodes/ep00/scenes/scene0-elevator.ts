/**
 * Episode 0 Scene 0: Level 28 Elevator Summons (owned by Stage 2a DIALOGUE-WRITER).
 */

import type { DialogueNodeSpec } from '../../../schema/manifest.ts';
import { ep00Line } from '../voice.ts';

export const scene0ElevatorNodes: Record<string, DialogueNodeSpec> = {
  ep00_elevator_summons: {
    id: 'ep00_elevator_summons',
    sceneId: 'scene_0_elevator',
    zoneId: 'zone_sgc_elevator',
    kind: 'narrative',
    speaker: 'vp_hammond',
    portraitId: 'portrait_hammond',
    backdropId: 'backdrop_portrait_sgc_controlroom_idle',
    lines: [
      ep00Line(
        'ep00_l001',
        'vp_hammond',
        'Maj. Gen. Hammond',
        "Major Mercer, all-SG-leaders orientation convenes on Level 27 at 0800 hours. Wrap up SG-2's morning rounds before reporting.",
        'Crisp, resonant command authority delivering a clean morning schedule directive.',
      ),
      ep00Line(
        'ep00_l002',
        'vp_hammond',
        'Maj. Gen. Hammond',
        'Check your specialists in the Armory, Control Room, and MALP Bay, then clear your medical folders with Dr. Fraiser.',
        'Measured, purposeful command instruction wrapping up a concise morning dispatch.',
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
};
