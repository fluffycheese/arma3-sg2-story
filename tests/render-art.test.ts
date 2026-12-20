import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import {
  buildOpenAiImageRequest,
  checkArtPromptHygiene,
  DEFAULT_OPENAI_IMAGE_MODEL,
  parseRenderCliArgs,
  renderArtAsset,
  resolveDraftOutputPath,
  resolveOpenAiImageConfig,
  runArtRenderCli,
} from '../src/assets/render-art.ts';
import { computeSha256 } from '../src/assets/vault.ts';

describe('renderArtAsset dry-run and config resolution', () => {
  it('defaults to dry-run without OPENAI_API_KEY, makes zero fetch calls, and writes no files', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-render-dry-'));
    try {
      let fetchCalls = 0;
      const prompt = 'Inked graphic-novel portrait of SGC expedition officer in olive BDU';
      const result = await renderArtAsset({
        prompt,
        outName: 'portraits/mercer_draft.png',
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
      assert.equal(result.endpoint, 'https://api.openai.com/v1/images/generations');
      assert.equal(result.model, DEFAULT_OPENAI_IMAGE_MODEL);
      assert.equal(result.size, '1024x1024');
      assert.equal(result.quality, 'medium');
      assert.equal(result.background, 'transparent');
      assert.equal(result.outputFormat, 'png');
      assert.deepEqual(result.refPaths, []);
      assert.equal(
        result.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', 'portraits', 'mercer_draft.png'),
      );
      assert.equal(result.promptChars, prompt.length);
      assert.equal(fs.existsSync(result.outputPath), false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('resolves repo-local .env and overrides with runtime env without reading sibling repos', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-render-env-'));
    try {
      fs.writeFileSync(
        path.join(tmpDir, '.env'),
        ['OPENAI_API_KEY=sk-from-dotenv', 'OPENAI_IMAGE_MODEL=gpt-image-1'].join('\n'),
        'utf8',
      );

      const fromDotenv = resolveOpenAiImageConfig({ rootDir: tmpDir, env: {}, live: true });
      assert.equal(fromDotenv.apiKey, 'sk-from-dotenv');
      assert.equal(fromDotenv.model, 'gpt-image-1');

      const overridden = resolveOpenAiImageConfig({
        rootDir: tmpDir,
        env: { OPENAI_API_KEY: 'sk-from-env', OPENAI_IMAGE_MODEL: 'gpt-image-1.5' },
        model: 'custom-model-override',
        live: true,
      });
      assert.equal(overridden.apiKey, 'sk-from-env');
      assert.equal(overridden.model, 'custom-model-override');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('buildOpenAiImageRequest single and multi-reference FormData', () => {
  it('targets /v1/images/generations with JSON when no refPaths are supplied', () => {
    const req = buildOpenAiImageRequest({
      prompt: 'Clean inked graphic-novel briefing room backdrop',
      size: '1536x1024',
      quality: 'high',
      background: 'opaque',
      outputFormat: 'webp',
    });

    assert.equal(req.url, 'https://api.openai.com/v1/images/generations');
    assert.equal(req.kind, 'json');
    assert.equal(req.contentType, 'application/json');
    assert.equal(typeof req.body, 'string');
    const parsed = JSON.parse(req.body as string) as Record<string, unknown>;
    assert.deepEqual(parsed, {
      model: 'gpt-image-1.5',
      prompt: 'Clean inked graphic-novel briefing room backdrop',
      size: '1536x1024',
      quality: 'high',
      background: 'opaque',
      output_format: 'webp',
      n: 1,
    });
  });

  it('targets /v1/images/edits with FormData using image for 1 ref and image[] for 2 refs', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-render-refs-'));
    try {
      const ref1 = path.join(tmpDir, 'ref_one.png');
      const ref2 = path.join(tmpDir, 'ref_two.webp');
      fs.writeFileSync(ref1, Buffer.from('fake-png-1', 'utf8'));
      fs.writeFileSync(ref2, Buffer.from('fake-webp-2', 'utf8'));

      const singleReq = buildOpenAiImageRequest({
        prompt: 'Preserve subject uniform and lighting from reference',
        refPaths: [ref1],
        rootDir: tmpDir,
      });
      assert.equal(singleReq.url, 'https://api.openai.com/v1/images/edits');
      assert.equal(singleReq.kind, 'form-data');
      assert.equal(singleReq.contentType, undefined);
      assert.ok(singleReq.body instanceof FormData);

      const singleFd = singleReq.body as FormData;
      assert.equal(singleFd.get('model'), 'gpt-image-1.5');
      assert.equal(singleFd.get('n'), '1');
      assert.equal(singleFd.getAll('image').length, 1);
      assert.equal(singleFd.getAll('image[]').length, 0);
      const singlePart = singleFd.get('image') as File;
      assert.equal(singlePart.type, 'image/png');
      assert.equal(singlePart.name, 'ref_one.png');

      const multiReq = buildOpenAiImageRequest({
        prompt: 'Combine outfit sheet and character portrait references',
        refPaths: ['ref_one.png', 'ref_two.webp'],
        rootDir: tmpDir,
      });
      assert.equal(multiReq.url, 'https://api.openai.com/v1/images/edits');
      assert.equal(multiReq.kind, 'form-data');
      assert.equal(multiReq.contentType, undefined);
      assert.ok(multiReq.body instanceof FormData);

      const multiFd = multiReq.body as FormData;
      assert.equal(multiFd.getAll('image').length, 0);
      const multiParts = multiFd.getAll('image[]') as File[];
      assert.equal(multiParts.length, 2);
      assert.equal(multiParts[0].type, 'image/png');
      assert.equal(multiParts[0].name, 'ref_one.png');
      assert.equal(multiParts[1].type, 'image/webp');
      assert.equal(multiParts[1].name, 'ref_two.webp');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('render-art validation rejections', () => {
  it('rejects transparent + jpeg, invalid options, missing refs, path traversal, actor names, and missing live key', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-render-reject-'));
    try {
      const vaultDir = path.join(tmpDir, '.sg2-vault');

      // transparent + jpeg
      assert.throws(
        () =>
          buildOpenAiImageRequest({
            prompt: 'Valid prompt',
            background: 'transparent',
            outputFormat: 'jpeg',
          }),
        /transparent.*jpeg/i,
      );

      // invalid size / quality / format / background
      assert.throws(
        () => buildOpenAiImageRequest({ prompt: 'Valid prompt', size: '512x512' }),
        /Invalid size/,
      );
      assert.throws(
        () => buildOpenAiImageRequest({ prompt: 'Valid prompt', quality: 'ultra' }),
        /Invalid quality/,
      );
      assert.throws(
        () => buildOpenAiImageRequest({ prompt: 'Valid prompt', outputFormat: 'gif' }),
        /Invalid outputFormat/,
      );
      assert.throws(
        () => buildOpenAiImageRequest({ prompt: 'Valid prompt', background: 'checker' }),
        /Invalid background/,
      );

      // missing ref file & bad extension
      assert.throws(
        () =>
          buildOpenAiImageRequest({
            prompt: 'Valid prompt',
            refPaths: ['does_not_exist.png'],
            rootDir: tmpDir,
          }),
        /Reference image file not found/,
      );
      const badExtFile = path.join(tmpDir, 'notes.txt');
      fs.writeFileSync(badExtFile, 'text', 'utf8');
      assert.throws(
        () =>
          buildOpenAiImageRequest({
            prompt: 'Valid prompt',
            refPaths: [badExtFile],
            rootDir: tmpDir,
          }),
        /Unsupported reference image format/,
      );

      // path traversal in --out
      for (const badOut of ['../evil.png', '/abs.png', 'a\\b.png', './x.png', '   ', 'a//b.png', ' lead.png']) {
        assert.throws(
          () => resolveDraftOutputPath(vaultDir, badOut),
          /Unsafe (?:draft output path|r2Key)/,
        );
      }

      // forbidden actor names and impersonation phrases
      assert.ok(checkArtPromptHygiene('In the style of Richard Dean Anderson') !== null);
      assert.ok(checkArtPromptHygiene('Make her impersonate Amanda Tapping') !== null);
      assert.ok(checkArtPromptHygiene('Voice sounds like Christopher Judge') !== null);
      assert.equal(checkArtPromptHygiene('Weathered US Air Force CSAR major with short dark hair'), null);
      assert.throws(
        () =>
          buildOpenAiImageRequest({
            prompt: 'Portrait resembling Don S. Davis in uniform',
          }),
        /Forbidden likeness/,
      );

      // missing OPENAI_API_KEY when live: true
      await assert.rejects(
        renderArtAsset({
          prompt: 'Clean inked SGC portrait',
          outName: 'mercer.png',
          rootDir: tmpDir,
          env: {},
          live: true,
        }),
        /Missing OPENAI_API_KEY/,
      );
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('renderArtAsset mocked live execution', () => {
  it('writes b64_json output inside .sg2-vault/drafts/, computes SHA-256, and never leaks OPENAI_API_KEY', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'sg2-render-live-'));
    try {
      const secretKey = 'sk-test-secret-never-leak-999';
      const expectedBytes = Buffer.from('synthetic-rendered-png-bytes', 'utf8');
      const expectedSha = computeSha256(expectedBytes);

      let capturedUrl = '';
      let capturedMethod = '';
      let capturedAuth = '';
      let capturedContentType = '';

      const liveRes = await renderArtAsset({
        prompt: 'Inked graphic-novel SGC portrait of tactical medic',
        outName: 'ep00/fraiser_draft.png',
        rootDir: tmpDir,
        env: { OPENAI_API_KEY: secretKey },
        live: true,
        fetchImpl: (async (url: string | URL | Request, init?: RequestInit) => {
          capturedUrl = String(url);
          capturedMethod = init?.method ?? '';
          const headers = (init?.headers ?? {}) as Record<string, string>;
          capturedAuth = headers.Authorization ?? '';
          capturedContentType = headers['Content-Type'] ?? '';
          return new Response(
            JSON.stringify({
              data: [{ b64_json: expectedBytes.toString('base64') }],
            }),
            { status: 200, headers: { 'Content-Type': 'application/json' } },
          );
        }) as typeof fetch,
      });

      assert.equal(capturedUrl, 'https://api.openai.com/v1/images/generations');
      assert.equal(capturedMethod, 'POST');
      assert.equal(capturedAuth, `Bearer ${secretKey}`);
      assert.equal(capturedContentType, 'application/json');

      assert.equal(liveRes.mode, 'live');
      assert.equal(liveRes.written, true);
      if (liveRes.mode !== 'live') throw new Error('Expected live mode');
      assert.equal(
        liveRes.outputPath,
        path.join(tmpDir, '.sg2-vault', 'drafts', 'ep00', 'fraiser_draft.png'),
      );
      assert.equal(liveRes.sha256, expectedSha);
      assert.equal(liveRes.bytes, expectedBytes.byteLength);
      assert.deepEqual(fs.readFileSync(liveRes.outputPath), expectedBytes);
      assert.equal(JSON.stringify(liveRes).includes(secretKey), false);

      // Verify FormData request omits manual Content-Type header and redacts leaked key in API errors
      const refFile = path.join(tmpDir, 'sheet.png');
      fs.writeFileSync(refFile, Buffer.from('ref-sheet', 'utf8'));
      let editContentTypePresent = false;
      await assert.rejects(
        renderArtAsset({
          prompt: 'Edit portrait using character sheet',
          outName: 'ep00/edit_fail.png',
          refPaths: [refFile],
          rootDir: tmpDir,
          env: { OPENAI_API_KEY: secretKey },
          live: true,
          fetchImpl: (async (_url: string | URL | Request, init?: RequestInit) => {
            const headers = (init?.headers ?? {}) as Record<string, string>;
            editContentTypePresent = Object.keys(headers).some(
              (k) => k.toLowerCase() === 'content-type',
            );
            return new Response(`Rejected key ${secretKey}`, { status: 401 });
          }) as typeof fetch,
        }),
        (err: Error) => {
          assert.match(err.message, /HTTP 401/);
          assert.equal(err.message.includes(secretKey), false);
          assert.match(err.message, /\[REDACTED\]/);
          return true;
        },
      );
      assert.equal(editContentTypePresent, false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});

describe('parseRenderCliArgs', () => {
  it('parses --prompt, --prompt-file, repeatable --ref, --live, and rendering flags', () => {
    const inlineParsed = parseRenderCliArgs([
      '--prompt',
      'SGC Gateroom backdrop',
      '--out',
      'backdrops/gateroom.webp',
      '--ref',
      'refs/a.png',
      '--ref',
      'refs/b.jpg',
      '--model',
      'gpt-image-1.5',
      '--size',
      '1536x1024',
      '--quality',
      'high',
      '--background',
      'opaque',
      '--format',
      'webp',
      '--live',
    ]);

    assert.deepEqual(inlineParsed, {
      prompt: 'SGC Gateroom backdrop',
      promptFile: undefined,
      outName: 'backdrops/gateroom.webp',
      refPaths: ['refs/a.png', 'refs/b.jpg'],
      model: 'gpt-image-1.5',
      size: '1536x1024',
      quality: 'high',
      background: 'opaque',
      outputFormat: 'webp',
      live: true,
      help: false,
    });

    const fileParsed = parseRenderCliArgs([
      '--prompt-file',
      'prompts/mercer.txt',
      '--out',
      'mercer.png',
      '--dry-run',
    ]);
    assert.equal(fileParsed.prompt, undefined);
    assert.equal(fileParsed.promptFile, 'prompts/mercer.txt');
    assert.equal(fileParsed.outName, 'mercer.png');
    assert.equal(fileParsed.live, false);
    assert.deepEqual(fileParsed.refPaths, []);

    const helpParsed = parseRenderCliArgs(['--help']);
    assert.equal(helpParsed.help, true);

    assert.throws(
      () => parseRenderCliArgs(['--prompt', 'a', '--out', 'c.png', '--live', '--dry-run']),
      /not both/,
    );

    assert.throws(
      () => parseRenderCliArgs(['--prompt', 'a', '--prompt-file', 'b.txt', '--out', 'c.png']),
      /not both/,
    );
    assert.throws(() => parseRenderCliArgs(['--out', 'c.png']), /Missing required --prompt/);
    assert.throws(() => parseRenderCliArgs(['--prompt', 'a']), /Missing required --out/);
    assert.throws(
      () => parseRenderCliArgs(['--prompt', 'a', '--out', 'c.png', '--bogus']),
      /Unknown art:render argument/,
    );

    const listParsed = parseRenderCliArgs(['--list']);
    assert.equal(listParsed.list, true);

    const assetParsed = parseRenderCliArgs(['--asset', 'portrait_mercer']);
    assert.equal(assetParsed.assetId, 'portrait_mercer');
    assert.equal(assetParsed.outName, '');

    assert.throws(
      () => parseRenderCliArgs(['--prompt', 'a', '--asset', 'portrait_mercer', '--out', 'c.png']),
      /Specify only one/,
    );
  });

  it('resolves --list and --asset dry-run defaults directly from docs/art YAML registries', async () => {
    const logs: string[] = [];
    const origLog = console.log;
    console.log = (...args: unknown[]) => {
      logs.push(args.map((a) => String(a)).join(' '));
    };
    try {
      await runArtRenderCli(['--list'], {}, process.cwd());
      const listed = JSON.parse(logs[0]) as { count: number; assets: Array<{ id: string }> };
      assert.equal(listed.count, 104);
      assert.ok(listed.assets.some((a) => a.id === 'portrait_mercer'));
      assert.ok(listed.assets.some((a) => a.id === 'backdrop_scene_sgc_gate_hero_sterling'));

      logs.length = 0;
      await runArtRenderCli(['--asset', 'backdrop_scene_sgc_gate_hero_sterling', '--dry-run'], {}, process.cwd());
      const jsonStart = logs.findIndex((l) => l.trim().startsWith('{'));
      assert.ok(jsonStart >= 0);
      const dryResult = JSON.parse(logs[jsonStart]) as {
        mode: string;
        size: string;
        background: string;
        outputPath: string;
        promptChars: number;
      };
      assert.equal(dryResult.mode, 'dry-run');
      assert.equal(dryResult.size, '1536x1024');
      assert.equal(dryResult.background, 'opaque');
      assert.match(dryResult.outputPath, /sgc_gate_hero_sterling\.png$/);
      assert.ok(dryResult.promptChars > 1000);
    } finally {
      console.log = origLog;
    }
  });
});
