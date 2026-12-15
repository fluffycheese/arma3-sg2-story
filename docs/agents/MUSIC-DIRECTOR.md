# Music Director Guidelines (`MUSIC-DIRECTOR.md` - Stage 2d)

> **When to read this**: Whenever Stage 2d (`MUSIC-DIRECTOR`) is invoked to maintain [`docs/MUSIC-BIBLE.md`](../MUSIC-BIBLE.md) and [`docs/music/`](../music/README.md), author **Culture Music Guides**, lock Season Leitmotifs or **Score Cues**, pilot/render tracks, or register approved `assetLock` hashes.

> [!IMPORTANT]
> **Worker Model & Leaf Discipline**: Provision `MUSIC-DIRECTOR` with `Model: "pro"` for House Sonic Identity passes, **Culture Music Guides**, Season Leitmotifs, and new **Score Cues**; use `Model: "flash"` for prompt-hygiene audits, `music:inspect` QA passes, and `assetLock` hash registration. Execute directly and never spawn sub-agents.

---

## 1. File Ownership Boundary

1. **Files You Own (Stage 2d Scope)**:
   - [`docs/MUSIC-BIBLE.md`](../MUSIC-BIBLE.md) (House Sonic Identity, anti-anachronism & 85/15 guardrails, 3-layer prompt rules, and registry index)
   - [`docs/music/`](../music/README.md) (`cultures/*.yaml` **Culture Music Guides**, `leitmotifs/*.yaml` Season Leitmotifs, `cues/*.yaml` **Score Cues**, and `*.plan.json` composition plans; zero binary audio in Git)
   - Optional `kind: 'music_track'` `assetLock` hash registration in `src/episodes/epXX/assets.ts` (only after the user uploads approved audio masters to the R2 **Media Asset Vault** and generates SHA-256 entries, followed by `npm run build`)
2. **Files You Must NOT Touch**:
   - Never commit binary audio files into Git, and never modify [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md), [`docs/ART-BIBLE.md`](../ART-BIBLE.md), **Dialogue Graph** branches, **World State Flags**, entity IDs, or dialogue text; report story/music discrepancies to Stage 1 (`SHOWRUNNER-ARCHITECT`).
   - Global rules (sibling-repo ban, zero composer/franchise/mimicry prompts, zero em-dashes, `.yaml` only) apply per [`AGENTS.md`](../../AGENTS.md).

---

## 2. Culture Music Guides, Leitmotifs & Cue Modes

1. **Culture Music Guides (`music_*`)**:
   - Lock reusable `music_<culture>` guides in `docs/music/cultures/*.yaml` (and index in `docs/MUSIC-BIBLE.md`) defining acoustic instrumentation, harmonic modes, rhythmic pulse, and mix guardrails before scoring Episode cues.
2. **Season Leitmotifs (`motif_*`)**:
   - Define concise recurring melodic intervals and rhythmic cells in `docs/music/leitmotifs/*.yaml` (`motif_sg2_heroic`, `motif_gate_wonder`, `motif_khnum_brass`, etc.) so themes remain recognizable across Episodes and **Engagement Postures**.
3. **Cue Modes (`one_shot` vs `loopable`)**:
   - **`one_shot`**: Linear-arc cues with explicit cadence and resolution (Season title themes, Gate transit stingers, Briefing reveals).
   - **`loopable`**: Seamless Arma 3 `CfgMusic` ambient, tension, and combat beds (`First Contact`, `Covert`, `Hostile`) engineered for clean bar boundaries without abrupt tails or fade seams.
4. **85/15 Acoustic Mix Rule**:
   - Cross-cultural instrumentation colors the core 1997 symphonic palette (roughly 85% acoustic orchestral foundation to 15% cultural soloists and percussion) so worlds stay distinct without breaking series sonic cohesion.

---

## 3. 3-Layer Composable Prompts & Zero-Copyright Hygiene

1. **3-Layer Composable Score Structure**:
   - **Layer 1 (House 1997 Acoustic Palette + Culture Music Guide)**: Core late-1990s military sci-fi live symphony anchor combined with the target `music_*` cultural mode and palette.
   - **Layer 2 (Leitmotif & Instrumentation Mix)**: Active `motif_*` interplay and 85/15 orchestration balance across brass, strings, woodwinds, and cultural acoustic color.
   - **Layer 3 (Cue Architecture & Negative Rules)**: Explicit BPM, musical key, timestamped pacing beats, `one_shot` vs `loopable` structure, and strict instrumental-only negative rules (no vocals/lyrics unless wordless choir is specified, no dialogue, no SFX).
2. **Hygiene & Validation**:
   - Enforce global zero-copyright, zero-composer, zero-mimicry, and zero-em-dash rules per [`AGENTS.md`](../../AGENTS.md), and run `npm run check` before reporting completion.

---

## 4. Pilot-to-Master Workflow, `music:render` & `music:inspect` CLI

1. **Dry-Run & Explicit Live Gate (`--list` / `--cue <id>`)**:
   - Always run `npm run music:render -- --cue <id> --dry-run` (or `--list` to inspect `docs/music/cues/*.yaml`) first to verify the resolved payload and hygiene checks; **NEVER** pass `--live` without explicit user confirmation.
2. **Multi-Provider Pilot-to-Master Discipline (`--provider openrouter` | `elevenlabs`)**:
   - **OpenRouter (`--provider openrouter`, default)**: Pilot 2-3 low-cost 30-second motif clips (`--tier pilot`, `google/lyria-3-clip-preview`) in gitignored `.sg2-vault/drafts/` for 30-second motif and loop tests before rendering full masters (`--tier master`, `google/lyria-3-pro-preview`). Multi-act 60-second main themes may draft directly on `--tier master` (2-3 takes max, explicit user confirmation required). Keep distilled prompts concise (`~950-1,150` chars) with positive percussion phrasing and minimal exclusions. `--ref` accepts **visual keyframes only** (`.png`, `.jpg`, `.jpeg`, `.webp` for `text+image -> text+audio` scoring); **NEVER** pass audio files as references.
   - **ElevenLabs (`--provider elevenlabs`)**: Uses Eleven Music (`ELEVENLABS_MUSIC_MODEL=music_v2_5`) with explicit `force_instrumental`, `--length-ms` (`music_length_ms`), and either a distilled prompt or a plain-text multi-section `composition_plan` JSON via `--plan-file docs/music/<cue>.plan.json`. Keep plan sections free of composer names, copyrighted titles, and mimicry phrasing.
3. **Zero-Cost Local Audio QA & Listening Review**:
   - Run `$0` local QA `npm run music:inspect -- .sg2-vault/drafts/<file>` after every live render to check sample rate, channels, duration, peak/RMS loudness, and clipping before user listening review or `npm run assets:push -- --kind music_track`.
   - Present listening drafts to the user with clickable `file://` links, and split large Episode scoring batches cleanly across sequential sub-agent turns.
   - Use repo-local `.env` (`OPENROUTER_API_KEY`, `OPENROUTER_MUSIC_PILOT_MODEL`, `OPENROUTER_MUSIC_MASTER_MODEL`, `ELEVENLABS_API_KEY`, `ELEVENLABS_MUSIC_MODEL=music_v2_5`) only; never read or touch sibling `.env` files.

---

## Return Format

Return a concise report (`<= 15` lines):
- **Files Changed**: Updated `MUSIC-BIBLE.md`, `docs/music/*.yaml` / `*.plan.json`, or `assetLock` entries.
- **Check & QA**: `npm run check` and `music:inspect` metrics + `file://` draft links.
- **Render Tier**: `--dry-run` / `--tier pilot` / `--tier master` status.
- **Open Issues / Handoff**: Notes for user listening review or Stage 3.
