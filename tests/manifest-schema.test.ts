import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { describe, it } from 'node:test';
import { compileEpisodeManifest } from '../src/build-manifests.ts';
import { ep00PrologueManifest } from '../src/episodes/ep00/index.ts';
import {
  computeTtsCacheKey,
  validateEpisodeManifest,
  type CommitTrigger,
  type EpisodeManifest,
} from '../src/schema/manifest.ts';

function cloneEp00Manifest(): EpisodeManifest {
  return JSON.parse(JSON.stringify(ep00PrologueManifest)) as EpisodeManifest;
}

describe('validateEpisodeManifest prologue_cold_open and inquiry_hub validation', () => {
  it('accepts prologue_cold_open commitTrigger and rejects unknown commitTrigger values', () => {
    const valid = cloneEp00Manifest();
    assert.equal(valid.commitTrigger, 'prologue_cold_open');
    assert.deepEqual(validateEpisodeManifest(valid), []);

    for (const trigger of ['outbound_gate_transit', 'episode_debrief', 'prologue_cold_open'] as CommitTrigger[]) {
      const m = cloneEp00Manifest();
      m.commitTrigger = trigger;
      assert.deepEqual(validateEpisodeManifest(m), []);
    }

    const invalid = cloneEp00Manifest();
    (invalid as unknown as { commitTrigger: string }).commitTrigger = 'unexpected_trigger';
    const errors = validateEpisodeManifest(invalid);
    assert.ok(
      errors.some(
        (e) =>
          e.includes('invalid commitTrigger "unexpected_trigger"') &&
          e.includes('prologue_cold_open'),
      ),
      `Expected invalid commitTrigger error mentioning prologue_cold_open, got: ${errors.join('; ')}`,
    );
  });

  it('requires at least 2 outgoing choices on inquiry_hub nodes and handles cyclic topic loops during BFS reachability', () => {
    const hubManifest = cloneEp00Manifest();
    // ep00PrologueManifest exercises multi-node inquiry_hub loops across Infirmary and Briefing Room.
    assert.deepEqual(validateEpisodeManifest(hubManifest), []);

    // Also verify a self-looping inquiry_hub passes BFS reachability cleanly.
    const selfLoopManifest = cloneEp00Manifest();
    selfLoopManifest.dialogueGraph.nodes.ep00_infirmary_hub.choices.unshift({
      id: 'ep00_c_self_loop',
      label: 'Re-read Infirmary folders',
      nextNodeId: 'ep00_infirmary_hub',
    });
    assert.deepEqual(validateEpisodeManifest(selfLoopManifest), []);

    // Reject an inquiry_hub with only 1 outgoing choice (missing optional topic + advance separation).
    const singleChoiceHub = cloneEp00Manifest();
    singleChoiceHub.dialogueGraph.nodes.ep00_infirmary_hub.choices = [
      {
        id: 'ep00_c_inf_only_exit',
        label: 'Proceed',
        nextNodeId: 'ep00_infirmary_defense',
      },
    ];
    // Trim orphaned topic nodes so only the inquiry_hub single-choice error fires.
    delete singleChoiceHub.dialogueGraph.nodes.ep00_infirmary_q_hale;
    delete singleChoiceHub.dialogueGraph.nodes.ep00_infirmary_q_boone;
    delete singleChoiceHub.dialogueGraph.nodes.ep00_infirmary_q_sterling;
    delete singleChoiceHub.dialogueGraph.nodes.ep00_infirmary_q_defend;
    delete singleChoiceHub.dialogueGraph.nodes.ep00_infirmary_topic_hale;
    delete singleChoiceHub.dialogueGraph.nodes.ep00_infirmary_topic_boone;
    delete singleChoiceHub.dialogueGraph.nodes.ep00_infirmary_topic_sterling;
    const singleChoiceErrors = validateEpisodeManifest(singleChoiceHub);
    assert.deepEqual(singleChoiceErrors, [
      'dialogueGraph.nodes["ep00_infirmary_hub"]: inquiry_hub node must have at least 2 outgoing choices (at least one optional lore topic plus an advance/exit choice)',
    ]);

    // Ensure BFS still catches unreachable nodes even when inquiry_hub topic loops exist.
    const unreachableManifest = cloneEp00Manifest();
    unreachableManifest.dialogueGraph.nodes.ep00_orphan_node = {
      ...unreachableManifest.dialogueGraph.nodes.ep00_infirmary_topic_hale,
      id: 'ep00_orphan_node',
      lines: [
        {
          ...unreachableManifest.dialogueGraph.nodes.ep00_infirmary_topic_hale.lines[0],
          id: 'ep00_l_orphan',
        },
      ],
    };
    const unreachableErrors = validateEpisodeManifest(unreachableManifest);
    assert.ok(
      unreachableErrors.some((e) => e.includes('node "ep00_orphan_node" is unreachable')),
      `Expected unreachable node error, got: ${unreachableErrors.join('; ')}`,
    );
  });

  it('rejects silent non-reactive player_lanes convergence and accepts branch or flag divergence', () => {
    // 1. All 3 player_lanes choices pointing to identical nextNodeId with empty/undefined setFlags
    const silentConvergence = cloneEp00Manifest();
    const laneNode = silentConvergence.dialogueGraph.nodes.ep00_armory_mercer_lanes;
    for (const choice of laneNode.choices) {
      choice.nextNodeId = 'ep00_armory_say_sardonic';
    }
    delete silentConvergence.dialogueGraph.nodes.ep00_armory_say_diplomatic;
    delete silentConvergence.dialogueGraph.nodes.ep00_armory_say_pragmatic;
    delete silentConvergence.dialogueGraph.nodes.ep00_armory_react_diplomatic;
    delete silentConvergence.dialogueGraph.nodes.ep00_armory_react_pragmatic;
    const silentErrors = validateEpisodeManifest(silentConvergence);
    assert.ok(
      silentErrors.some(
        (e) =>
          e.includes('dialogueGraph.nodes["ep00_armory_mercer_lanes"]') &&
          e.includes('silently converge onto identical nextNodeId "ep00_armory_say_sardonic"'),
      ),
      `Expected silent convergence error, got: ${silentErrors.join('; ')}`,
    );

    // 2. Identical nextNodeId with identical canonicalized setFlags (different key insertion order) is still rejected
    const identicalFlagsConvergence = cloneEp00Manifest();
    identicalFlagsConvergence.worldStateFlags = {
      flag_test_tone: {
        id: 'flag_test_tone',
        kind: 'world_state_flag',
        valueType: 'string',
        defaultValue: 'neutral',
        stagingNamespace: 'missionNamespace',
        commitTarget: 'profileNamespace',
        description: 'Test flag',
        downstreamPayoff: 'Test payoff',
      },
      flag_test_checked: {
        id: 'flag_test_checked',
        kind: 'world_state_flag',
        valueType: 'boolean',
        defaultValue: false,
        stagingNamespace: 'missionNamespace',
        commitTarget: 'profileNamespace',
        description: 'Test bool flag',
        downstreamPayoff: 'Test payoff',
      },
    };
    const sameFlagChoices =
      identicalFlagsConvergence.dialogueGraph.nodes.ep00_armory_mercer_lanes.choices;
    sameFlagChoices[0].nextNodeId = 'ep00_armory_say_sardonic';
    sameFlagChoices[0].setFlags = { flag_test_tone: 'steady', flag_test_checked: true };
    sameFlagChoices[1].nextNodeId = 'ep00_armory_say_sardonic';
    sameFlagChoices[1].setFlags = { flag_test_checked: true, flag_test_tone: 'steady' };
    sameFlagChoices[2].nextNodeId = 'ep00_armory_say_sardonic';
    sameFlagChoices[2].setFlags = { flag_test_tone: 'steady', flag_test_checked: true };
    delete identicalFlagsConvergence.dialogueGraph.nodes.ep00_armory_say_diplomatic;
    delete identicalFlagsConvergence.dialogueGraph.nodes.ep00_armory_say_pragmatic;
    delete identicalFlagsConvergence.dialogueGraph.nodes.ep00_armory_react_diplomatic;
    delete identicalFlagsConvergence.dialogueGraph.nodes.ep00_armory_react_pragmatic;
    const identicalFlagErrors = validateEpisodeManifest(identicalFlagsConvergence);
    assert.ok(
      identicalFlagErrors.some(
        (e) =>
          e.includes('dialogueGraph.nodes["ep00_armory_mercer_lanes"]') &&
          e.includes('silently converge onto identical nextNodeId "ep00_armory_say_sardonic"'),
      ),
      `Expected canonicalized identical setFlags convergence error, got: ${identicalFlagErrors.join('; ')}`,
    );

    // 3. Same nextNodeId with >= 2 distinct setFlags mutations is accepted cleanly
    sameFlagChoices[1].setFlags = { flag_test_checked: false, flag_test_tone: 'diplomatic' };
    assert.deepEqual(validateEpisodeManifest(identicalFlagsConvergence), []);
  });
});

describe('computeTtsCacheKey 4-part audioEffect support', () => {
  it('preserves 3-part SHA-256 keys when audioEffect is omitted or none and computes 4-part keys for active effects', () => {
    const vp = 'vp_hammond';
    const text = 'Major Mercer, report to Level 27.';
    const tone = 'Crisp command PA cadence.';

    const expectedThreePart = createHash('sha256')
      .update(`${vp}|${text}|${tone}`, 'utf8')
      .digest('hex');
    const expectedFourPartIntercom = createHash('sha256')
      .update(`${vp}|${text}|${tone}|sgc_intercom`, 'utf8')
      .digest('hex');

    assert.equal(computeTtsCacheKey(vp, text, tone), expectedThreePart);
    assert.equal(computeTtsCacheKey(vp, text, tone, 'none'), expectedThreePart);
    assert.equal(computeTtsCacheKey(vp, text, tone, 'sgc_intercom'), expectedFourPartIntercom);
    assert.notEqual(expectedFourPartIntercom, expectedThreePart);

    // Verify ep00_elevator_summons sgc_intercom lines carry valid 4-part keys and reject stale 3-part keys.
    const intercomLine = ep00PrologueManifest.dialogueGraph.nodes.ep00_elevator_summons.lines[0];
    assert.equal(intercomLine.audioEffect, 'sgc_intercom');
    assert.equal(
      intercomLine.ttsCacheKey,
      computeTtsCacheKey(
        intercomLine.voiceProfile,
        intercomLine.text,
        intercomLine.toneInstruction,
        'sgc_intercom',
      ),
    );

    const staleKeyManifest = cloneEp00Manifest();
    staleKeyManifest.dialogueGraph.nodes.ep00_elevator_summons.lines[0].ttsCacheKey =
      computeTtsCacheKey(
        intercomLine.voiceProfile,
        intercomLine.text,
        intercomLine.toneInstruction,
      );
    const errors = validateEpisodeManifest(staleKeyManifest);
    assert.ok(
      errors.some((e) => e.includes('ep00_l001') && e.includes('invalid ttsCacheKey')),
      `Expected stale 3-part ttsCacheKey error on sgc_intercom line, got: ${errors.join('; ')}`,
    );
  });

  it('verifies ep00 prologue invariants: 0 worldStateFlags, empty recapSelector, player_lanes + inquiry_hub, 0 bottlenecks', () => {
    assert.equal(ep00PrologueManifest.destination, 'SGC Hub (Cheyenne Mountain)');
    assert.equal(ep00PrologueManifest.commitTrigger, 'prologue_cold_open');
    assert.deepEqual(ep00PrologueManifest.worldStateFlags, {});
    assert.deepEqual(ep00PrologueManifest.recapSelector.questions, []);

    const nodes = Object.values(ep00PrologueManifest.dialogueGraph.nodes);
    assert.ok(nodes.some((n) => n.kind === 'player_lanes'));
    assert.ok(nodes.some((n) => n.kind === 'inquiry_hub'));
    assert.equal(
      nodes.some((n) => n.kind === 'specialist_bottleneck'),
      false,
    );

    const terminal = ep00PrologueManifest.dialogueGraph.nodes.ep00_observation_finale_commit;
    assert.equal(terminal.kind, 'terminal');
    assert.equal(terminal.isTerminal, true);
    assert.equal(terminal.commitsSeasonDossier, true);
    assert.equal(terminal.triggerId, 'trig_ep00_observation_finale');
    assert.equal(terminal.backdropId, 'backdrop_scene_sgc_observation_finale');
  });
});

describe('B-011 povUnitId and fieldBanter schema validation', () => {
  it('validates DialogueNodeSpec.povUnitId against spatialEntities.units', () => {
    const valid = cloneEp00Manifest();
    valid.dialogueGraph.nodes.ep00_armory_mercer_lanes.povUnitId = 'sg2_sterling';
    assert.deepEqual(validateEpisodeManifest(valid), []);

    const emptyPov = cloneEp00Manifest();
    emptyPov.dialogueGraph.nodes.ep00_armory_mercer_lanes.povUnitId = '';
    const emptyErrors = validateEpisodeManifest(emptyPov);
    assert.ok(
      emptyErrors.some((e) => e.includes('povUnitId must be a non-empty string')),
      `Expected empty povUnitId error, got: ${emptyErrors.join('; ')}`,
    );

    const unknownPov = cloneEp00Manifest();
    unknownPov.dialogueGraph.nodes.ep00_armory_mercer_lanes.povUnitId = 'sg2_unknown';
    const unknownErrors = validateEpisodeManifest(unknownPov);
    assert.ok(
      unknownErrors.some((e) => e.includes('povUnitId "sg2_unknown" does not exist in spatialEntities.units')),
      `Expected unknown povUnitId error, got: ${unknownErrors.join('; ')}`,
    );
  });

  it('compiles and validates fieldBanter entries with 4-part audioEffect keys, flags, and conscious guards', () => {
    const source = cloneEp00Manifest();
    source.worldStateFlags = {
      flag_ep1_jaffa_intel: {
        id: 'flag_ep1_jaffa_intel',
        kind: 'world_state_flag',
        valueType: 'boolean',
        defaultValue: false,
        stagingNamespace: 'missionNamespace',
        commitTarget: 'profileNamespace',
        description: 'Marks Jaffa patrol intel.',
        downstreamPayoff: 'Reduces pursuit waves in Ep 1 and aids Ep 9 parleys.',
      },
      flag_ep1_sterling_cipher: {
        id: 'flag_ep1_sterling_cipher',
        kind: 'world_state_flag',
        valueType: 'enum',
        allowedValues: ['patrol_delay', 'route_intel', 'hazard_cipher'],
        defaultValue: 'patrol_delay',
        stagingNamespace: 'missionNamespace',
        commitTarget: 'profileNamespace',
        description: 'Sterling DHD vignette choice.',
        downstreamPayoff: 'Shapes Ep 1, Ep 2, and Ep 10 outcomes.',
      },
    };
    source.fieldBanter = [
      {
        id: 'banter_glider_inspect',
        triggerId: 'trig_ep00_observation_finale',
        playOnce: true,
        cooldownSeconds: 15,
        requiresConscious: ['sg2_hale', 'sg2_boone'],
        fallbackBanterId: 'banter_glider_fallback',
        requiresFlags: { flag_ep1_jaffa_intel: true },
        forbiddenFlags: { flag_ep1_sterling_cipher: 'route_intel' },
        lines: [
          {
            id: 'ep00_b_l001',
            voiceProfile: 'vp_hale',
            speakerName: 'Capt. Simon Hale',
            text: 'Look at that intake manifold on the wing.',
            toneInstruction: 'Awed and brisk over heavy wind.',
            audioEffect: 'radio_comms',
            pacingMode: 'high_octane',
            ttsCacheKey: '',
          },
        ],
      },
      {
        id: 'banter_glider_fallback',
        triggerId: 'trig_ep00_observation_finale',
        playOnce: true,
        cooldownSeconds: 0,
        lines: [
          {
            id: 'ep00_b_l002',
            voiceProfile: 'vp_mercer',
            speakerName: 'Maj. Cal Mercer',
            text: 'Eyes on the Gate. Move.',
            toneInstruction: 'Urgent command bark.',
            ttsCacheKey: '',
          },
        ],
      },
    ];

    const compiled = compileEpisodeManifest(source);
    assert.deepEqual(validateEpisodeManifest(compiled), []);
    assert.equal(
      compiled.fieldBanter?.[0].lines[0].ttsCacheKey,
      computeTtsCacheKey(
        'vp_hale',
        'Look at that intake manifold on the wing.',
        'Awed and brisk over heavy wind.',
        'radio_comms',
      ),
    );
    assert.equal(compiled.fieldBanter?.[1].lines[0].ttsCacheKey.length, 64);

    // Omitting fieldBanter leaves it undefined on compiled manifests (ep00 unchanged).
    const compiledEp00 = compileEpisodeManifest(cloneEp00Manifest());
    assert.equal('fieldBanter' in compiledEp00, false);
  });

  it('rejects invalid fieldBanter references, duplicates, flag types, cooldowns, keys, and empty lines', () => {
    const base = compileEpisodeManifest(cloneEp00Manifest());
    base.worldStateFlags = {
      flag_test_bool: {
        id: 'flag_test_bool',
        kind: 'world_state_flag',
        valueType: 'boolean',
        defaultValue: false,
        stagingNamespace: 'missionNamespace',
        commitTarget: 'profileNamespace',
        description: 'Test bool',
        downstreamPayoff: 'Test payoff',
      },
    };
    const existingLineId = base.dialogueGraph.nodes.ep00_elevator_summons.lines[0].id;
    base.fieldBanter = [
      {
        id: 'banter_bad',
        triggerId: 'trig_missing',
        cooldownSeconds: -1,
        requiresConscious: ['sg2_missing'],
        fallbackBanterId: 'banter_bad',
        requiresFlags: { flag_undeclared: true },
        forbiddenFlags: { flag_test_bool: 'wrong_type' },
        lines: [
          {
            id: existingLineId,
            voiceProfile: 'vp_mercer',
            speakerName: 'Maj. Cal Mercer',
            text: 'Duplicate line id with stale key.',
            toneInstruction: 'Dry.',
            ttsCacheKey: '0'.repeat(64),
          },
        ],
      },
      {
        id: 'banter_bad',
        triggerId: 'trig_ep00_observation_finale',
        fallbackBanterId: 'banter_missing',
        lines: [],
      },
    ];

    const errors = validateEpisodeManifest(base);
    const expectError = (substr: string) => {
      assert.ok(
        errors.some((e) => e.includes(substr)),
        `Expected error containing "${substr}", got:\n${errors.join('\n')}`,
      );
    };
    expectError('triggerId "trig_missing" does not exist in spatialEntities.triggers');
    expectError('cooldownSeconds must be a non-negative finite number');
    expectError('requiresConscious unit "sg2_missing" not in spatialEntities.units');
    expectError('fallbackBanterId "banter_bad" cannot reference itself');
    expectError('references undeclared World State Flag "flag_undeclared"');
    expectError('flag "flag_test_bool" expects boolean value, got string');
    expectError(`duplicate dialogue line id "${existingLineId}"`);
    expectError('invalid ttsCacheKey');
    expectError('duplicate fieldBanter id "banter_bad"');
    expectError('fallbackBanterId "banter_missing" does not exist in fieldBanter');
    expectError('must contain at least one dialogue line');
  });

  it('accepts a valid openingCredits override (e.g. Guest Detachment ep07)', () => {
    const base = structuredClone(compileEpisodeManifest(ep00PrologueManifest));
    base.openingCredits = {
      videoVariant: 'talia',
      starring: [
        { role: 'Starring', name: 'Talia of Abydos' },
        { role: 'And', name: 'Maj. Gen. George S. Hammond' },
      ],
      guestStarring: ['Hathor', 'Dr. Janet Fraiser'],
      subtitleOverride: 'Episode 7: Rite of Passage',
    };
    const errors = validateEpisodeManifest(base);
    assert.deepEqual(errors, []);
  });

  it('rejects invalid openingCredits overrides and likeness-hygiene violations', () => {
    const base = structuredClone(compileEpisodeManifest(ep00PrologueManifest));
    base.openingCredits = {
      videoVariant: 'invalid_variant' as 'sterling',
      starring: [
        { role: '', name: 'Richard Dean Anderson' },
        null as unknown as { role: string; name: string },
      ],
      guestStarring: ['   ', 'Sounds like Amanda Tapping'],
      subtitleOverride: '   ',
    };

    const errors = validateEpisodeManifest(base);
    const expectError = (substr: string) => {
      assert.ok(
        errors.some((e) => e.includes(substr)),
        `Expected error containing "${substr}", got:\n${errors.join('\n')}`,
      );
    };
    expectError('openingCredits.videoVariant: invalid variant "invalid_variant"');
    expectError('openingCredits.starring[0].role: must be a non-empty string');
    expectError('openingCredits.starring[0].name: contains forbidden actor name');
    expectError('openingCredits.starring[1]: must be an OpeningCreditsStarringEntry object');
    expectError('openingCredits.guestStarring[0]: must be a non-empty string');
    expectError('openingCredits.guestStarring[1]: contains forbidden actor name');
    expectError('openingCredits.subtitleOverride: must be a non-empty string');
  });
});
