import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { resolveDraftOutputPath } from '../src/assets/render-art.ts';
import {
  buildElevenLabsMusicRequest,
  buildOpenRouterMusicRequest,
  checkMusicPromptHygiene,
  DEFAULT_ELEVENLABS_MUSIC_MODEL,
  DEFAULT_OPENROUTER_MUSIC_MASTER_MODEL,
  DEFAULT_OPENROUTER_MUSIC_PILOT_MODEL,
  detectAudioFormat,
  ELEVENLABS_MUSIC_URL,
  extractAudioFromOpenRouterResponse,
  extractAudioFromOpenRouterSseStream,
  MAX_ELEVENLABS_CHUNK_LINE_CHARS,
  OPENROUTER_CHAT_COMPLETIONS_URL,
  parseMusicRenderCliArgs,
  renderMusicAsset,
  resolveElevenLabsMusicConfig,
  resolveOpenRouterMusicConfig,
  validateAndCheckCompositionPlan,
  type ElevenLabsCompositionPlan,
  type ElevenLabsV1CompositionPlan,
  type ElevenLabsV2CompositionPlan,
} from '../src/assets/render-music.ts';
import { computeSha256 } from '../src/assets/vault.ts';

describe('renderMusicAsset dry-run and config resolution', () => {
  it('defaults to dry-run without OPENROUTER_API_KEY, makes zero fetch calls, and writes no files', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-music-dry-'));
    try {
      let fetchCalls = 0;
      const prompt = 'Late-1990s military sci-fi acoustic brass and low string motif at 92 BPM in D minor';
      const result = await renderMusicAsset({
        prompt,
        outName: 'pilots/ep00_main_title.wav',
        seed: 42,
        rootDir: tmpDir,
        env: {},
        fetchImpl: (async () => {
          fetchCalls += 1;
          return new Response('{}', { status: 200 });
        }) as typeof fetch,
      });

      assert.equal(fetchCalls, 0);
      assert.equal(result.mode, 'dry-run');
      assert.equal(result.written, false);
      assert.equal(result.endpoint, OPENROUTER_CHAT_COMPLETIONS_URL);
      assert.equal(result.tier, 'pilot');
      assert.equal(result.model, DEFAULT_OPENROUTER_MUSIC_PILOT_MODEL);
      assert.equal(result.seed, 42);
      assert.deepEqual(result.refPaths, []);
      assert.equal(
        result.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', 'pilots', 'ep00_main_title.wav'),
      );
      assert.equal(result.promptChars, prompt.length);
      assert.equal(fs.existsSync(result.outputPath), false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('resolves pilot vs master models from defaults, repo-local .env, runtime env, and explicit override', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-music-env-'));
    try {
      const defaultsPilot = resolveOpenRouterMusicConfig({ rootDir: tmpDir, env: {} });
      assert.equal(defaultsPilot.tier, 'pilot');
      assert.equal(defaultsPilot.model, DEFAULT_OPENROUTER_MUSIC_PILOT_MODEL);
      assert.equal(defaultsPilot.apiKey, undefined);

      const defaultsMaster = resolveOpenRouterMusicConfig({
        rootDir: tmpDir,
        env: {},
        tier: 'master',
      });
      assert.equal(defaultsMaster.tier, 'master');
      assert.equal(defaultsMaster.model, DEFAULT_OPENROUTER_MUSIC_MASTER_MODEL);

      fs.writeFileSync(
        path.join(tmpDir, '.env'),
        [
          'OPENROUTER_API_KEY=or-from-dotenv',
          'OPENROUTER_MUSIC_PILOT_MODEL=custom/pilot-from-dotenv',
          'OPENROUTER_MUSIC_MASTER_MODEL=custom/master-from-dotenv',
        ].join('\n'),
        'utf8',
      );

      const fromDotenvPilot = resolveOpenRouterMusicConfig({
        rootDir: tmpDir,
        env: {},
        tier: 'pilot',
        live: true,
      });
      assert.equal(fromDotenvPilot.apiKey, 'or-from-dotenv');
      assert.equal(fromDotenvPilot.model, 'custom/pilot-from-dotenv');

      const fromDotenvMaster = resolveOpenRouterMusicConfig({
        rootDir: tmpDir,
        env: {},
        tier: 'master',
        live: true,
      });
      assert.equal(fromDotenvMaster.model, 'custom/master-from-dotenv');

      const overridden = resolveOpenRouterMusicConfig({
        rootDir: tmpDir,
        env: {
          OPENROUTER_API_KEY: 'or-from-runtime',
          OPENROUTER_MUSIC_MASTER_MODEL: 'custom/master-from-runtime',
        },
        tier: 'master',
        model: 'explicit/model-override',
        live: true,
      });
      assert.equal(overridden.apiKey, 'or-from-runtime');
      assert.equal(overridden.model, 'explicit/model-override');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('checkMusicPromptHygiene & buildOpenRouterMusicRequest', () => {
  it('rejects real-world composer names, copyrighted franchise titles, and mimicry phrasing', () => {
    const forbiddenInputs = [
      'Score inspired by David Arnold',
      'Orchestration by Joel Goldsmith',
      'Soaring brass like John Williams',
      'Pulse percussion from Hans Zimmer',
      'Strings reminiscent of Jerry Goldsmith',
      'Percussion like Bear McCreary',
      'Noble horn like Howard Shore',
      'Choral swell from James Horner',
      'Main theme for Stargate command',
      'Classic SG-1 briefing cue',
      'Early SG1 gateroom tension',
      'Music that sounds like an expedition film',
      'Impersonate a 1990s Hollywood score',
      'Written in the style of military adventure',
      'Cover of an ancient Egyptian fanfare',
      'Copy of an existing soundtrack',
      'Remix of an orchestral main title',
    ];

    for (const badPrompt of forbiddenInputs) {
      assert.ok(
        checkMusicPromptHygiene(badPrompt) !== null,
        `Expected hygiene rejection for: "${badPrompt}"`,
      );
      assert.throws(
        () => buildOpenRouterMusicRequest({ prompt: badPrompt }),
        /Forbidden composer, franchise title, or mimicry/,
      );
    }

    assert.equal(
      checkMusicPromptHygiene(
        'SG-2 tactical expedition theme: French horns, low cellos, snare cadence, 96 BPM, instrumental only',
      ),
      null,
    );
  });

  it('builds plain-string requests without refPaths and multimodal image_url requests with visual refs', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-music-req-'));
    try {
      const plainReq = buildOpenRouterMusicRequest({
        prompt: 'Abydos wind-swept duduk solo over muted low strings, 76 BPM, instrumental only',
        tier: 'master',
        seed: 7,
      });
      assert.equal(plainReq.url, OPENROUTER_CHAT_COMPLETIONS_URL);
      assert.equal(plainReq.kind, 'json');
      assert.equal(plainReq.contentType, 'application/json');

      const parsedPlain = JSON.parse(plainReq.body) as {
        model: string;
        modalities: string[];
        stream: boolean;
        messages: Array<{ role: string; content: unknown }>;
        seed?: number;
        audio?: unknown;
      };
      assert.equal(parsedPlain.model, DEFAULT_OPENROUTER_MUSIC_MASTER_MODEL);
      assert.deepEqual(parsedPlain.modalities, ['text', 'audio']);
      assert.equal(parsedPlain.stream, true);
      assert.equal(parsedPlain.seed, 7);
      assert.equal(parsedPlain.audio, undefined);
      assert.equal(parsedPlain.messages[0].role, 'user');
      assert.equal(
        parsedPlain.messages[0].content,
        'Abydos wind-swept duduk solo over muted low strings, 76 BPM, instrumental only',
      );

      const pngBytes = Buffer.from('fake-png-keyframe', 'utf8');
      const webpBytes = Buffer.from('fake-webp-backdrop', 'utf8');
      const refPng = path.join(tmpDir, 'keyframe.png');
      const refWebp = path.join(tmpDir, 'backdrop.webp');
      fs.writeFileSync(refPng, pngBytes);
      fs.writeFileSync(refWebp, webpBytes);

      const multiReq = buildOpenRouterMusicRequest({
        prompt: 'Match the dusk sandstone palette of the visual keyframes',
        refPaths: [refPng, 'backdrop.webp'],
        rootDir: tmpDir,
      });
      const parsedMulti = JSON.parse(multiReq.body) as {
        model: string;
        modalities: string[];
        messages: Array<{
          role: string;
          content: Array<{ type: string; text?: string; image_url?: { url: string } }>;
        }>;
        seed?: number;
      };
      assert.equal(parsedMulti.model, DEFAULT_OPENROUTER_MUSIC_PILOT_MODEL);
      assert.equal(parsedMulti.seed, undefined);
      assert.equal(parsedMulti.messages[0].content.length, 3);
      assert.deepEqual(parsedMulti.messages[0].content[0], {
        type: 'text',
        text: 'Match the dusk sandstone palette of the visual keyframes',
      });
      assert.deepEqual(parsedMulti.messages[0].content[1], {
        type: 'image_url',
        image_url: { url: `data:image/png;base64,${pngBytes.toString('base64')}` },
      });
      assert.deepEqual(parsedMulti.messages[0].content[2], {
        type: 'image_url',
        image_url: { url: `data:image/webp;base64,${webpBytes.toString('base64')}` },
      });
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('rejects audio files on --ref, missing images, invalid tier/seed, traversal paths, and missing live key', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-music-reject-'));
    try {
      const vaultDir = path.join(tmpDir, '.sg2-vault');

      for (const ext of ['.mp3', '.wav', '.ogg', '.flac', '.m4a']) {
        assert.throws(
          () =>
            buildOpenRouterMusicRequest({
              prompt: 'Clean acoustic brass cue',
              refPaths: [`reference${ext}`],
              rootDir: tmpDir,
            }),
          /Audio reference files.*forbidden.*copyright hygiene/i,
        );
      }

      const txtFile = path.join(tmpDir, 'notes.txt');
      fs.writeFileSync(txtFile, 'text', 'utf8');
      assert.throws(
        () =>
          buildOpenRouterMusicRequest({
            prompt: 'Clean acoustic brass cue',
            refPaths: [txtFile],
            rootDir: tmpDir,
          }),
        /Unsupported reference image format/,
      );

      assert.throws(
        () =>
          buildOpenRouterMusicRequest({
            prompt: 'Clean acoustic brass cue',
            refPaths: ['missing.png'],
            rootDir: tmpDir,
          }),
        /Reference image file not found/,
      );

      assert.throws(
        () =>
          buildOpenRouterMusicRequest({
            prompt: 'Clean acoustic brass cue',
            tier: 'ultra',
          }),
        /Invalid tier/,
      );

      assert.throws(
        () =>
          buildOpenRouterMusicRequest({
            prompt: 'Clean acoustic brass cue',
            seed: 1.5,
          }),
        /Invalid seed/,
      );

      for (const badOut of ['../evil.wav', '/abs.wav', 'a\\b.wav', './x.wav', '   ', 'a//b.wav', ' lead.wav']) {
        assert.throws(
          () => resolveDraftOutputPath(vaultDir, badOut),
          /Unsafe (?:draft output path|r2Key)/,
        );
      }

      await assert.rejects(
        renderMusicAsset({
          prompt: 'Clean acoustic brass cue',
          outName: 'cue.wav',
          rootDir: tmpDir,
          env: {},
          live: true,
        }),
        /Missing OPENROUTER_API_KEY/,
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('detectAudioFormat & extractAudioFromOpenRouterResponse', () => {
  it('detects WAV, MP3 (ID3 & sync frame), OGG, FLAC, and unknown magic bytes', () => {
    const wavBuf = Buffer.alloc(16);
    wavBuf.write('RIFF', 0, 'ascii');
    wavBuf.write('WAVE', 8, 'ascii');
    assert.equal(detectAudioFormat(wavBuf), 'wav');

    assert.equal(detectAudioFormat(Buffer.from('ID3\x03\x00\x00', 'latin1')), 'mp3');
    assert.equal(detectAudioFormat(Buffer.from([0xff, 0xfb, 0x90, 0x00])), 'mp3');
    assert.equal(detectAudioFormat(Buffer.from('OggS\x00\x02', 'latin1')), 'ogg');
    assert.equal(detectAudioFormat(Buffer.from('fLaC\x00\x00', 'latin1')), 'flac');
    assert.equal(detectAudioFormat(Buffer.from('random-bytes', 'utf8')), 'unknown');
  });

  it('extracts audio across message.audio, content array parts, and content data URIs', () => {
    const wavHeader = Buffer.from('RIFF\x24\x00\x00\x00WAVEfmt ', 'latin1');
    const wavB64 = wavHeader.toString('base64');

    // 1. choices[0].message.audio.data + transcript
    const shape1 = extractAudioFromOpenRouterResponse({
      choices: [
        {
          message: {
            audio: {
              data: wavB64,
              transcript: 'Rendered 30s heroic horn cue',
            },
          },
        },
      ],
    });
    assert.deepEqual(shape1.audioBuffer, wavHeader);
    assert.equal(shape1.assistantText, 'Rendered 30s heroic horn cue');

    // 1b. choices[0].message.audio.url
    const shape1Url = extractAudioFromOpenRouterResponse({
      choices: [
        {
          message: {
            content: 'Ready for download',
            audio: {
              url: 'https://cdn.example.test/cue.wav',
            },
          },
        },
      ],
    });
    assert.equal(shape1Url.audioUrl, 'https://cdn.example.test/cue.wav');
    assert.equal(shape1Url.assistantText, 'Ready for download');

    // 2a. choices[0].message.content array part type=output_audio with audio.data
    const shape2a = extractAudioFromOpenRouterResponse({
      choices: [
        {
          message: {
            content: [
              { type: 'text', text: 'Orchestral motif draft' },
              { type: 'output_audio', audio: { data: wavB64 } },
            ],
          },
        },
      ],
    });
    assert.deepEqual(shape2a.audioBuffer, wavHeader);
    assert.equal(shape2a.assistantText, 'Orchestral motif draft');

    // 2b. choices[0].message.content array part type=audio with data and input_audio with audio_url.url
    const shape2b = extractAudioFromOpenRouterResponse({
      choices: [
        {
          message: {
            content: [{ type: 'audio', data: `data:audio/wav;base64,${wavB64}` }],
          },
        },
      ],
    });
    assert.deepEqual(shape2b.audioBuffer, wavHeader);

    const shape2c = extractAudioFromOpenRouterResponse({
      choices: [
        {
          message: {
            content: [{ type: 'input_audio', audio_url: { url: 'https://cdn.example.test/out.ogg' } }],
          },
        },
      ],
    });
    assert.equal(shape2c.audioUrl, 'https://cdn.example.test/out.ogg');

    // 3. choices[0].message.content string containing data:audio/...;base64,... URI
    const shape3 = extractAudioFromOpenRouterResponse({
      choices: [
        {
          message: {
            content: `Cue generated below:\ndata:audio/wav;base64,${wavB64}`,
          },
        },
      ],
    });
    assert.deepEqual(shape3.audioBuffer, wavHeader);
    assert.equal(shape3.assistantText, 'Cue generated below:');

    assert.throws(
      () => extractAudioFromOpenRouterResponse({ choices: [{ message: { content: 'No audio' } }] }),
      /missing audio data or URL/,
    );
  });
});

describe('extractAudioFromOpenRouterSseStream', () => {
  it('reassembles continuous base64 audio split across chunks and ignores SSE comment lines', () => {
    const wavPayload = Buffer.from('RIFF\x24\x00\x00\x00WAVEfmt-continuous-sse', 'latin1');
    const fullB64 = wavPayload.toString('base64');
    const c1 = fullB64.slice(0, 10);
    const c2 = fullB64.slice(10, 23);
    const c3 = fullB64.slice(23);

    const sse = [
      ': OPENROUTER PROCESSING',
      '',
      `data: ${JSON.stringify({ choices: [{ delta: { role: 'assistant', content: 'Rendering ' } }] })}`,
      ': keepalive comment',
      `data: ${JSON.stringify({ choices: [{ delta: { content: '30s ', audio: { data: `data:audio/wav;base64,${c1}` } } }] })}`,
      `data: ${JSON.stringify({ choices: [{ delta: { audio: { data: c2, transcript: 'heroic ' } } }] })}`,
      `data:${JSON.stringify({ choices: [{ delta: { audio: { data: c3, transcript: 'cue' } } }] })}`,
      'data: [DONE]',
      '',
    ].join('\r\n');

    const extracted = extractAudioFromOpenRouterSseStream(sse);
    assert.deepEqual(extracted.audioBuffer, wavPayload);
    assert.equal(extracted.assistantText, 'Rendering 30s heroic cue');
  });

  it('decodes independently padded base64 chunks per chunk and concatenates bytes', () => {
    const part1 = Buffer.from('RIFF\x24', 'latin1'); // 5 bytes -> base64 ends with '='
    const part2 = Buffer.from('\x00\x00\x00WA', 'latin1'); // 5 bytes -> base64 ends with '='
    const part3 = Buffer.from('VEfmt ', 'latin1'); // 6 bytes -> no padding
    const expected = Buffer.concat([part1, part2, part3]);

    const sse = [
      ': OPENROUTER PROCESSING',
      `data: ${JSON.stringify({ choices: [{ delta: { audio: { data: part1.toString('base64') } } }] })}`,
      `data: ${JSON.stringify({ choices: [{ delta: { audio: { data: part2.toString('base64') } } }] })}`,
      `data: ${JSON.stringify({ choices: [{ delta: { audio: { data: part3.toString('base64') } } }] })}`,
      'data: [DONE]',
    ].join('\n');

    const extracted = extractAudioFromOpenRouterSseStream(sse);
    assert.deepEqual(extracted.audioBuffer, expected);
  });

  it('assembles text across delta.content strings, text array parts, and delta.audio.transcript without extra newlines', () => {
    const oggPayload = Buffer.from('OggS\x00\x02text-assembly', 'latin1');
    const b64 = oggPayload.toString('base64');

    const sse = [
      `data: ${JSON.stringify({ choices: [{ delta: { content: 'SGC ' } }] })}`,
      `data: ${JSON.stringify({ choices: [{ delta: { content: [{ type: 'text', text: 'motif ' }] } }] })}`,
      `data: ${JSON.stringify({ choices: [{ delta: { content: `ready data:audio/ogg;base64,${b64}` } }] })}`,
      `data: ${JSON.stringify({ choices: [{ delta: { audio: { transcript: ' at 96 BPM' } } }] })}`,
      'data: [DONE]',
    ].join('\n');

    const extracted = extractAudioFromOpenRouterSseStream(sse);
    assert.deepEqual(extracted.audioBuffer, oggPayload);
    assert.equal(extracted.assistantText, 'SGC motif ready  at 96 BPM');
    assert.equal(extracted.assistantText?.includes('\n'), false);
  });

  it('supports fallback message.audio and delta.content audio parts', () => {
    const wavPayload = Buffer.from('RIFF\x24\x00\x00\x00WAVEfmt-msg', 'latin1');
    const sseFallbackMsg = [
      `data: ${JSON.stringify({ choices: [{ delta: {}, message: { audio: { data: wavPayload.toString('base64'), transcript: 'Done' } } }] })}`,
      'data: [DONE]',
    ].join('\n');

    const resMsg = extractAudioFromOpenRouterSseStream(sseFallbackMsg);
    assert.deepEqual(resMsg.audioBuffer, wavPayload);
    assert.equal(resMsg.assistantText, 'Done');

    const sseAudioPart = [
      `data: ${JSON.stringify({ choices: [{ delta: { content: [{ type: 'output_audio', audio_url: { url: 'https://cdn.example.test/stream.wav' } }] } }] })}`,
      'data: [DONE]',
    ].join('\n');

    const resUrl = extractAudioFromOpenRouterSseStream(sseAudioPart);
    assert.equal(resUrl.audioUrl, 'https://cdn.example.test/stream.wav');
  });

  it('throws OpenRouter stream error on mid-stream error.message', () => {
    const sse = [
      ': OPENROUTER PROCESSING',
      `data: ${JSON.stringify({ choices: [{ delta: { content: 'Starting...' } }] })}`,
      `data: ${JSON.stringify({ error: { message: 'Upstream audio generator timed out' } })}`,
      'data: [DONE]',
    ].join('\n');

    assert.throws(
      () => extractAudioFromOpenRouterSseStream(sse),
      (err: Error) => {
        assert.equal(err.message, 'OpenRouter stream error: Upstream audio generator timed out');
        return true;
      },
    );
  });

  it('throws a diagnostic error listing chunk count and observed delta/message keys when audio is missing', () => {
    const sse = [
      ': OPENROUTER PROCESSING',
      `data: ${JSON.stringify({ choices: [{ delta: { role: 'assistant', content: 'Text only' } }] })}`,
      `data: ${JSON.stringify({ choices: [{ delta: { audio: { unexpected_key: 'xyz' } }, message: { custom_field: 1 } }] })}`,
      'data: [DONE]',
    ].join('\n');

    assert.throws(
      () => extractAudioFromOpenRouterSseStream(sse),
      (err: Error) => {
        assert.match(err.message, /chunks:\s*2/);
        assert.match(err.message, /role/);
        assert.match(err.message, /content/);
        assert.match(err.message, /audio\.unexpected_key/);
        assert.match(err.message, /custom_field/);
        return true;
      },
    );
  });
});

describe('renderMusicAsset mocked live execution & key redaction', () => {
  it('writes decoded audio to .sg2-vault/drafts/, computes SHA-256, and redacts OPENROUTER_API_KEY on errors', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-music-live-'));
    try {
      const secretKey = 'sk-or-v1-secret-music-key-999';
      const oggPayload = Buffer.from('OggS\x00\x02synthetic-audio-stream', 'latin1');
      const expectedSha = computeSha256(oggPayload);

      let capturedUrl = '';
      let capturedMethod = '';
      let capturedHeaders: Record<string, string> = {};
      let capturedBody = '';

      const liveRes = await renderMusicAsset({
        prompt: 'Desert wind woodwind and muted brass pulse at 84 BPM',
        outName: 'ep00/abydos_pilot.ogg',
        tier: 'pilot',
        seed: 123,
        rootDir: tmpDir,
        env: { OPENROUTER_API_KEY: secretKey },
        live: true,
        fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
          capturedUrl = String(url);
          capturedMethod = init?.method ?? '';
          capturedHeaders = (init?.headers ?? {}) as Record<string, string>;
          capturedBody = String(init?.body ?? '');
          return new Response(
            JSON.stringify({
              choices: [
                {
                  message: {
                    content: [{ type: 'text', text: '30s pilot clip ready' }],
                    audio: { data: oggPayload.toString('base64') },
                  },
                },
              ],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }) as typeof fetch,
      });

      assert.equal(capturedUrl, OPENROUTER_CHAT_COMPLETIONS_URL);
      assert.equal(capturedMethod, 'POST');
      assert.equal(capturedHeaders.Authorization, `Bearer ${secretKey}`);
      assert.equal(capturedHeaders['Content-Type'], 'application/json');
      assert.equal(capturedHeaders['X-Title'], 'Stargate SG-2 Music Director');

      const parsedReq = JSON.parse(capturedBody) as Record<string, unknown>;
      assert.equal(parsedReq.model, DEFAULT_OPENROUTER_MUSIC_PILOT_MODEL);
      assert.equal(parsedReq.seed, 123);

      assert.equal(liveRes.mode, 'live');
      assert.equal(liveRes.written, true);
      if (liveRes.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(
        liveRes.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', 'ep00', 'abydos_pilot.ogg'),
      );
      assert.equal(liveRes.sha256, expectedSha);
      assert.equal(liveRes.bytes, oggPayload.byteLength);
      assert.equal(liveRes.detectedFormat, 'ogg');
      assert.equal(liveRes.assistantText, '30s pilot clip ready');
      assert.deepEqual(fs.readFileSync(liveRes.outputPath), oggPayload);
      assert.equal(JSON.stringify(liveRes).includes(secretKey), false);

      // Verify URL download shape works too
      const wavPayload = Buffer.from('RIFF\x24\x00\x00\x00WAVEfmt-url', 'latin1');
      const urlLiveRes = await renderMusicAsset({
        prompt: 'Full master cue for Gate Room defense',
        outName: 'ep00/gateroom_master.wav',
        tier: 'master',
        rootDir: tmpDir,
        env: { OPENROUTER_API_KEY: secretKey },
        live: true,
        fetchImpl: (async (url: string | URL | Request) => {
          if (String(url) === OPENROUTER_CHAT_COMPLETIONS_URL) {
            return new Response(
              JSON.stringify({
                choices: [
                  {
                    message: {
                      content: [
                        { type: 'output_audio', audio_url: { url: 'https://audio.example.test/track.wav' } },
                      ],
                    },
                  },
                ],
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } },
            );
          }
          return new Response(wavPayload, { status: 200 });
        }) as typeof fetch,
      });
      if (urlLiveRes.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(urlLiveRes.tier, 'master');
      assert.equal(urlLiveRes.model, DEFAULT_OPENROUTER_MUSIC_MASTER_MODEL);
      assert.equal(urlLiveRes.detectedFormat, 'wav');
      assert.deepEqual(fs.readFileSync(urlLiveRes.outputPath), wavPayload);

      // Verify API key redaction in HTTP error snippets
      await assert.rejects(
        renderMusicAsset({
          prompt: 'Clean brass prompt',
          outName: 'ep00/fail.wav',
          rootDir: tmpDir,
          env: { OPENROUTER_API_KEY: secretKey },
          live: true,
          fetchImpl: (async () =>
            new Response(`Unauthorized key: ${secretKey}`, { status: 401 })) as typeof fetch,
        }),
        (err: Error) => {
          assert.match(err.message, /HTTP 401/);
          assert.equal(err.message.includes(secretKey), false);
          assert.match(err.message, /\[REDACTED\]/);
          return true;
        },
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('decodes chunked text/event-stream SSE responses end-to-end and writes audio to .sg2-vault/drafts/', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-music-sse-live-'));
    try {
      const wavPayload = Buffer.from('RIFF\x24\x00\x00\x00WAVEfmt-sse-e2e', 'latin1');
      const b64 = wavPayload.toString('base64');
      const chunkA = b64.slice(0, 12);
      const chunkB = b64.slice(12);
      const expectedSha = computeSha256(wavPayload);

      let capturedStreamFlag: unknown;
      const sseBody = [
        ': OPENROUTER PROCESSING',
        `data: ${JSON.stringify({ choices: [{ delta: { role: 'assistant', content: 'Gate room ' } }] })}`,
        `data: ${JSON.stringify({ choices: [{ delta: { content: 'cue', audio: { data: chunkA } } }] })}`,
        `data: ${JSON.stringify({ choices: [{ delta: { audio: { data: chunkB, transcript: ' ready' } } }] })}`,
        'data: [DONE]',
        '',
      ].join('\n');

      const sseRes = await renderMusicAsset({
        prompt: 'Gate room tactical brass cue at 96 BPM',
        outName: 'ep00/gateroom_sse.wav',
        tier: 'pilot',
        rootDir: tmpDir,
        env: { OPENROUTER_API_KEY: 'sk-or-v1-sse-test-key' },
        live: true,
        fetchImpl: (async (_url: string | URL | Request, init?: RequestInit) => {
          const parsedBody = JSON.parse(String(init?.body ?? '{}')) as Record<string, unknown>;
          capturedStreamFlag = parsedBody.stream;
          return new Response(sseBody, {
            status: 200,
            headers: { 'Content-Type': 'text/event-stream; charset=utf-8' },
          });
        }) as typeof fetch,
      });

      assert.equal(capturedStreamFlag, true);
      assert.equal(sseRes.mode, 'live');
      assert.equal(sseRes.written, true);
      if (sseRes.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(
        sseRes.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', 'ep00', 'gateroom_sse.wav'),
      );
      assert.equal(sseRes.sha256, expectedSha);
      assert.equal(sseRes.bytes, wavPayload.byteLength);
      assert.equal(sseRes.detectedFormat, 'wav');
      assert.equal(sseRes.assistantText, 'Gate room cue ready');
      assert.deepEqual(fs.readFileSync(sseRes.outputPath), wavPayload);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('parseMusicRenderCliArgs', () => {
  it('parses all music:render flags and rejects conflicting or malformed arguments', () => {
    const parsed = parseMusicRenderCliArgs([
      '--prompt',
      'Heroic SGC theme at 96 BPM',
      '--out',
      'themes/main_title.wav',
      '--tier',
      'master',
      '--model',
      'google/lyria-3-pro-preview',
      '--ref',
      'refs/gateroom.png',
      '--ref',
      'refs/mercer.webp',
      '--seed',
      '101',
      '--live',
    ]);

    assert.deepEqual(parsed, {
      provider: 'openrouter',
      prompt: 'Heroic SGC theme at 96 BPM',
      promptFile: undefined,
      outName: 'themes/main_title.wav',
      tier: 'master',
      model: 'google/lyria-3-pro-preview',
      refPaths: ['refs/gateroom.png', 'refs/mercer.webp'],
      seed: 101,
      live: true,
      help: false,
    });

    const fileParsed = parseMusicRenderCliArgs([
      '--prompt-file',
      'cues/ep00.txt',
      '--out',
      'ep00.wav',
      '--dry-run',
    ]);
    assert.equal(fileParsed.provider, 'openrouter');
    assert.equal(fileParsed.prompt, undefined);
    assert.equal(fileParsed.promptFile, 'cues/ep00.txt');
    assert.equal(fileParsed.tier, 'pilot');
    assert.equal(fileParsed.live, false);

    assert.equal(parseMusicRenderCliArgs(['--help']).help, true);
    assert.equal(parseMusicRenderCliArgs(['-h']).help, true);

    assert.throws(
      () => parseMusicRenderCliArgs(['--prompt', 'a', '--out', 'b.wav', '--live', '--dry-run']),
      /not both/,
    );
    assert.throws(
      () => parseMusicRenderCliArgs(['--prompt', 'a', '--prompt-file', 'p.txt', '--out', 'b.wav']),
      /not both/,
    );
    assert.throws(() => parseMusicRenderCliArgs(['--out', 'b.wav']), /Missing required --prompt/);
    assert.throws(() => parseMusicRenderCliArgs(['--prompt', 'a']), /Missing required --out/);
    assert.throws(
      () => parseMusicRenderCliArgs(['--prompt', 'a', '--out', 'b.wav', '--tier', 'bogus']),
      /Invalid tier/,
    );
    assert.throws(
      () => parseMusicRenderCliArgs(['--prompt', 'a', '--out', 'b.wav', '--seed', '1.5']),
      /Invalid --seed/,
    );
    assert.throws(
      () => parseMusicRenderCliArgs(['--prompt', 'a', '--out', 'b.wav', '--unknown']),
      /Unknown music:render argument/,
    );
  });
});

function createValidV1CompositionPlan(): ElevenLabsV1CompositionPlan {
  return {
    positive_global_styles: [
      '1997 acoustic symphony orchestra',
      'D minor heroic French horn motif',
    ],
    negative_global_styles: ['vocals', 'synthesizers', 'EDM drum machines'],
    sections: [
      {
        section_name: 'Sparse Glyph Opening',
        positive_local_styles: ['76 BPM', 'low sustained strings', 'solo French horn', 'ney flute'],
        negative_local_styles: ['heavy brass crescendo'],
        duration_ms: 20000,
        lines: [],
      },
      {
        section_name: 'Wormhole Activation & Deployment',
        positive_local_styles: ['108 BPM', 'unison French horns', 'concert timpani', 'bass drum'],
        negative_local_styles: ['soft fade-out'],
        duration_ms: 40000,
        lines: [],
      },
    ],
  };
}

function createValidV2CompositionPlan(): ElevenLabsV2CompositionPlan {
  return {
    chunks: [
      {
        text: 'Sparse glyph opening with low sustained strings, solo French horn, and dry ney flute',
        duration_ms: 20000,
        positive_styles: [
          '1997 acoustic symphony orchestra',
          'D minor',
          '76 BPM',
          'solo French horn',
        ],
        negative_styles: ['vocals', 'synthesizers', 'heavy brass crescendo'],
        context_adherence: 'high',
      },
      {
        text: 'Wormhole activation and tactical deployment with unison French horns, concert timpani, and bass drum',
        duration_ms: 40000,
        positive_styles: [
          '1997 acoustic symphony orchestra',
          '108 BPM',
          'unison French horns',
          'concert timpani',
        ],
        negative_styles: ['vocals', 'EDM drum machines', 'soft fade-out'],
        context_adherence: 'medium',
      },
    ],
  };
}

describe('ElevenLabs config resolution & dry-run (prompt and plan-file modes)', () => {
  it('resolves music_v2_5 default, repo-local .env, runtime env, explicit override, and missing live key', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-el-env-'));
    try {
      const defaults = resolveElevenLabsMusicConfig({ rootDir: tmpDir, env: {} });
      assert.equal(defaults.model, DEFAULT_ELEVENLABS_MUSIC_MODEL);
      assert.equal(defaults.model, 'music_v2_5');
      assert.equal(defaults.apiKey, undefined);

      assert.throws(
        () => resolveElevenLabsMusicConfig({ rootDir: tmpDir, env: {}, live: true }),
        /Missing ELEVENLABS_API_KEY/,
      );

      fs.writeFileSync(
        path.join(tmpDir, '.env'),
        [
          'ELEVENLABS_API_KEY=el-from-dotenv',
          'ELEVENLABS_MUSIC_MODEL=music_from_dotenv',
        ].join('\n'),
        'utf8',
      );

      const fromDotenv = resolveElevenLabsMusicConfig({ rootDir: tmpDir, env: {}, live: true });
      assert.equal(fromDotenv.apiKey, 'el-from-dotenv');
      assert.equal(fromDotenv.model, 'music_from_dotenv');

      const fromRuntime = resolveElevenLabsMusicConfig({
        rootDir: tmpDir,
        env: {
          ELEVENLABS_API_KEY: 'el-from-runtime',
          ELEVENLABS_MUSIC_MODEL: 'music_from_runtime',
        },
        live: true,
      });
      assert.equal(fromRuntime.apiKey, 'el-from-runtime');
      assert.equal(fromRuntime.model, 'music_from_runtime');

      const overridden = resolveElevenLabsMusicConfig({
        rootDir: tmpDir,
        env: {
          ELEVENLABS_API_KEY: 'el-from-runtime',
          ELEVENLABS_MUSIC_MODEL: 'music_from_runtime',
        },
        model: 'explicit_music_model',
        live: true,
      });
      assert.equal(overridden.apiKey, 'el-from-runtime');
      assert.equal(overridden.model, 'explicit_music_model');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('runs dry-run prompt mode with lengthMs=60000, force_instrumental=true, and zero fetch calls', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-el-dry-prompt-'));
    try {
      let fetchCalls = 0;
      const prompt =
        '1997 acoustic symphony orchestra in D minor at 96 BPM with French horns and timpani';

      const result = await renderMusicAsset({
        provider: 'elevenlabs',
        prompt,
        lengthMs: 60000,
        outName: 'pilots/el_opening.mp3',
        rootDir: tmpDir,
        env: {},
        fetchImpl: (async () => {
          fetchCalls += 1;
          return new Response('', { status: 200 });
        }) as typeof fetch,
      });

      assert.equal(fetchCalls, 0);
      assert.equal(result.mode, 'dry-run');
      assert.equal(result.written, false);
      assert.equal(result.provider, 'elevenlabs');
      assert.equal(result.endpoint, ELEVENLABS_MUSIC_URL);
      assert.equal(result.model, DEFAULT_ELEVENLABS_MUSIC_MODEL);
      assert.equal(result.tier, undefined);
      assert.equal(result.forceInstrumental, true);
      assert.equal(result.lengthMs, 60000);
      assert.equal(result.promptChars, prompt.length);
      assert.deepEqual(result.refPaths, []);
      assert.equal(
        result.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', 'pilots', 'el_opening.mp3'),
      );
      assert.equal(fs.existsSync(result.outputPath), false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('runs dry-run --plan-file mode for music_v2_5 (chunks) and music_v1 (sections) with zero fetch calls', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-el-dry-plan-'));
    try {
      let fetchCalls = 0;
      const v2Plan = createValidV2CompositionPlan();
      const v2PlanPath = path.join(tmpDir, 'theme.v2.plan.json');
      fs.writeFileSync(v2PlanPath, JSON.stringify(v2Plan, null, 2), 'utf8');

      const v2Result = await renderMusicAsset({
        provider: 'elevenlabs',
        planFile: 'theme.v2.plan.json',
        outputFormat: 'mp3_44100_128',
        seed: 77,
        outName: 'masters/el_opening_plan_v2.mp3',
        rootDir: tmpDir,
        env: {},
        fetchImpl: (async () => {
          fetchCalls += 1;
          return new Response('', { status: 200 });
        }) as typeof fetch,
      });

      assert.equal(fetchCalls, 0);
      assert.equal(v2Result.mode, 'dry-run');
      assert.equal(v2Result.written, false);
      assert.equal(v2Result.provider, 'elevenlabs');
      assert.equal(v2Result.endpoint, `${ELEVENLABS_MUSIC_URL}?output_format=mp3_44100_128`);
      assert.equal(v2Result.model, DEFAULT_ELEVENLABS_MUSIC_MODEL);
      assert.equal(v2Result.respectSectionsDurations, undefined);
      assert.equal(v2Result.totalDurationMs, 60000);
      assert.equal(v2Result.sectionCount, 2);
      assert.equal(v2Result.outputFormat, 'mp3_44100_128');
      assert.equal(v2Result.seed, 77);
      assert.deepEqual(v2Result.refPaths, []);
      assert.equal(fs.existsSync(v2Result.outputPath), false);

      const v1Plan = createValidV1CompositionPlan();
      const v1PlanPath = path.join(tmpDir, 'theme.v1.plan.json');
      fs.writeFileSync(v1PlanPath, JSON.stringify(v1Plan, null, 2), 'utf8');

      const v1Result = await renderMusicAsset({
        provider: 'elevenlabs',
        model: 'music_v1',
        planFile: 'theme.v1.plan.json',
        outputFormat: 'mp3_44100_128',
        seed: 77,
        outName: 'masters/el_opening_plan_v1.mp3',
        rootDir: tmpDir,
        env: {},
        fetchImpl: (async () => {
          fetchCalls += 1;
          return new Response('', { status: 200 });
        }) as typeof fetch,
      });

      assert.equal(fetchCalls, 0);
      assert.equal(v1Result.mode, 'dry-run');
      assert.equal(v1Result.model, 'music_v1');
      assert.equal(v1Result.respectSectionsDurations, true);
      assert.equal(v1Result.totalDurationMs, 60000);
      assert.equal(v1Result.sectionCount, 2);
      assert.equal(fs.existsSync(v1Result.outputPath), false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('validateAndCheckCompositionPlan & buildElevenLabsMusicRequest', () => {
  it('builds prompt mode, music_v2_5 chunks plan mode, and music_v1 sections plan mode requests', () => {
    const promptReq = buildElevenLabsMusicRequest({
      prompt: 'Heroic brass and snare march at 104 BPM, instrumental only',
      lengthMs: 45000,
    });
    assert.equal(promptReq.url, ELEVENLABS_MUSIC_URL);
    assert.equal(promptReq.kind, 'json');
    assert.equal(promptReq.contentType, 'application/json');
    assert.equal(promptReq.inputMode, 'prompt');
    assert.deepEqual(JSON.parse(promptReq.body), {
      model_id: 'music_v2_5',
      prompt: 'Heroic brass and snare march at 104 BPM, instrumental only',
      force_instrumental: true,
      music_length_ms: 45000,
    });

    const promptCustomReq = buildElevenLabsMusicRequest({
      prompt: 'Wordless atmospheric desert chant over strings',
      model: 'music_custom',
      forceInstrumental: false,
      outputFormat: 'mp3_44100_192',
    });
    assert.equal(promptCustomReq.url, `${ELEVENLABS_MUSIC_URL}?output_format=mp3_44100_192`);
    assert.deepEqual(JSON.parse(promptCustomReq.body), {
      model_id: 'music_custom',
      prompt: 'Wordless atmospheric desert chant over strings',
      force_instrumental: false,
    });

    const validV2Plan = createValidV2CompositionPlan();
    const v2PlanReq = buildElevenLabsMusicRequest({
      plan: validV2Plan,
      seed: 99,
      outputFormat: 'pcm_44100',
    });
    assert.equal(v2PlanReq.url, `${ELEVENLABS_MUSIC_URL}?output_format=pcm_44100`);
    assert.equal(v2PlanReq.inputMode, 'composition_plan');
    assert.equal(v2PlanReq.planSchema, 'v2');
    assert.equal(v2PlanReq.respectSectionsDurations, undefined);
    assert.equal(v2PlanReq.totalDurationMs, 60000);
    assert.equal(v2PlanReq.sectionCount, 2);
    const parsedV2Body = JSON.parse(v2PlanReq.body) as Record<string, unknown>;
    assert.equal(parsedV2Body.respect_sections_durations, undefined);
    assert.equal(Object.hasOwn(parsedV2Body, 'respect_sections_durations'), false);
    assert.deepEqual(parsedV2Body, {
      model_id: 'music_v2_5',
      composition_plan: validV2Plan,
      seed: 99,
    });

    const validV1Plan = createValidV1CompositionPlan();
    const v1PlanReq = buildElevenLabsMusicRequest({
      plan: validV1Plan,
      model: 'music_v1',
      respectSectionsDurations: false,
      seed: 99,
      outputFormat: 'pcm_44100',
    });
    assert.equal(v1PlanReq.url, `${ELEVENLABS_MUSIC_URL}?output_format=pcm_44100`);
    assert.equal(v1PlanReq.inputMode, 'composition_plan');
    assert.equal(v1PlanReq.planSchema, 'v1');
    assert.equal(v1PlanReq.respectSectionsDurations, false);
    assert.equal(v1PlanReq.totalDurationMs, 60000);
    assert.equal(v1PlanReq.sectionCount, 2);
    assert.deepEqual(JSON.parse(v1PlanReq.body), {
      model_id: 'music_v1',
      composition_plan: validV1Plan,
      respect_sections_durations: false,
      seed: 99,
    });
  });

  it('rejects disney, pixar, composers, franchise titles, and mimicry inside prompts and every v1/v2 composition_plan field', () => {
    assert.ok(checkMusicPromptHygiene('Sweeping Disney fairytale fanfare') !== null);
    assert.ok(checkMusicPromptHygiene('Whimsical Pixar opening woodwinds') !== null);
    assert.throws(
      () => buildElevenLabsMusicRequest({ prompt: 'Sweeping Disney brass theme' }),
      /Forbidden composer, franchise title, or mimicry/,
    );
    assert.throws(
      () => buildElevenLabsMusicRequest({ prompt: 'Lighthearted Pixar strings cue' }),
      /Forbidden composer, franchise title, or mimicry/,
    );

    const mutateV1AndAssertHygiene = (
      mutator: (plan: ElevenLabsV1CompositionPlan) => void,
      fieldLabel: string,
    ): void => {
      const plan = createValidV1CompositionPlan();
      mutator(plan);
      assert.throws(
        () => validateAndCheckCompositionPlan(plan, 'music_v1'),
        /Forbidden composer, franchise title, or mimicry/,
        `Expected hygiene failure for ${fieldLabel}`,
      );
    };

    mutateV1AndAssertHygiene((p) => {
      p.positive_global_styles[0] = 'David Arnold brass';
    }, 'positive_global_styles');
    mutateV1AndAssertHygiene((p) => {
      p.negative_global_styles = ['Disney choir'];
    }, 'negative_global_styles');
    mutateV1AndAssertHygiene((p) => {
      p.sections[0].section_name = 'Pixar Adventure Bridge';
    }, 'sections[0].section_name');
    mutateV1AndAssertHygiene((p) => {
      p.sections[0].positive_local_styles.push('Stargate motif');
    }, 'sections[0].positive_local_styles');
    mutateV1AndAssertHygiene((p) => {
      p.sections[1].negative_local_styles.push('Sounds like John Williams');
    }, 'sections[1].negative_local_styles');
    mutateV1AndAssertHygiene((p) => {
      p.sections[0].lines.push('SG-1 marching song');
    }, 'sections[0].lines');

    const mutateV2AndAssertHygiene = (
      mutator: (plan: ElevenLabsV2CompositionPlan) => void,
      fieldLabel: string,
    ): void => {
      const plan = createValidV2CompositionPlan();
      mutator(plan);
      assert.throws(
        () => validateAndCheckCompositionPlan(plan, 'music_v2_5'),
        /Forbidden composer, franchise title, or mimicry/,
        `Expected hygiene failure for ${fieldLabel}`,
      );
    };

    mutateV2AndAssertHygiene((p) => {
      p.chunks[0].text = 'Heroic brass fanfare in the style of Joel Goldsmith';
    }, 'chunks[0].text');
    mutateV2AndAssertHygiene((p) => {
      p.chunks[0].positive_styles.push('Stargate command brass');
    }, 'chunks[0].positive_styles');
    mutateV2AndAssertHygiene((p) => {
      p.chunks[1].negative_styles = ['SG-1 synth lead'];
    }, 'chunks[1].negative_styles');
  });

  it('rejects schema-to-model mismatches, mutual exclusivity violations, invalid bounds, ref on elevenlabs, and bad plans', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-el-reject-'));
    try {
      const validV1Plan = createValidV1CompositionPlan();
      const validV2Plan = createValidV2CompositionPlan();
      const planPath = path.join(tmpDir, 'valid.plan.json');
      fs.writeFileSync(planPath, JSON.stringify(validV2Plan), 'utf8');

      // Schema-to-model mismatch & mixed-schema rejection
      assert.throws(
        () => validateAndCheckCompositionPlan(validV1Plan, 'music_v2_5'),
        /incompatible with model "music_v2_5"/,
      );
      assert.throws(
        () => validateAndCheckCompositionPlan(validV1Plan, 'music_v2'),
        /incompatible with model "music_v2"/,
      );
      assert.throws(
        () => buildElevenLabsMusicRequest({ plan: validV1Plan }),
        /incompatible with model "music_v2_5"/,
      );
      assert.throws(
        () => validateAndCheckCompositionPlan(validV2Plan, 'music_v1'),
        /incompatible with model "music_v1"/,
      );
      assert.throws(
        () => buildElevenLabsMusicRequest({ plan: validV2Plan, model: 'music_v1' }),
        /incompatible with model "music_v1"/,
      );
      assert.throws(
        () => validateAndCheckCompositionPlan({ ...validV1Plan, ...validV2Plan }),
        /cannot mix v2 "chunks" and v1 "sections"/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan({
            chunks: validV2Plan.chunks,
            positive_global_styles: ['1997 acoustic symphony orchestra'],
          }),
        /cannot include v1 global style fields/,
      );
      assert.throws(
        () => validateAndCheckCompositionPlan({}),
        /must define either "chunks".*or "sections"/,
      );

      // Mutually exclusive modes in buildElevenLabsMusicRequest
      assert.throws(
        () => buildElevenLabsMusicRequest({ prompt: 'Clean cue', plan: validV2Plan }),
        /not both/,
      );
      assert.throws(
        () => buildElevenLabsMusicRequest({ prompt: 'Clean cue', planFile: planPath }),
        /not both/,
      );
      assert.throws(
        () => buildElevenLabsMusicRequest({ plan: validV2Plan, planFile: planPath }),
        /not both/,
      );
      assert.throws(
        () => buildElevenLabsMusicRequest({ planFile: planPath, lengthMs: 30000 }),
        /not both/,
      );

      // --ref rejected for elevenlabs
      assert.throws(
        () =>
          buildElevenLabsMusicRequest({
            prompt: 'Clean cue',
            refPaths: ['backdrop.png'],
          }),
        /--ref visual keyframes are supported only for --provider openrouter/,
      );
      await assert.rejects(
        renderMusicAsset({
          provider: 'elevenlabs',
          prompt: 'Clean cue',
          outName: 'x.mp3',
          refPaths: ['backdrop.png'],
          rootDir: tmpDir,
        }),
        /--ref visual keyframes are supported only for --provider openrouter/,
      );

      // ElevenLabs-only flags rejected on openrouter
      for (const badOpts of [
        { planFile: planPath },
        { lengthMs: 30000 },
        { outputFormat: 'mp3_44100_128' },
        { forceInstrumental: false },
        { respectSectionsDurations: false },
      ]) {
        await assert.rejects(
          renderMusicAsset({
            provider: 'openrouter',
            prompt: 'Clean cue',
            outName: 'x.wav',
            rootDir: tmpDir,
            ...badOpts,
          }),
          /supported only for --provider elevenlabs/,
        );
      }

      // lengthMs & outputFormat bounds
      assert.throws(
        () => buildElevenLabsMusicRequest({ prompt: 'Clean cue', lengthMs: 2999 }),
        /Invalid lengthMs/,
      );
      assert.throws(
        () => buildElevenLabsMusicRequest({ prompt: 'Clean cue', lengthMs: 600001 }),
        /Invalid lengthMs/,
      );
      assert.throws(
        () => buildElevenLabsMusicRequest({ prompt: 'Clean cue', lengthMs: 12000.5 }),
        /Invalid lengthMs/,
      );
      assert.throws(
        () => buildElevenLabsMusicRequest({ prompt: 'Clean cue', outputFormat: 'mp3&evil=1' }),
        /Invalid outputFormat/,
      );
      assert.throws(
        () => buildElevenLabsMusicRequest({ prompt: 'Clean cue', outputFormat: '' }),
        /Invalid outputFormat/,
      );

      // v1 Plan structural & duration bounds
      assert.throws(() => validateAndCheckCompositionPlan(null), /JSON object/);
      assert.throws(
        () => validateAndCheckCompositionPlan({ ...validV1Plan, positive_global_styles: [] }),
        /non-empty array/,
      );
      assert.throws(
        () => validateAndCheckCompositionPlan({ ...validV1Plan, positive_global_styles: ['   '] }),
        /non-empty string/,
      );
      assert.throws(
        () => validateAndCheckCompositionPlan({ ...validV1Plan, negative_global_styles: [42] }),
        /must be a string/,
      );
      assert.throws(
        () => validateAndCheckCompositionPlan({ ...validV1Plan, sections: [] }),
        /1 to 30/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan({
            ...validV1Plan,
            sections: Array.from({ length: 31 }, (_, idx) => ({
              section_name: `Sec ${idx}`,
              positive_local_styles: ['brass'],
              negative_local_styles: [],
              duration_ms: 3000,
              lines: [],
            })),
          }),
        /1 to 30/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan({
            ...validV1Plan,
            sections: [{ ...validV1Plan.sections[0], section_name: '   ' }],
          }),
        /section_name must be a non-empty string/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan({
            ...validV1Plan,
            sections: [{ ...validV1Plan.sections[0], duration_ms: 999 }],
          }),
        /duration_ms must be an integer >= 1000/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan({
            ...validV1Plan,
            sections: [{ ...validV1Plan.sections[0], duration_ms: 2500 }],
          }),
        /total duration 2500ms must be between 3000 and 600000ms/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan({
            ...validV1Plan,
            sections: [
              { ...validV1Plan.sections[0], duration_ms: 300000 },
              { ...validV1Plan.sections[1], duration_ms: 300001 },
            ],
          }),
        /total duration 600001ms must be between 3000 and 600000ms/,
      );

      // v2 Plan structural, chunk duration, style bounds, & context_adherence validation
      assert.throws(
        () => validateAndCheckCompositionPlan({ chunks: [] }, 'music_v2_5'),
        /1 to 30 chunk objects/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan(
            {
              chunks: Array.from({ length: 31 }, (_, idx) => ({
                text: `Chunk ${idx}`,
                duration_ms: 3000,
                positive_styles: ['brass'],
              })),
            },
            'music_v2_5',
          ),
        /1 to 30 chunk objects/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan(
            { chunks: [{ ...validV2Plan.chunks[0], text: '   ' }] },
            'music_v2_5',
          ),
        /text must be a non-empty string/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan(
            { chunks: [{ ...validV2Plan.chunks[0], duration_ms: 2999 }] },
            'music_v2_5',
          ),
        /duration_ms must be an integer between 3000 and 120000/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan(
            { chunks: [{ ...validV2Plan.chunks[0], duration_ms: 120001 }] },
            'music_v2_5',
          ),
        /duration_ms must be an integer between 3000 and 120000/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan(
            { chunks: [{ ...validV2Plan.chunks[0], duration_ms: 10000.5 }] },
            'music_v2_5',
          ),
        /duration_ms must be an integer between 3000 and 120000/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan(
            {
              chunks: Array.from({ length: 6 }, (_, idx) => ({
                text: `Long chunk ${idx}`,
                duration_ms: 100001,
                positive_styles: ['brass'],
              })),
            },
            'music_v2_5',
          ),
        /total duration 600006ms must be between 3000 and 600000ms/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan(
            { chunks: [{ ...validV2Plan.chunks[0], positive_styles: [] }] },
            'music_v2_5',
          ),
        /positive_styles must be a non-empty array/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan(
            {
              chunks: [
                {
                  ...validV2Plan.chunks[0],
                  positive_styles: Array.from({ length: 51 }, (_, idx) => `style-${idx}`),
                },
              ],
            },
            'music_v2_5',
          ),
        /positive_styles must have at most 50 items/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan(
            { chunks: [{ ...validV2Plan.chunks[0], negative_styles: ['   '] }] },
            'music_v2_5',
          ),
        /negative_styles\[0\] must be a non-empty string/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan(
            {
              chunks: [
                {
                  ...validV2Plan.chunks[0],
                  negative_styles: Array.from({ length: 51 }, (_, idx) => `neg-${idx}`),
                },
              ],
            },
            'music_v2_5',
          ),
        /negative_styles must have at most 50 items/,
      );
      assert.throws(
        () =>
          validateAndCheckCompositionPlan(
            {
              chunks: [
                {
                  ...validV2Plan.chunks[0],
                  context_adherence: 'ultra',
                },
              ],
            },
            'music_v2_5',
          ),
        /Invalid composition_plan\.chunks\[0\]\.context_adherence "ultra": expected one of low, medium, high/,
      );
      const validWithEmptyNegAndLowAdherence = validateAndCheckCompositionPlan(
        {
          chunks: [
            {
              text: 'Sparse brass motif',
              duration_ms: 15000,
              positive_styles: ['French horn', 'D minor'],
              negative_styles: [],
              context_adherence: 'low',
            },
          ],
        },
        'music_v2_5',
      );
      assert.equal(validWithEmptyNegAndLowAdherence.planSchema, 'v2');
      assert.equal(validWithEmptyNegAndLowAdherence.sectionCount, 1);
      assert.equal(validWithEmptyNegAndLowAdherence.totalDurationMs, 15000);

      assert.equal(MAX_ELEVENLABS_CHUNK_LINE_CHARS, 200);
      assert.throws(
        () =>
          validateAndCheckCompositionPlan(
            {
              chunks: [
                {
                  ...validV2Plan.chunks[0],
                  text: `Short intro line\n${'a'.repeat(201)}`,
                },
              ],
            },
            'music_v2_5',
          ),
        /chunks\[0\]\.text line 2 exceeds maximum 200 characters \(got 201\)/,
      );
      const validMultiLineChunk = validateAndCheckCompositionPlan(
        {
          chunks: [
            {
              ...validV2Plan.chunks[0],
              text: `${'a'.repeat(200)}\r\n${'b'.repeat(200)}\n${'c'.repeat(120)}`,
            },
          ],
        },
        'music_v2_5',
      );
      assert.equal(validMultiLineChunk.planSchema, 'v2');
      assert.equal(validMultiLineChunk.sectionCount, 1);

      // Missing ELEVENLABS_API_KEY on --live
      await assert.rejects(
        renderMusicAsset({
          provider: 'elevenlabs',
          prompt: 'Clean acoustic brass cue',
          outName: 'el_live.mp3',
          rootDir: tmpDir,
          env: {},
          live: true,
        }),
        /Missing ELEVENLABS_API_KEY/,
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('parseMusicRenderCliArgs ElevenLabs flags & validations', () => {
  it('parses all ElevenLabs prompt and plan-file CLI flags cleanly', () => {
    const promptParsed = parseMusicRenderCliArgs([
      '--provider',
      'elevenlabs',
      '--prompt',
      'SGC Gate Room horn motif',
      '--out',
      'pilots/el_prompt.mp3',
      '--model',
      'music_v2_5',
      '--length-ms',
      '60000',
      '--output-format',
      'mp3_44100_128',
      '--no-force-instrumental',
      '--live',
    ]);
    assert.equal(promptParsed.provider, 'elevenlabs');
    assert.equal(promptParsed.prompt, 'SGC Gate Room horn motif');
    assert.equal(promptParsed.outName, 'pilots/el_prompt.mp3');
    assert.equal(promptParsed.model, 'music_v2_5');
    assert.equal(promptParsed.lengthMs, 60000);
    assert.equal(promptParsed.outputFormat, 'mp3_44100_128');
    assert.equal(promptParsed.forceInstrumental, false);
    assert.equal(promptParsed.live, true);

    const planParsed = parseMusicRenderCliArgs([
      '--provider',
      'elevenlabs',
      '--plan-file',
      'docs/music/theme.plan.json',
      '--out',
      'masters/el_plan.mp3',
      '--no-respect-sections-durations',
      '--seed',
      '42',
      '--dry-run',
    ]);
    assert.equal(planParsed.provider, 'elevenlabs');
    assert.equal(planParsed.planFile, 'docs/music/theme.plan.json');
    assert.equal(planParsed.respectSectionsDurations, false);
    assert.equal(planParsed.seed, 42);
    assert.equal(planParsed.live, false);
  });

  it('rejects invalid ElevenLabs/OpenRouter CLI flag combinations and values', () => {
    assert.throws(
      () =>
        parseMusicRenderCliArgs([
          '--provider',
          'elevenlabs',
          '--prompt',
          'a',
          '--plan-file',
          'p.json',
          '--out',
          'x.mp3',
        ]),
      /not both/,
    );
    assert.throws(
      () =>
        parseMusicRenderCliArgs([
          '--provider',
          'elevenlabs',
          '--prompt-file',
          'p.txt',
          '--plan-file',
          'p.json',
          '--out',
          'x.mp3',
        ]),
      /not both/,
    );
    assert.throws(
      () =>
        parseMusicRenderCliArgs([
          '--provider',
          'elevenlabs',
          '--plan-file',
          'p.json',
          '--length-ms',
          '60000',
          '--out',
          'x.mp3',
        ]),
      /not both/,
    );
    assert.throws(
      () =>
        parseMusicRenderCliArgs([
          '--provider',
          'elevenlabs',
          '--prompt',
          'a',
          '--ref',
          'backdrop.png',
          '--out',
          'x.mp3',
        ]),
      /--ref visual keyframes are supported only for --provider openrouter/,
    );

    for (const openRouterBadFlag of [
      ['--plan-file', 'p.json'],
      ['--length-ms', '60000'],
      ['--output-format', 'mp3_44100_128'],
      ['--no-force-instrumental'],
      ['--force-instrumental'],
      ['--no-respect-sections-durations'],
    ]) {
      assert.throws(
        () => parseMusicRenderCliArgs(['--prompt', 'a', '--out', 'x.wav', ...openRouterBadFlag]),
        /supported only for --provider elevenlabs/,
      );
    }

    assert.throws(
      () =>
        parseMusicRenderCliArgs([
          '--provider',
          'elevenlabs',
          '--prompt',
          'a',
          '--out',
          'x.mp3',
          '--force-instrumental',
          '--no-force-instrumental',
        ]),
      /not both/,
    );
    assert.throws(
      () => parseMusicRenderCliArgs(['--provider', 'elevenlabs', '--out', 'x.mp3']),
      /--plan-file/,
    );
    assert.throws(
      () =>
        parseMusicRenderCliArgs([
          '--provider',
          'bogus',
          '--prompt',
          'a',
          '--out',
          'x.mp3',
        ]),
      /Invalid provider/,
    );
    assert.throws(
      () =>
        parseMusicRenderCliArgs([
          '--provider',
          'elevenlabs',
          '--prompt',
          'a',
          '--length-ms',
          '1500',
          '--out',
          'x.mp3',
        ]),
      /Invalid --length-ms/,
    );
    assert.throws(
      () =>
        parseMusicRenderCliArgs([
          '--provider',
          'elevenlabs',
          '--prompt',
          'a',
          '--output-format',
          'mp3/bad',
          '--out',
          'x.mp3',
        ]),
      /Invalid --output-format/,
    );
  });
});

describe('renderMusicAsset ElevenLabs mocked live execution & key redaction', () => {
  it('writes binary MP3 output, checks xi-api-key header, computes SHA-256, and redacts ELEVENLABS_API_KEY on errors', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-el-live-'));
    try {
      const secretKey = 'el-secret-api-key-987';
      const mp3Payload = Buffer.concat([
        Buffer.from('ID3\x03\x00\x00', 'latin1'),
        Buffer.from('synthetic-mp3-frame-bytes', 'utf8'),
      ]);
      const expectedSha = computeSha256(mp3Payload);

      let capturedUrl = '';
      let capturedMethod = '';
      let capturedHeaders: Record<string, string> = {};
      let capturedBody = '';

      const livePromptRes = await renderMusicAsset({
        provider: 'elevenlabs',
        prompt: '1997 acoustic symphony orchestra in D minor, 96 BPM, instrumental only',
        lengthMs: 60000,
        outputFormat: 'mp3_44100_128',
        outName: 'ep00/el_theme.mp3',
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: secretKey },
        live: true,
        fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
          capturedUrl = String(url);
          capturedMethod = init?.method ?? '';
          capturedHeaders = (init?.headers ?? {}) as Record<string, string>;
          capturedBody = String(init?.body ?? '');
          return new Response(mp3Payload, {
            status: 200,
            headers: { 'Content-Type': 'audio/mpeg' },
          });
        }) as typeof fetch,
      });

      assert.equal(capturedUrl, `${ELEVENLABS_MUSIC_URL}?output_format=mp3_44100_128`);
      assert.equal(capturedMethod, 'POST');
      assert.equal(capturedHeaders['xi-api-key'], secretKey);
      assert.equal(capturedHeaders['Content-Type'], 'application/json');
      assert.equal(capturedHeaders.Accept, 'audio/mpeg, audio/*, application/json');
      assert.deepEqual(JSON.parse(capturedBody), {
        model_id: 'music_v2_5',
        prompt: '1997 acoustic symphony orchestra in D minor, 96 BPM, instrumental only',
        force_instrumental: true,
        music_length_ms: 60000,
      });

      assert.equal(livePromptRes.mode, 'live');
      assert.equal(livePromptRes.written, true);
      assert.equal(livePromptRes.provider, 'elevenlabs');
      if (livePromptRes.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(livePromptRes.sha256, expectedSha);
      assert.equal(livePromptRes.bytes, mp3Payload.byteLength);
      assert.equal(livePromptRes.detectedFormat, 'mp3');
      assert.equal(livePromptRes.forceInstrumental, true);
      assert.equal(livePromptRes.lengthMs, 60000);
      assert.equal(livePromptRes.outputFormat, 'mp3_44100_128');
      assert.deepEqual(fs.readFileSync(livePromptRes.outputPath), mp3Payload);
      assert.equal(JSON.stringify(livePromptRes).includes(secretKey), false);

      // Verify music_v2_5 chunks composition_plan live flow via --plan-file
      const validV2Plan = createValidV2CompositionPlan();
      const v2PlanPath = path.join(tmpDir, 'opening.v2.plan.json');
      fs.writeFileSync(v2PlanPath, JSON.stringify(validV2Plan), 'utf8');

      let planBody = '';
      let planUrl = '';
      const livePlanRes = await renderMusicAsset({
        provider: 'elevenlabs',
        planFile: 'opening.v2.plan.json',
        seed: 55,
        outName: 'ep00/el_plan_v2.mp3',
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: secretKey },
        live: true,
        fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
          planUrl = String(url);
          planBody = String(init?.body ?? '');
          return new Response(mp3Payload, {
            status: 200,
            headers: { 'Content-Type': 'audio/mpeg' },
          });
        }) as typeof fetch,
      });
      assert.equal(planUrl, ELEVENLABS_MUSIC_URL);
      const parsedLiveV2Body = JSON.parse(planBody) as Record<string, unknown>;
      assert.equal(parsedLiveV2Body.respect_sections_durations, undefined);
      assert.equal(Object.hasOwn(parsedLiveV2Body, 'respect_sections_durations'), false);
      assert.deepEqual(parsedLiveV2Body, {
        model_id: 'music_v2_5',
        composition_plan: validV2Plan,
        seed: 55,
      });
      if (livePlanRes.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(livePlanRes.provider, 'elevenlabs');
      assert.equal(livePlanRes.respectSectionsDurations, undefined);
      assert.equal(livePlanRes.totalDurationMs, 60000);
      assert.equal(livePlanRes.sectionCount, 2);
      assert.equal(livePlanRes.sha256, expectedSha);
      assert.equal(livePlanRes.detectedFormat, 'mp3');

      // Verify music_v1 sections composition_plan live flow via --plan-file
      const validV1Plan = createValidV1CompositionPlan();
      const v1PlanPath = path.join(tmpDir, 'opening.v1.plan.json');
      fs.writeFileSync(v1PlanPath, JSON.stringify(validV1Plan), 'utf8');

      let v1PlanBody = '';
      const liveV1PlanRes = await renderMusicAsset({
        provider: 'elevenlabs',
        model: 'music_v1',
        planFile: 'opening.v1.plan.json',
        seed: 55,
        outName: 'ep00/el_plan_v1.mp3',
        rootDir: tmpDir,
        env: { ELEVENLABS_API_KEY: secretKey },
        live: true,
        fetchImpl: (async (_url: string | URL | Request, init?: RequestInit) => {
          v1PlanBody = String(init?.body ?? '');
          return new Response(mp3Payload, {
            status: 200,
            headers: { 'Content-Type': 'audio/mpeg' },
          });
        }) as typeof fetch,
      });
      assert.deepEqual(JSON.parse(v1PlanBody), {
        model_id: 'music_v1',
        composition_plan: validV1Plan,
        respect_sections_durations: true,
        seed: 55,
      });
      if (liveV1PlanRes.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(liveV1PlanRes.model, 'music_v1');
      assert.equal(liveV1PlanRes.respectSectionsDurations, true);
      assert.equal(liveV1PlanRes.totalDurationMs, 60000);
      assert.equal(liveV1PlanRes.sectionCount, 2);

      // Verify API key redaction on HTTP error
      await assert.rejects(
        renderMusicAsset({
          provider: 'elevenlabs',
          prompt: 'Clean acoustic brass cue',
          outName: 'ep00/el_fail.mp3',
          rootDir: tmpDir,
          env: { ELEVENLABS_API_KEY: secretKey },
          live: true,
          fetchImpl: (async () =>
            new Response(`Invalid xi-api-key: ${secretKey}`, { status: 401 })) as typeof fetch,
        }),
        (err: Error) => {
          assert.match(err.message, /HTTP 401/);
          assert.equal(err.message.includes(secretKey), false);
          assert.match(err.message, /\[REDACTED\]/);
          return true;
        },
      );

      // Verify empty 0-byte response rejection
      await assert.rejects(
        renderMusicAsset({
          provider: 'elevenlabs',
          prompt: 'Clean acoustic brass cue',
          outName: 'ep00/el_empty.mp3',
          rootDir: tmpDir,
          env: { ELEVENLABS_API_KEY: secretKey },
          live: true,
          fetchImpl: (async () => new Response(Buffer.alloc(0), { status: 200 })) as typeof fetch,
        }),
        /empty audio payload/,
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
