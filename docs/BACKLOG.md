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
  - Following Ep 6's Talia-led *Hathor* pursuit (`protagonistUnitId: sg2_talia`), reserve Season 2's single Alternate-POV slot for either a Simon Hale SGC R&D/Outpost containment mission or a Mac Boone recon rescue, keeping the rest of SG-2 active over `radio_comms`.

---

## 2. Tooling & Visual Bible Enhancements

### `B-005` · Visual Art Bible (`docs/ART-BIBLE.md`) & Prompt Consistency Specs
- **Status**: Done (Specified via [`ADR-0009`](adr/0009-provider-agnostic-visual-direction-and-art-bible.md), [`docs/agents/ART-DIRECTOR.md`](agents/ART-DIRECTOR.md), and [`docs/ART-BIBLE.md`](ART-BIBLE.md))
- **Target Slot**: Pre-Production Art Pass (Season 1 Asset Vault Hydration)
- **Context & Design**:
  - Author `docs/ART-BIBLE.md` in `arma3-sg2-story` containing structured character-design prompts, 2D **Portrait Dialogue** style guidelines, and Episode backdrop consistency prompts per [`ADR-0008`](adr/0008-external-media-asset-vault-and-hybrid-voice-overrides.md) and [`ADR-0009`](adr/0009-provider-agnostic-visual-direction-and-art-bible.md), keeping all visual prompts in Git while storing rendered binary images in the Cloudflare R2 **Media Asset Vault** pinned via `assetLock`.

### `B-006` · Season 1 Animated Intro Sequence Shot-List & Keyframes
- **Status**: Ready (Audio Master Locked)
- **Target Slot**: Pre-Production Promotional & Title Sequence
- **Context & Design**:
  - Author a Season 1 1997 military sci-fi opening credits animation shot-list in our inked graphic-novel house style using `ART-DIRECTOR`'s Motion Shot-List mode (paired start/end keyframe prompts plus camera/motion direction).
  - **Audio-Driven Pacing Sync**: The **60-second `theme_sg2_opening` master is now LOCKED** in the Cloudflare R2 **Media Asset Vault** (`music/theme_sg2_opening.mp3`, `sha256: 553daf33b3817a8f3d62eecd2a04aea0326e1b6deac4c99fc5edf578378866d1`, `60.024s`, `48000 Hz`, stereo `192 kbps` MP3, ElevenLabs `music_v2_5` `el_v3`, pinned in `ep00` `assetLock`), driving exact video cut timestamps from its locked 4-chunk `el_v3` timeline:
    - **Locked 60-Second Opening Master (`theme_sg2_opening`, `60.024s`)**: `0:00-0:20` slow `74 BPM` brooding solo horn + *ney*/*oud* Gate glyph pan -> `0:20-0:40` brisk `118 BPM` driving strings & punchy drums underneath broad dark horns -> `0:40-0:54` accelerating `128 BPM` fortissimo wide ensemble montage -> `0:54-1:00` three massive punctuated final slams and hall resonance on the backlit Gate Room hero reveal.
    - **Optional Short Cut (`theme_sg2_opening_short`, ~30s)**: Derived afterward from the locked `60.024s` master if a shorter TV-cut intro is needed.
  - **Phase 3 Fast-Cut Wide Ensemble Montage (`0:40-0:54`)**: Instead of cheesy 80s solo portrait freeze-frames, cut rapidly across full-frame `16:9` SG-2 action and exploration shots over wide off-world backdrops (including Talia across wide off-world backdrops as a rapid Season-1 Easter egg).
  - **Episode-Aware Final Gate Room Hero Hold Swap (`0:54-1:00`)**: Culminates in the hero title-card reveal with SG-2 standing at the foot of the SGC Gate Room ramp **facing the camera (facing away from the Gate)** while the blazing blue Stargate event horizon backlights them from behind, rendered in two Episode-aware roster variants: **Version A (`Mercer, Hale, Boone, Jules`)** for `ep00`/`ep01` and **Version B (`Mercer, Hale, Boone, Talia`)** for `ep02`-`ep10`.

### `B-007` · Hands-Free In-Game Dialogue Portraits & Climate Kit Variants (Preserve Current Prop Portraits for Bio/Portal Showcase)
- **Status**: Parked (Queued behind Multi-Angle Portrait Backdrops & B-006)
- **Target Slot**: Season 1 Portrait Dialogue Polish
- **Context & Design**:
  - Keep the current prop-holding Tier 1 portraits (`portrait_talia.png` with her carved Abydos sandstone tablet, `portrait_hale.png` with his glowing Naquadah diagnostic tablet, etc.) for **Character Bio / Portal Showcase** presentation where signature props communicate character identity at a glance.
  - Render dedicated **hands-free in-game `Portrait Dialogue` cutouts** (plus per-climate Armory Deployment Kit variants such as `On-Base Blue`, `Desert Recon`, and `Arctic Cold-Weather`) so characters are not holding context-specific items across unrelated planets or rooms.
  - **Non-Mirroring Uniform & Scar Constraint**: Visual audit confirmed 5 of 7 Tier 1 regulars cannot be naively mirror-flipped horizontally without reversing readable uniform text or shifting signature scars/gear (`"SGC"` patch and left-ear headset on Mercer; `"SG-2"` patches on Hale and Boone; Boone's right-eyebrow vertical scar and diagonal bandolier; `"HAMMOND"` nameplate, `"U.S."` collar insignia, and left-chest ribbons on Hammond). Use subtle near-frontal (`10-15 degree`) framing that reads naturally over any left/right backdrop angle, or render true `--ref` left/right gaze pairs where needed.
  - **Observed Portrait Gaze Split & 180-Degree Conversation Rule**: Current pinned bio portraits split into **Left-gazing** (`portrait_mercer`, `portrait_sterling`, `portrait_talia`) and **Right-gazing** (`portrait_hale`, `portrait_boone`, `portrait_hammond`, `portrait_fraiser`). `B-007` hands-free in-game **Portrait Dialogue** assets should preserve natural opposing eyelines across 1-on-1 conversations (using near-frontal `10-15 degree` framing or true `--ref` opposite-gaze pairs without mirroring uniform patches/scars, especially for same-gaze pairs like Mercer <-> Jules or Mercer <-> Talia).

### `B-008` · Local Voice Audition CLI (`npm run voice:render`) & 2-Pass Tier 1-2 Audition Pack
- **Status**: Parked (Queued behind Season 1 Opening Theme `theme_sg2_opening`)
- **Target Slot**: Pre-Production Voice Casting & Episode 0 Studio QA
- **Context & Design**:
  - Build a local `VOICE-DIRECTOR` audition CLI (`npm run voice:render`) mirroring `art:render` and `music:render` with `--dry-run` default, explicit `--live` user confirmation gate, and gitignored `.sg2-vault/drafts/` staging.
  - Enforce `VOICE-DIRECTOR.md` Section 4 guardrails: verify Dry Studio Master purity (zero baked cavern reverb, radio static, or **Score Cue** music), run `$0` `inspect-audio` QA (sample rate, loudness, clipping, Arma `.ogg` readiness), and lock 1-2 signature audition lines per Tier 1/2 voice before batch-voicing full Episodes.
