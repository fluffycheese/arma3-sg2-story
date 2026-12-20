/**
 * Gate 2: Glossary, ADRs, Voice, Art & Music Bibles, Zero-Likeness/Composer Hygiene & Asset Parity.
 */

import fs from 'node:fs';
import path from 'node:path';
import { loadArtRegistry } from '../../src/assets/art-registry.ts';
import { loadMusicRegistry } from '../../src/assets/music-registry.ts';
import { FORBIDDEN_MUSIC_HYGIENE_PATTERNS } from '../../src/assets/music/shared.ts';
import {
  FORBIDDEN_VOICE_ACTOR_PATTERNS,
  FORBIDDEN_VOICE_HYGIENE_PATTERNS,
} from '../../src/assets/render-voice.ts';
import { loadVoiceRegistry } from '../../src/assets/voice-registry.ts';
import {
  deriveAdrNumberingInfo,
  deriveExpectedCanonicalTermCount,
  scanDirectoryFilesForPatterns,
  scanLinesForPatterns,
} from './lib.mjs';

export const GATE_NUMBER = 2;
export const GATE_NAME = 'Gate 2';

const FORBIDDEN_ART_LIKENESS_PATTERNS = [
  ...FORBIDDEN_VOICE_ACTOR_PATTERNS,
  /\bsounds\s+like\b/i,
  /\bimpersonate\b/i,
];

const VOICE_MIMICRY_PATTERNS = [
  /\bsounds\s+like\b/i,
  /\bimpersonate\b/i,
  /\bin\s+the\s+style\s+of\b/i,
  /\bvoice\s+of\b/i,
];

const VOICE_BIBLE_PROMPT_LINE_RE =
  /^\|\s*`vp_|^>\s*`?Affect:|^\s*-\s*\*\*`(?:actorPrompt|persona|defaultTone)`:\*\*/i;

const REQUIRED_GOVERNANCE_DOCS = [
  'docs/VOICE-BIBLE.md',
  'docs/ART-BIBLE.md',
  'docs/MUSIC-BIBLE.md',
  'docs/BACKLOG.md',
];

function collectIdsByKind(assetLock, kind) {
  const ids = new Set();
  for (const [assetKey, entry] of Object.entries(assetLock ?? {})) {
    if (entry?.kind === kind) {
      ids.add(assetKey);
    }
  }
  return ids;
}

function validateCompiledManifestGate2(
  ctx,
  {
    distRel,
    manifest,
    voiceBibleContent,
    artBibleContent,
    musicBibleContent,
    voiceRegistry,
    artRegistry,
    musicRegistry,
  },
) {
  const { addViolation } = ctx;

  for (const [vpId, vp] of Object.entries(manifest.voiceProfiles ?? {})) {
    if (!voiceBibleContent.includes(`\`${vpId}\``)) {
      addViolation(
        GATE_NAME,
        'Voice Bible Profile Parity',
        'docs/VOICE-BIBLE.md',
        `Voice Profile "${vpId}" from ${distRel} is not documented in docs/VOICE-BIBLE.md`,
      );
    }
    const vpEntry = voiceRegistry?.profilesById.get(vpId);
    if (!vpEntry) {
      addViolation(
        GATE_NAME,
        'Voice Registry Profile Parity',
        'docs/voice/profiles/',
        `Voice Profile "${vpId}" from ${distRel} is missing from docs/voice/profiles/*.yaml`,
      );
    } else {
      if (vpEntry.profile.cultureVoiceId !== vp.cultureVoiceId) {
        addViolation(
          GATE_NAME,
          'Voice Registry Manifest Parity',
          vpEntry.filePath,
          `Voice Profile "${vpId}" cultureVoiceId "${vpEntry.profile.cultureVoiceId}" mismatches ${distRel} ("${vp.cultureVoiceId}")`,
        );
      }
      if (vpEntry.profile.openaiVoice !== vp.openaiVoice) {
        addViolation(
          GATE_NAME,
          'Voice Registry Manifest Parity',
          vpEntry.filePath,
          `Voice Profile "${vpId}" openaiVoice "${String(vpEntry.profile.openaiVoice)}" mismatches ${distRel}`,
        );
      }
      if (vpEntry.profile.elevenlabsVoiceId !== vp.elevenlabsVoiceId) {
        addViolation(
          GATE_NAME,
          'Voice Registry Manifest Parity',
          vpEntry.filePath,
          `Voice Profile "${vpId}" elevenlabsVoiceId "${String(vpEntry.profile.elevenlabsVoiceId)}" mismatches ${distRel}`,
        );
      }
      if (vpEntry.profile.actorPrompt !== vp.actorPrompt) {
        addViolation(
          GATE_NAME,
          'Voice Registry Manifest Parity',
          vpEntry.filePath,
          `Voice Profile "${vpId}" actorPrompt mismatches ${distRel}`,
        );
      }
    }
    if (vp.cultureVoiceId && !voiceBibleContent.includes(`\`${vp.cultureVoiceId}\``)) {
      addViolation(
        GATE_NAME,
        'Voice Bible Culture Guide Parity',
        'docs/VOICE-BIBLE.md',
        `Culture Voice Guide "${vp.cultureVoiceId}" referenced by "${vpId}" is not documented in docs/VOICE-BIBLE.md`,
      );
    }
    if (vp.cultureVoiceId && !voiceRegistry?.culturesById.get(vp.cultureVoiceId)) {
      addViolation(
        GATE_NAME,
        'Voice Registry Culture Guide Parity',
        'docs/voice/cultures/',
        `Culture Voice Guide "${vp.cultureVoiceId}" referenced by "${vpId}" is missing from docs/voice/cultures/*.yaml`,
      );
    }
  }

  const nodes = Object.values(manifest.dialogueGraph?.nodes ?? {});
  const assetLock = manifest.assetLock ?? {};

  const referencedPortraits = collectIdsByKind(assetLock, 'portrait');
  for (const node of nodes) {
    if (node.portraitId) referencedPortraits.add(node.portraitId);
  }
  for (const portraitId of [...referencedPortraits].sort()) {
    if (!artBibleContent.includes(`\`${portraitId}\``)) {
      addViolation(
        GATE_NAME,
        'Art Bible Portrait Parity',
        'docs/ART-BIBLE.md',
        `Portrait "${portraitId}" from ${distRel} is not indexed in docs/ART-BIBLE.md`,
      );
    }
    const profileEntry = artRegistry?.profileAssetsById.get(portraitId);
    if (!profileEntry || profileEntry.asset.kind !== 'portrait') {
      addViolation(
        GATE_NAME,
        'Art Registry Portrait Parity',
        'docs/art/profiles/',
        `Portrait "${portraitId}" from ${distRel} is missing from docs/art/profiles/*.yaml`,
      );
    } else if (assetLock[portraitId]) {
      if (profileEntry.asset.r2Key && profileEntry.asset.r2Key !== assetLock[portraitId].r2Key) {
        addViolation(
          GATE_NAME,
          'Art Registry Asset Lock Parity',
          profileEntry.filePath,
          `Portrait "${portraitId}" r2Key "${profileEntry.asset.r2Key}" mismatches ${distRel} ("${assetLock[portraitId].r2Key}")`,
        );
      }
      if (profileEntry.asset.sha256 && profileEntry.asset.sha256 !== assetLock[portraitId].sha256) {
        addViolation(
          GATE_NAME,
          'Art Registry Asset Lock Parity',
          profileEntry.filePath,
          `Portrait "${portraitId}" sha256 mismatches ${distRel}`,
        );
      }
    }
  }

  const referencedCharacterRefs = collectIdsByKind(assetLock, 'character_ref');
  for (const charRefId of [...referencedCharacterRefs].sort()) {
    if (!artBibleContent.includes(`\`${charRefId}\``)) {
      addViolation(
        GATE_NAME,
        'Art Bible Character Ref Parity',
        'docs/ART-BIBLE.md',
        `Character ref "${charRefId}" from ${distRel} is not indexed in docs/ART-BIBLE.md`,
      );
    }
    const profileEntry = artRegistry?.profileAssetsById.get(charRefId);
    if (!profileEntry || profileEntry.asset.kind !== 'character_ref') {
      addViolation(
        GATE_NAME,
        'Art Registry Character Ref Parity',
        'docs/art/profiles/',
        `Character ref "${charRefId}" from ${distRel} is missing from docs/art/profiles/*.yaml`,
      );
    } else if (
      assetLock[charRefId] &&
      profileEntry.asset.r2Key &&
      profileEntry.asset.r2Key !== assetLock[charRefId].r2Key
    ) {
      addViolation(
        GATE_NAME,
        'Art Registry Asset Lock Parity',
        profileEntry.filePath,
        `Character ref "${charRefId}" r2Key "${profileEntry.asset.r2Key}" mismatches ${distRel} ("${assetLock[charRefId].r2Key}")`,
      );
    }
  }

  const referencedBackdrops = collectIdsByKind(assetLock, 'backdrop');
  for (const node of nodes) {
    if (node.backdropId) referencedBackdrops.add(node.backdropId);
    for (const line of node.lines ?? []) {
      if (line.backdropId) referencedBackdrops.add(line.backdropId);
    }
  }
  for (const banter of manifest.fieldBanter ?? []) {
    for (const line of banter.lines ?? []) {
      if (line.backdropId) referencedBackdrops.add(line.backdropId);
    }
  }
  for (const backdropId of [...referencedBackdrops].sort()) {
    if (!artBibleContent.includes(`\`${backdropId}\``)) {
      addViolation(
        GATE_NAME,
        'Art Bible Backdrop Parity',
        'docs/ART-BIBLE.md',
        `Backdrop "${backdropId}" from ${distRel} is not indexed in docs/ART-BIBLE.md`,
      );
    }
    const backdropEntry = artRegistry?.backdropsById.get(backdropId);
    if (!backdropEntry) {
      addViolation(
        GATE_NAME,
        'Art Registry Backdrop Parity',
        'docs/art/backdrops/',
        `Backdrop "${backdropId}" from ${distRel} is missing from docs/art/backdrops/*.yaml`,
      );
    } else if (assetLock[backdropId]) {
      if (backdropEntry.backdrop.r2Key !== assetLock[backdropId].r2Key) {
        addViolation(
          GATE_NAME,
          'Art Registry Asset Lock Parity',
          backdropEntry.filePath,
          `Backdrop "${backdropId}" r2Key "${backdropEntry.backdrop.r2Key}" mismatches ${distRel} ("${assetLock[backdropId].r2Key}")`,
        );
      }
      if (
        backdropEntry.backdrop.sha256 &&
        backdropEntry.backdrop.sha256 !== assetLock[backdropId].sha256
      ) {
        addViolation(
          GATE_NAME,
          'Art Registry Asset Lock Parity',
          backdropEntry.filePath,
          `Backdrop "${backdropId}" sha256 mismatches ${distRel}`,
        );
      }
    }
  }

  const referencedMusicTracks = collectIdsByKind(assetLock, 'music_track');
  for (const trackId of [...referencedMusicTracks].sort()) {
    if (!musicBibleContent.includes(`\`${trackId}\``)) {
      addViolation(
        GATE_NAME,
        'Music Bible Asset Parity',
        'docs/MUSIC-BIBLE.md',
        `Music track "${trackId}" from ${distRel} is not documented in docs/MUSIC-BIBLE.md`,
      );
    }
    const cueEntry = musicRegistry?.cuesById.get(trackId);
    if (!cueEntry) {
      addViolation(
        GATE_NAME,
        'Music Registry Cue Parity',
        'docs/music/cues/',
        `Music track "${trackId}" from ${distRel} is missing from docs/music/cues/*.yaml`,
      );
    } else if (assetLock[trackId]) {
      if (cueEntry.cue.r2Key !== assetLock[trackId].r2Key) {
        addViolation(
          GATE_NAME,
          'Music Registry Asset Lock Parity',
          cueEntry.filePath,
          `Music track "${trackId}" r2Key "${String(cueEntry.cue.r2Key)}" mismatches ${distRel} ("${assetLock[trackId].r2Key}")`,
        );
      }
      if (cueEntry.cue.sha256 !== assetLock[trackId].sha256) {
        addViolation(
          GATE_NAME,
          'Music Registry Asset Lock Parity',
          cueEntry.filePath,
          `Music track "${trackId}" sha256 mismatches ${distRel}`,
        );
      }
    }
  }

  const referencedVideoClips = collectIdsByKind(assetLock, 'video_clip');
  for (const videoId of [...referencedVideoClips].sort()) {
    if (!artBibleContent.includes(`\`${videoId}\``)) {
      addViolation(
        GATE_NAME,
        'Art Bible Video Clip Parity',
        'docs/ART-BIBLE.md',
        `Video clip "${videoId}" from ${distRel} is not indexed in docs/ART-BIBLE.md`,
      );
    }
    const videoEntry = artRegistry?.videoMastersById.get(videoId);
    if (!videoEntry) {
      addViolation(
        GATE_NAME,
        'Art Registry Video Clip Parity',
        'docs/art/shotlists/',
        `Video clip "${videoId}" from ${distRel} is missing from docs/art/shotlists/*.yaml`,
      );
    } else if (assetLock[videoId]) {
      if (videoEntry.master.r2Key !== assetLock[videoId].r2Key) {
        addViolation(
          GATE_NAME,
          'Art Registry Asset Lock Parity',
          videoEntry.filePath,
          `Video clip "${videoId}" r2Key "${videoEntry.master.r2Key}" mismatches ${distRel} ("${assetLock[videoId].r2Key}")`,
        );
      }
      if (videoEntry.master.sha256 !== assetLock[videoId].sha256) {
        addViolation(
          GATE_NAME,
          'Art Registry Asset Lock Parity',
          videoEntry.filePath,
          `Video clip "${videoId}" sha256 mismatches ${distRel}`,
        );
      }
    }
  }
}

export function runGate2(ctx) {
  const { rootDir, addViolation, readText, loadCompiledManifest } = ctx;

  const agentsContent = readText('AGENTS.md');
  const expectedTermCount = deriveExpectedCanonicalTermCount(agentsContent);
  const contextContent = readText('CONTEXT.md');
  const contextTermMatches = [...contextContent.matchAll(/^\*\*([^*]+)\*\*:/gm)].map((m) =>
    m[1].trim(),
  );

  if (expectedTermCount === null) {
    addViolation(
      GATE_NAME,
      'Canonical Glossary Completeness',
      'AGENTS.md',
      'Could not derive expected canonical term count from AGENTS.md',
    );
  } else if (contextTermMatches.length !== expectedTermCount) {
    addViolation(
      GATE_NAME,
      'Canonical Glossary Completeness',
      'CONTEXT.md',
      `Expected ${expectedTermCount} canonical term headings (**Term**:) per AGENTS.md, found ${contextTermMatches.length}`,
    );
  }

  const adrDir = path.join(rootDir, 'docs/adr');
  const adrFiles = fs.existsSync(adrDir)
    ? fs.readdirSync(adrDir).filter((f) => f.endsWith('.md')).sort()
    : [];

  const { parsed: parsedAdrs, invalid: invalidAdrs } = deriveAdrNumberingInfo(adrFiles);
  for (const badAdr of invalidAdrs) {
    addViolation(
      GATE_NAME,
      'Required ADRs',
      `docs/adr/${badAdr}`,
      `ADR filename "${badAdr}" must match NNNN-<slug>.md`,
    );
  }
  if (parsedAdrs.length === 0) {
    addViolation(GATE_NAME, 'Required ADRs', 'docs/adr/', 'No ADR files found in docs/adr/');
  } else {
    const byNum = new Map();
    for (const entry of parsedAdrs) {
      if (byNum.has(entry.num)) {
        addViolation(
          GATE_NAME,
          'Required ADRs',
          `docs/adr/${entry.file}`,
          `Duplicate ADR number ${entry.prefix.slice(0, 4)}`,
        );
      } else {
        byNum.set(entry.num, entry.file);
      }
    }
    const maxAdrNum = Math.max(...parsedAdrs.map((e) => e.num));
    for (let num = 1; num <= maxAdrNum; num += 1) {
      if (!byNum.has(num)) {
        const prefix = String(num).padStart(4, '0');
        addViolation(
          GATE_NAME,
          'Required ADRs',
          'docs/adr/',
          `Missing ADR file starting with "${prefix}-" in contiguous range 0001..${String(maxAdrNum).padStart(4, '0')}`,
        );
      }
    }
  }

  const readmePath = path.join(rootDir, 'README.md');
  if (!fs.existsSync(readmePath)) {
    addViolation(GATE_NAME, 'README ADR Index', 'README.md', 'Missing README.md at repository root');
  } else {
    const readmeContent = readText('README.md');
    for (const adr of adrFiles) {
      if (!readmeContent.includes(adr)) {
        addViolation(
          GATE_NAME,
          'README ADR Index',
          'README.md',
          `ADR file "${adr}" is not listed in README.md`,
        );
      }
    }
  }

  for (const reqDoc of REQUIRED_GOVERNANCE_DOCS) {
    if (!fs.existsSync(path.join(rootDir, reqDoc))) {
      addViolation(
        GATE_NAME,
        'Required Story Governance Docs',
        reqDoc,
        `Missing required file ${reqDoc}`,
      );
    }
  }

  const voiceBibleContent = readText('docs/VOICE-BIBLE.md');
  const artBibleContent = readText('docs/ART-BIBLE.md');
  const musicBibleContent = readText('docs/MUSIC-BIBLE.md');

  if (voiceBibleContent) {
    scanLinesForPatterns({
      content: voiceBibleContent,
      relFile: 'docs/VOICE-BIBLE.md',
      patterns: FORBIDDEN_VOICE_ACTOR_PATTERNS,
      gate: GATE_NAME,
      rule: 'Voice Bible Zero-Likeness',
      formatMessage: (match, f) => `Forbidden real-world actor name "${match}" found in ${f}`,
      addViolation,
    });
    voiceBibleContent.split('\n').forEach((lineText, idx) => {
      if (!VOICE_BIBLE_PROMPT_LINE_RE.test(lineText)) return;
      for (const pattern of VOICE_MIMICRY_PATTERNS) {
        const match = lineText.match(pattern);
        if (match) {
          addViolation(
            GATE_NAME,
            'Voice Bible Zero-Mimicry',
            'docs/VOICE-BIBLE.md',
            `Forbidden mimicry phrase "${match[0]}" found in docs/VOICE-BIBLE.md prompt spec`,
            idx + 1,
          );
        }
      }
    });
  }

  scanDirectoryFilesForPatterns({
    rootDir,
    dirRel: 'src/episodes',
    ext: '.ts',
    patterns: FORBIDDEN_VOICE_HYGIENE_PATTERNS,
    gate: GATE_NAME,
    rule: 'Episode Source Zero-Likeness & Zero-Mimicry',
    formatMessage: (match, f) =>
      `Forbidden likeness, mimicry phrase, or em-dash "${match}" found in ${f}`,
    addViolation,
  });

  if (artBibleContent) {
    scanLinesForPatterns({
      content: artBibleContent,
      relFile: 'docs/ART-BIBLE.md',
      patterns: FORBIDDEN_ART_LIKENESS_PATTERNS,
      gate: GATE_NAME,
      rule: 'Art Bible Zero-Likeness',
      formatMessage: (match, f) =>
        `Forbidden likeness or impersonation phrase "${match}" found in ${f}`,
      addViolation,
    });
  }

  scanDirectoryFilesForPatterns({
    rootDir,
    dirRel: 'docs/art',
    ext: '.yaml',
    patterns: FORBIDDEN_ART_LIKENESS_PATTERNS,
    gate: GATE_NAME,
    rule: 'Art Registry Zero-Likeness',
    formatMessage: (match, f) =>
      `Forbidden likeness or impersonation phrase "${match}" found in ${f}`,
    addViolation,
  });

  const artDirExists = fs.existsSync(path.join(rootDir, 'docs/art'));
  let artRegistry = null;
  if (artDirExists) {
    if (!fs.existsSync(path.join(rootDir, 'docs/art/README.md'))) {
      addViolation(
        GATE_NAME,
        'Art Registry Schema Docs',
        'docs/art/README.md',
        'Missing schema documentation docs/art/README.md',
      );
    }
    try {
      artRegistry = loadArtRegistry(rootDir);
    } catch (err) {
      addViolation(
        GATE_NAME,
        'Art Registry YAML Schema',
        'docs/art/',
        err instanceof Error ? err.message : String(err),
      );
    }
  }

  if (musicBibleContent) {
    scanLinesForPatterns({
      content: musicBibleContent,
      relFile: 'docs/MUSIC-BIBLE.md',
      patterns: FORBIDDEN_MUSIC_HYGIENE_PATTERNS,
      gate: GATE_NAME,
      rule: 'Music Bible Zero-Composer & Zero-Mimicry',
      formatMessage: (match, f) =>
        `Forbidden composer, franchise title, or mimicry phrase "${match}" found in ${f}`,
      addViolation,
    });
  }

  scanDirectoryFilesForPatterns({
    rootDir,
    dirRel: 'docs/music',
    ext: '.json',
    patterns: FORBIDDEN_MUSIC_HYGIENE_PATTERNS,
    gate: GATE_NAME,
    rule: 'Music Plan Zero-Composer & Zero-Mimicry',
    formatMessage: (match, f) =>
      `Forbidden composer, franchise title, or mimicry phrase "${match}" found in ${f}`,
    addViolation,
  });

  scanDirectoryFilesForPatterns({
    rootDir,
    dirRel: 'docs/video',
    ext: '.json',
    patterns: FORBIDDEN_ART_LIKENESS_PATTERNS,
    gate: GATE_NAME,
    rule: 'Video Plan Zero-Likeness',
    formatMessage: (match, f) =>
      `Forbidden likeness or impersonation phrase "${match}" found in ${f}`,
    addViolation,
  });

  scanDirectoryFilesForPatterns({
    rootDir,
    dirRel: 'docs/video',
    ext: '.json',
    patterns: FORBIDDEN_MUSIC_HYGIENE_PATTERNS,
    gate: GATE_NAME,
    rule: 'Video Plan Zero-Composer & Zero-Mimicry',
    formatMessage: (match, f) =>
      `Forbidden composer, franchise title, or mimicry phrase "${match}" found in ${f}`,
    addViolation,
  });

  scanDirectoryFilesForPatterns({
    rootDir,
    dirRel: 'docs/voice',
    ext: '.json',
    patterns: FORBIDDEN_VOICE_HYGIENE_PATTERNS,
    gate: GATE_NAME,
    rule: 'Voice Plan Zero-Likeness & Zero-Mimicry',
    formatMessage: (match, f) =>
      `Forbidden likeness, mimicry phrase, or em-dash "${match}" found in ${f}`,
    addViolation,
  });

  scanDirectoryFilesForPatterns({
    rootDir,
    dirRel: 'docs/voice',
    ext: '.yaml',
    patterns: FORBIDDEN_VOICE_HYGIENE_PATTERNS,
    gate: GATE_NAME,
    rule: 'Voice Registry Zero-Likeness & Zero-Mimicry',
    formatMessage: (match, f) =>
      `Forbidden likeness, mimicry phrase, or em-dash "${match}" found in ${f}`,
    addViolation,
  });

  scanDirectoryFilesForPatterns({
    rootDir,
    dirRel: 'docs/voice',
    ext: '.md',
    patterns: FORBIDDEN_VOICE_ACTOR_PATTERNS,
    gate: GATE_NAME,
    rule: 'Voice Docs Zero-Likeness',
    formatMessage: (match, f) => `Forbidden real-world actor name "${match}" found in ${f}`,
    addViolation,
  });

  const voiceDirExists = fs.existsSync(path.join(rootDir, 'docs/voice'));
  let voiceRegistry = null;
  if (voiceDirExists) {
    if (!fs.existsSync(path.join(rootDir, 'docs/voice/README.md'))) {
      addViolation(
        GATE_NAME,
        'Voice Registry Schema Docs',
        'docs/voice/README.md',
        'Missing schema documentation docs/voice/README.md',
      );
    }
    try {
      voiceRegistry = loadVoiceRegistry(rootDir);
      if (voiceRegistry.culturesById.size > 0) {
        for (const [vpId, entry] of voiceRegistry.profilesById.entries()) {
          if (!voiceRegistry.culturesById.has(entry.profile.cultureVoiceId)) {
            addViolation(
              GATE_NAME,
              'Voice Registry Culture Reference',
              entry.filePath,
              `Voice Profile "${vpId}" references unknown cultureVoiceId "${entry.profile.cultureVoiceId}"`,
            );
          }
        }
      }
    } catch (err) {
      addViolation(
        GATE_NAME,
        'Voice Registry YAML Schema',
        'docs/voice/',
        err instanceof Error ? err.message : String(err),
      );
    }
  }

  scanDirectoryFilesForPatterns({
    rootDir,
    dirRel: 'docs/music',
    ext: '.yaml',
    patterns: FORBIDDEN_MUSIC_HYGIENE_PATTERNS,
    gate: GATE_NAME,
    rule: 'Music Registry Zero-Composer & Zero-Mimicry',
    formatMessage: (match, f) =>
      `Forbidden composer, franchise title, or mimicry phrase "${match}" found in ${f}`,
    addViolation,
  });

  scanDirectoryFilesForPatterns({
    rootDir,
    dirRel: 'docs/music',
    ext: '.md',
    patterns: FORBIDDEN_MUSIC_HYGIENE_PATTERNS,
    gate: GATE_NAME,
    rule: 'Music Docs Zero-Composer & Zero-Mimicry',
    formatMessage: (match, f) =>
      `Forbidden composer, franchise title, or mimicry phrase "${match}" found in ${f}`,
    addViolation,
  });

  const musicDirExists = fs.existsSync(path.join(rootDir, 'docs/music'));
  let musicRegistry = null;
  if (musicDirExists) {
    if (!fs.existsSync(path.join(rootDir, 'docs/music/README.md'))) {
      addViolation(
        GATE_NAME,
        'Music Registry Schema Docs',
        'docs/music/README.md',
        'Missing schema documentation docs/music/README.md',
      );
    }
    try {
      musicRegistry = loadMusicRegistry(rootDir);
      for (const [cueId, entry] of musicRegistry.cuesById.entries()) {
        if (
          entry.cue.planFile &&
          !fs.existsSync(path.join(rootDir, entry.cue.planFile))
        ) {
          addViolation(
            GATE_NAME,
            'Music Registry Plan File Parity',
            entry.filePath,
            `Score Cue "${cueId}" references missing planFile "${entry.cue.planFile}"`,
          );
        }
        if (musicRegistry.culturesById.size > 0) {
          for (const cultureId of entry.cue.cultureMusicIds ?? []) {
            if (!musicRegistry.culturesById.has(cultureId)) {
              addViolation(
                GATE_NAME,
                'Music Registry Culture Reference',
                entry.filePath,
                `Score Cue "${cueId}" references unknown cultureMusicId "${cultureId}"`,
              );
            }
          }
        }
        if (musicRegistry.leitmotifsById.size > 0) {
          for (const motifId of entry.cue.leitmotifIds ?? []) {
            if (!musicRegistry.leitmotifsById.has(motifId)) {
              addViolation(
                GATE_NAME,
                'Music Registry Leitmotif Reference',
                entry.filePath,
                `Score Cue "${cueId}" references unknown leitmotifId "${motifId}"`,
              );
            }
          }
        }
      }
    } catch (err) {
      addViolation(
        GATE_NAME,
        'Music Registry YAML Schema',
        'docs/music/',
        err instanceof Error ? err.message : String(err),
      );
    }
  }

  const distEpisodesDir = path.join(rootDir, 'dist/episodes');
  const compiledManifestRels = fs.existsSync(distEpisodesDir)
    ? fs
        .readdirSync(distEpisodesDir)
        .filter((f) => /^ep\d+-manifest\.json$/i.test(f))
        .sort()
        .map((f) => `dist/episodes/${f}`)
    : [];
  const compiledManifests = compiledManifestRels
    .map((distRel) => ({ distRel, manifest: loadCompiledManifest(distRel) }))
    .filter((entry) => Boolean(entry.manifest));

  if (compiledManifests.length === 0) return;

  if (!voiceDirExists) {
    addViolation(
      GATE_NAME,
      'Voice Registry Directory',
      'docs/voice/',
      'Missing structured voice registry directory docs/voice/',
    );
  } else if (voiceRegistry && !voiceRegistry.phonetics) {
    addViolation(
      GATE_NAME,
      'Voice Registry Phonetics Schema',
      'docs/voice/phonetics.yaml',
      'Missing structured phonetics registry docs/voice/phonetics.yaml',
    );
  }

  if (!artDirExists) {
    addViolation(
      GATE_NAME,
      'Art Registry Directory',
      'docs/art/',
      'Missing structured art registry directory docs/art/',
    );
  }

  if (!musicDirExists) {
    addViolation(
      GATE_NAME,
      'Music Registry Directory',
      'docs/music/',
      'Missing structured music registry directory docs/music/',
    );
  }

  for (const { distRel, manifest } of compiledManifests) {
    validateCompiledManifestGate2(ctx, {
      distRel,
      manifest,
      voiceBibleContent,
      artBibleContent,
      musicBibleContent,
      voiceRegistry,
      artRegistry,
      musicRegistry,
    });
  }
}
