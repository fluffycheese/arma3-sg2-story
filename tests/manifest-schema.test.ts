import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { describe, it } from 'node:test';
import { ep00PrologueManifest } from '../src/episodes/ep00-prologue.ts';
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
    // ep00PrologueManifest already exercises multi-node inquiry_hub loops across Armory, Control Room, MALP Bay, Infirmary, and Briefing Room.
    assert.deepEqual(validateEpisodeManifest(hubManifest), []);

    // Also verify a self-looping inquiry_hub passes BFS reachability cleanly.
    const selfLoopManifest = cloneEp00Manifest();
    selfLoopManifest.dialogueGraph.nodes.ep00_armory_hub.choices.unshift({
      id: 'ep00_c_self_loop',
      label: 'Re-read Armory briefing',
      nextNodeId: 'ep00_armory_hub',
    });
    assert.deepEqual(validateEpisodeManifest(selfLoopManifest), []);

    // Reject an inquiry_hub with only 1 outgoing choice (missing optional topic + advance separation).
    const singleChoiceHub = cloneEp00Manifest();
    singleChoiceHub.dialogueGraph.nodes.ep00_armory_hub.choices = [
      {
        id: 'ep00_c_armory_only_exit',
        label: 'Proceed',
        nextNodeId: 'ep00_controlroom_sterling',
      },
    ];
    // Trim orphaned topic nodes so only the inquiry_hub single-choice error fires.
    delete singleChoiceHub.dialogueGraph.nodes.ep00_armory_topic_jaffa;
    delete singleChoiceHub.dialogueGraph.nodes.ep00_armory_topic_retirement;
    const singleChoiceErrors = validateEpisodeManifest(singleChoiceHub);
    assert.deepEqual(singleChoiceErrors, [
      'dialogueGraph.nodes["ep00_armory_hub"]: inquiry_hub node must have at least 2 outgoing choices (at least one optional lore topic plus an advance/exit choice)',
    ]);

    // Ensure BFS still catches unreachable nodes even when inquiry_hub topic loops exist.
    const unreachableManifest = cloneEp00Manifest();
    unreachableManifest.dialogueGraph.nodes.ep00_orphan_node = {
      ...unreachableManifest.dialogueGraph.nodes.ep00_armory_topic_jaffa,
      id: 'ep00_orphan_node',
      lines: [
        {
          ...unreachableManifest.dialogueGraph.nodes.ep00_armory_topic_jaffa.lines[0],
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
