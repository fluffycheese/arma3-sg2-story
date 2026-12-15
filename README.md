# Stargate SG-2 Writers' Room & Narrative Engine (`arma3-sg2-story`)

Authoritative upstream source of truth for **Stargate SG-2**: canonical domain glossary, Architectural Decision Records (ADRs), **Character Bibles**, `docs/VOICE-BIBLE.md`, `docs/ART-BIBLE.md`, `docs/MUSIC-BIBLE.md`, **Season 1** story arcs (Ep 0 + Ep 1-10), `docs/BACKLOG.md`, Episode storyboards, TypeScript **Dialogue Graphs**, and schema-validated **Episode Manifests** (`dist/episodes/epXX-manifest.json`). This repository contains zero Arma 3 SQF code or `mission.sqm` files.

---

## Three-Repository Ecosystem

| Repository | Local Path | Role |
|---|---|---|
| **`arma3-sg2-story`** | `../arma3-sg2-story` | **This repository (Upstream Writers' Room).** Owns `CONTEXT.md`, `docs/adr/`, `docs/CHARACTER-BIBLE.md`, `docs/VOICE-BIBLE.md`, `docs/ART-BIBLE.md`, `docs/MUSIC-BIBLE.md`, `docs/SEASON-1-BIBLE.md`, `docs/BACKLOG.md`, `docs/episodes/`, TypeScript **Dialogue Graphs**, and exported `epXX-manifest.json` contracts. |
| **`arma3-sg2-mod`** | `../arma3-sg2-mod` | **Downstream Arma 3 Compiler & Runtime (Read-Only Consumer).** Owns the **Approved Mod Catalog** and pulls `CONTEXT.md`, ADRs, and **Episode Manifests** to compile `.sqf`/`.hpp` scripts and SHA-256 cached TTS `.ogg` lines against Eden **Thin Spatial Maps** (`mission.sqm`). |
| **`arma3-sg2-portal`** | `../arma3-sg2-portal` | **Downstream Showcase Portal (Read-Only Consumer).** Mirrors `CONTEXT.md`, ADRs, Character Bibles, and Episode pitches in dual-mode Astro views (`Story & Player Pitch` vs. `Technical & Mod Architecture`). |

---

## 7-Specialist Creative Pipeline

0. **Stage 0 (`LORE-MOD-RESEARCHER`)**: Cross-references *Stargate SG-1* Season 1 lore, researches actor-agnostic vocal traits, reads `../arma3-sg2-mod`'s **Approved Mod Catalog** / scouts Steam Workshop candidates, and runs cross-repo drift audits ([`docs/agents/LORE-MOD-RESEARCHER.md`](docs/agents/LORE-MOD-RESEARCHER.md)).
1. **Stage 1 (`SHOWRUNNER-ARCHITECT`)**: Runs Writers' Room **Pitch Cards**, maintains `CONTEXT.md`, `docs/adr/`, `docs/CHARACTER-BIBLE.md`, `docs/SEASON-1-BIBLE.md`, `docs/BACKLOG.md`, and locks `docs/episodes/epXX-*.md` storyboards once mods are `Verified` ([`docs/agents/SHOWRUNNER-ARCHITECT.md`](docs/agents/SHOWRUNNER-ARCHITECT.md)).
2. **Stage 2a (`DIALOGUE-WRITER`)**: Authors TypeScript **Dialogue Graphs** (`src/episodes/epXX-*.ts`) and compiles schema-validated `dist/episodes/epXX-manifest.json` outputs ([`docs/agents/DIALOGUE-WRITER.md`](docs/agents/DIALOGUE-WRITER.md)).
3. **Stage 2b (`VOICE-DIRECTOR`)**: Maintains `docs/VOICE-BIBLE.md` (**Culture Voice Guides**, 3-tier casting, phonetics) and performs studio direction and `audioEffect` tagging before final manifest build ([`docs/agents/VOICE-DIRECTOR.md`](docs/agents/VOICE-DIRECTOR.md)).
4. **Stage 2c (`ART-DIRECTOR`)**: Maintains `docs/ART-BIBLE.md` (**Culture Visual Guides**, 7 Armory Kits, 3-tier **Visual Profiles**, Episode backdrops, and Motion Shot-Lists) and registers approved `assetLock` hashes ([`docs/agents/ART-DIRECTOR.md`](docs/agents/ART-DIRECTOR.md)).
5. **Stage 2d (`MUSIC-DIRECTOR`)**: Maintains `docs/MUSIC-BIBLE.md` (House Sonic Identity, **Culture Music Guides**, Season Leitmotifs, **Score Cues**), pilots and inspects score renders, and registers approved `music_track` `assetLock` hashes ([`docs/agents/MUSIC-DIRECTOR.md`](docs/agents/MUSIC-DIRECTOR.md)).
6. **Stage 3 (`LORE-VALIDATOR`)**: Enforces build, schema, voice, visual, and musical fidelity, zero-likeness and zero-copyright hygiene, 100% **Brute-Force Fallback** coverage, `Verified` mod status, and zero orphan flags across Gates 1-4 ([`docs/agents/LORE-VALIDATOR.md`](docs/agents/LORE-VALIDATOR.md)).

---

## Key Documents

- [`CONTEXT.md`](CONTEXT.md): Canonical 36-term ubiquitous language glossary and `_Avoid_` synonyms.
- [`AGENTS.md`](AGENTS.md): Showrunner persona, core rules, 7-specialist pipeline, coordinator hygiene, and git workflow (`CLAUDE.md` and `GEMINI.md` symlink here).
- [`docs/CHARACTER-BIBLE.md`](docs/CHARACTER-BIBLE.md): SG-2 and SGC Hub personalities, speech idioms, and Season 1 arcs.
- [`docs/VOICE-BIBLE.md`](docs/VOICE-BIBLE.md): **Culture Voice Guides**, 3-tier casting, likeness-safe acoustic prompts, phonetic glossary, and `audioEffect` rules.
- [`docs/ART-BIBLE.md`](docs/ART-BIBLE.md): House Style, **Culture Visual Guides**, 7 Armory Kits, 3-tier **Visual Profiles**, Episode backdrops, and Motion Shot-Lists.
- [`docs/MUSIC-BIBLE.md`](docs/MUSIC-BIBLE.md): House Sonic Identity, **Culture Music Guides**, Season Leitmotifs, **Score Cues**, and zero-copyright musical rules.
- [`docs/SEASON-1-BIBLE.md`](docs/SEASON-1-BIBLE.md): Season 1 timeline anchor, Lord Khnum 4-to-2 Ha'tak Finale arc, Ep 0 + Ep 1-10 roadmap, and Consequence Matrix.
- [`docs/BACKLOG.md`](docs/BACKLOG.md): Deferred Episode pitches, crossover seeds, and brainstorm parking lot.
- [`docs/episodes/ep00-prologue.md`](docs/episodes/ep00-prologue.md): Episode 0 ("Prologue: The Second Chance") storyboard, `mission.sqm` entity IDs, Mermaid decision graph, and flag payoff table.
- Agent Guides: [`docs/agents/LORE-MOD-RESEARCHER.md`](docs/agents/LORE-MOD-RESEARCHER.md), [`docs/agents/SHOWRUNNER-ARCHITECT.md`](docs/agents/SHOWRUNNER-ARCHITECT.md), [`docs/agents/DIALOGUE-WRITER.md`](docs/agents/DIALOGUE-WRITER.md), [`docs/agents/VOICE-DIRECTOR.md`](docs/agents/VOICE-DIRECTOR.md), [`docs/agents/ART-DIRECTOR.md`](docs/agents/ART-DIRECTOR.md), [`docs/agents/MUSIC-DIRECTOR.md`](docs/agents/MUSIC-DIRECTOR.md), [`docs/agents/LORE-VALIDATOR.md`](docs/agents/LORE-VALIDATOR.md).
- Architectural Decision Records ([`docs/adr/`](docs/adr/)):
  - [`0001-arma-3-engine-with-2d-portrait-dialogue.md`](docs/adr/0001-arma-3-engine-with-2d-portrait-dialogue.md)
  - [`0002-embedded-3d-sgc-via-workshop-dependency.md`](docs/adr/0002-embedded-3d-sgc-via-workshop-dependency.md)
  - [`0003-staged-episode-state-and-debrief-commit.md`](docs/adr/0003-staged-episode-state-and-debrief-commit.md)
  - [`0004-typescript-dialogue-compiler-and-cached-openai-tts.md`](docs/adr/0004-typescript-dialogue-compiler-and-cached-openai-tts.md)
  - [`0005-three-repo-architecture-story-mod-and-portal.md`](docs/adr/0005-three-repo-architecture-story-mod-and-portal.md)
  - [`0006-approved-mod-catalog-and-episode-addon-modpacks.md`](docs/adr/0006-approved-mod-catalog-and-episode-addon-modpacks.md)
  - [`0007-provider-agnostic-voice-design-and-alternate-pov-manifest.md`](docs/adr/0007-provider-agnostic-voice-design-and-alternate-pov-manifest.md)
  - [`0008-external-media-asset-vault-and-hybrid-voice-overrides.md`](docs/adr/0008-external-media-asset-vault-and-hybrid-voice-overrides.md)
  - [`0009-provider-agnostic-visual-direction-and-art-bible.md`](docs/adr/0009-provider-agnostic-visual-direction-and-art-bible.md)
  - [`0010-provider-agnostic-musical-direction-and-music-bible.md`](docs/adr/0010-provider-agnostic-musical-direction-and-music-bible.md)
  - [`0011-field-banter-and-episodic-poi-pacing.md`](docs/adr/0011-field-banter-and-episodic-poi-pacing.md)

---

## Build & Validation Commands

```bash
# Compile TypeScript Dialogue Graphs and export dist/episodes/epXX-manifest.json
npm run build

# Run deterministic narrative, schema, fallback, voice-hygiene, and zero-orphan-flag gates
npm run audit:gates

# Run zero-dependency unit tests via node --test tests/*.test.ts
npm test

# Run full build, static gate verification, and unit tests
npm run check

# Hydrate SHA-256 pinned Media Asset Vault files from dist/episodes/*-manifest.json into gitignored .sg2-vault/
# Falls back cleanly offline when no .env is configured (supports -- --episode ep00, -- --offline, -- --strict)
npm run assets:sync

# Upload approved local media to sg2-media-vault, mirror to .sg2-vault/, and print AssetLockEntry JSON
# Copy example.env to .env for R2 credentials (never use global Wrangler OAuth)
npm run assets:push -- --file <path> --key <r2Key> --kind <portrait|backdrop|character_ref|voice_audio|music_track|video_clip>

# Optional stateless local visual drafting into gitignored .sg2-vault/drafts/
# Requires optional OPENAI_API_KEY and OPENAI_IMAGE_MODEL in repo-local .env (copied from example.env)
# Always preview with --dry-run (default) first; --live requires explicit user confirmation
npm run art:render -- --prompt "<distilled prompt>" --out portrait.png --quality medium --dry-run
npm run art:render -- --prompt "<distilled prompt>" --out portrait.png --quality high --live

# Pass 2 full-frame standing cutout anchored via --ref to an approved Pass 1 portrait
npm run art:render -- --prompt "<distilled 2:3 prompt>" --ref .sg2-vault/drafts/portrait.png --out ref_full.png --quality high --live

# Optional voice design, Shared Voice import, dictionary sync, and dry Episode batching into .sg2-vault/drafts/
# Always preview with --dry-run (default) first; --live and Voice Lab slot mutations require explicit user confirmation
npm run voice:render -- --provider elevenlabs-design --voice-description "<acoustic prompt>" --text "<100..1000 char audition line>" --out audition.wav --dry-run
npm run voice:render -- --add-shared-voice <voiceId> --voice-name "SG2 ..." --dry-run
npm run voice:render -- --sync-dictionaries --dry-run
npm run voice:render -- --episode ep00 --profile-pacing --dry-run

# Zero-cost local voice QA (sample rate, channels, duration, loudness, clipping, WPM)
npm run voice:inspect -- .sg2-vault/drafts/audition.wav

# Optional multi-provider score drafting into gitignored .sg2-vault/drafts/ (--provider openrouter | elevenlabs)
# OpenRouter uses OPENROUTER_API_KEY + pilot/master Lyria 3 vars; ElevenLabs uses ELEVENLABS_API_KEY + ELEVENLABS_MUSIC_MODEL=music_v2_5 (composition_plan)
# Always preview with --dry-run (default) first; --live requires explicit user confirmation
npm run music:render -- --provider openrouter --prompt "<distilled score prompt>" --out theme_pilot.mp3 --tier pilot --dry-run
npm run music:render -- --provider openrouter --prompt "<distilled score prompt>" --ref .sg2-vault/drafts/sgc_gateroom_hero.png --out theme_master.mp3 --tier master --live
npm run music:render -- --provider elevenlabs --plan-file docs/music/theme.plan.json --length-ms 60000 --out theme_master.mp3 --dry-run

# Zero-cost local audio QA (sample rate, channels, duration, peak/RMS loudness, clipping)
npm run music:inspect -- .sg2-vault/drafts/theme_master.mp3

# Deterministic local video assembly from plain-text timelines (docs/video/*.plan.json) over locked Vault stills and score tracks
# Always preview with --dry-run (default) first; --live requires explicit user confirmation (outputs into .sg2-vault/drafts/)
npm run video:render -- --plan-file docs/video/intro_s01.plan.json --variant all --out-suffix _draft --dry-run
npm run video:render -- --plan-file docs/video/intro_s01.plan.json --variant all --live
```
