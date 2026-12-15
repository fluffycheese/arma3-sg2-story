# Stargate SG-2 Narrative Backlog & Pitch Parking Lot (`docs/BACKLOG.md`)

Deferred episode pitches, crossover seeds, and narrative/tooling enhancements captured during `/grill-with-docs` and Writers' Room sessions so active Episode production stays focused and sustainable.

> [!IMPORTANT]
> **Purpose & `/grill-with-docs` Workflow**:
> - At the start and end of every `/grill-with-docs` or `/plan` session, read this file to surface any parked items relevant to the current Episode or slice.
> - Whenever a strong Episode pitch or enhancement is deferred (including runner-up **Writers' Room Pitch Cards**), record it immediately below with a sequential ID (`B-NNN`), target Season/Episode slot, and concrete notes.

---

## 1. Parked Episode Pitches & Crossover Seeds

### `B-001` · *Enigma* / Rogue NID Shadow Ops Crossover
- **Status**: Parked (Runner-up from Season 1 Ep 8 Crossover selection)
- **Target Slot**: Season 2 Early Episode (or Ep 9 SGC political subplot tie-in)
- **Context & Design**:
  - Colonel Maybourne's rogue NID operatives hijack an off-world salvage/excavation mission or attempt to seize an **Alien Artifact**, leveraging Mercer's Khafji CSAR reprimand as political blackmail.
  - Plays directly into Mercer's Washington scrutiny arc from `docs/CHARACTER-BIBLE.md` and requires only grounded military/industrial Arma 3 Workshop assets.

### `B-002` · 1400AD Medieval Goa'uld-Abandoned World ("Planet of the Week")
- **Status**: Seeded (Pending `Verified` mod status in `../arma3-sg2-mod`)
- **Target Slot**: Candidate for Season 1 Ep 4 Original Pitch Card #1 (or Season 2 if medieval **Episode Add-On Modpack** fails verification)
- **Context & Design**:
  - Inspired by maintained 1400AD medieval Steam Workshop assets: a pre-industrial human world abandoned by a minor Goa'uld centuries ago where feudal lords treat a buried Naquadah relic as divine regalia.
  - Pairs an *Original Series* / *TNG* Prime Directive interference dilemma with SG-2's **Artifact vs. Alliance** tension (Hale pushing to extract the relic for Earth defense vs. Talia protecting fragile local stability).
  - Must clear Stage 0 **Approved Mod Catalog** health guardrails and reach `Verified` status in `../arma3-sg2-mod` before storyboarding.

### `B-003` · *The First Commandment* Aftermath (P3X-513 Stabilization)
- **Status**: Parked
- **Target Slot**: Season 2 Flashback / Fallout Episode
- **Context & Design**:
  - Follow-up deployment to P3X-513 after Captain Hanson's cult collapse (S01E06) to recover stranded SGC hardware and rebuild trust with frightened local villagers using `First Contact` **Engagement Posture** diplomacy.

### `B-004` · Season 2 Alternate-POV **Guest Detachment** Spotlight (Hale or Boone)
- **Status**: Parked (Respects max 1 Alternate-POV Episode per Season rule)
- **Target Slot**: Season 2 Mid-Season Episode
- **Context & Design**:
  - Following Ep 7's Talia-led *Hathor* pursuit (`protagonistUnitId: sg2_talia`), reserve Season 2's single Alternate-POV slot for either a Simon Hale SGC R&D/Outpost containment mission or a Mac Boone recon rescue, keeping the rest of SG-2 active over `radio_comms`.

---

## 2. Tooling & Visual Bible Enhancements

### `B-005` · Visual Art Bible (`docs/ART-BIBLE.md`) & Prompt Consistency Specs
- **Status**: Done (Specified via [`ADR-0009`](adr/0009-provider-agnostic-visual-direction-and-art-bible.md), [`docs/agents/ART-DIRECTOR.md`](agents/ART-DIRECTOR.md), and [`docs/ART-BIBLE.md`](ART-BIBLE.md))
- **Target Slot**: Pre-Production Art Pass (Season 1 Asset Vault Hydration)
- **Context & Design**:
  - Author `docs/ART-BIBLE.md` in `arma3-sg2-story` containing structured character-design prompts, 2D **Portrait Dialogue** style guidelines, and Episode backdrop consistency prompts per [`ADR-0008`](adr/0008-external-media-asset-vault-and-hybrid-voice-overrides.md) and [`ADR-0009`](adr/0009-provider-agnostic-visual-direction-and-art-bible.md), keeping all visual prompts in Git while storing rendered binary images in the Cloudflare R2 **Media Asset Vault** pinned via `assetLock`.

### `B-006` · Season 1 Animated Intro Sequence Shot-List & Keyframes
- **Status**: Done (7 High-Quality Dark Naquadah Intro Plates & Dual 1080p Clean Textless Opening Video Masters Locked in R2 Media Asset Vault & Pinned in ep00 assetLock)
- **Target Slot**: Pre-Production Promotional & Title Sequence
- **Context & Design**:
  - Author a Season 1 1997 military sci-fi opening credits animation shot-list in our inked graphic-novel house style using `ART-DIRECTOR`'s Motion Shot-List mode (paired keyframe prompts plus deterministic camera/motion assembly via `docs/video/*.plan.json` and `npm run video:render`).
  - **Audio-Driven Pacing Sync (12-Shot Pass 3 Architecture)**: The **60-second `theme_sg2_opening` master is LOCKED** in the Cloudflare R2 **Media Asset Vault** (`music/theme_sg2_opening.mp3`, `sha256: 553daf33b3817a8f3d62eecd2a04aea0326e1b6deac4c99fc5edf578378866d1`, `60.024s`, `48000 Hz`, stereo `192 kbps` MP3, ElevenLabs `music_v2_5` `el_v3`, pinned in `ep00` `assetLock`), driving our refined 12-shot Pass 3 video breakdown over `theme_sg2_opening.mp3` (`60.024s`):
    - **`0:00.00 - 0:36.75` (Phase 1 - Stargate Macro Glyph/Chevron Pans)**: 6 slow dark Stargate Naquadah glyph/chevron macro pans (`1536x1024`, `6.00s - 6.50s` each) with traveling chiaroscuro luminescence and `0.60s` dark cross-dissolves.
    - **`0:36.75 - 0:53.35` (Phase 2 - Pharaoh Bust Pan + Zoom-Out + Forehead Ignition)**: Continuous `16.60s` pure dark chiaroscuro Khnum-Pharaoh bust (`1024x1536` padded onto `#04080c` dark-void stage, zero white spotlight) with two-stage vertical collar pan (`36.75s - 43.30s`) + smooth `smoothstep` zoom-out stopping on the full horned face at `51.60s`, where a molten chevron-orange / crimson radial bloom ignites from the carved forehead solar disc (`x = 0.50, y = 0.22`) and engulfs the screen by `53.35s`.
    - **`0:53.35 - 0:55.85` (Phase 3 - Uniform Sub-Second 4-Shot `ep*` Wide Hero Blitz)**: Uniform sub-second `2.50s` 4-shot `ep*` wide hero blitz (`ep01_abydos_pyramid` `53.35-54.00s` [`0.65s`, showing Sterling, emerging from `0.18s` molten flash decay] -> `ep02_forest_mine` `54.00-54.65s` [`0.65s`] -> `ep08_arctic_hatak` `54.65-55.25s` [`0.60s`, Slam 1] -> `ep10_volcanic_shipyard` `55.25-55.85s` [`0.60s`, Slam 2]) normalized to `~20-22%` luma + `#0b0f14` vignette so Talia remains an un-spoiled rapid flash in Version A.
    - **`0:55.85 - 1:00.02` (Phase 4 - Slam 3 SGC Gate Room Hero Hold & Roster Swap)**: Slam 3 clean textless SGC Gate Room hero hold (`sgc_gate_hero_sterling` for `ep00`/`ep01`; `sgc_gate_hero_talia` for `ep02`-`ep10`, `0.48` outer bunker vignette + `0.40s` cool cyan Event Horizon surge) across hall decay with `1.20s` fade-to-black (`58.40s - 59.60s`), keeping SG-2 on the **top** platform of the SGC Gate Room ramp **facing forward toward the camera** against the blazing blue Stargate event horizon.
    - **Optional Short Cut (`theme_sg2_opening_short`, ~30s)**: Derived afterward from the locked `60.024s` master if a shorter TV-cut intro is needed.
  - **Locked 6 Wide Hero Scene Backdrops (True `16:9` `1536x864` Widescreen Masters)**:
    - `backdrop_scene_sgc_gate_hero_sterling` (SGC Gate Room hero reveal, Version A roster `Mercer, Hale, Boone, Jules` for `ep00`/`ep01`)
    - `backdrop_scene_sgc_gate_hero_talia` (SGC Gate Room hero reveal, Version B roster `Mercer, Hale, Boone, Talia` for `ep02`-`ep10`)
    - `backdrop_scene_ep01_abydos_pyramid` (featuring Dr. Julian "Jules" Sterling rather than Talia so the `ep01` hero/thumbnail preserves the Encounter 3 abduction misdirection)
    - `backdrop_scene_ep02_forest_mine`
    - `backdrop_scene_ep08_arctic_hatak`
    - `backdrop_scene_ep10_volcanic_shipyard`
  - **Two-Stage Widescreen Refinement Pipeline (`1024x1024` Identity Lock -> True `16:9` `1536x864` Master)**:
    - **(a) `1024x1024` Squad-Cluster `--ref` Identity Lock**: Anchor all 6 hero scenes to canonical `portrait_*.png` / `fullbody_*_temperate.png` masters so Mercer's dark brown hair + subtle temple silver, Hale's consistent angular cleft-chin chestnut-haired likeness + 4 symmetrical C4 pouches, Boone's eyebrow scar, Talia's low nape bun + earth-brown scarf, and Sterling's wire spectacles + headset-free tweed/vest hold faithfully at `~22-30%` vista scale.
    - **(b) Proportional `1296x864` Scaling + Horizontal Panoramic Wing Outpainting**: Scale the locked `1024x1024` scene proportionally to `1296x864` inside a `1536x1024` canvas and outpaint horizontal panoramic wings, followed by `y = 80..944` lossless `16:9` extraction to a true `1536x864` widescreen master so 100% of vertical sky, pyramid peaks, chevrons, cranes, and boots stay intact while expanding horizontal widescreen breadth (`+18.5%` wider vista).
  - **Unified `~20-24%` Center-Offset Expedition Scale, Dark Atmospheric Chiaroscuro & Distant-POI Match-Cut Rule**:
    - **SGC Gate Room Finale Pair** (`backdrop_scene_sgc_gate_hero_sterling` & `backdrop_scene_sgc_gate_hero_talia`): wide distant Gate Room floor camera looking up the full steel-grating embarkation ramp toward the towering 22-foot Stargate (strictly ZERO side-wall observation windows, since the Control Room / Briefing Room sit behind the camera) with SG-2 at `~20-24%` figure height standing on the **top** platform of the ramp facing forward.
    - **All 4 Off-World Wide Hero Plates** (`backdrop_scene_ep01_abydos_pyramid` featuring **Sterling** to preserve the `ep01` abduction twist, `backdrop_scene_ep02_forest_mine` featuring **Talia**, `backdrop_scene_ep08_arctic_hatak` featuring **Talia**, and `backdrop_scene_ep10_volcanic_shipyard` featuring **Talia**): SG-2 positioned at the **same `~20-24%` figure scale** on a shadowed near-center-offset foreground ridge (`x = 26%..48%`) in **staggered 3/4 forward-angled tactical hero poses** (dark atmospheric chiaroscuro matching `khnum_shipyard.png`, zero oversized comic studio cutout sticker-pasting), separated by a vast misty/hazy midground gulf from a distant mysterious POI (`x = 58%..90%`) for seamless `0:53.35-0:55.85` sub-second blitz cuts.
  - **Locked R2 Vault Keys & Verified SHA-256 Hashes (`docs/ART-BIBLE.md` §6.3.2-§6.3.3, pinned in `ep00` `assetLock`)**:
    - `intro_s01_gate_glyphs_01` (`backdrops/intro/intro_s01_gate_glyphs_01.png`): `2c279cf9418fd0cc3ffc862e4f28797f6d817adb46d22fed616ee574854dbac3`
    - `intro_s01_gate_glyphs_02` (`backdrops/intro/intro_s01_gate_glyphs_02.png`): `84f971a431a89e2db34d0bb532e407d10a48576b93a9bc0bf16cec91becf3bdd`
    - `intro_s01_gate_glyphs_03` (`backdrops/intro/intro_s01_gate_glyphs_03.png`): `b218e098feb18d7ea24a7a6a565d98918728d45a16d9ae97376f3af0598e020b`
    - `intro_s01_gate_origin_03` (`backdrops/intro/intro_s01_gate_origin_03.png`): `3c9ff3ee3bf658dba12ef223c3703c73c06744071b99fe5beeccffa53df6a68d`
    - `intro_s01_gate_glyphs_05` (`backdrops/intro/intro_s01_gate_glyphs_05.png`): `6186b96149b9aaa4bbe87875f8e436d9c40761f5f1d9a514b30423bc94a75af6`
    - `intro_s01_gate_chevron_04` (`backdrops/intro/intro_s01_gate_chevron_04.png`): `8cf7c5e24c276ac62f0cb2112359b680116f857559eb6ab0d8f8b9f01b8a219f`
    - `intro_s01_khnum_pharaoh_bust_05` (`backdrops/intro/intro_s01_khnum_pharaoh_bust_05.png`): `cbb77da87929e5fcc37741bd6bb054f941047ea407c2fd28abea1c81d52fadc6`
    - `intro_s01_sterling` (`video/intro_s01_sterling.mp4`): `9136d6db1b92f8f5d3dd9e92c9355a179da95685cac09bbf827af5fa9424325f`
    - `intro_s01_talia` (`video/intro_s01_talia.mp4`): `1b519a9da2fa239be177e5498b33f5002c1c0189edfc0508142fe5bf269eee94`

### `B-007` · Hands-Free In-Game Dialogue Portraits & Climate Kit Variants (Preserve Current Prop Portraits for Bio/Portal Showcase)
- **Status**: In Progress (Waves 1-3 Off-World & Hero Cutouts Done; SGC On-Base Hands-Free / Opposing-Gaze Variants Remaining)
- **Target Slot**: Season 1 Portrait Dialogue Polish
- **Context & Design**:
  - Keep the current prop-holding Tier 1 portraits (`portrait_talia.png` with her carved Abydos sandstone tablet, `portrait_hale.png` with his glowing Naquadah diagnostic tablet, etc.) for **Character Bio / Portal Showcase** presentation where signature props communicate character identity at a glance.
  - Render dedicated **hands-free in-game `Portrait Dialogue` cutouts** (plus per-climate Armory Deployment Kit variants such as `On-Base Blue`, `Desert Recon`, and `Arctic Cold-Weather`) so characters are not holding context-specific items across unrelated planets or rooms.
  - **Non-Mirroring Uniform & Scar Constraint**: Visual audit confirmed 5 of 7 Tier 1 regulars cannot be naively mirror-flipped horizontally without reversing readable uniform text or shifting signature scars/gear (`"SGC"` patch and left-ear headset on Mercer; `"SG-2"` patches on Hale and Boone; Boone's right-eyebrow vertical scar and diagonal bandolier; `"HAMMOND"` nameplate, `"U.S."` collar insignia, and left-chest ribbons on Hammond). Use subtle near-frontal (`10-15 degree`) framing that reads naturally over any left/right backdrop angle, or render true `--ref` left/right gaze pairs where needed.
  - **Observed Portrait Gaze Split & 180-Degree Conversation Rule**: Current pinned bio portraits split into **Left-gazing** (`portrait_mercer`, `portrait_sterling`, `portrait_talia`) and **Right-gazing** (`portrait_hale`, `portrait_boone`, `portrait_hammond`, `portrait_fraiser`). `B-007` hands-free in-game **Portrait Dialogue** assets should preserve natural opposing eyelines across 1-on-1 conversations (using near-frontal `10-15 degree` framing or true `--ref` opposite-gaze pairs without mirroring uniform patches/scars, especially for same-gaze pairs like Mercer <-> Jules or Mercer <-> Talia).
  - **3-Wave Wide Hero & Off-World Climate Cutout Rollout + 1997 TV Hero 'Faces & Hair Uncovered' Rule**: Keep faces, hairlines, Boone's eyebrow scar, Mercer's headset, Sterling's glasses, and Talia's nape bun 100% uncovered across all climate kits, decoupling wide hero backdrops from hands-free `1:1` + `2:3` in-game **Portrait Dialogue** cutouts across 3 rollout waves (all 26 assets **DONE** and locked in the Cloudflare R2 **Media Asset Vault** `sg2-media-vault`):
    - **Wave 1 (DONE - All 6 Wide Hero Backdrops -> True `16:9` `1536x864` Widescreen Masters)**: All 6 `16:9` (`1536x864`) wide hero scene backdrops (`backdrop_scene_sgc_gate_hero_sterling`, `backdrop_scene_sgc_gate_hero_talia`, `backdrop_scene_ep01_abydos_pyramid`, `backdrop_scene_ep02_forest_mine`, `backdrop_scene_ep08_arctic_hatak`, `backdrop_scene_ep10_volcanic_shipyard`) rendered via the two-stage widescreen refinement pipeline (`1024x1024` Squad-Cluster `--ref` Identity Lock -> proportional `1296x864` scaling + horizontal panoramic wing outpainting inside `1536x1024` with `y = 80..944` lossless `16:9` extraction), uploaded to Cloudflare R2 (`sg2-media-vault`), and pinned in `src/episodes/ep00-prologue.ts` (`ep00` `assetLock`).
    - **Wave 2 (DONE - 12 `Desert Recon` `kit_desert_recon` + `ep01` Abydos Cutouts)**: All 12 hands-free `1:1` & `2:3` transparent cutouts across 6 character sets (`mercer_desert`, `hale_desert`, `boone_desert`, `sterling_desert`, plus dual Talia variants: `talia_abydos` in her 1994 olive field jacket + Abydonian desert robes/scarf for `ep01`, and `talia_desert` in full 1990s US 3-color Desert Camo `DCU` + scarf for future desert ops) pre-staged in Cloudflare R2 (`sg2-media-vault` under `portraits/*`, `character_refs/*`) and registered in `docs/ART-BIBLE.md` §4.8.
    - **Wave 3 (DONE - 8 `Arctic Cold-Weather` `kit_arctic` Cutouts)**: All 8 hands-free `1:1` & `2:3` transparent cutouts across 4 character sets (`mercer_arctic`, `hale_arctic`, `boone_arctic`, `talia_arctic` in insulated white/slate-grey alpine parkas with frost-rimmed hoods pushed back at collar) pre-staged in Cloudflare R2 (`sg2-media-vault` under `portraits/*`, `character_refs/*`) and registered in `docs/ART-BIBLE.md` §4.8.

### `B-008` · Multi-Provider Voice Audition CLI (`npm run voice:render`) & 2-Pass Tier 1-2 Audition Pack
- **Status**: In Progress (Tier 1 + `vp_baken` Locked [`8/10` Slots], 53-Rule Dictionaries, Studio Pacing CLI & `58/58` Refactored `ep00` Dialogue Lines Locked in R2; `vp_kasuf` & `vp_khnum` Auditions Staged for Slots `9-10/10`)
- **Target Slot**: Pre-Production Voice Casting & Episode 0 Studio QA
- **Context & Design**:
  - Built a zero-dependency multi-provider `VOICE-DIRECTOR` audition & synthesis CLI (`npm run voice:render` in `src/assets/render-voice.ts`) mirroring `art:render` and `music:render` with `--dry-run` default, explicit `--live` user confirmation gate, and gitignored `.sg2-vault/drafts/` staging.
  - All **7 Tier 1 Series Regulars** (`Slots 1-7/10`: `vp_mercer`, `vp_boone`, `vp_hammond`, `vp_sterling`, `vp_hale`, `vp_talia`, `vp_fraiser`) and Tier 2 **First Prime Bak'en (`vp_baken`)** (`YVZEUdYBt7m9hsnGPzRv`, `Slot 8/10`) are permanently saved and locked in ElevenLabs Voice Lab, with all `7/7` Tier 1 golden reference `.wav` clips and `vp_baken`'s `eleven_v3` R2 golden reference (`voice/auditions/vp_baken_ref.wav`, `sha256: 627faf31f9152bf5bda0985bbdab4fa90e0ea86d18ee312d718ac167f747ad96`) uploaded to Cloudflare R2 (`sg2-media-vault`) and recorded in [`docs/VOICE-BIBLE.md`](VOICE-BIBLE.md) §3.1 and §4.1.
  - `src/assets/render-voice.ts` supports `--provider elevenlabs-design`, `--provider elevenlabs` (`eleven_v3` lossless `pcm_24000` 24kHz WAV negotiation, `high_octane` `stability: 0` + `[tense] [rushed]` defaults), `--episode` manifest batch synthesis mode (`--skip-existing`, Dry Studio Master preservation, `episode-voice-report.json`), `--save-voice`, `--delete-voice`, `--add-shared-voice`, non-`eleven_v3` `--speed`, `--voice-tag`, FFmpeg `--tempo` / `--max-pause-sec` post-processing, and `--sync-dictionaries` (`set-rules` in-place updates for the **53-rule** `type: 'alias'` `sg2_colloquial_military` and `sg2_scholarly_native` pronunciation dictionaries covering `Abydos` `'ah-buy-doss'`, `Abydonians`, `all-SG-leaders`, plus Tier 2/SGC terms), alongside `$0` `--text-only` and OpenAI `gpt-4o-mini-tts` fallback with non-colliding `elevenlabsVoiceId` and `openaiVoice` hints across Tier 1 regulars (`group1_baritones`, `group2_tenors`, `group3_altos`).
  - **`ep00` Prologue 58-Line Studio Lock**: All `58/58` refactored `ep00` Prologue dialogue lines (including brisk Hammond retakes and the 13 new lane-reaction lines) have been synthesized on `eleven_v3`, uploaded to Cloudflare R2 (`voice/ep00/ep00_lXXX.wav`), and pinned via `curatedAudioSha256` + `ep00` `assetLock` (`103` total pinned `ep00` assets in `src/episodes/ep00-prologue.ts`: `45` visual/music/video + `58` `voice_audio`).
  - Enforces 5-axis `actorPrompt` directives (`Affect`, `Accent`, `Cadence`, `Diction`, `Studio`) for Dry Studio Master purity (zero baked cavern reverb, radio static, **Score Cue** music, or `"1990s/smoky/rough"` lo-fi grain), speaker-aware two-register Stargate loanword phonetics (`scholarly_or_native` vs. `colloquial_earth_military`) without altering `DialogueLineSpec.text`, and the 4-part RPG pacing & WPM QA guardrails (`high_octane`, `standard_banter`, `reflective` modes, alert `~195-210 WPM` base tempo, word/punctuation budgets, and `$0` `npm run voice:inspect` sample rate, loudness, clipping, WPM, and Arma `.ogg` readiness checks).
  - **Tier 2 Remaining Auditions (`Slots 9-10/10`)**: Specified in [`docs/VOICE-BIBLE.md`](VOICE-BIBLE.md) §4.1 and [`docs/voice/tier2-auditions.json`](voice/tier2-auditions.json), with an **Elder Kasuf (`vp_kasuf`)** shootout staged (`KmfXvKGCgN7Lk3Xy5xZt` "Seyfi" shared voice in candidate Slot `9/10` vs. thick-accented second-language `kasuf_v3_p1..3` in `.sg2-vault/drafts/tier2-v1/`) alongside **Lord Khnum (`vp_khnum`)** (`khnum_v2_p1..3`).
  - **Remaining Work**: User listening confirmation from `.sg2-vault/drafts/tier2-v1/` to lock `vp_kasuf` and `vp_khnum` into ElevenLabs Voice Lab Slots `9/10` and `10/10` (plus R2 golden reference uploads) prior to `ep01` dialogue synthesis.

### `B-012` · Dynamic Per-Episode Opening Credits Overlay (`Season Core Modpack` & "Guest Starring" `Episode Add-On Modpack` Billing)
- **Status**: Ready (B-006 Clean 1080p Video Masters Locked in R2)
- **Target Slot**: Downstream Portal & Arma 3 Title Sequence Integration
- **Context & Design**:
  - Keep upstream `intro_s01_{sterling|talia}.mp4` masters 100% clean and textless so downstream `arma3-sg2-portal` (HTML/CSS timed cues) and `arma3-sg2-mod` (Arma 3 `RscTitles` / per-Episode overlay) dynamically render 1997 TV credits directly from `manifest.workshopDependencies` + `mod-catalog.json`.
  - Bill **Season Core Modpack** (`seasonCore`) as `"Starring"` regulars across `0:02.00 - 0:35.50` over the 6 Gate pans, **Episode Add-On Modpack** (`episodeAddon`) as `"Guest Starring"` per Episode across `0:37.50 - 0:51.00` over the Bust pan/zoom-out (clearing before the `51.55s` forehead ignition), and lower-ramp `STARGATE SG-2` + `manifest.title` (`y = 78%..90%`) on Slam 3 (`0:55.85 - 0:59.60`).

### `B-014` · Gameplay-Spliced Season 1 Launch Trailer for `ep00` Finale (Owned Eden / `Splendid Camera` 1-Second Action Cuts)
- **Status**: Parked (Using Locked `B-006` `intro_s01_sterling.mp4` as Immediate Shippable Stand-In; Pending `B-011` Verified Mods)
- **Target Slot**: Post-Episode 1/2 Launch Trailer Upgrade (Hot-Swapped via R2 `assetLock`)
- **Context & Design**:
  - Capture 100% owned, HUD-free `1080p60` 1-second tactical vignettes in `../arma3-sg2-mod` via `Splendid Camera` (strictly zero third-party YouTube clips).
  - Obey the Version A `Mercer, Hale, Boone, Sterling` spoiler guardrail (zero Talia reveals or post-`ep01` spoilers), dark `#0b0f14` chiaroscuro vignette grading, and progressive medium handoff over `theme_sg2_opening.mp3`: `0:00-0:36.75` / `0:40.00` 2D Gate and Pharaoh Bust build -> `0:40.00-0:55.85` 128 BPM war-drum gameplay blitz -> `0:55.85-1:00.02` Slam 3 `sgc_gate_hero_sterling`.
  - Hot-swapped via R2 `assetLock` (`video_clip`) once `B-011` `Verified` mods allow live Eden capture.

---

## 3. Narrative, Antagonist & Schema Production Queue

### `B-009` · Recurring Tier 2 Antagonist: First Prime Bak'en (`House Khnum` Field Nemesis)
- **Status**: Done (Character, Season 1 3-Clash Arc, Locked ElevenLabs Voice Profile & R2 Golden Reference, and Pass 1/2 Neutral-Lit Transparent Cutouts Locked in R2 Media Asset Vault)
- **Target Slot**: Pre-`ep01` Voice & Visual Casting Pass
- **Context & Design**:
  - Locked written **Character Bible** (`docs/CHARACTER-BIBLE.md` §7) and Season 1 arc (`docs/SEASON-1-BIBLE.md`) for `vp_baken` / `vis_baken`: veteran Chulak Serpent Guard Sub-Commander (`44-50`, Mac Boone's peer generation) framed by **`Shak'l`** after *Children of the Gods*, scarred by Apophis, and elevated by **Lord Khnum** with a molten-gold Ram-horn emblem over raw forehead scar tissue as First Prime of the **crimson-red `Ram-Guard`**.
  - Locked acoustic/tactical doctrine (cold iron bass-baritone, zero Earth contractions, zero gloating; cracks only over `Shak'l`, Chulak, or stolen honor) and **3-Clash + SG-2-POV Shadow Rhythm**: `ep01` Quarry Mines (followed by zero mid-Season playable Jules cutaways), off-field shadow (`ep02` already gone; `ep05` `radio_comms` / `Yielded State` Ram-Guard only), `ep06` ruined off-the-books `Shak'l` trap pre-*Cor-ai* locking `flag_ep6_baken_vendetta_{mercer|boone|hale|talia}`, `ep08` post-*Cor-ai* `radio_comms` pursuit, and `ep10` dockyard showdown + open Season 2 survival.
  - Locked Stage 2b **Voice Profile** (`docs/VOICE-BIBLE.md` §4.1, `vp_baken`): permanently saved and locked in ElevenLabs Voice Lab (`YVZEUdYBt7m9hsnGPzRv`, `SG2 First Prime Baken`, Slot `8/10`) with his `eleven_v3` R2 golden reference `voice/auditions/vp_baken_ref.wav` (`sha256: 627faf31f9152bf5bda0985bbdab4fa90e0ea86d18ee312d718ac167f747ad96`) uploaded to Cloudflare R2 (`sg2-media-vault`).
  - Locked Stage 2c **Visual Profile** (`docs/ART-BIBLE.md`, `vis_baken` §3.2 Ma'tok spec + §5.2 cutouts, `visual_jaffa` / crimson **Ram-Guard** IFF), with both neutral-lit transparent cutouts verified and uploaded to Cloudflare R2 (`sg2-media-vault`): `portraits/portrait_baken.png` (`sha256: 67145c72debc31f2c7d34feebab54b864837ed504702b08de0592eb1cc7b32c0`) and `character_refs/fullbody_baken.png` (`sha256: b7ee57cf9a92c76f4bf89212e9eaa7f3dc4b36cb64e7b443cf7e07c55db63439`).

### `B-010` · Episode 0 Prologue Rewrite (`ep00-prologue.md` + `ep00-prologue.ts`)
- **Status**: In Progress (Stage 1, Stage 2c, Stage 2a & Stage 2b Reactive Pass Done; 13 Walk-Test Lines Pending Post-3D-Walkthrough Live ElevenLabs Lock)
- **Target Slot**: Synchronized Stage 1 -> Stage 2c -> Stage 2a -> Stage 2b -> Stage 3 Overhaul
- **Context & Design**:
  - Locked `HHD_SGC_FULL` route in [`docs/SEASON-1-BIBLE.md`](SEASON-1-BIBLE.md) §4 and [`docs/episodes/ep00-prologue.md`](episodes/ep00-prologue.md) under the streamlined **`5 Reactive Lanes + 2 Distinct Hubs`** pacing layout ([`ADR-0011`](adr/0011-field-banter-and-episodic-poi-pacing.md)): `zone_sgc_elevator` (Hammond 2-line `sgc_intercom` PA summons -> 1-click exit, zero solo self-talk menu) -> brisk ~35s Beat 1 habitat check-ins in `zone_sgc_armory` (Boone), `zone_sgc_controlroom` (Sterling), and via 3D `Gate Room` walk into `zone_sgc_malpbay` (Hale, zero mini-`inquiry_hub`s; optional MALP/GDO lore moved into Beat 3) -> `zone_sgc_infirmary` (Fraiser 3-file clinical/psych `inquiry_hub` + reactive 3-lane Roster Defense) -> `zone_sgc_briefing` (single 4-topic Seminar `inquiry_hub` featuring `backdrop_portrait_sgc_briefing_podium` for Hale, Boone on early-Season-1 Chulak arsenal, and Sterling, plus 1-click skip -> Hammond Abydos orders + crisp 1-click voiced Mercer ack -> continuous 2D Hammond 1-on-1 + final reactive 3-lane quip with 1-line voiced Hammond reply -> `ep00_observation_finale_commit` -> `backdrop_scene_sgc_observation_finale` into `intro_s01_sterling.mp4` via `trig_ep00_observation_finale` / `prologue_cold_open`).
  - Enforces the zero-flag **Season Dossier** design (`worldStateFlags: {}`, empty `recapSelector.questions: []`, zero artificial `specialist_bottleneck` / **Brute-Force Fallback** checks in `ep00`), sequential `lines[0..n-1]` playback, cross-zone 3D walk boundaries (`nextNode.zoneId !== currentNode.zoneId`), and the strict **2-to-3-week post-*The Enemy Within* timeline** across all dialogue lines.
  - Current Pass & Compiled Reactive State (`40` nodes / `58` lines, `90` `assetLock` entries, `0` flags):
    - **Stage 1 (Done):** Updated `ADR-0011`, `SHOWRUNNER-ARCHITECT.md`, `DIALOGUE-WRITER.md`, `LORE-VALIDATOR.md`, `docs/SEASON-1-BIBLE.md` §4, and `docs/episodes/ep00-prologue.md` (replacing the anachronistic Beat 3 sidearm reference with early-Season-1 Chulak arsenal).
    - **Stage 2c (Done):** Locked and uploaded `backdrop_portrait_sgc_controlroom_idle`, `backdrop_portrait_sgc_malpbay`, `backdrop_scene_sgc_observation_finale`, and `backdrop_portrait_sgc_briefing_podium` in `docs/ART-BIBLE.md`, `assetLock`, and R2 (`sg2-media-vault`).
    - **Stage 2a & Stage 2b (Done; 13 Walk-Test Lines Pending):** Extended `src/schema/manifest.ts` (`inquiry_hub`, `prologue_cold_open`) and `scripts/audit-gates.mjs`, compiled `src/episodes/ep00-prologue.ts` -> `dist/episodes/ep00-manifest.json` (`40` nodes, `58` lines, `5` reactive `player_lanes`, `2` `inquiry_hub`s, `90` `assetLock` entries, `0` flags), and completed `docs/VOICE-BIBLE.md` §5 `Ma'tok` sync & 13-line delivery audit; only the `13` walk-test voice lines (`ep00_l048`, `ep00_l063..074`) remain pending post-3D-walkthrough live ElevenLabs synthesis (`45` studio lines pinned in R2).

### `B-011` · `Field Banter` & Playable Vignette Manifest Schema Extension + Stage 0 `ep01` Mod Verification
- **Status**: Queued (Required Before Locking `docs/episodes/ep01-*.md`)
- **Target Slot**: Pre-`ep01` Schema & Stage 0 Mod Gate
- **Context & Design**:
  - Extend `src/schema/manifest.ts` and `src/build-manifests.ts` per [`ADR-0011`](adr/0011-field-banter-and-episodic-poi-pacing.md) to support typed `fieldBanter` triggers/exchanges (carrying TTS cache keys and `audioEffect` tags) plus node-level speaker POV overrides (enabling local on-site waypoint-triggered playable vignettes such as captive Jules at the Abydos DHD without passive cutscenes, with zero off-planet mid-Season cutaways afterward).
  - Run Stage 0 (`LORE-MOD-RESEARCHER`) against `../arma3-sg2-mod` to verify the `Stargate ARMA Beta` Death Glider static/`UnitPlay` asset and remaining `Scouted` `ep01` desert civilian, ruins, and weapons Workshop mods before Stage 1 locks `docs/episodes/ep01-*.md`.

### `B-013` · Monthly *SG-1* Watch-Along Companion Metadata (`EpisodeManifest`, `Recap Selector` & `arma3-sg2-portal`)
- **Status**: Parked
- **Target Slot**: Season 1 Pre-Launch Polish (`src/schema/manifest.ts`, **Recap Selector** & `arma3-sg2-portal`)
- **Context & Design**:
  - Add spoiler-free `"Recommended SG-1 Watch-Along Before Playing"` badges and interval references to `EpisodeManifest`, the SGC Hub **Recap Selector**, and `arma3-sg2-portal` aligned with the official 22-episode Season 1 ledger in [`docs/SEASON-1-BIBLE.md`](SEASON-1-BIBLE.md) §6.1.
  - Present concurrent *Stargate SG-1* viewing cues before each monthly `ep00`-`ep10` drop strictly without spoiling upcoming SG-2 twists or off-world outcomes.
