# SG-2 Musical Direction & Music Bible (`MUSIC-BIBLE.md`)

Authoritative provider-agnostic musical specification for House Sonic Identity, **Culture Music Guides** (`music_*`), Season Leitmotifs (`motif_*`), and **Score Cues** (`one_shot` and `loopable`) owned by Stage 2d (`MUSIC-DIRECTOR`) per [`ADR-0010`](adr/0010-provider-agnostic-musical-direction-and-music-bible.md).

All musical specifications and render prompts live as plain text in this repository while approved audio masters stay outside Git in the Cloudflare R2 **Media Asset Vault** (`sg2-media-vault`, `MediaAssetKind: 'music_track'`, `music/...` keys) and are pinned via SHA-256 `assetLock` entries only after listening sign-off.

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

All text inside `docs/MUSIC-BIBLE.md` and every `music:render` payload enforces strict provider-agnostic copyright hygiene (checked statically across every line by `scripts/audit-gates.mjs` and at render time by `src/assets/render-music.ts`):

1. **Zero Composer or Artist Names:** Never include real-world composer, conductor, performer, or living-artist names anywhere in positive or negative cue specifications.
2. **Zero Franchised Show or Film Titles:** Never cite franchised television series, feature film titles, or companion team abbreviations anywhere in `docs/MUSIC-BIBLE.md` or synthesis prompts. Refer strictly to canonical universe nouns (`SGC`, `SG-2`, `Abydos`, `Chappa'ai`, `Goa'uld`, `Jaffa`, `Naquadah`, `Event Horizon`, `SGC Gate Room`) and "the 1997 televised portal-command sci-fi adventure aesthetic".
3. **Zero Stylistic Mimicry Phrasing:** Never use stylistic mimicry phrasing or derivative cover/copy/remix language; specify concrete acoustic instruments, interval structures, harmonic modes, BPM curves, and timestamped orchestration shifts directly.
4. **Zero Reference Audio Files:** Never pass audio files (`.mp3`, `.wav`, `.ogg`, `.flac`, etc.) to `--ref`. The `--ref` flag accepts visual keyframe images only (`.png`, `.jpg`, `.jpeg`, `.webp`).
5. **Zero Em-Dashes:** Never insert Unicode em-dashes or HTML em-dash entities anywhere in prompts, tables, or prose.

### 1.4 3-Layer Composable Prompt Architecture

Every **Score Cue** composes three deterministic layers into a distilled, self-contained synthesis prompt:

1. **Layer 1 (House 1997 Acoustic Palette + Culture Music Guide):** Anchors the live acoustic symphony stage sound and sets the target `music_*` modal palette and 85/15 balance.
2. **Layer 2 (Leitmotif & Instrumentation Mix):** Specifies active `motif_*` interval cells, lead soloists, counterpoint between sections, and cultural color placement.
3. **Layer 3 (Cue Architecture & Instrumental-Only Negative Rules):** Locks cue mode (`one_shot` vs. `loopable`), target duration, tempo BPM arc, musical key/mode, timestamped pacing progressions (or loop-boundary constraints), clean tail/seam behavior, and minimal instrumental-only exclusions.

*(Authoring Note: Use these 3 layers conceptually when designing cues in `docs/MUSIC-BIBLE.md`, but omit verbose `Layer 1`/`Layer 2`/`Layer 3` meta-labels when distilling Lyria 3 synthesis prompts; keep final prompts concise (`~950-1,150` characters for 30s pilots; `~1,100-1,550` characters for 60s themes) using continuous timestamped prose such as `0:00-0:20` / `0:20-0:40` / `0:40-0:57` / `0:57-1:00` rather than bracketed section breaks, paired with positive foreground percussion phrasing.)*

### 1.5 Multi-Provider Pilot-to-Master CLI (ElevenLabs & OpenRouter) & `$0` Local Audio QA

Local score drafting uses `npm run music:render` (`src/assets/render-music.ts`) with repo-local `.env` (`ELEVENLABS_API_KEY`, `ELEVENLABS_MUSIC_MODEL=music_v2_5`, `OPENROUTER_API_KEY`, `OPENROUTER_MUSIC_PILOT_MODEL=google/lyria-3-clip-preview`, `OPENROUTER_MUSIC_MASTER_MODEL=google/lyria-3-pro-preview`). Outputs write only to gitignored `.sg2-vault/drafts/`.

- **ElevenLabs Music (`--provider elevenlabs`, Recommended for Multi-Section 60s Themes):** Uses `ELEVENLABS_MUSIC_MODEL=music_v2_5` in two mutually exclusive modes:
  - **Composition Plan Mode (`--plan-file docs/music/<cue>.plan.json`):** Sends a structured multi-section `composition_plan` (`positive_global_styles`, `negative_global_styles`, and `sections` with explicit `duration_ms`, `positive_local_styles`, `negative_local_styles`, and `lines: []`), preserving exact section timing via `respect_sections_durations: true` by default (`--no-respect-sections-durations` to relax). Every string inside `docs/music/*.plan.json` is statically checked by `scripts/audit-gates.mjs` and `render-music.ts`.
  - **Prompt Mode (`--prompt` / `--prompt-file`):** Sends a distilled prompt with explicit `--length-ms <ms>` (`music_length_ms`, `3000..600000`) and `force_instrumental: true` by default (`--force-instrumental` / `--no-force-instrumental`), plus optional `--output-format` (for example `mp3_44100_128`) and `--seed`.
- **OpenRouter Lyria 3 (`--provider openrouter`, Default when `--provider` is omitted):** Use `--tier pilot` (`google/lyria-3-clip-preview`) for 30-second motif and loop tests before full masters; multi-act 60-second main themes may draft directly on `--tier master` (`google/lyria-3-pro-preview`, max 2-3 takes). Accepts distilled prompts plus optional visual keyframe conditioning (`--ref`, `.png`/`.jpg`/`.jpeg`/`.webp`, for example `.sg2-vault/backdrops/hero_gate_room.png` once synced via `npm run assets:sync`) for multimodal `text+image -> text+audio` scoring. (`--ref` is OpenRouter-only; `--plan-file` and `--length-ms` are ElevenLabs-only.)
- **Dry-Run & Explicit Live Discipline:** Always run `--dry-run` first to verify prompt/plan hygiene and payload construction with zero network calls or file writes. Never pass `--live` without explicit user confirmation.
- **Zero-Cost Local Audio QA (`npm run music:inspect`):** After any live render, inspect sample rate, channels, duration, bitrate, peak/RMS dBFS headroom, clipping risk, and leading/trailing silence at `$0` API cost before listening review or uploading via `npm run assets:push -- --kind music_track` and pinning SHA-256 hashes in `EpisodeManifest.assetLock`.

```bash
# 1. Recommended: dry-run preview of the 60s 4-chunk ElevenLabs composition plan (music_v2_5, 20s + 20s + 14s + 6s = 60000ms)
npm run music:render -- --provider elevenlabs --plan-file docs/music/theme_sg2_opening.plan.json --out theme_sg2_opening_el_v2.mp3 --dry-run

# 2. Optional ElevenLabs prompt-mode fallback (music_length_ms + force_instrumental: true default)
npm run music:render -- --provider elevenlabs --prompt "<distilled dark military sci-fi prompt>" --length-ms 60000 --out theme_sg2_opening_el_prompt.mp3 --dry-run

# 3. OpenRouter Lyria 3 Pro (--tier master) or Clip (--tier pilot) with optional visual keyframe --ref
npm run music:render -- --provider openrouter --tier master --prompt "<distilled dark military sci-fi prompt>" --out theme_sg2_opening_or_v5.mp3 --dry-run
npm run music:render -- --provider openrouter --tier pilot --ref .sg2-vault/backdrops/hero_gate_room.png --prompt "<distilled 30s motif or loop prompt>" --out cue_motif_pilot.mp3 --dry-run

# 4. Zero-cost local QA on a rendered draft prior to R2 upload
npm run music:inspect -- .sg2-vault/drafts/theme_sg2_opening_el_v2.mp3
```

---

## 2. Culture Music Guides (`music_*`)

Reusable acoustic palettes governing Earth command, off-world allies, and antagonistic factions across **Seasons** so recurring characters and **Episode** worlds remain sonically cohesive.

| Culture ID | Origin / Scope | Acoustic Instrumentation | Harmonic Modes & Rhythmic Pulse | Mix Guardrails |
|---|---|---|---|---|
| `music_sgc_military` | Earth / Cheyenne Mountain **SGC Hub**, **SG-2** command, briefing & **Episode Debrief** | Layered French horns, crisp trumpets, trombones, bass tuba, sweeping violins/violas, grounded cellos/basses, disciplined military snare, pitched timpani, suspended cymbals | Noble open fifths and rising fourths across diatonic major and Aeolian minor; tactical march cadence (`92-116 BPM`, `4/4` meter with crisp snare subdivisions) | Warm scoring-stage concert presence; assertive horn center with clean headroom; zero synthetic drum machines or sub-bass drops |
| `music_abydos_desert` | Abydos dunes, sandstone quarries, Kasuf's settlement & **Talia**'s blood-oath | Breathable wooden *ney* flute, delicate plucked acoustic *oud*, light hand-played frame drum (*riq* / *daf*), supported gently by bowed cellos in shared scenes | Warm D Phrygian, Hijaz, and natural minor color; fluid unhurried desert phrasing (`76-100 BPM`) | **85/15 Rule:** Strictly capped at ~15% acoustic color in wonder openings (shifting to ~10% rhythmic/harmonic echo inside 90% Western symphony in full-orchestra adventure peaks) so Western symphonic identity dominates |
| `music_goauld_imperial` | **Lord Khnum**, System Lord citadels, **Naquadah** obelisks & P9X-777 shipyard | Low menacing trombones and tuba, aggressive bowed cellos and contrabasses, hammered bronze bowls, iron anvil strikes, dark tam-tam swells | Dark chromatic downward wedges, diminished fifths, Phrygian dominant clusters; heavy relentless downbeats (`68-88 BPM`) | Metallic percussion must remain strictly acoustic struck bronze/iron rather than industrial synth distortion |
| `music_jaffa_martial` | Chulak patrols, **Jaffa** strike squads, `Covert` stalks, `Hostile` combat & Rebel warbands | Driving low war-drums (acoustic deep skin drums and field bass drums), jagged spiccato ostinato strings, stark open-interval horn and trombone calls | Stark Dorian and Phrygian fourth/fifth brass calls over relentless rhythmic ostinatos (`84-96 BPM` covert pulse; `112-136 BPM` combat) | Leave midrange air between ostinato bursts so field dialogue and tactical combat SFX remain intelligible |
| `music_alien_mystery` | Pre-Ra ruins, subterranean Cartouche chambers, dormant relays & **Alien Artifact** vaults | Suspended glassy high string harmonics, sparse breathy alto flute, subtle harp or celesta arpeggios, faint bowed metallic resonant drones | Ambiguous Lydian/Dorian quartal harmonies avoiding predictable cadence; floating slow or non-metered pulse (`64-80 BPM`) | High dynamic delicacy with quiet room decay so **Specialist Interjections** stay crisp |

---

## 3. Season 1 Leitmotif Directory (`motif_*`)

Concise melodic and rhythmic cells shared across `theme_sg2_opening` and **Episode** scoring so character arcs and threats stay recognizable across **Engagement Postures**.

| Leitmotif ID | Narrative Anchor | Interval & Melodic Contour | Orchestration & Cultural Color | Primary Cue Appearances |
|---|---|---|---|---|
| `motif_sg2_heroic` | **SG-2** squad unity, Cheyenne Mountain launch readiness & "No Man Left Behind" resolve | Dark, serious `D minor` rising fifth cell distilled in `theme_sg2_opening` as one simple, catchy, memorable 6-note heroic melody (`D4 -> A4 -> Bb4 -> C5 -> D5 -> A4` / sweeping `D4 -> A4 -> Bb4 -> C5 -> D5 -> E5 -> D5` extended arc in score beds), stated slowly in `0:00-0:20` and repeating boldly across `0:20-0:54` | Low dark sustained strings, solo French horn, and quiet distant low drum heartbeat pulse in `0:00-0:20`, then unison French horns, dark rhythmic strings, urgent fast violins, full dark brass, and heavy foreground drums (loud driving concert timpani, deep pounding orchestral bass drums, heavy war drums, tam-tam) inside an 85% Western symphony | `theme_sg2_opening`, `cue_sgc_hub_ambient`, `cue_debrief_resolve`, Finale triumph |
| `motif_abydos_talia` | **Talia** of Abydos, Elder Kasuf's hearth & Talia's blood-oath to rescue **Dr. Julian "Jules" Sterling** | Expressive D Phrygian/Hijaz upward turn and tender descending third (`D5 -> Eb5 -> F#5 -> G5 -> F#5 -> Eb5 -> D5`) answered in full score beds by warm plucked harmonic arpeggios | Breathable wooden *ney* flute (~15% North African color in `0:00-0:20` of `theme_sg2_opening`), joined by subtle frame drum pulse in `0:20-0:40` and delicate plucked *oud* across Abydos score cues | `theme_sg2_opening` (`0:00-0:20` 15% *ney* flute & `0:20-0:40` subtle frame drum), Ep 1 oath, `cue_abydos_explore`, Ep 7 **Guest Detachment** beats |
| `motif_khnum_dockyard` | **Lord Khnum**'s hidden P9X-777 relay dockyard conspiracy & the **4 Motherships -> 2 Motherships** Finale stakes | Grinding chromatic downward three-note wedge capped by a heavy tritone drop (`D2 -> C#2 -> C2 -> G#1`) | Close-voiced low trombones, bass tuba, contrabasses, and hammered bronze/anvil toll (`music_goauld_imperial`) | Pre-Ra relay reveals (Ep 1, Ep 2, Ep 5, Ep 8), shipyard assault (`ep10`) |
| `motif_jules_cipher` | **Dr. Julian "Jules" Sterling**'s philology, Cartouche glyph breakthroughs & embedded USAF survival codes | Nimble alternating minor-third and sixth puzzle cell (`D4 -> F4 -> E4 -> G4 -> Bb4 -> A4`) cycling between questioning and settled registers | Brisk pizzicato violins/violas, concert flute, and warm clarinet in agile `6/8` or crisp staccato `4/4` (`music_alien_mystery` + `music_sgc_military` lightness) | Ep 0 Briefing Room glyph translation, Ep 1 cipher clues, Ep 2-10 survival cipher breakthroughs |

---

## 4. Season 1 Score Cue Registry & Opening Credits Theme (`theme_sg2_opening`)

### 4.1 Master Specification: `theme_sg2_opening` (60-Second Flagship Opening Credits & Trailer Theme)

The flagship Season 1 main title **Score Cue** establishes **SG-2**'s 1997 dark military sci-fi symphonic identity and directly drives the pacing and visual editing beats of [`B-006`](BACKLOG.md) (lock the `theme_sg2_opening` 60-second audio master first, then align final `B-006` video cuts to the rendered master's exact continuous progression timestamps).

- **Cue ID:** `theme_sg2_opening`
- **Status:** **LOCKED** in Cloudflare R2 **Media Asset Vault** (`music/theme_sg2_opening.mp3`) and pinned in `ep00` `assetLock`
- **Vault Key & MIME:** `music/theme_sg2_opening.mp3` (`audio/mpeg`)
- **Verified SHA-256:** `553daf33b3817a8f3d62eecd2a04aea0326e1b6deac4c99fc5edf578378866d1`
- **Master Specs:** `60.024s`, `48000 Hz`, stereo `192 kbps` MP3, `1,440,620` bytes (ElevenLabs `music_v2_5`, `el_v3`)
- **Cue Mode:** `one_shot`
- **Target Duration:** `60s` (`60000ms` plan across 4 chunks: `20000ms + 20000ms + 14000ms + 6000ms`; actual locked master `60.024s`; optional derived `~30s` `theme_sg2_opening_short` cut afterward if needed)
- **Structural Split & Pacing Curve:** **4-Chunk Dark Military Sci-Fi Progression** (`Chunk 0 [Intro]: 0:00-0:20`, `20000ms` at `74 BPM`, `context_adherence: "high"` with slow ominous dark low brass and deep cellos over a quiet distant low drum heartbeat, a prominent slow haunting solo French horn lead melody, audible breathable North African *ney* flute and sparse plucked *oud* echo at ~10-15% color without busy runs, ending in a rising concert timpani roll leading into Chunk 1 -> `Chunk 1 [Main Theme]: 0:20-0:40`, `20000ms` at `118 BPM`, `context_adherence: "medium"` film-score rhythmic contrast where fast, urgent, driving rhythmic spiccato low strings and punchy foreground orchestral drums including concert timpani, deep orchestral bass drums, and a brisk subtle hand frame drum pulse drive underneath while broad, heavy ominous dark French horns and low brass carry the exact same repeating `D minor` lead melody over top -> `Chunk 2 [Climax]: 0:40-0:54`, `14000ms` at `128 BPM`, `context_adherence: "medium"` fast accelerating urgent climbing violins, relentless pounding heavy war drums, booming concert timpani rolls, thunderous deep orchestral bass drums, and towering full dark brass soaring with the exact same heroic `D minor` lead melody at fortissimo -> `Chunk 3 [Outro]: 0:54-1:00`, `6000ms`, `context_adherence: "medium"` full-volume 3-slam outro with three massive, full-volume, thunderous punctuated staccato bass drum, concert timpani, and low dark brass final slams (`fortississimo` slam, slam, SLAM) ringing out naturally with heavy dark concert-hall resonance), explicitly avoiding aimless drones, slow/sluggish main-theme pacing, ostinato-only breaks, abrupt genre shifts, cheery brass fanfare, whimsical woodwinds, soft endings, quiet tapers, sustained fading chords, and early fade-outs
- **Tempo Arc:** `74 BPM` (`0:00-0:20`, Chunk 0 `[Intro]` slow ominous opening with prominent solo horn lead melody and rising timpani roll) -> `118 BPM` (`0:20-0:40`, Chunk 1 `[Main Theme]` fast driving spiccato low strings and punchy drums under broad heavy ominous dark French horns and low brass) -> `128 BPM` (`0:40-0:54`, Chunk 2 `[Climax]` fast accelerating fortissimo crescendo) -> `6,000ms` full-volume 3-slam outro (`0:54-1:00`, Chunk 3 `[Outro]` three massive thunderous punctuated staccato slams ringing out naturally with heavy dark concert-hall resonance)
- **Key & Harmonic Arc:** Locked in dark, serious `D minor` from start to finish, anchored in dark military sci-fi film score suspense and serious cosmic adventure around one simple, haunting 6-note `D minor` lead melody with zero cheery major chords or fairy-tale resolution
- **Instrumentation & Cultural Mix:** **85%** late-1990s acoustic symphony orchestra (slow ominous low brass and deep cellos, fast urgent rhythmic spiccato low strings, urgent climbing violins, prominent solo and broad heavy ominous French horns, towering full dark brass, punchy concert timpani, thunderous deep orchestral bass drums, heavy war drums) / **15%** audible breathable North African *ney* flute and sparse plucked *oud* echo (~10-15% color) in Chunk 0 `[Intro]` plus brisk subtle hand frame drum pulse in Chunk 1 `[Main Theme]` (`music_abydos_desert`), **strictly instrumental** (zero vocals, zero lyrics, zero choir, zero synthesizers, zero EDM)
- **Active Leitmotifs:** `motif_sg2_heroic` (prominent dark 6-note `D minor` lead melody stated slowly by solo French horn in Chunk 0 `[Intro]`, repeated boldly by broad heavy ominous French horns and low brass over fast driving spiccato strings and punchy drums in Chunk 1 `[Main Theme]`, soaring at fortissimo in Chunk 2 `[Climax]`, and punctuated by three massive full-volume timpani, bass drum, and low dark brass slams in Chunk 3 `[Outro]`) interwoven with `motif_abydos_talia` (audible breathable North African *ney* flute and sparse plucked *oud* echo in Chunk 0 plus brisk subtle hand frame drum pulse in Chunk 1)

#### 4-Chunk 60-Second Architecture & Visual Sync Timeline (Supports `B-006`)

1. **`0:00-0:20` (`Chunk 0 [Intro] - Dark Ancient Mystery & Lead Motif`, `20000ms`, `74 BPM`, `context_adherence: "high"`):**
   - **Visual Beat:** Slow macro camera pan sweeping across the cold carved **Chappa'ai** glyphs and titanium ring in atmospheric shadow, building cosmic suspense toward **SGC Gate Room** activation.
   - **Musical Scoring:** Slow `74 BPM` opening with slow ominous dark low brass and deep cellos, a quiet distant low drum heartbeat, a prominent slow haunting solo French horn lead melody establishing a strong memorable recurring leitmotif, audible breathable North African *ney* flute with sparse plucked *oud* echo (~10-15% color), and a rising concert timpani roll at the tail leading directly into Chunk 1 (excluding aimless drones, ambient-pad-only openings, no melody, busy runs, ornate flute flourishes, and bright major chords).
2. **`0:20-0:40` (`Chunk 1 [Main Theme] - Driving Military Sci-Fi Theme`, `20000ms`, `118 BPM`, `context_adherence: "medium"`):**
   - **Visual Beat:** **SGC Gate Room** wormhole surge transitioning directly into wide-frame **SG-2** deployment and vast off-world horizon establishing shots.
   - **Musical Scoring:** Film-score rhythmic contrast at `118 BPM` where fast, urgent, driving rhythmic spiccato low strings and punchy foreground orchestral drums (concert timpani, deep orchestral bass drums, brisk subtle hand frame drum pulse) drive briskly underneath while broad, heavy ominous dark French horns and low brass carry the exact same repeating `D minor` lead melody boldly over top (excluding slow tempo, sluggish pacing, ostinato-only breaks without melody, abrupt genre shifts, cheery brass fanfare, and transition flourishes).
3. **`0:40-0:54` (`Chunk 2 [Climax] - Relentless Fortissimo Crescendo`, `14000ms`, `128 BPM`, `context_adherence: "medium"`):**
   - **Visual Beat:** Fast-cut `16:9` full-frame wide ensemble action and off-world exploration montage (weaving **Talia** across wide off-world backdrops as a Season 1 visual Easter egg, avoiding solo portrait freeze-frames), building directly toward the **SGC Gate Room** ramp hero shot.
   - **Musical Scoring:** Fast accelerating crescendo at `128 BPM` with urgent climbing violins, relentless pounding heavy war drums, booming concert timpani rolls, thunderous deep orchestral bass drums, and towering full dark brass soaring with the exact same heroic `D minor` lead melody at fortissimo (excluding slow tempo, early fade-outs, cheery major resolutions, and cymbal-only washes).
4. **`0:54-1:00` (`Chunk 3 [Outro] - Three Full-Volume Final Slams`, `6000ms`, `context_adherence: "medium"`):**
   - **Visual Beat:** Low-angle push-in on **SG-2** at the **SGC Gate Room** ramp backlit by the blazing cyan **Event Horizon** (`Version A: Mercer, Hale, Boone, Jules` for `ep00`/`ep01`; `Version B: Mercer, Hale, Boone, Talia` for `ep02`-`ep10`) locking on the three massive final slams and holding the silhouette across the natural dark concert-hall resonance to black.
   - **Musical Scoring:** Three massive, full-volume, thunderous punctuated staccato bass drum, concert timpani, and low dark brass final slams (`fortississimo` slam, slam, SLAM) ringing out naturally with heavy dark concert-hall resonance (excluding soft endings, quiet tapers, sustained fading chords, gentle resolves, cheery major chords, and early fade-outs).

---

### 4.2 Production Composition Plan & Prompt Fallback (`ElevenLabs music_v2_5` Primary)

Preview all commands with `--dry-run` before requesting explicit user confirmation for any `--live` render.

#### `v1 -> v4` & `el_v1 -> el_v3` Iteration Lessons

- **`v1 -> v3` Structure & Percussion Takeaways:** Explicit `D minor` lock prevented bright major drift; anchoring around one repeating 6-note motif kept themes cohesive; foreground dry orchestral drums without wash-heavy cymbals kept percussion punchy, and restricting the opening voices yielded a clean beat transition at `0:20`.
- **`v4` Genre-Anchor Lesson:** Dropping dark military sci-fi suspense anchors while pairing orchestral fanfare with North African flute drifted into whimsical animated-musical warmth, and Lyria 3's pop/commercial defaults resisted true menacing sci-fi gravitas. Explicit negative exclusions (`cheery, upbeat, bright major key, whimsical, cartoon, family animation, marching band, bouncy brass, pop drums`) and dark sci-fi film-score framing are mandatory.
- **Provider Pivot (`ElevenLabs music_v2_5` Composition Plan):** ElevenLabs `music_v2_5` uses the v2 `chunks` `composition_plan` schema with explicit per-chunk `duration_ms` (omitting v1's `respect_sections_durations`), per-chunk `positive_styles` and `negative_styles`, and per-chunk `context_adherence` (`"high"` on Chunk 0 to lock the motif, `"medium"` on Chunks 1-3 to allow tempo and energy escalation) in plain text under `docs/music/`.
- **`el_v1 -> el_v2` 4-Chunk Refinement (`20s + 20s + 14s + 6s = 60,000ms`):**
  1. **Explicit Lead-Melody Lock in Chunk 0 (`[Intro]`, `20,000ms`):** Promoted `strong memorable thematic lead melody`, `recurring leitmotif`, and `prominent solo French horn lead melody` alongside explicit exclusions (`aimless drone`, `ambient pad only`, `no melody`) so `[Intro]` locks an unmistakable melodic hook from bar 1 instead of meandering atmospheric pads.
  2. **Dedicated `6,000ms` Final Slam Chunk 3 (`[Outro]`, `6,000ms`):** Split the `20,000ms` finale into a focused `14,000ms` fortissimo `Chunk 2 [Climax]` and a dedicated `6,000ms` `Chunk 3 [Outro]` isolating the three punctuated staccato timpani, bass drum, and dark brass slams.
- **`el_v2 -> el_v3` Pacing, Rhythmic Contrast & Full-Volume Finale Refinement (`74 -> 118 -> 128 BPM`):**
  1. **Audible Cultural Color & Timpani Lead-In (Chunk 0, `74 BPM`, `context_adherence: "high"`):** Preserved `el_v2`'s strong slow haunting `D minor` solo French horn lead melody at `74 BPM`, elevated the breathable North African *ney* flute and sparse plucked *oud* echo slightly to ~10-15% audible color without busy runs or ornate flourishes, and ended Chunk 0 with a rising concert timpani roll leading directly into Chunk 1.
  2. **Film-Score Rhythmic Contrast at `118 BPM` (Chunk 1, `context_adherence: "medium"`):** Relaxed `context_adherence` from `"high"` to `"medium"` so the groove can accelerate without dragging, removed `"slow"` completely from Chunk 1 `positive_styles` (adding `"slow tempo"` and `"sluggish pacing"` to `negative_styles`), and replaced `92 BPM` plodding with `118 BPM` fast driving spiccato low strings and punchy foreground drums underneath broad, heavy ominous dark French horns and low brass carrying the exact same melody over top.
  3. **Accelerated `128 BPM` Climax & Full-Volume 3-Slam Outro (Chunks 2-3, `context_adherence: "medium"`):** Relaxed `context_adherence` to `"medium"` across Chunks 2-3, accelerated Chunk 2 `[Climax]` from `116` to `128 BPM`, and dropped `"abrupt cutoff"` and `"decaying to silence"` phrasing in Chunk 3 `[Outro]` (which softened `el_v2`'s ending) in favor of three massive, full-volume, thunderous staccato slams (`fortississimo` slam, slam, SLAM) ringing out naturally with heavy dark concert-hall resonance (while keeping `quiet taper` and `EDM` in `negative_styles`).

#### Primary Production Plan: [`docs/music/theme_sg2_opening.plan.json`](music/theme_sg2_opening.plan.json)

- **Provider & Model:** **ElevenLabs Music (`music_v2_5`, `60000ms`, 4 chunks: `20s + 20s + 14s + 6s`)** (`--provider elevenlabs`)
- **Locked Master Status:** **LOCKED** (`el_v3` render `.sg2-vault/drafts/theme_sg2_opening_el_v3.mp3` verified at `60.024s`, `48000 Hz`, stereo `192 kbps` MP3, `1,440,620` bytes; pushed to R2 `music/theme_sg2_opening.mp3`, SHA-256 `553daf33b3817a8f3d62eecd2a04aea0326e1b6deac4c99fc5edf578378866d1`, pinned in `ep00` `assetLock`)
- **Optional Derived Edit (`theme_sg2_opening_short`):** Placeholder for an optional `~30s` trimmed `theme_sg2_opening_short` edit derived cleanly from the locked `60s` master afterward if a compact intro cut is needed.
- **Dry-Run Verification Command:**

```bash
npm run music:render -- --provider elevenlabs --plan-file docs/music/theme_sg2_opening.plan.json --out theme_sg2_opening_el_v3.mp3 --dry-run
```

#### Concise Dark Military Sci-Fi Prompt Fallback (`--provider elevenlabs --prompt ... --length-ms 60000` or `--provider openrouter`)

Use this distilled dark military sci-fi prompt fallback when running single-string prompt mode (`--provider elevenlabs --prompt "..." --length-ms 60000`, default `force_instrumental: true`, or `--provider openrouter --tier master` with optional `--ref .sg2-vault/backdrops/hero_gate_room.png`):

```text
Dark military sci-fi film score, serious cosmic suspense and adventure, 1997 acoustic symphony orchestra in D minor, exact duration 60 seconds, built continuously around one strong memorable 6-note D minor lead melody with ominous dark brass, deep cellos, layered French horns, fast spiccato strings, and heavy punchy orchestral drums. 0:00-0:20 slow 74 BPM intro: slow ominous low brass and deep cellos, quiet distant low drum heartbeat, prominent slow haunting solo French horn lead melody, audible breathable North African ney flute with sparse plucked oud echo, and a rising concert timpani roll into the main theme. 0:20-0:40 urgent 118 BPM main theme: fast driving rhythmic spiccato low strings and punchy foreground concert timpani, deep orchestral bass drums, and brisk subtle hand frame drum pulse underneath while broad, heavy ominous dark French horns and low brass carry the exact same repeating D minor lead melody boldly over top. 0:40-0:54 fast accelerating crescendo at 128 BPM: urgent climbing violins, relentless pounding heavy war drums, booming concert timpani rolls, thunderous deep orchestral bass drums, and towering full dark brass soaring with the exact same heroic D minor lead melody at fortissimo. 0:54-1:00 three massive full-volume thunderous punctuated staccato bass drum, concert timpani, and low dark brass final slams (fortississimo slam, slam, SLAM) ringing out naturally with heavy dark concert-hall resonance. Strictly instrumental, no vocals, no lyrics, no choir, no synthesizers, no slow sluggish main theme, no cheery major fanfare, no whimsical animation warmth, no soft ending or quiet taper, no EDM.
```

---

### 4.3 Future In-Game Arma 3 `CfgMusic` Score Cue Roadmap (`Planned`)

These Season 1 **Engagement Posture** and **SGC Hub** **Score Cues** await Phase 2 authoring once `theme_sg2_opening` is locked in the **Media Asset Vault** and `arma3-sg2-mod` wires `CfgMusic` cue playback triggers:

| Cue ID | Mode | Target Scope & Posture | Culture Guide & Active Leitmotifs | Tempo, Key & Loop Engineering | Status |
|---|---|---|---|---|---|
| `cue_sgc_hub_ambient` | `loopable` | **SGC Hub** (Briefing Room, Infirmary, Armory & Gate Room standby) | `music_sgc_military` + subtle `motif_sg2_heroic` and `motif_jules_cipher` undertones | `78 BPM`, `D minor / Dorian`, seamless 16-bar loop boundary with subdued low strings, sparse solo horn, and zero abrupt cadences | `Planned (Post-Opening Theme)` |
| `cue_abydos_explore` | `loopable` | Off-world `First Contact` exploration across Abydos quarry & dunes | `music_sgc_military` (85%) + `music_abydos_desert` (15%) + `music_alien_mystery`; `motif_abydos_talia` + `motif_jules_cipher` | `84 BPM`, `D Phrygian / Hijaz`, seamless bar-aligned *oud* pulse and alto/ney woodwind breath leaving space for **Portrait Dialogue** | `Planned (Post-Opening Theme)` |
| `cue_jaffa_covert` | `loopable` | Off-world `Covert` infiltration near **Jaffa** patrols | `music_jaffa_martial` (muted) + `music_goauld_imperial` low drone; fragmented `motif_khnum_dockyard` | `90 BPM`, `D Aeolian / Phrygian`, seamless ticking low-string spiccato and quiet skin-drum pulse engineered for tension without masking radio cues | `Planned (Post-Opening Theme)` |
| `cue_jaffa_combat` | `loopable` | **Garrison Alert** & `Hostile` open-fire engagements | `music_jaffa_martial` + `music_sgc_military` brass punch; `motif_sg2_heroic` vs. `motif_khnum_dockyard` | `124 BPM`, `D minor`, relentless driving percussion ostinatos and punchy horn/trombone stabs with seamless bar-4/bar-16 loop seams | `Planned (Post-Opening Theme)` |
| `cue_debrief_resolve` | `loopable` *(with clean `one_shot` cadence option)* | Post-**Gate Transit** **Episode Debrief** & **Season Dossier** commit | `music_sgc_military` + faint `motif_sg2_heroic` and `motif_abydos_talia` warmth | `82 BPM`, `D minor -> D major`, warm resolved strings and muted noble French horn chords built for reflective debrief dialogue | `Planned (Post-Opening Theme)` |
