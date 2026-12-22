# SG-2 Musical Direction & Music Bible (`MUSIC-BIBLE.md`)

Authoritative provider-agnostic musical rules for House Sonic Identity, anti-anachronism guardrails, 3-layer prompt architecture, and CLI workflow owned by Stage 2d (`MUSIC-DIRECTOR`) per [`ADR-0010`](adr/0010-provider-agnostic-musical-direction-and-music-bible.md) and [`ADR-0012`](adr/0012-structured-registries-and-owner-split-episode-files.md).

Structured musical registries (**Culture Music Guides**, **Leitmotifs**, and **Score Cues**) live in [`docs/music/`](music/README.md) (`cultures/*.yaml`, `leitmotifs/*.yaml`, `cues/*.yaml`, `*.plan.json`), loaded at runtime by [`src/assets/music-registry.ts`](../src/assets/music-registry.ts) and [`src/assets/render-music.ts`](../src/assets/render-music.ts). Approved audio masters stay outside Git in R2 (`sg2-media-vault`, `MediaAssetKind: 'music_track'`, `music/...` keys) pinned via `assetLock` after listening sign-off.

---

## 1. House Sonic Identity & Anti-Anachronism Guardrails

### 1.1 Core 1997 Live Acoustic Symphonic Palette

Every **SG-2** theme and **Episode** underscore is anchored in the 1997 televised portal-command sci-fi adventure aesthetic: an authentic, warm acoustic symphony orchestra captured in a spacious scoring stage with natural wood, brass bell, and concert-hall air rather than hyper-compressed modern electronic walls.

- **Orchestral Brass (Heroic & Imperial Weight):** Warm layered French horns in unison and open octaves carrying noble themes, bright military trumpets for fanfare punctuation, and deep trombones and bass tuba grounding command resolve and antagonistic dread.
- **Acoustic Strings (Emotional & Tactical Engine):** Sweeping legato violins and violas conveying wonder and off-world scale, crisp spiccato cellos and contrabasses driving covert or combat momentum, and glassy high string harmonics for Pre-Ra mystery.
- **Military & Concert Percussion:** Crisp acoustic military snare cadences with disciplined march precision, resonant pitched timpani rolls and accents, concert bass drum depth, and warm suspended cymbal swells.
- **Woodwinds & Cultural Acoustic Soloists:** Expressive alto and concert flutes alongside clarinet color on Earth; breathable wooden *ney* flute, plucked acoustic *oud*, and subtle hand-played frame drums (*riq* / *daf*) representing off-world cultures.

### 1.2 Anti-Anachronism & 85/15 Mix Guardrails

- **Forbidden Modern Production Tropes:** Strictly exclude modern EDM synthesizers, dubstep wobbles, trap hi-hat percussion, brickwalled sub-bass trailer "bwaaah" drops, lo-fi beats, and contemporary pop drum kits.
- **100% Instrumental by Default:** All **Score Cues** are strictly instrumental unless an explicit cue specification requests wordless atmospheric texture. Zero sung vocals, zero lyrics, zero choir walls, zero spoken dialogue, and zero baked-in Gate or weapon sound effects.
- **Dynamic Concert Headroom:** Preserve genuine orchestral contrast (`piano` quiet tension swelling naturally into `fortissimo` brass peaks) without flat loudness limiting so tracks sit cleanly beneath **Portrait Dialogue** and Arma 3 tactical audio.
- **85/15 Symphonic-to-Cultural Rule:** Cross-cultural expedition cues keep roughly **85% late-1990s Western acoustic symphony orchestra** and blend **~15% regional acoustic soloists and percussion** (`music_abydos_desert`, etc.), easing toward **90% Western symphony / ~10% cultural rhythmic-harmonic edge** during soaring full-orchestra adventure peaks. Different worlds remain immediately distinct without fracturing **Season** sonic unity.

### 1.3 Strict Copyright, Zero-Composer & Zero-Mimicry Hygiene

All text inside `docs/MUSIC-BIBLE.md`, `docs/music/**/*.yaml`, `docs/music/*.plan.json`, and every `music:render` payload enforces strict provider-agnostic copyright hygiene (checked statically by `scripts/audit-gates.mjs` and at render time by `src/assets/render-music.ts`):

1. **Zero Composer or Artist Names:** Never include real-world composer, conductor, performer, or living-artist names anywhere in positive or negative cue specifications.
2. **Zero Franchised Show or Film Titles:** Never cite franchised television series, feature film titles, or companion team abbreviations anywhere in `docs/MUSIC-BIBLE.md`, `docs/music/`, or synthesis prompts. Refer strictly to canonical universe nouns (`SGC`, `SG-2`, `Abydos`, `Chappa'ai`, `Goa'uld`, `Jaffa`, `Naquadah`, `Event Horizon`, `SGC Gate Room`) and "the 1997 televised portal-command sci-fi adventure aesthetic".
3. **Zero Stylistic Mimicry Phrasing:** Never use stylistic mimicry phrasing or derivative cover/copy/remix language; specify concrete acoustic instruments, interval structures, harmonic modes, BPM curves, and timestamped orchestration shifts directly.
4. **Zero Reference Audio Files:** Never pass audio files (`.mp3`, `.wav`, `.ogg`, `.flac`, etc.) to `--ref`. The `--ref` flag accepts visual keyframe images only (`.png`, `.jpg`, `.jpeg`, `.webp`).
5. **Zero Em-Dashes:** Never insert Unicode em-dashes or HTML em-dash entities anywhere in prompts, tables, YAML files, or prose.

### 1.4 3-Layer Composable Prompt Architecture

Every **Score Cue** composes three deterministic layers into a distilled, self-contained synthesis prompt:

1. **Layer 1 (House 1997 Acoustic Palette + Culture Music Guide):** Anchors the live acoustic symphony stage sound and sets the target `music_*` modal palette and 85/15 balance.
2. **Layer 2 (Leitmotif & Instrumentation Mix):** Specifies active `motif_*` interval cells, lead soloists, counterpoint between sections, and cultural color placement.
3. **Layer 3 (Cue Architecture & Instrumental-Only Negative Rules):** Locks cue mode (`one_shot` vs. `loopable`), target duration, tempo BPM arc, musical key/mode, timestamped pacing progressions (or loop-boundary constraints), clean tail/seam behavior, and minimal instrumental-only exclusions.

*(Authoring Note: Use these 3 layers conceptually when designing cues in `docs/music/cues/*.yaml`, but omit verbose `Layer 1`/`Layer 2`/`Layer 3` meta-labels when distilling Lyria 3 synthesis prompts; keep final prompts concise (`~950-1,150` characters for 30s pilots; `~1,100-1,550` characters for 60s themes) using continuous timestamped prose such as `0:00-0:20` / `0:20-0:40` / `0:40-0:57` / `0:57-1:00` rather than bracketed section breaks, paired with positive foreground percussion phrasing.)*

### 1.5 Multi-Provider Pilot-to-Master CLI (ElevenLabs & OpenRouter) & `$0` Local Audio QA

Local score drafting uses `npm run music:render` (`src/assets/render-music.ts`) with repo-local `.env` (`ELEVENLABS_API_KEY`, `ELEVENLABS_MUSIC_MODEL=music_v2_5`, `OPENROUTER_API_KEY`, `OPENROUTER_MUSIC_PILOT_MODEL=google/lyria-3-clip-preview`, `OPENROUTER_MUSIC_MASTER_MODEL=google/lyria-3-pro-preview`). Outputs write only to gitignored `.sg2-vault/drafts/`.

- **Registry Resolution (`--list` & `--cue <id>`):** Resolves `planFile` (`--provider elevenlabs`) or `promptFallback` (`--provider openrouter`, or ElevenLabs `--length-ms` prompt mode) directly from `docs/music/cues/*.yaml`.
- **ElevenLabs Music (`--provider elevenlabs`, Recommended for Multi-Section 60s Themes):** Uses `ELEVENLABS_MUSIC_MODEL=music_v2_5` in Composition Plan Mode (`--plan-file docs/music/<cue>.plan.json`, v2 `chunks` schema with explicit `duration_ms`, `positive_styles`, `negative_styles`, and `context_adherence`) or Prompt Mode (`--prompt` / `--prompt-file` + `--length-ms <ms>` `3000..600000` + `force_instrumental: true` default).
- **OpenRouter Lyria 3 (`--provider openrouter`, Default when `--provider` is omitted):** Use `--tier pilot` (`google/lyria-3-clip-preview`) for 30-second motif and loop tests before full masters; multi-act 60-second main themes may draft directly on `--tier master` (`google/lyria-3-pro-preview`, max 2-3 takes). Accepts optional visual keyframe conditioning (`--ref`, `.png`/`.jpg`/`.jpeg`/`.webp`; `--ref` is OpenRouter-only; `--plan-file` and `--length-ms` are ElevenLabs-only).
- **Dry-Run & Explicit Live Discipline:** Always run `--dry-run` first; never pass `--live` without explicit user confirmation (`--confirm` or `SG2_ALLOW_LIVE=1`).
- **Zero-Cost Local Audio QA (`npm run music:inspect`):** Inspect sample rate, channels, duration, bitrate, peak/RMS dBFS headroom, clipping risk, and leading/trailing silence at `$0` API cost before listening review or `npm run assets:push -- --kind music_track`.

```bash
npm run music:render -- --list
npm run music:render -- --provider elevenlabs --cue theme_sg2_opening --dry-run
npm run music:render -- --provider openrouter --tier master --cue theme_sg2_opening --dry-run
npm run music:inspect -- .sg2-vault/drafts/theme_sg2_opening_el_v3.mp3
```

---

## 2. Culture Music Guides (`music_*` - Index)

Full instrumentation, harmonic modes, BPM ranges, and mix guardrails live in `docs/music/cultures/<id>.yaml`.

| Culture YAML | Origin / Scope | Pulse & Modal Summary |
|---|---|---|
| [`music_sgc_military`](music/cultures/music_sgc_military.yaml) | Earth / Cheyenne Mountain **SGC Hub**, **SG-2** command, briefing & **Episode Debrief** | `92-116 BPM`, `4/4` diatonic major & Aeolian minor brass march |
| [`music_abydos_desert`](music/cultures/music_abydos_desert.yaml) | Abydos dunes, sandstone quarries, Kasuf's settlement & **Talia**'s blood-oath | `76-100 BPM`, D Phrygian / Hijaz (~15% *ney*, *oud*, *riq*/*daf* color) |
| [`music_goauld_imperial`](music/cultures/music_goauld_imperial.yaml) | **Lord Khnum**, System Lord citadels, **Naquadah** obelisks & P9X-777 shipyard | `68-88 BPM`, chromatic downward wedges, diminished fifths, struck bronze/iron |
| [`music_jaffa_martial`](music/cultures/music_jaffa_martial.yaml) | Chulak patrols, **Jaffa** strike squads, `Covert` stalks, `Hostile` combat & Rebel warbands | `84-96` covert / `112-136` combat BPM, Dorian & Phrygian ostinatos |
| [`music_alien_mystery`](music/cultures/music_alien_mystery.yaml) | Pre-Ra ruins, subterranean Cartouche chambers, dormant relays & **Alien Artifact** vaults | `64-80 BPM`, Lydian/Dorian quartal harmonics & glassy string harmonics |

---

## 3. Season 1 Leitmotif Directory (`motif_*` - Index)

Full interval contours, orchestration notes, and cue appearances live in `docs/music/leitmotifs/<id>.yaml`.

| Leitmotif YAML | Narrative Anchor | Culture Guides |
|---|---|---|
| [`motif_sg2_heroic`](music/leitmotifs/motif_sg2_heroic.yaml) | **SG-2** squad unity, Cheyenne Mountain launch readiness & "No Man Left Behind" resolve | `music_sgc_military` |
| [`motif_abydos_talia`](music/leitmotifs/motif_abydos_talia.yaml) | **Talia** of Abydos, Elder Kasuf's hearth & Talia's blood-oath to rescue **Dr. Julian "Jules" Sterling** | `music_abydos_desert` |
| [`motif_khnum_dockyard`](music/leitmotifs/motif_khnum_dockyard.yaml) | **Lord Khnum**'s hidden P9X-777 relay dockyard conspiracy & **4 -> 2 Motherships** Finale stakes | `music_goauld_imperial` |
| [`motif_jules_cipher`](music/leitmotifs/motif_jules_cipher.yaml) | **Dr. Julian "Jules" Sterling**'s philology, Cartouche glyph breakthroughs & embedded survival codes | `music_alien_mystery`, `music_sgc_military` |

---

## 4. Season 1 Score Cues (`docs/music/cues/*.yaml` - Index)

Full cue architectures, chunk timelines, `v1 -> el_v3` iteration lessons, prompt fallbacks, and loop engineering notes live in `docs/music/cues/<id>.yaml`.

| Cue YAML | Mode | Status / Vault Key | Target Scope & Culture / Leitmotif Links |
|---|---|---|---|
| [`theme_sg2_opening`](music/cues/theme_sg2_opening.yaml) | `one_shot` | **LOCKED** (`music/theme_sg2_opening.mp3`, `60.024s`, `sha256: 553daf33...`, plan [`theme_sg2_opening.plan.json`](music/theme_sg2_opening.plan.json)) | Flagship 60s Season 1 Opening Credits & `B-006` trailer theme (`motif_sg2_heroic` + `motif_abydos_talia`) |
| [`cue_sgc_hub_ambient`](music/cues/cue_sgc_hub_ambient.yaml) | `loopable` | **LOCKED** (`music/cue_sgc_hub_ambient.mp3`, `61.56s`, `sha256: 725a048a...`, plan [`cue_sgc_hub_ambient.plan.json`](music/cue_sgc_hub_ambient.plan.json)) | **SGC Hub** standby (`78 BPM`, `music_sgc_military` + subtle `motif_sg2_heroic` / `motif_jules_cipher`) |
| [`cue_abydos_explore`](music/cues/cue_abydos_explore.yaml) | `loopable` | **LOCKED** (`music/cue_abydos_explore.mp3`, `57.144s`, `sha256: ee8acd7d...`, plan [`cue_abydos_explore.plan.json`](music/cue_abydos_explore.plan.json)) | Off-world `First Contact` exploration (`84 BPM`, `music_sgc_military` + `music_abydos_desert` + `music_alien_mystery`) |
| [`cue_jaffa_covert`](music/cues/cue_jaffa_covert.yaml) | `loopable` | **LOCKED** (`music/cue_jaffa_covert.mp3`, `64.032s`, `sha256: 07f7e99d...`, plan [`cue_jaffa_covert.plan.json`](music/cue_jaffa_covert.plan.json)) | Off-world `Covert` infiltration (`90 BPM`, `music_jaffa_martial` + `music_goauld_imperial` + `motif_khnum_dockyard`) |
| [`cue_jaffa_combat`](music/cues/cue_jaffa_combat.yaml) | `loopable` | **LOCKED** (`music/cue_jaffa_combat.mp3`, `61.992s`, `sha256: 1581f195...`, plan [`cue_jaffa_combat.plan.json`](music/cue_jaffa_combat.plan.json)) | **Garrison Alert** & `Hostile` combat (`124 BPM`, `music_jaffa_martial` + `music_sgc_military`) |
| [`cue_debrief_resolve`](music/cues/cue_debrief_resolve.yaml) | `loopable` *(+ `one_shot` cadence)* | **LOCKED** (`music/cue_debrief_resolve.mp3`, `58.56s`, `sha256: d34f245d...`, plan [`cue_debrief_resolve.plan.json`](music/cue_debrief_resolve.plan.json)) | Post-**Gate Transit** **Episode Debrief** & **Season Dossier** commit (`82 BPM`, `music_sgc_military` + `motif_sg2_heroic` / `motif_abydos_talia`) |
