import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  listConsequenceIds,
  loadConsequenceRegistry,
  resolveConsequenceSpec,
} from '../src/assets/consequence-registry.ts';

describe('loadConsequenceRegistry Season 1 Consequence Matrix', () => {
  it('loads all 13 Season 1 consequence entries with unique prefixed IDs and verbatim matrix fields', () => {
    const registry = loadConsequenceRegistry(process.cwd());

    assert.equal(registry.id, 'consequences');
    assert.equal(registry.season, 'season-1');
    assert.equal(registry.entries.length, 13);
    assert.equal(registry.entriesById.size, 13);

    const ids = listConsequenceIds(process.cwd());
    assert.equal(ids.length, 13);
    assert.equal(new Set(ids).size, 13);

    const kindCounts = new Map<string, number>();
    for (const entry of registry.entries) {
      assert.match(entry.id, /^(?:flag|unlock|alliance)_[a-z0-9_]+$/);
      if (entry.id.startsWith('flag_')) {
        assert.equal(entry.kind, 'world_state_flag');
        assert.equal(entry.type, 'World State Flag');
      } else if (entry.id.startsWith('unlock_')) {
        assert.equal(entry.kind, 'sgc_research_unlock');
        assert.equal(entry.type, 'SGC Research Unlock');
      } else {
        assert.equal(entry.kind, 'off_world_alliance');
        assert.equal(entry.type, 'Off-World Alliance');
      }
      assert.match(entry.sourceEpisode, /^ep(?:0[1-9]|10)$/);
      assert.ok(entry.emittedIn.trim().length > 0);
      assert.ok(entry.payoffEpisodes.length > 0);
      for (const ep of entry.payoffEpisodes) {
        assert.match(ep, /^ep(?:0[1-9]|10)$/);
      }
      assert.ok(entry.downstreamPayoff.trim().length > 0);
      kindCounts.set(entry.kind, (kindCounts.get(entry.kind) ?? 0) + 1);
    }

    assert.equal(kindCounts.get('world_state_flag'), 10);
    assert.equal(kindCounts.get('sgc_research_unlock'), 1);
    assert.equal(kindCounts.get('off_world_alliance'), 2);

    const jaffaIntel = resolveConsequenceSpec('flag_ep1_jaffa_intel', process.cwd());
    assert.deepEqual(jaffaIntel, {
      id: 'flag_ep1_jaffa_intel',
      kind: 'world_state_flag',
      type: 'World State Flag',
      sourceEpisode: 'ep01',
      emittedIn: 'Ep 1 (Optional POI #1 / Optional POI #3 Jaffa Intel)',
      payoffEpisodes: ['ep01', 'ep09'],
      downstreamPayoff:
        'Marks Jaffa patrol routes on Abydos, reduces Gate pursuit waves in Ep 1, and identifies House Khnum insignias in Ep 9 rebel parleys.',
    });

    const pelkeshUnlock = resolveConsequenceSpec('unlock_khnum_pelkesh', process.cwd());
    assert.deepEqual(pelkeshUnlock, {
      id: 'unlock_khnum_pelkesh',
      kind: 'sgc_research_unlock',
      type: 'SGC Research Unlock',
      sourceEpisode: 'ep01',
      emittedIn: "Ep 1 (Major POI #3, return `Pel'kesh` to SGC)",
      payoffEpisodes: ['ep05', 'ep06', 'ep10'],
      downstreamPayoff:
        'Hale decodes passive House Khnum routing headers after-hours in Ep 5 / Ep 6 (laundered as *"anomalous Naquadah energy surveys"*), then cracks the full command seal at the Ep 10 briefing to transmit one short-range active forged Jaffa relocation order on P9X-777 for a stealthier Finale assault before the device burns out.',
    });

    const abydosAlliance = resolveConsequenceSpec('alliance_abydos_elders', process.cwd());
    assert.deepEqual(abydosAlliance, {
      id: 'alliance_abydos_elders',
      kind: 'off_world_alliance',
      type: 'Off-World Alliance',
      sourceEpisode: 'ep01',
      emittedIn: "Ep 1 (Major POI #3, leave `Pel'kesh` on Abydos)",
      payoffEpisodes: ['ep05', 'ep06', 'ep10'],
      downstreamPayoff:
        "Provides Abydonians prior warning against returning House Khnum forces without breaking canon, slips passive `Pel'kesh`-triggered Cartouche coordinates inside disguised personal dispatches to Talia plus Ra-diaspora laborer kinship tokens in Ep 5 / Ep 6, and secures Abydonian combat support in Ep 10.",
    });

    const bakenVendetta = resolveConsequenceSpec('flag_ep6_baken_vendetta_mercer', process.cwd());
    assert.deepEqual(bakenVendetta, {
      id: 'flag_ep6_baken_vendetta_mercer',
      kind: 'world_state_flag',
      type: 'World State Flag',
      sourceEpisode: 'ep06',
      emittedIn:
        "Ep 6 (Frontier Powderkeg, Mercer direct / **Brute-Force Fallback** breach of Bak'en's `Shak'l` trap)",
      payoffEpisodes: ['ep08', 'ep10'],
      downstreamPayoff:
        "Marks Major Mercer as Bak'en's personal vendetta target after spoiling the `Shak'l` duel; drives targeted Ep 8 `radio_comms` blizzard pursuit and Ep 10 Clash #3 nemesis focus / `Yielded State` survival threshold.",
    });

    const rebelJaffa = resolveConsequenceSpec('alliance_rebel_jaffa', process.cwd());
    assert.deepEqual(rebelJaffa, {
      id: 'alliance_rebel_jaffa',
      kind: 'off_world_alliance',
      type: 'Off-World Alliance',
      sourceEpisode: 'ep09',
      emittedIn: 'Ep 9 (Highland Outpost parley)',
      payoffEpisodes: ['ep10'],
      downstreamPayoff:
        "Deploys rebel Jaffa assault skiffs to pin Khnum's outer dockyard garrison in Ep 10, buying SG-2 the critical minutes to rescue Jules alive.",
    });

    const sterlingCipher = resolveConsequenceSpec('flag_ep1_sterling_cipher', process.cwd());
    assert.ok(sterlingCipher);
    assert.ok(sterlingCipher.payoffEpisodes.includes('ep01'));
    assert.match(sterlingCipher.downstreamPayoff, /patrol_delay/);
    assert.match(sterlingCipher.downstreamPayoff, /route_intel/);
    assert.match(sterlingCipher.downstreamPayoff, /hazard_cipher/);

    assert.equal(resolveConsequenceSpec('flag_nonexistent', process.cwd()), null);
  });

  it('rejects missing file, invalid prefixes, kind mismatches, ep00 emissions, and duplicate IDs', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-conseq-reg-'));
    try {
      assert.throws(
        () => loadConsequenceRegistry(tmpDir),
        /Missing Season 1 consequence registry file/,
      );

      const seasonDir = path.join(tmpDir, 'docs/season-1');
      fs.mkdirSync(seasonDir, { recursive: true });
      const yamlPath = path.join(seasonDir, 'consequences.yaml');

      fs.writeFileSync(
        yamlPath,
        [
          'id: consequences',
          'season: season-1',
          'entries:',
          '  - id: bogus_flag',
          '    kind: world_state_flag',
          '    type: World State Flag',
          '    sourceEpisode: ep01',
          '    emittedIn: Ep 1',
          '    payoffEpisodes: [ep10]',
          '    downstreamPayoff: Test payoff.',
        ].join('\n'),
        'utf8',
      );
      assert.throws(() => loadConsequenceRegistry(tmpDir), /must start with flag_, unlock_, or alliance_/);

      fs.writeFileSync(
        yamlPath,
        [
          'id: consequences',
          'season: season-1',
          'entries:',
          '  - id: flag_wrong_kind',
          '    kind: sgc_research_unlock',
          '    type: SGC Research Unlock',
          '    sourceEpisode: ep01',
          '    emittedIn: Ep 1',
          '    payoffEpisodes: [ep10]',
          '    downstreamPayoff: Test payoff.',
        ].join('\n'),
        'utf8',
      );
      assert.throws(() => loadConsequenceRegistry(tmpDir), /mismatches prefix "flag_"/);

      fs.writeFileSync(
        yamlPath,
        [
          'id: consequences',
          'season: season-1',
          'entries:',
          '  - id: flag_ep0_invalid',
          '    kind: world_state_flag',
          '    type: World State Flag',
          '    sourceEpisode: ep00',
          '    emittedIn: Ep 0',
          '    payoffEpisodes: [ep01]',
          '    downstreamPayoff: Test payoff.',
        ].join('\n'),
        'utf8',
      );
      assert.throws(() => loadConsequenceRegistry(tmpDir), /ep00 emits zero consequences/);

      fs.writeFileSync(
        yamlPath,
        [
          'id: consequences',
          'season: season-1',
          'entries:',
          '  - id: flag_dup',
          '    kind: world_state_flag',
          '    type: World State Flag',
          '    sourceEpisode: ep01',
          '    emittedIn: Ep 1',
          '    payoffEpisodes: [ep10]',
          '    downstreamPayoff: First.',
          '  - id: flag_dup',
          '    kind: world_state_flag',
          '    type: World State Flag',
          '    sourceEpisode: ep02',
          '    emittedIn: Ep 2',
          '    payoffEpisodes: [ep10]',
          '    downstreamPayoff: Second.',
        ].join('\n'),
        'utf8',
      );
      assert.throws(() => loadConsequenceRegistry(tmpDir), /duplicate consequence id "flag_dup"/);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
