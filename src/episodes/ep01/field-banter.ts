/**
 * Episode 1 Non-Blocking Field Banter & Fallback Entries (ADR-0011).
 * 11 primary entries from storyboard §4 + 9 fallback entries = 20 total.
 */

import type { FieldBanterSpec } from '../../schema/manifest.ts';
import { ep01Line } from './voice.ts';

export const ep01FieldBanter: FieldBanterSpec[] = [
  {
    id: 'fb_ep01_gateroom_onbase_kit',
    triggerId: 'trig_ep01_gate_outbound',
    playOnce: true,
    requiresConscious: ['sg2_boone'],
    fallbackBanterId: 'fb_ep01_gateroom_onbase_solo',
    lines: [
      ep01Line(
        'ep01_fb_l01',
        'vp_boone',
        'Master Chief Mac Boone',
        'Bold move walking into desert heat wearing base blues, Boss. Hope the wind likes navy.',
        'Dry NCO gallows humor stepping up the steel ramp.',
      ),
      ep01Line(
        'ep01_fb_l02',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Saves laundry time, Mac. Just keep shooting the guys wearing bright red.',
        'Dry deadpan retort checking his carbine sling.',
      ),
    ],
  },
  {
    id: 'fb_ep01_gateroom_onbase_solo',
    triggerId: 'trig_ep01_gate_outbound',
    playOnce: true,
    lines: [
      ep01Line(
        'ep01_fb_l03',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Base blues in a sandstorm. Note to self, listen to the quartermaster next time.',
        'Wry self-directed remark entering the blue glow.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },

  {
    id: 'fb_ep01_dunes_first_step',
    triggerId: 'trig_ep01_gate_greeter',
    playOnce: true,
    requiresConscious: ['sg2_sterling', 'sg2_hale'],
    fallbackBanterId: 'fb_ep01_dunes_move_fallback',
    lines: [
      ep01Line(
        'ep01_fb_l04',
        'vp_sterling',
        'Dr. Julian Sterling',
        'Another world, real sand, actual sunlight. Already half a cup of grit inside my left boot.',
        'Fast, breathless awe pivoting straight into fussy complaint.',
      ),
      ep01Line(
        'ep01_fb_l05',
        'vp_hale',
        'Capt. Simon Hale',
        'Forty-one degrees Celsius, twelve percent humidity. Great afternoon for electronics.',
        'Crisp, mildly strained precision shielding his meter from glare.',
      ),
      ep01Line(
        'ep01_fb_l06',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Welcome to travel brochures, gentlemen. Spread out and watch the crests.',
        'Dry squad-leader amusement setting a crisp patrol pace.',
      ),
    ],
  },
  {
    id: 'fb_ep01_dunes_move_fallback',
    triggerId: 'trig_ep01_gate_greeter',
    playOnce: true,
    lines: [
      ep01Line(
        'ep01_fb_l07',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Hot wind, soft footing, long sightlines. Stay tight on my wing toward the mine well.',
        'Alert, economical movement callout.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },

  {
    id: 'fb_ep01_sandstorm_stealth',
    triggerId: 'trig_ep01_sandstorm_start',
    playOnce: true,
    requiresConscious: ['sg2_boone'],
    fallbackBanterId: 'fb_ep01_sandstorm_move_fallback',
    lines: [
      ep01Line(
        'ep01_fb_l08',
        'vp_boone',
        'Master Chief Mac Boone',
        'Clean read at the wellhead bought us real breathing room. Watch those wind-carved rocks ahead.',
        'Steady, pleased NCO composure leaning into rising grit.',
      ),
      ep01Line(
        'ep01_fb_l09',
        'vp_hale',
        'Capt. Simon Hale',
        'Compass stays dead steady. Keep three-meter spacing or visibility drops us right past Nagada.',
        'Rapid analytical pacing callout against rushing sand.',
      ),
    ],
  },
  {
    id: 'fb_ep01_sandstorm_ambushed',
    triggerId: 'trig_ep01_sandstorm_start',
    playOnce: true,
    requiresConscious: ['sg2_boone', 'sg2_sterling'],
    fallbackBanterId: 'fb_ep01_sandstorm_move_fallback',
    lines: [
      ep01Line(
        'ep01_fb_l10',
        'vp_boone',
        'Master Chief Mac Boone',
        'Next wellhead, let me read the prints first, Boss. Nearly lost our shirts back there.',
        'Dry, taut NCO grumble sweeping sand off his optic.',
      ),
      ep01Line(
        'ep01_fb_l11',
        'vp_sterling',
        'Dr. Julian Sterling',
        "I didn't even get one clear look at those canopy markings! Okay, running now!",
        'Fast, winded academic complaint jogging beside Boone.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },
  {
    id: 'fb_ep01_sandstorm_contact',
    triggerId: 'trig_ep01_sandstorm_start',
    playOnce: true,
    requiresConscious: ['sg2_boone'],
    fallbackBanterId: 'fb_ep01_sandstorm_move_fallback',
    lines: [
      ep01Line(
        'ep01_fb_l12',
        'vp_boone',
        'Master Chief Mac Boone',
        'Movement on that rock outcrop! Vault left and pin the red cape!',
        'Sharp, urgent combat bark cutting straight through wind.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_fb_l13',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Weapons free! Watch your arcs in the haze!',
        'Crisp tactical snap returning fire over sandstone cover.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },
  {
    id: 'fb_ep01_sandstorm_move_fallback',
    triggerId: 'trig_ep01_sandstorm_start',
    playOnce: true,
    lines: [
      ep01Line(
        'ep01_fb_l14',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Dust wall is thick. Hop rock to rock and keep moving north toward Nagada.',
        'Tight, alert solo navigation call into the haze.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },

  {
    id: 'fb_ep01_nagada_arrival',
    triggerId: 'trig_ep01_sandstorm_clear',
    playOnce: true,
    requiresConscious: ['sg2_sterling'],
    fallbackBanterId: 'fb_ep01_nagada_arrival_solo',
    lines: [
      ep01Line(
        'ep01_fb_l15',
        'vp_sterling',
        'Dr. Julian Sterling',
        "Wind's finally breaking. Look at that mudbrick curtain wall right out of the bronze age!",
        'Fast, breathless wonder wiping grit off his lenses.',
      ),
      ep01Line(
        'ep01_fb_l16',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Save the tour notes, Doc. Kasuf is waiting inside and somebody lit fires past the gate.',
        'Dry, brisk refocus gesturing toward rising smoke.',
      ),
    ],
  },
  {
    id: 'fb_ep01_nagada_arrival_solo',
    triggerId: 'trig_ep01_sandstorm_clear',
    playOnce: true,
    lines: [
      ep01Line(
        'ep01_fb_l17',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Visibility is clearing. Nagada walls ahead, weapons ready.',
        'Alert, economical tactical check approaching the main gate.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },

  {
    id: 'fb_ep01_hostage_intercept',
    triggerId: 'trig_ep01_hostage_chase',
    playOnce: true,
    requiresConscious: ['sg2_boone'],
    fallbackBanterId: 'fb_ep01_hostage_solo',
    lines: [
      ep01Line(
        'ep01_fb_l18',
        'vp_boone',
        'Master Chief Mac Boone',
        'Runner sprinting dead ahead, crimson shooters closing fast on his heels! Drop the lead guard!',
        'Urgent NCO alert snap-aiming down the canyon draw.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_fb_l19',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Check your fire near the civilian! Take them clean!',
        'Sharp, tight rules-of-engagement call sprinting forward.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },
  {
    id: 'fb_ep01_hostage_solo',
    triggerId: 'trig_ep01_hostage_chase',
    playOnce: true,
    lines: [
      ep01Line(
        'ep01_fb_l20',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Escaped villager ahead! Cut off those pursuers now!',
        'Quick combat burst pushing straight down the canyon lane.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },

  {
    id: 'fb_ep01_quarry_post_rockfall',
    triggerId: 'trig_ep01_vault_standoff',
    playOnce: true,
    requiresConscious: ['sg2_boone', 'sg2_hale'],
    fallbackBanterId: 'fb_ep01_quarry_post_rockfall_min',
    lines: [
      ep01Line(
        'ep01_fb_l21',
        'vp_hale',
        'Capt. Simon Hale',
        'Jules is behind four meters of collapsed sandstone. My charges would collapse the entire roof.',
        'Tight, agitated precision staring at the sealed arch.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_fb_l22',
        'vp_boone',
        'Master Chief Mac Boone',
        'Back out fast and catch them at the pyramid. Talia, stick right on my tail.',
        'Steady, iron-firm NCO command covering the chamber doorway.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },
  {
    id: 'fb_ep01_quarry_post_rockfall_min',
    triggerId: 'trig_ep01_vault_standoff',
    playOnce: true,
    lines: [
      ep01Line(
        'ep01_fb_l23',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Wall is sealed solid. We are taking the open mouth and beating them to the pyramid.',
        'Grim, urgent CSAR call turning briskly out of the dust.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },

  {
    id: 'fb_ep01_quarry_exit_glider',
    triggerId: 'trig_ep01_vault_pelkesh',
    playOnce: true,
    requiresConscious: ['sg2_boone'],
    fallbackBanterId: 'fb_ep01_quarry_exit_solo',
    lines: [
      ep01Line(
        'ep01_fb_l24',
        'vp_boone',
        'Master Chief Mac Boone',
        'Glider banking hard toward the pyramid! That has to be Jules aboard!',
        'Sharp, urgent warning pointing up into the bright glare.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_fb_l25',
        'vp_talia',
        'Talia of Abydos',
        'Run past the canyon lip, Major! We still catch their ground guards before the stone ring!',
        'Brisk, breathless determination jogging straight into open sand.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },
  {
    id: 'fb_ep01_quarry_exit_solo',
    triggerId: 'trig_ep01_vault_pelkesh',
    playOnce: true,
    lines: [
      ep01Line(
        'ep01_fb_l26',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Glider overhead heading straight for the Gate. Double time, everyone!',
        'Urgent sprint callout pushing through the canyon mouth.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },

  {
    id: 'fb_ep01_parked_glider',
    triggerId: 'trig_ep01_glider_banter',
    playOnce: true,
    requiresConscious: ['sg2_hale', 'sg2_boone'],
    fallbackBanterId: 'fb_ep01_parked_glider_fallback',
    lines: [
      ep01Line(
        'ep01_fb_l27',
        'vp_hale',
        'Capt. Simon Hale',
        'Wait, nobody is guarding that parked glider. Its hull seam uses pure hexagonal rivets. Incredible.',
        'Breathless, fascinated awe slowing to a dead stop under fire.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_fb_l28',
        'vp_boone',
        'Master Chief Mac Boone',
        'Captain, move your boots before a bolt parts your hair! That is not a lab bench!',
        'Sharp, furious NCO bark grabbing Hale by the strap.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_fb_l29',
        'vp_talia',
        'Talia of Abydos',
        'Why did he freeze beside a winged death machine while they shoot at us?',
        'Genuine bewildered literalism sprinting past the hull shadow.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_fb_l30',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Get off the shiny toy, Simon! Move!',
        'Crisp, exasperated leader snap pushing Hale onward.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },
  {
    id: 'fb_ep01_parked_glider_fallback',
    triggerId: 'trig_ep01_glider_banter',
    playOnce: true,
    lines: [
      ep01Line(
        'ep01_fb_l31',
        'vp_talia',
        'Talia of Abydos',
        'Their glider sits empty beside the dune! Do not slow down, Major, hunters close behind us!',
        'Urgent warning glancing back across the open slope.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_fb_l32',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Keep pushing straight for the dial pedestal! Eyes forward!',
        'Fast, breathless CSAR push ignoring the parked craft.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },

  {
    id: 'fb_ep01_dhd_holdout',
    triggerId: 'trig_ep01_gate_return_holdout',
    playOnce: true,
    requiresConscious: ['sg2_boone'],
    fallbackBanterId: 'fb_ep01_dhd_holdout_solo',
    lines: [
      ep01Line(
        'ep01_fb_l33',
        'vp_boone',
        'Master Chief Mac Boone',
        'Suppressing left flank! Dial Earth fast, Boss, I am down to my last full magazine!',
        'Tight, urgent combat roar firing measured bursts from the stone rim.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_fb_l34',
        'vp_talia',
        'Talia of Abydos',
        'Hold three more seconds! I am pressing the seventh symbol now!',
        'Focused, resolute shout hammering the final glyph.',
        { pacingMode: 'high_octane' },
      ),
      ep01Line(
        'ep01_fb_l35',
        'vp_mercer',
        'Maj. Cal Mercer',
        'GDO away! Clear the splash and everybody move!',
        'Decisive extraction bark waving the squad up the ramp.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },
  {
    id: 'fb_ep01_dhd_holdout_solo',
    triggerId: 'trig_ep01_gate_return_holdout',
    playOnce: true,
    lines: [
      ep01Line(
        'ep01_fb_l36',
        'vp_mercer',
        'Maj. Cal Mercer',
        'Transmitting Earth code now! Hold six seconds, then dive straight through!',
        'Urgent lone-leader call crouched against the stone pedestal.',
        { pacingMode: 'high_octane' },
      ),
    ],
  },
];
