import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  assertLiveRenderConfirmed,
  estimateArtRenderCost,
  estimateMusicRenderCost,
  estimateVideoRenderCost,
  estimateVoiceRenderCost,
  isLiveRenderAllowed,
} from '../src/assets/live-guardrail.ts';
import { parseRenderCliArgs, runArtRenderCli } from '../src/assets/render-art.ts';
import { parseMusicRenderCliArgs, runMusicRenderCli } from '../src/assets/render-music.ts';
import { parseVideoRenderCliArgs, runVideoRenderCli } from '../src/assets/render-video.ts';
import { parseVoiceRenderCliArgs, runVoiceRenderCli } from '../src/assets/render-voice.ts';
import * as voiceAuditionPlan from '../src/assets/voice/audition-plan.ts';
import * as voiceCliHelp from '../src/assets/voice/cli-help.ts';
import * as voiceCli from '../src/assets/voice/cli.ts';
import * as voiceDictionaries from '../src/assets/voice/dictionaries.ts';
import * as voiceElevenlabsVoices from '../src/assets/voice/elevenlabs-voices.ts';
import * as voiceElevenlabs from '../src/assets/voice/elevenlabs.ts';
import * as voiceEpisodeBatch from '../src/assets/voice/episode-batch.ts';
import * as voiceGptAudio from '../src/assets/voice/gpt-audio.ts';
import * as voiceOpenAi from '../src/assets/voice/openai.ts';
import * as voicePacing from '../src/assets/voice/pacing.ts';
import * as voicePhonetics from '../src/assets/voice/phonetics.ts';
import * as voiceShared from '../src/assets/voice/shared.ts';
import * as voiceSingle from '../src/assets/voice/single.ts';
import * as voiceTypes from '../src/assets/voice/types.ts';
import {
  PHONETIC_GLOSSARY,
  SPOKEN_INPUT_GLOSSARY,
} from '../src/cast/phonetics.ts';
import {
  COLLOQUIAL_EARTH_PROFILES,
  SCHOLARLY_OR_NATIVE_PROFILES,
  TIER1_VOICE_PROFILES,
} from '../src/cast/voice-profiles.ts';
import { compileEpisodeManifest } from '../src/build-manifests.ts';
import { ep00AssetLock } from '../src/episodes/ep00/assets.ts';
import { ep00PrologueManifest } from '../src/episodes/ep00/index.ts';
import { ep00VoiceAssetLock, ep00VoiceProfiles } from '../src/episodes/ep00/voice.ts';

describe('live-render guardrail (--confirm / SG2_ALLOW_LIVE=1) and cost estimates', () => {
  it('prints estimate first and refuses unless confirm=true or SG2_ALLOW_LIVE=1', () => {
    assert.equal(isLiveRenderAllowed(undefined, {}), false);
    assert.equal(isLiveRenderAllowed(false, { SG2_ALLOW_LIVE: '0' }), false);
    assert.equal(isLiveRenderAllowed(true, {}), true);
    assert.equal(isLiveRenderAllowed(undefined, { SG2_ALLOW_LIVE: '1' }), true);

    const printed: string[] = [];
    const estimate = estimateVoiceRenderCost({
      provider: 'elevenlabs',
      model: 'eleven_v3',
      mode: 'episode',
      textChars: 1000,
      instructionsChars: 0,
      itemCount: 10,
    });

    assert.throws(
      () =>
        assertLiveRenderConfirmed({
          tool: 'voice:render',
          confirm: false,
          env: {},
          estimate,
          log: (line) => printed.push(line),
        }),
      /Refusing --live execution for voice:render.*--confirm.*SG2_ALLOW_LIVE=1/,
    );
    assert.equal(printed.length, 1);
    assert.match(printed[0], /\[voice:render\] ESTIMATE:.*chars=1000.*est_cost=~\$/);

    // Authorized via --confirm
    assert.doesNotThrow(() =>
      assertLiveRenderConfirmed({
        tool: 'art:render',
        confirm: true,
        env: {},
        estimate: estimateArtRenderCost({
          model: 'gpt-image-1.5',
          size: '1024x1024',
          quality: 'low',
          refCount: 0,
          promptChars: 80,
        }),
        log: (line) => printed.push(line),
      }),
    );

    // Authorized via SG2_ALLOW_LIVE=1
    assert.doesNotThrow(() =>
      assertLiveRenderConfirmed({
        tool: 'music:render',
        confirm: false,
        env: { SG2_ALLOW_LIVE: '1' },
        estimate: estimateMusicRenderCost({
          provider: 'openrouter',
          model: 'google/lyria-3-clip-preview',
          tier: 'pilot',
          promptChars: 240,
        }),
        log: (line) => printed.push(line),
      }),
    );

    assert.equal(
      estimateVideoRenderCost({
        variantCount: 2,
        totalDurationSec: 60,
        totalFrames: 1801,
      }).estimatedCostUsd,
      0,
    );
  });

  it('refuses CLI --live without --confirm or SG2_ALLOW_LIVE=1 across art, music, voice, and video renderers', () => {
    const cleanEnv = { ...process.env };
    delete cleanEnv.SG2_ALLOW_LIVE;

    const cases = [
      {
        script: 'src/assets/render-art.ts',
        args: ['--prompt', 'SGC gate room', '--out', 'test.png', '--live'],
        expectedTool: 'art:render',
      },
      {
        script: 'src/assets/render-music.ts',
        args: ['--prompt', 'Dark orchestral theme', '--out', 'test.mp3', '--live'],
        expectedTool: 'music:render',
      },
      {
        script: 'src/assets/render-voice.ts',
        args: ['--episode', 'ep00', '--live'],
        expectedTool: 'voice:render',
      },
      {
        script: 'src/assets/render-video.ts',
        args: ['--live'],
        expectedTool: 'video:render',
      },
    ];

    for (const c of cases) {
      const proc = spawnSync(process.execPath, [c.script, ...c.args], {
        cwd: process.cwd(),
        env: cleanEnv,
        encoding: 'utf8',
      });
      assert.notEqual(proc.status, 0, `${c.script} --live should exit non-zero without --confirm`);
      assert.match(proc.stdout, new RegExp(`\\[${c.expectedTool}\\] ESTIMATE:`));
      assert.match(proc.stderr, /Refusing --live execution/);
    }
  });

  it('accepts --confirm flag in CLI parsers and authorizes guardrail until API key check', async () => {
    assert.equal(
      parseRenderCliArgs(['--prompt', 'p', '--out', 'a.png', '--live', '--confirm']).confirm,
      true,
    );
    assert.equal(
      parseMusicRenderCliArgs(['--prompt', 'p', '--out', 'a.mp3', '--live', '--confirm']).confirm,
      true,
    );
    assert.equal(parseVideoRenderCliArgs(['--live', '--confirm']).confirm, true);
    assert.equal(parseVoiceRenderCliArgs(['--episode', 'ep00', '--live', '--confirm']).confirm, true);

    await assert.rejects(
      runArtRenderCli(['--prompt', 'Clean SGC portrait', '--out', 't.png', '--live', '--confirm'], {
        OPENAI_API_KEY: '',
      }),
      /Missing OPENAI_API_KEY/,
    );
    await assert.rejects(
      runMusicRenderCli(
        ['--prompt', 'Clean brass theme', '--out', 't.mp3', '--live', '--confirm'],
        { OPENROUTER_API_KEY: '' },
      ),
      /Missing OPENROUTER_API_KEY/,
    );
    await assert.rejects(
      runVoiceRenderCli(['--episode', 'ep00', '--live', '--confirm'], { ELEVENLABS_API_KEY: '' }),
      /Missing ELEVENLABS_API_KEY/,
    );
    await assert.rejects(
      runVideoRenderCli(['--live', '--confirm'], { FFMPEG_BIN: '/nonexistent/ffmpeg' }),
      /Configured FFMPEG_BIN/,
    );
  });
});

describe('ADR-0012 modular voice, cast, and owner-split ep00 imports', () => {
  it('exports voice modules (< 800 lines each), cast registries, and byte-identical ep00 manifest', () => {
    const voiceDir = path.join(process.cwd(), 'src/assets/voice');
    const voiceFiles = fs.readdirSync(voiceDir).filter((f) => f.endsWith('.ts'));
    assert.ok(voiceFiles.length >= 10);
    for (const file of voiceFiles) {
      const lineCount = fs.readFileSync(path.join(voiceDir, file), 'utf8').split('\n').length;
      assert.ok(lineCount < 800, `Expected src/assets/voice/${file} (${lineCount} lines) < 800 lines`);
    }

    assert.equal(typeof voiceCli.parseVoiceRenderCliArgs, 'function');
    assert.equal(typeof voiceCliHelp.printVoiceRenderHelp, 'function');
    assert.equal(typeof voiceAuditionPlan.renderVoiceAuditionPlan, 'function');
    assert.equal(typeof voiceDictionaries.syncElevenLabsPronunciationDictionaries, 'function');
    assert.equal(typeof voiceElevenlabs.buildElevenLabsVoiceRequest, 'function');
    assert.equal(typeof voiceElevenlabsVoices.saveElevenLabsDesignedVoice, 'function');
    assert.equal(typeof voiceEpisodeBatch.renderEpisodeManifestVoices, 'function');
    assert.equal(typeof voiceGptAudio.buildOpenRouterVoiceRequest, 'function');
    assert.equal(typeof voiceOpenAi.buildOpenAiVoiceRequest, 'function');
    assert.equal(typeof voicePacing.applyElevenLabsPacingTag, 'function');
    assert.equal(typeof voicePhonetics.renderSpokenInputText, 'function');
    assert.equal(typeof voiceShared.checkVoicePromptHygiene, 'function');
    assert.equal(typeof voiceSingle.renderVoiceAsset, 'function');
    assert.ok(Array.isArray(voiceTypes.VALID_VOICE_PROVIDERS));

    assert.ok(SCHOLARLY_OR_NATIVE_PROFILES.has('vp_sterling'));
    assert.ok(COLLOQUIAL_EARTH_PROFILES.has('vp_mercer'));
    assert.equal(Object.keys(TIER1_VOICE_PROFILES).length, 6);
    assert.equal(PHONETIC_GLOSSARY.length, 22);
    assert.ok(SPOKEN_INPUT_GLOSSARY.length >= 36);

    assert.equal(Object.keys(ep00VoiceProfiles).length, 6);
    assert.equal(Object.keys(ep00AssetLock).length, 63);
    assert.equal(Object.keys(ep00VoiceAssetLock).length, 122);
    assert.equal(Object.keys(ep00PrologueManifest.assetLock ?? {}).length, 185);

    const compiled = `${JSON.stringify(compileEpisodeManifest(ep00PrologueManifest), null, 2)}\n`;
    const disk = fs.readFileSync(
      path.join(process.cwd(), 'dist/episodes/ep00-manifest.json'),
      'utf8',
    );
    assert.equal(compiled, disk);
  });
});
