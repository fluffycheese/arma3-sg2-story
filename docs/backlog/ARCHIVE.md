# Stargate SG-2 Narrative Backlog Archive (`docs/backlog/ARCHIVE.md`)

Closed and completed items moved out of [`docs/BACKLOG.md`](../BACKLOG.md), grouped by their original section.

---

## 2. Tooling & Visual Bible Enhancements

### `B-005` · Visual Art Bible (`docs/ART-BIBLE.md`) & Prompt Consistency Specs
- **Status**: Done (Specified via [`ADR-0009`](../adr/0009-provider-agnostic-visual-direction-and-art-bible.md), [`docs/agents/ART-DIRECTOR.md`](../agents/ART-DIRECTOR.md), and [`docs/ART-BIBLE.md`](../ART-BIBLE.md))
- **Target Slot**: Pre-Production Art Pass (Season 1 Asset Vault Hydration)
- **Context & Design**:
  - Author `docs/ART-BIBLE.md` in `arma3-sg2-story` containing structured character-design prompts, 2D **Portrait Dialogue** style guidelines, and Episode backdrop consistency prompts per [`ADR-0008`](../adr/0008-external-media-asset-vault-and-hybrid-voice-overrides.md) and [`ADR-0009`](../adr/0009-provider-agnostic-visual-direction-and-art-bible.md), keeping all visual prompts in Git while storing rendered binary images in the Cloudflare R2 **Media Asset Vault** pinned via `assetLock`.

### `B-006` · Season 1 Animated Intro Sequence Shot-List & Keyframes
- **Status**: Done (7 Dark Naquadah Intro Plates, All 8 Wide Hero Scenes [6 Off-World + 2 SGC Gate Room], & Both 14-Shot / 6-Blitz `1080p` Opening Video Masters Locked in Cloudflare R2 Media Asset Vault & Pinned in `ep00` `assetLock`)
- **Target Slot**: Pre-Production Promotional & Title Sequence
- **Context & Design**:
  - Author a Season 1 1997 military sci-fi opening credits animation shot-list in our inked graphic-novel house style using `ART-DIRECTOR`'s Motion Shot-List mode (paired keyframe prompts plus deterministic camera/motion assembly via `docs/video/*.plan.json` and `npm run video:render`).
  - **Audio-Driven Pacing Sync (14-Shot `intro_s01.plan.json` Architecture)**: The **60-second `theme_sg2_opening` master is LOCKED** in the Cloudflare R2 **Media Asset Vault** (`music/theme_sg2_opening.mp3`, `sha256: 553daf33b3817a8f3d62eecd2a04aea0326e1b6deac4c99fc5edf578378866d1`, `60.024s`, `48000 Hz`, stereo `192 kbps` MP3, ElevenLabs `music_v2_5` `el_v3`, pinned in `ep00` `assetLock`), driving our 14-shot `intro_s01.plan.json` video breakdown over `theme_sg2_opening.mp3` (`60.024s`):
    - **`0:00.00 - 0:36.75` (Phase 1 - Stargate Macro Glyph/Chevron Pans)**: 6 slow dark Stargate Naquadah glyph/chevron macro pans (`1536x1024`, `6.00s - 6.50s` each) with traveling chiaroscuro luminescence and `0.60s` dark cross-dissolves.
    - **`0:36.75 - 0:53.05` (Phase 2 - Pharaoh Bust Pan + Zoom-Out + Forehead Ignition)**: Continuous `16.30s` `S01_INTRO_07` pure dark chiaroscuro Khnum-Pharaoh bust (`1024x1536` padded onto `#04080c` dark-void stage, zero white spotlight) with two-stage vertical collar pan (`36.75s - 43.30s`) + smooth `smoothstep` zoom-out stopping on the full horned face, where a molten chevron-orange / crimson radial bloom ignites from the carved forehead solar disc at `51.25s` (after the `51.00s` `"Guest Starring"` fade-out) and engulfs the screen by the `53.05s` blitz cut.
    - **`0:53.05 - 0:55.85` (Phase 3 - Chronological 6-Shot `ep*` Wide Hero Blitz)**: Transient-locked `2.80s` chronological 6-shot off-world wide hero blitz (`ep01_abydos_pyramid` `53.05-53.45s` [`0.40s`, showing Sterling, emerging from `0.14s` molten flash decay] -> `ep02_forest_mine` `53.45-53.85s` [`0.40s`] -> `ep04_misty_swamp` `53.85-54.25s` [`0.40s`] -> `ep07_hathor_palace` `54.25-54.65s` [`0.40s`] -> `ep08_arctic_hatak` `54.65-55.25s` [`0.60s`, Slam 1] -> `ep10_volcanic_shipyard` `55.25-55.85s` [`0.60s`, Slam 2] -> `55.85s` [Slam 3]) normalized to `~20-22%` luma + `#0b0f14` vignette so Talia remains an un-spoiled rapid flash in Version A.
    - **`0:55.85 - 1:00.02` (Phase 4 - Slam 3 SGC Gate Room Hero Hold & Roster Swap)**: Slam 3 clean textless SGC Gate Room hero hold (`sgc_gate_hero_sterling` for `ep00`/`ep01`; `sgc_gate_hero_talia` for `ep02`-`ep10`, `0.48` outer bunker vignette + `0.40s` cool cyan Event Horizon surge) across hall decay with `1.20s` fade-to-black (`58.40s - 59.60s`), keeping SG-2 on the **top** platform of the SGC Gate Room ramp **facing forward toward the camera** against the blazing blue Stargate event horizon.
    - **Optional Short Cut (`theme_sg2_opening_short`, ~30s)**: Derived afterward from the locked `60.024s` master if a shorter TV-cut intro is needed.
  - **Wide Hero Scene Backdrops (8 Total True `16:9` `1536x864` Widescreen Masters: All 8 Locked in Cloudflare R2 & Pinned in `ep00` `assetLock` [`6` Off-World + `2` SGC Gate Room])**:
    - `backdrop_scene_sgc_gate_hero_sterling` *(Locked in R2 & pinned in `ep00` `assetLock`)* (SGC Gate Room hero reveal, Version A roster `Mercer, Hale, Boone, Jules` for `ep00`/`ep01`)
    - `backdrop_scene_sgc_gate_hero_talia` *(Locked in R2 & pinned in `ep00` `assetLock`)* (SGC Gate Room hero reveal, Version B roster `Mercer, Hale, Boone, Talia` for `ep02`-`ep10`)
    - `backdrop_scene_ep01_abydos_pyramid` *(Locked in R2 & pinned in `ep00` `assetLock`)* (featuring Dr. Julian "Jules" Sterling rather than Talia so the `ep01` hero/thumbnail preserves the Encounter 3 abduction misdirection)
    - `backdrop_scene_ep02_forest_mine` *(Locked in R2 & pinned in `ep00` `assetLock`)*
    - `backdrop_scene_ep04_misty_swamp` *(Locked in R2 & pinned in `ep00` `assetLock`)*
    - `backdrop_scene_ep07_hathor_palace` *(Locked in R2 & pinned in `ep00` `assetLock`)*
    - `backdrop_scene_ep08_arctic_hatak` *(Locked in R2 & pinned in `ep00` `assetLock`)*
    - `backdrop_scene_ep10_volcanic_shipyard` *(Locked in R2 & pinned in `ep00` `assetLock`)*
  - **Two-Stage Widescreen Refinement Pipeline (`1024x1024` Identity Lock -> True `16:9` `1536x864` Master)**:
    - **(a) `1024x1024` Squad-Cluster `--ref` Identity Lock**: Anchor all 8 hero scenes to canonical `portrait_*.png` / `fullbody_*_temperate.png` masters so Mercer's dark brown hair + subtle temple silver, Hale's consistent angular cleft-chin chestnut-haired likeness + 4 symmetrical C4 pouches, Boone's eyebrow scar, Talia's low nape bun + earth-brown scarf, and Sterling's wire spectacles + headset-free tweed/vest hold faithfully at `~22-30%` vista scale.
    - **(b) Proportional `1296x864` Scaling + Horizontal Panoramic Wing Outpainting**: Scale the locked `1024x1024` scene proportionally to `1296x864` inside a `1536x1024` canvas and outpaint horizontal panoramic wings, followed by `y = 80..944` lossless `16:9` extraction to a true `1536x864` widescreen master so 100% of vertical sky, pyramid peaks, chevrons, cranes, and boots stay intact while expanding horizontal widescreen breadth (`+18.5%` wider vista).
  - **Unified `~20-24%` Center-Offset Expedition Scale, Dark Atmospheric Chiaroscuro & Distant-POI Match-Cut Rule**:
    - **SGC Gate Room Finale Pair** (`backdrop_scene_sgc_gate_hero_sterling` & `backdrop_scene_sgc_gate_hero_talia`): wide distant Gate Room floor camera looking up the full steel-grating embarkation ramp toward the towering 22-foot Stargate (strictly ZERO side-wall observation windows, since the Control Room / Briefing Room sit behind the camera) with SG-2 at `~20-24%` figure height standing on the **top** platform of the ramp facing forward.
    - **All 6 Off-World Wide Hero Plates** (`backdrop_scene_ep01_abydos_pyramid` featuring **Sterling** to preserve the `ep01` abduction twist, `backdrop_scene_ep02_forest_mine` featuring **Talia**, `backdrop_scene_ep04_misty_swamp` featuring **Talia**, `backdrop_scene_ep07_hathor_palace` featuring **Talia**, `backdrop_scene_ep08_arctic_hatak` featuring **Talia**, and `backdrop_scene_ep10_volcanic_shipyard` featuring **Talia**): SG-2 positioned at the **same `~20-24%` figure scale** on a shadowed near-center-offset foreground ridge (`x = 26%..48%`) in **staggered 3/4 forward-angled tactical hero poses** (dark atmospheric chiaroscuro matching `khnum_shipyard.png`, zero oversized comic studio cutout sticker-pasting), separated by a vast misty/hazy midground gulf from a distant mysterious POI (`x = 58%..90%`) for seamless `0:53.05-0:55.85` sub-second blitz cuts.
  - **Locked R2 Vault Keys & Verified SHA-256 Hashes (`docs/ART-BIBLE.md` §4.8 & §6.3.2-§6.3.3, all locked in Cloudflare R2 & pinned in `ep00` `assetLock`)**:
    - `intro_s01_gate_glyphs_01` (`backdrops/intro/intro_s01_gate_glyphs_01.png`): `2c279cf9418fd0cc3ffc862e4f28797f6d817adb46d22fed616ee574854dbac3`
    - `intro_s01_gate_glyphs_02` (`backdrops/intro/intro_s01_gate_glyphs_02.png`): `84f971a431a89e2db34d0bb532e407d10a48576b93a9bc0bf16cec91becf3bdd`
    - `intro_s01_gate_glyphs_03` (`backdrops/intro/intro_s01_gate_glyphs_03.png`): `b218e098feb18d7ea24a7a6a565d98918728d45a16d9ae97376f3af0598e020b`
    - `intro_s01_gate_origin_03` (`backdrops/intro/intro_s01_gate_origin_03.png`): `3c9ff3ee3bf658dba12ef223c3703c73c06744071b99fe5beeccffa53df6a68d`
    - `intro_s01_gate_glyphs_05` (`backdrops/intro/intro_s01_gate_glyphs_05.png`): `6186b96149b9aaa4bbe87875f8e436d9c40761f5f1d9a514b30423bc94a75af6`
    - `intro_s01_gate_chevron_04` (`backdrops/intro/intro_s01_gate_chevron_04.png`): `8cf7c5e24c276ac62f0cb2112359b680116f857559eb6ab0d8f8b9f01b8a219f`
    - `intro_s01_khnum_pharaoh_bust_05` (`backdrops/intro/intro_s01_khnum_pharaoh_bust_05.png`): `cbb77da87929e5fcc37741bd6bb054f941047ea407c2fd28abea1c81d52fadc6`
    - `backdrop_scene_ep04_misty_swamp` (`backdrops/scenes/ep04_misty_swamp.png`): `4a127c06153c878841eae8d2901c350d00fa032b2a6e10d0610d28293e07ae26`
    - `backdrop_scene_ep07_hathor_palace` (`backdrops/scenes/ep07_hathor_palace.png`): `cd002e24d1b950946988fba7fce07a6a75cfe36b43505a276efaeb0abd898b94`
    - `intro_s01_sterling` (`video/intro_s01_sterling.mp4`): `e23df340857db813ade9a98017a3aeaa5f1aa662f7ee947e1464c2d35a8cded3`
    - `intro_s01_talia` (`video/intro_s01_talia.mp4`): `3113388a6ceacf703054c26ba0abbb581336a5d35c3b2d9a5420626bd8420c93`

### `B-008` · Multi-Provider Voice Audition CLI (`npm run voice:render`) & 2-Pass Tier 1-2 Audition Pack
- **Status**: Done (`10/10` ElevenLabs Voice Lab Slots Locked [`7/7` Tier 1 Regulars + `3/3` `ep01` Tier 2 Guests], `10/10` R2 Golden Reference Masters Pinned, Studio Pacing Presets & 53-Rule Dictionaries Synced, and `58/58` `ep00` Prologue Studio Masters Locked in R2)
- **Target Slot**: Pre-Production Voice Casting & Episode 0 Studio QA
- **Context & Design**:
  - Built a zero-dependency multi-provider `VOICE-DIRECTOR` audition & synthesis CLI (`npm run voice:render` in `src/assets/render-voice.ts`) mirroring `art:render` and `music:render` with `--dry-run` default, explicit `--live` user confirmation gate, and gitignored `.sg2-vault/drafts/` staging.
  - **Complete `10/10` Voice Lab Cast & R2 Golden References**: All `7/7` Tier 1 Series Regulars (`Slots 1-7/10`: `vp_mercer`, `vp_boone`, `vp_hammond`, `vp_sterling`, `vp_hale`, `vp_talia`, `vp_fraiser`) and all `3/3` `ep01` Tier 2 Recurring Guests (`vp_baken` `YVZEUdYBt7m9hsnGPzRv` `Slot 8/10`, `vp_kasuf` `KmfXvKGCgN7Lk3Xy5xZt` [`SG2 Elder Kasuf`, ElevenLabs Shared Voice Library, `Slot 9/10`], `vp_khnum` `sa16WMvoAogt3p3PSmNn` `Slot 10/10`) are permanently cast across `10/10` ElevenLabs Voice Lab slots. All `10/10` golden reference `.wav` clips (`voice/auditions/vp_<id>_ref.wav`) are uploaded to Cloudflare R2 (`sg2-media-vault`) and documented with exact SHA-256 digests in [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md) §3.1 and §4.
  - `src/assets/render-voice.ts` supports `--provider elevenlabs-design`, `--provider elevenlabs` (`eleven_v3` lossless `pcm_24000` 24kHz WAV negotiation with the `pcm_24000` `0xFFFF` WAV-wrap fix, `high_octane` `stability: 0` + `[tense] [rushed]` defaults), `--profile-pacing` presets (`DEFAULT_PROFILE_PACING_OVERRIDES` for `vp_hammond`), `--episode` manifest batch synthesis mode (`--skip-existing`, Dry Studio Master preservation, `episode-voice-report.json`), `--save-voice`, `--delete-voice`, `--add-shared-voice`, non-`eleven_v3` `--speed`, `--voice-tag`, FFmpeg `--tempo` / `--max-pause-sec` post-processing, and `--sync-dictionaries` (`set-rules` in-place updates for the **53-rule** `type: 'alias'` `sg2_colloquial_military` and `sg2_scholarly_native` pronunciation dictionaries covering `Abydos` `'ah-buy-doss'`, `Abydonians`, `all-SG-leaders`, plus Tier 2/SGC terms), alongside `$0` `--text-only` and OpenAI `gpt-4o-mini-tts` fallback with non-colliding `elevenlabsVoiceId` and `openaiVoice` hints across Tier 1 regulars (`group1_baritones`, `group2_tenors`, `group3_altos`).
  - **`ep00` Prologue 58-Line Studio Lock**: All `58/58` refactored `ep00` Prologue dialogue lines (including brisk Hammond retakes and the 13 new lane-reaction lines) are synthesized on `eleven_v3`, uploaded to Cloudflare R2 (`voice/ep00/ep00_lXXX.wav`), and pinned via `curatedAudioSha256` + `ep00` `assetLock` (`105` total pinned `ep00` assets in `src/episodes/ep00-prologue.ts`: `47` visual/music/video + `58` `voice_audio`).
  - Enforces 5-axis `actorPrompt` directives (`Affect`, `Accent`, `Cadence`, `Diction`, `Studio`) for Dry Studio Master purity (zero baked cavern reverb, radio static, **Score Cue** music, or `"1990s/smoky/rough"` lo-fi grain), speaker-aware two-register Stargate loanword phonetics (`scholarly_or_native` vs. `colloquial_earth_military`) without altering `DialogueLineSpec.text`, and the 4-part RPG pacing & WPM QA guardrails (`high_octane`, `standard_banter`, `reflective` modes, alert `~195-210 WPM` base tempo, word/punctuation budgets, and `$0` `npm run voice:inspect` sample rate, loudness, clipping, WPM, and Arma `.ogg` readiness checks).
  - **Future Tier 2/3 Guests**: Any future Tier 2/3 guests (`ep07` Hathor, `ep09` Rebel Jaffa Warlord) will reuse registered **Culture Voice Guides** or open Voice Lab slots when provisioned prior to those **Episodes**.

### `B-007` · Hands-Free In-Game Dialogue Portraits & Climate Kit Variants (Preserve Current Prop Portraits for Bio/Portal Showcase)
- **Status**: Done (All 4 Rollout Waves [`44` Assets] Locked in Cloudflare R2 `sg2-media-vault` + Final `2` Hands-Free `1:1` `kit_temperate_green` Cutouts Pre-Staged in R2 & Registered in `docs/art/profiles/vis_*.yaml`)
- **Target Slot**: Season 1 Portrait Dialogue Polish
- **Context & Design**:
  - Preserved prop-holding Tier 1 portraits (`portrait_talia.png`, `portrait_hale.png`, etc.) for **Character Bio / Portal Showcase** presentation while rendering dedicated **hands-free in-game `Portrait Dialogue` cutouts** and per-climate Armory Deployment Kit variants (`kit_on_base_blue`, `kit_desert_recon`, `kit_arctic`, and `kit_temperate_green`).
  - **Non-Mirroring Uniform & Scar Constraint**: Enforced non-mirroring across Tier 1 regulars so readable uniform patches (`"SGC"`, `"SG-2"`), Boone's right-eyebrow scar and diagonal bandolier, Mercer's left-ear headset, and Hammond's nameplate/collar insignia never flip horizontally; used near-frontal (`10-15 degree`) framing or true `--ref` opposite-gaze pairs.
  - **180-Degree Eyeline Pairing Rule**: Preserved opposing eyelines across 1-on-1 conversations between left-gazing (`portrait_mercer`, `portrait_sterling`, `portrait_talia`) and right-gazing (`portrait_hale`, `portrait_boone`, `portrait_hammond`, `portrait_fraiser`) bio sets using near-frontal (`10-15 degree`) framing or true `--ref` pairs.
  - **4 Completed Rollout Waves (`44` Assets Locked in R2 `sg2-media-vault`)**:
    - **Wave 1 (`8` Wide Hero Backdrops)**: `8` true `16:9` (`1536x864`) wide hero scene backdrops locked in Cloudflare R2 and pinned in `ep00` `assetLock`.
    - **Wave 2 (`12` `kit_desert_recon` + `talia_abydos` Cutouts)**: `12` hands-free `1:1` & `2:3` transparent cutouts across `mercer_desert`, `hale_desert`, `boone_desert`, `sterling_desert`, `talia_abydos`, and `talia_desert` locked in R2.
    - **Wave 3 (`8` `kit_arctic` Cutouts)**: `8` hands-free `1:1` & `2:3` transparent cutouts across `mercer_arctic`, `hale_arctic`, `boone_arctic`, and `talia_arctic` locked in R2.
    - **Wave 4 (`10` Unarmed Flip-Safe `kit_on_base_blue` Cutouts + `6` 1997-TV-Modeled SGC Hub Room Backdrops)**: `10` unarmed near-frontal/flip-safe `1:1` & `2:3` cutouts (`portrait_*_onbase` + `fullbody_*_onbase` across Mercer, Boone, Sterling, Hale, and Talia) plus `6` 1997-TV-modeled Cheyenne Mountain **SGC Hub** room backdrops locked in R2.
  - **Final `2` Hands-Free `1:1` `kit_temperate_green` Cutouts (`status: pre_staged` in R2 `sg2-media-vault`, Registered in `docs/art/profiles/vis_*.yaml` Rather Than Stale `docs/ART-BIBLE.md` §4.8)**:
    - `portrait_hale_temperate` (`portraits/portrait_hale_temperate.png`, `sha256: 28d79690ef59ef9352f99bd769bce16d3eca83bede9db5194e12ce6bce401d27`)
    - `portrait_talia_temperate` (`portraits/portrait_talia_temperate.png`, `sha256: ffdec97c413b0dac30ecc0f68e7c6960f1a4afcf2e164982459f0a6073bc4ba6`)

### `B-012` · Dynamic Per-Episode Opening Credits Overlay (`Season Core Modpack` & "Guest Starring" `Episode Add-On Modpack` Billing)
- **Status**: Done (Implemented Downstream in `arma3-sg2-portal` & `arma3-sg2-mod`, Upstream Governance & Schema Locked via [`ADR-0013`](../adr/0013-in-mission-opening-credits-and-build-time-paa-cards.md))
- **Target Slot**: Downstream Portal & Arma 3 Title Sequence Integration
- **Context & Design**:
  - Kept upstream `intro_s01_{sterling|talia}.mp4` masters (`B-006`) 100% clean and textless so both `arma3-sg2-portal` (`OpeningCreditsPlayer.astro`) and `arma3-sg2-mod` (`IDD 5400` in-mission post-load playback, build-time `Cinzel` SVG-to-DXT5 `.paa` credit cards, and shared `@SG2_Core` `.ogv`/card hosting) render dynamic 1997 TV credits directly from **Episode Manifest** + `docs/mod-catalog.json`.
  - Locked `60.024s` cue timing across portal and mod: `01.40-15.20s` Starring (Slot 4 swaps Sterling vs. Talia), `15.40-29.40s` **Season Core Modpack**, `29.65-36.10s` Guest Starring, `37.45-42.95s` **Episode Add-On Modpack** (bust margin), and `55.85-59.50s` Gate Room Title Slam.
  - Locked upstream **Opening Credits** term in `CONTEXT.md`, architectural trade-offs in [`ADR-0013`](../adr/0013-in-mission-opening-credits-and-build-time-paa-cards.md), and optional `EpisodeManifest.openingCredits` override schema (`OpeningCreditsOverrideSpec`) in `src/schema/manifest.ts`, keeping build-tool `Cinzel` `.ttf` fonts outside `EpisodeManifest.assetLock`.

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
- **Status**: Done (Synchronized Stage 1 -> Stage 2c -> Stage 2a -> Stage 2b -> Stage 3 Overhaul Complete; `LORE-VALIDATOR` 4-Gate PASS)
- **Target Slot**: Synchronized Stage 1 -> Stage 2c -> Stage 2a -> Stage 2b -> Stage 3 Overhaul
- **Context & Design**:
  - Locked `HHD_SGC_FULL` route (`5 Reactive Lanes + 2 Distinct Hubs`, [`ADR-0011`](../adr/0011-field-banter-and-episodic-poi-pacing.md)) with full voiced `vp_mercer` (`portrait_mercer_onbase`) choice routing across spoken lanes, `inquiry_hub` topics, Seminar handoffs, and `"Proceed to Deployment Orders"`, guarded Fraiser medical review, and the 2-level 4-speaker Newcomer Seminar (`<= 5` choices/node).
  - Enforced the zero-flag **Season Dossier** rule (`worldStateFlags: {}`, `recapSelector.questions: []`, zero artificial bottlenecks), sequential `lines[0..n-1]` playback, cross-zone 3D walk boundaries (`nextNode.zoneId !== currentNode.zoneId`), and the strict **2-to-3-week post-*The Enemy Within* timeline**.
  - **Completed Pipeline Stages**:
    - **Stage 1 (`STORY-ARCHITECT`)**: Locked `CONTEXT.md`, `docs/SEASON-1-BIBLE.md`, `docs/CHARACTER-BIBLE.md`, and `docs/episodes/ep00-prologue.md` storyboard.
    - **Stage 2c (`ART-DIRECTOR`)**: Completed `B-007` Wave 4 (`10` unarmed `kit_on_base_blue` cutouts + `6` 1997-TV-modeled **SGC Hub** room backdrops).
    - **Stage 2a (`DIALOGUE-WRITER`)**: Compiled `src/episodes/ep00/` -> `dist/episodes/ep00-manifest.json` (`92` nodes / `122` lines / `0` flags / `42` voiced `vp_mercer` nodes).
    - **Stage 2b (`VOICE-DIRECTOR`)**: Synthesized and R2-locked `122/122` ElevenLabs `eleven_v3` lines (including Hammond Preview 3 recast and `abbidose` phonetics).
    - **Stage 3 (`LORE-VALIDATOR`)**: Passed all 4 validation gates (`PASS`).
