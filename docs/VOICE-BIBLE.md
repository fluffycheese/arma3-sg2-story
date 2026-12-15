# SG-2 Voice Bible & Casting Specification (`VOICE-BIBLE.md`)

Authoritative specification for **Culture Voice Guides**, 3-tier voice casting, actor-agnostic acoustic prompts, phonetic pronunciation, and `audioEffect` standards owned by Stage 2b (`VOICE-DIRECTOR`).

---

## 1. Casting Rules & Zero-Likeness Policy

1. **Three Casting Tiers:**
   - **Tier 1 (`regular`):** Permanent SG-2 and core SGC Hub cast. Locked permanently across all Episodes; never modify their base `actorPrompt` or acoustic descriptors in Episode files, and never assign duplicate optional `openaiVoice` hints across Tier 1 regulars.
   - **Tier 2 (`recurring_guest`):** Named antagonists, returning allies, and recurring SGC cameos. Locked in Section 4 below, inheriting from a **Culture Voice Guide**.
   - **Tier 3 (`one_off_guest`):** Episode-only NPCs (guards, elders, miners). Inherit dialect/cadence from a registered **Culture Voice Guide** plus 3 lightweight overrides (`ageRange`, `gender`, vocal texture). Promote to Tier 2 if they return in a later Episode.
2. **Actor-Agnostic Acoustic Deconstruction & 5-Axis Rubric:**
   - All `actorPrompt`, `persona`, `defaultTone`, and `toneInstruction` strings MUST describe pure acoustic traits (`ageRange`, `gender`, `timbre`, `accent`, `cadence`, `deliveryTraits`) and follow the 5-Axis Structured Rubric (`Affect: ... Accent: ... Cadence: ... Diction: ... Studio: Dry close-mic recording with no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.`).
   - **NEVER** reference real-world actor names, insert combat-strain leaks (`"even under gunfire"`), or use impersonation phrasing (`"sounds like"`, `"impersonate"`, `"in the style of"`, `"voice of"`).
3. **Scene Audio Effects (`audioEffect`):**
   - `none`: Clear in-person **Portrait Dialogue** (default).
   - `goauld_symbiote`: Dual-tone resonant Goa'uld voice modulation.
   - `radio_comms`: Tactical field/Gate-guard radio bandpass and subtle squelch.
   - `sgc_intercom`: Cheyenne Mountain PA / Briefing intercom resonance.

### 1.4 4-Part RPG Dialogue Pacing System

To eliminate sluggish AI cadence and oversized text-box audio, all Voice Design prompts, **Episode** dialogue lines, and audio QA passes enforce a four-part pacing architecture:

1. **Base Voice Design Tempo (`~195-210 WPM`):** Every **Voice Profile** `actorPrompt` and ElevenLabs `voice_description` must establish an alert, quick-witted everyday conversational tempo (`~195-210 WPM`) with crisp natural flow and pristine high-fidelity studio condenser mic clarity. **NEVER** bake `"tired"`, `"unhurried"`, `"sluggish"`, `"rough"`, `"smoky"`, `"raspy"`, `"mutter"`, or `"1990s"` lo-fi channel-grain triggers into a base voice.
2. **RPG Bubble Word & Duration Budgets:** Author **Portrait Dialogue** and **Field Banter** lines within tight playable bubble budgets:
   - `standard_banter`: `15-24 words` (`4.5-6.5s` target duration)
   - `high_octane`: `6-14 word` bursts (`2.5-4.5s` target duration)
   - `reflective`: `15-22 words` with at most `1` earned pause
3. **Scene-Context Pacing Modes (`DialogueLineSpec.pacingMode`):** Optional line-level `pacingMode` drives spoken-only performance tags during ElevenLabs synthesis (`applyElevenLabsPacingTag` in `src/assets/render-voice.ts`) without mutating `DialogueLineSpec.text` or altering `computeTtsCacheKey`:
   - `high_octane`: Prefixes spoken input with `[tense] [rushed]` (with `stability: 0` Creative mode)
   - `standard_banter`: Default crisp baseline (no bracketed prefix tag)
   - `reflective`: Prefixes spoken input with `[quietly]` and at most `1` `[short pause]`
   - **Opt-In Profile Studio Pacing Presets (`--profile-pacing`):** Profiles that benefit from extra briskness opt into `DEFAULT_PROFILE_PACING_OVERRIDES` in `src/assets/render-voice.ts` via `--profile-pacing` (explicit `--voice-tag`, `--stability`, `--max-pause-sec`, and `--tempo` flags always override): `vp_hammond` (`standard_banter`: `[brisk, matter-of-fact]`, `--max-pause-sec 0.22`, `--tempo 1.22`; `reflective`: `--max-pause-sec 0.30`, `--tempo 1.12`).
4. **Automated `voice:inspect` WPM QA:** Run `npm run voice:inspect` (`scripts/inspect-audio.mjs --mode voice`) on every audition preview and synthesized line to enforce a `>= 155 WPM` target for non-`reflective` lines (`standard_banter` and `high_octane`) and a `<= 8.5s` RPG dialogue bubble ceiling.

### 1.5 Audition Sourcing, Prompt Anti-Patterns & Studio Synthesis Rules

1. **Voice Design vs. Shared Voice Library & `10/10` Voice Lab Cap:**
   - Source cast voices using `elevenlabs-design` (`eleven_ttv_v3`) alongside the ElevenLabs Shared Voice Library (`--add-shared-voice <id> --voice-name "SG2 ..."`). Prefer Shared Voices for authentic, thick non-native second-language accents (such as `vp_kasuf`) when synthetic Voice Design prompts drift toward British RP.
   - Both `--save-voice` and `--add-shared-voice` consume `1` of the `10` non-premade Voice Lab slots (`7` Tier 1 + `3` `ep01` Tier 2 = `10/10` active). Inspect `GET /v1/voices` and obtain explicit user approval before deleting or rotating an inactive guest slot via `--delete-voice` (never delete locked Tier 1 regulars).
2. **5 Proven Audition Prompt Anti-Patterns:**
   - **(a) Action-Game Machismo (`vp_hammond`):** Avoid `"commanding"`, `"authoritative"`, `"general"`, `"gravel"`, or `"booming"` on senior leaders; prompt soft-spoken civilian-sounding desk warmth (`zero machismo, zero bravado, zero theatrical booming`).
   - **(b) Second-Language British RP Drift (`vp_kasuf`):** Strip `"fluent"`, `"nimble"`, `"articulate"`, `"eloquent"`, or `"scholarly"` on non-native English speakers; specify `"recently learned English as a second language"`, thick regional consonant weight (rolled/tapped R sounds, heavy throat/dental stops), word-by-word conviction, and `"explicitly zero British accent, zero British RP, zero standard American accent"`, or import a Shared Voice.
   - **(c) Stiff Museum Narrator (`vp_sterling`):** Avoid `"cultured"`, `"academic"`, or `"British-New England"` elocution triggers; prompt fast coffee-fueled spontaneity (`~200-215 WPM`) and casual contractions.
   - **(d) Goa'uld Boss-Yell & Baked Dual-Voice (`vp_khnum`):** Avoid `"thunderous"`, `"roar"`, or `"dual-tone"`; prompt strictly single-voice dry executive precision (`zero cartoonish screaming, zero raspy snarling, zero baked dual-voice flange/chorus/pitch-shift`; `audioEffect: 'goauld_symbiote'` applies strictly downstream at runtime).
   - **(e) Flat `high_octane` Urgency:** Prose `toneInstruction` alone stays calm at `stability: 0.5`; urgent lines require `pacingMode: 'high_octane'` (`stability: 0` + `[tense] [rushed]`) or `--stability 0 --voice-tag "[tense] [rushed]"`.
3. **`eleven_v3` `pcm_24000` Studio Masters & FFmpeg Pacing:**
   - Synthesize studio masters on `eleven_v3` (`pcm_24000`, 24 kHz 16-bit mono WAV; discrete stability `0 | 0.5 | 1` only; `--speed` is rejected on `eleven_v3`; square-bracket performance tags are suppressed on non-`eleven_v3` models).
   - When voice timbre fits on `eleven_v3` but raw delivery drags or inserts pauses, preserve the voice and tighten delivery via `--voice-tag "[brisk, matter-of-fact]"` plus pitch-preserving FFmpeg `--max-pause-sec <0.18..0.30> --tempo <1.10..1.25>` (or `--profile-pacing`).
   - Batch Episode synthesis (`renderEpisodeManifestVoices` via `--episode`) strips `audioEffect` to keep R2 `voice/<epId>/<lineId>.wav` masters 100% dry, and every render must pass `$0` `npm run voice:inspect` AND direct `.wav` listening verification before locking.

---

## 2. Culture Voice Guides (Reusable Dialect & Cadence Rules)

| Culture ID | Origin / Scope | Dialect Root & Accent | Cadence, Formality & Speech Rules |
|---|---|---|---|
| `culture_sgc_usaf` | Earth (USAF / Navy / SGC Command) | 1990s regional American (Mid-Atlantic, Western, Southern/Texas command, or weathered coastal NCO) | Crisp operational brevity, military acronyms (`ROE`, `GDO`, `DHD`, `CSAR`), understated dry humor under stress. |
| `culture_sgc_civilian_academic` | Earth (Civilian Scholars, Medical & Lab R&D) | Educated North American or cultured British/New England academic diction | Precise technical vocabulary, fuller grammatical sentences, exasperated or clinical clarity amid military slang. |
| `culture_abydonian` | Abydos (Canon Culture) | Warm Ancient Egyptian / North African rhythmic English phrasing | Learned English from archaeology texts: formal, uncontracted syntax, crisp pronunciation of learned nouns, literal parsing of Earth idioms. |
| `culture_jaffa` | Chulak & Goa'uld Vassal Worlds (Canon Culture) | Deep, resonant, slightly clipped pan-Mediterranean / Near-Eastern warrior cadence | Measured formality, zero Earth contractions, crisp consonant stops, martial honorifics (`Shol'va`, `Kree`, `Tek'ma'te`). |
| `culture_goauld` | System Lords & Underlords (Canon Culture) | Imperious, theatrical, archaic aristocratic cadence | Slow deliberate arrogance, royal plural/imperial phrasing, always paired with `audioEffect: 'goauld_symbiote'`. |

---

## 3. Tier 1 Series Regulars (Locked Cast)

Organized across three acoustic contrast groups (**Group 1 Baritones**: `vp_mercer`, `vp_boone`, `vp_hammond`; **Group 2 Tenors**: `vp_sterling`, `vp_hale`; **Group 3 Altos**: `vp_talia`, `vp_fraiser`) with non-colliding `openaiVoice` and `elevenlabsVoiceId` adapter hints and strict 5-axis Dry Studio Master `actorPrompt` specs.

| `VoiceProfile` | Character | Culture ID | Acoustic Spec (`ageRange`, `gender`, `timbre`, `accent`, `cadence`) | Likeness-Safe 5-Axis `actorPrompt` | `openaiVoice` | `elevenlabsVoiceId` |
|---|---|---|---|---|---|---|
| `vp_mercer` | Major Callum "Cal" Mercer | `culture_sgc_usaf` | `38-44`, `male`, `measured dry baritone`, `Mid-Atlantic / Western American`, `alert dry deadpan` | Affect: Late-30s American special-operations commander with a clear, dry mid-baritone, quick-witted understated wry humor, and zero narrator polish. Accent: Everyday Mid-Atlantic to Western American English with natural relaxed vowels. Cadence: Alert, brisk everyday conversational tempo (~195-210 WPM) with crisp natural flow, zero sluggishness, and a natural pitch drop at sentence ends. Diction: Casual contractions like don't, let's, and I'd with natural conversational phrasing and zero announcer stiffness. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer. | `cedar` | `nNStecqvSG4ppEeXtuVl` |
| `vp_sterling` | Dr. Julian "Jules" Sterling | `culture_sgc_civilian_academic` | `35-42`, `male`, `warm boyish light tenor`, `Northeast American academic`, `fast eager conversational bounce` | Affect: Excited, coffee-fueled 36-year-old field archaeologist and ancient-languages geek talking fast to a friend in a cluttered basement lab with warm boyish light-tenor energy, genuine human enthusiasm, and zero museum-narrator stiffness or pompous stage formality. Accent: Everyday educated Northeast American English with natural relaxed vowels and zero stuffy aristocratic affectation. Cadence: Fast, lively, spontaneous conversational tempo (~200-215 WPM) that tumbles eagerly into discoveries with natural quick breaths. Diction: Casual everyday contractions like don't, I've, that's, and isn't with warm human spontaneity and zero elocution-coach over-enunciation. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer. | `fable` | `RBMgyiY9qGVegc31DuA0` |
| `vp_talia` | Talia of Abydos | `culture_abydonian` | `21-26`, `female`, `warm clear alto`, `North African / Egyptian rhythmic English`, `brisk, lively, rhythmic` | Affect: Energetic 23-year-old Abydonian field guide and translator with a clear, warm young alto, quick-thinking focus, and earnest human warmth, zero dreamy slow-read narration or theatrical queen polish. Accent: Subtle, natural Egyptian and Eastern Mediterranean rhythmic English inflection with clean open vowels, completely free of caricature. Cadence: Brisk, lively, agile everyday conversational tempo (~195-210 WPM) with quick nimble phrasing and bright responsiveness, never slow, sleepy, or drawn-out. Diction: Articulate uncontracted English syntax spoken swiftly and naturally with clean crisp consonants. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer. | `coral` | `m60eNsrQ2ICn2EnDAkhq` |
| `vp_hale` | Captain Simon Hale | `culture_sgc_usaf` | `27-32`, `male`, `crisp rapid tenor`, `flat analytical American`, `clipped, hyper-precise` | Affect: Late-20s applied physicist and electronics lab engineer with a bright, crisp tenor, dry literal detachment, and mild impatience toward sloppy measurements. Accent: Clean, flat everyday mid-continent American English with zero regional drawl and zero military bravado. Cadence: Fast, alert lab-bench tempo (~200-215 WPM) with quick matter-of-fact delivery and clipped transitions. Diction: Precise rapid numbers, crisp word endings, casual contractions, and blunt literal phrasing like a sleep-deprived grad-lab perfectionist. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer. | `echo` | `3v71teRjgz8cDEajHEs7` |
| `vp_boone` | Master Chief Marcus "Mac" Boone | `culture_sgc_usaf` | `46-52`, `male`, `solid low-mid baritone with subtle lived-in texture`, `weathered American NCO`, `alert economical tactical cadence` | Affect: Late-40s career Navy special-warfare senior NCO with a solid, grounded low-mid baritone, subtle lived-in texture (never exaggerated gravel or throat rasp), watchful protective edge, and dry gallows humor. Accent: Weathered coastal working-class American English. Cadence: Alert, brisk, no-nonsense tactical tempo (~195-210 WPM) with steady composure and zero movie-trailer booming. Diction: Clipped economical NCO phrasing, blunt brevity, and clean natural articulation without shouting. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer. | `onyx` | `BHRX6SmS1WQBX9ZBq2Gp` |
| `vp_hammond` | Maj. Gen. George S. Hammond | `culture_sgc_usaf` | `58-64`, `male`, `gentle soft-spoken older baritone`, `refined East Texas American`, `calm unpretentious desk warmth` | Affect: Kind, soft-spoken 60-year-old civilian-sounding grandfatherly administrator talking quietly across a wooden office desk with understated human warmth, calm fatherly care, and zero machismo, zero bravado, and zero theatrical booming. Accent: Gentle, polite everyday East Texas vowel warmth with natural conversational ease, never a heavy drawl or gruff military bark. Cadence: Alert, natural everyday office conversation (~195-210 WPM) with relaxed breathing and unforced sincerity. Diction: Plainspoken conversational English, natural contractions, soft clean consonants, and zero gravelly rasp or announcer projection. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer. | `ash` | `quJbpUH5igRtUztttjLt` |
| `vp_fraiser` | Dr. Janet Fraiser | `culture_sgc_civilian_academic` | `32-38`, `female`, `clear grounded alto`, `neutral North American`, `direct, warm clinical poise` | Affect: Mid-30s chief physician and emergency trauma doctor with a warm, grounded clear alto, real bedside empathy, and brisk no-nonsense protective authority, zero broadcast narrator stiffness. Accent: Everyday educated North American English with natural relaxed vowels. Cadence: Alert, brisk clinic conversational pace (~195-210 WPM) with direct unhedged turns and crisp natural rhythm. Diction: Plainspoken medical candor, natural everyday contractions, and warm human brevity without gravelly edge or theatrical drama. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer. | `nova` | `jlqgXVX8dzOYS1eqG0KG` |

### 3.1 Tier 1 Golden Audition Reference Vault Index

Canonical Cloudflare R2 **Media Asset Vault** (`sg2-media-vault`) reference masters for each locked Tier 1 regular (`docs/voice/tier1-auditions.json`, `B-008`):

| `VoiceProfile` | Character | Register Group | Primary Candidate (`openaiVoice`) | Target R2 Key | Status | `sha256` |
|---|---|---|---|---|---|---|
| `vp_mercer` | Major Callum "Cal" Mercer | Group 1 Baritones | `cedar` | `voice/auditions/vp_mercer_ref.wav` | Locked (`nNStecqvSG4ppEeXtuVl`) | `b5817b2e312f185835a7b8c051ae9f98baab363e13a0438d5ba8a0b2db1b3ea8` |
| `vp_boone` | Master Chief Marcus "Mac" Boone | Group 1 Baritones | `onyx` | `voice/auditions/vp_boone_ref.wav` | Locked (`BHRX6SmS1WQBX9ZBq2Gp`) | `998af88acd89a5b8491189099b35b137e7e4ec7284763c6e1272590601e063cb` |
| `vp_hammond` | Maj. Gen. George S. Hammond | Group 1 Baritones | `ash` | `voice/auditions/vp_hammond_ref.wav` | Locked (`quJbpUH5igRtUztttjLt`) | `acfeb863b16e69b52025c04913eda6b8e3387e8551bedda7704ad7da348f1ee6` |
| `vp_sterling` | Dr. Julian "Jules" Sterling | Group 2 Tenors | `fable` | `voice/auditions/vp_sterling_ref.wav` | Locked (`RBMgyiY9qGVegc31DuA0`) | `50fa84928708878ab4e3cb42406a1f37333849e0e964c8c96ea9aaf3bd9d9d06` |
| `vp_hale` | Captain Simon Hale | Group 2 Tenors | `echo` | `voice/auditions/vp_hale_ref.wav` | Locked (`3v71teRjgz8cDEajHEs7`) | `3833b645fbc9c61afb75c69cd17189f8852ae6fa3c76e3aa4c3b1c5763b26573` |
| `vp_talia` | Talia of Abydos | Group 3 Altos | `coral` | `voice/auditions/vp_talia_ref.wav` | Locked (`m60eNsrQ2ICn2EnDAkhq`) | `3dafdad5e44509aeb29e1980715a567cfa6290a8d59eea96c19059c2c104d629` |
| `vp_fraiser` | Dr. Janet Fraiser | Group 3 Altos | `nova` | `voice/auditions/vp_fraiser_ref.wav` | Locked (`jlqgXVX8dzOYS1eqG0KG`) | `776fd25a4b004145faee5f38763ba25b8bbf91bd5cb27924c570dab7db400ced` |

---

## 4. Tier 2 Recurring Guests (Registered Roster)

*(Locked by `VOICE-DIRECTOR` after Stage 0 acoustic recon and 2-pass Voice Lab verification prior to each **Episode**'s Stage 2b pass.)*

| `VoiceProfile` | Character | Culture ID | Target Debut | Status |
|---|---|---|---|---|
| `vp_kasuf` | Elder Kasuf | `culture_abydonian` | `ep01` | Locked (`KmfXvKGCgN7Lk3Xy5xZt`, Shared Voice Library, Slot 9/10); R2 ref `voice/auditions/vp_kasuf_ref.wav` (`f7731b21a1fb3e80dceda554c3f5b7bbc940094ef797223851fa49dc7495450a`) |
| `vp_baken` | First Prime Bak'en | `culture_jaffa` | `ep01` | Locked (`YVZEUdYBt7m9hsnGPzRv`, Slot 8/10); R2 ref `voice/auditions/vp_baken_ref.wav` (`627faf31f9152bf5bda0985bbdab4fa90e0ea86d18ee312d718ac167f747ad96`) |
| `vp_khnum` | Lord Khnum | `culture_goauld` | `ep01` / `ep08` | Locked (`sa16WMvoAogt3p3PSmNn`, Slot 10/10); R2 ref `voice/auditions/vp_khnum_ref.wav` (`f6dd6d1d6b737e410bd97a838cb4d381d74996c798d1d3985101a0167fed174b`) |
| `vp_hathor` | Hathor | `culture_goauld` | `ep07` | Pending Ep 7 Stage 0 acoustic recon |
| `vp_rebel_warlord` | Rebel Jaffa Warlord | `culture_jaffa` | `ep09` | Pending Ep 9 Stage 2b lock |

#### Tier 2 Golden Audition Reference Vault Index

Canonical Cloudflare R2 **Media Asset Vault** (`sg2-media-vault`) reference masters for each locked Tier 2 recurring guest (`docs/voice/tier2-auditions.json`):

| `VoiceProfile` | Character | Culture ID | Primary Candidate (`openaiVoice`) | Target R2 Key | Status (`elevenlabsVoiceId`) | `sha256` |
|---|---|---|---|---|---|---|
| `vp_baken` | First Prime Bak'en | `culture_jaffa` | `ballad` | `voice/auditions/vp_baken_ref.wav` | Locked (`YVZEUdYBt7m9hsnGPzRv`, Slot 8/10) | `627faf31f9152bf5bda0985bbdab4fa90e0ea86d18ee312d718ac167f747ad96` |
| `vp_kasuf` | Elder Kasuf | `culture_abydonian` | `sage` | `voice/auditions/vp_kasuf_ref.wav` | Locked (`KmfXvKGCgN7Lk3Xy5xZt`, Shared Voice Library, Slot 9/10) | `f7731b21a1fb3e80dceda554c3f5b7bbc940094ef797223851fa49dc7495450a` |
| `vp_khnum` | Lord Khnum | `culture_goauld` | `verse` | `voice/auditions/vp_khnum_ref.wav` | Locked (`sa16WMvoAogt3p3PSmNn`, Slot 10/10) | `f6dd6d1d6b737e410bd97a838cb4d381d74996c798d1d3985101a0167fed174b` |

### 4.1 Locked Tier 2 Voice Profiles

#### First Prime Bak'en (`vp_baken`)

- **`castingTier`:** `recurring_guest`
- **`cultureVoiceId`:** `culture_jaffa`
- **`role`:** First Prime of House Khnum (Crimson `Ram-Guard`)
- **Acoustic Spec:**
  - **`ageRange`:** `44-50`
  - **`gender`:** `male`
  - **`timbre`:** `smooth cold iron bass-baritone` (deep resonant chest weight without gravelly American NCO rasp)
  - **`accent`:** `clipped pan-Mediterranean / Near-Eastern warrior cadence`
  - **`cadence`:** `crisp, deliberate conversational pace (~185-200 WPM) with austere surgical economy and zero sluggishness; zero Earth contractions, zero theatrical boasting; icy literal composure that fractures into quiet lethal fury only when Shak'l, Chulak, or his stolen honor is touched`
  - **`deliveryTraits`:**
    - `crisp, deliberate conversational pace (~185-200 WPM) with surgical economy and zero sluggishness or theatrical boasting`
    - `zero Earth contractions and crisp glottal/consonant stops`
    - `icy literal composure toward sarcasm, paired with peer-soldier restraint toward veteran NCOs`
    - `quiet, razor-edged lethal fury reserved strictly for Shak'l, Chulak, or stolen honor`
- **Dry Studio Master `actorPrompt`:**
  > `Affect: Middle-aged Jaffa commander aged 44-50 with a smooth, cold-iron bass-baritone carrying deep resonant chest weight and clean vocal-fold closure without American NCO rasp, holding icy tactical composure and zero theatrical boasting. Accent: Clipped pan-Mediterranean and Near-Eastern warrior cadence with grounded open vowels and crisp consonant stops. Cadence: Crisp, deliberate conversational pace (~185-200 WPM) with surgical economy and zero sluggishness. Diction: Formal uncontracted English syntax, zero Earth contractions, and razor-clean consonant endings. Studio: Dry close-mic recording on a pristine high-fidelity studio condenser microphone with crystal-clear full-range clarity, zero hiss, no room echo, radio static, or background music; speak naturally like a real disciplined soldier in the room, never like a polished voice-over announcer.`
- **`persona`:** `Smooth cold-iron bass-baritone Jaffa tactician; crisp deliberate conversational pace (~185-200 WPM) with surgical economy and zero sluggishness, zero contractions or boasting, icy composure broken only over Shak'l, Chulak, or stolen honor.`
- **`defaultTone`:** `Crisp, austere cold-iron composure delivered as dry close-miked studio speech.`
- **`audioEffect` Usage Rule:**
  - `'none'` in face-to-face **Portrait Dialogue** (`ep01`, `ep06`, `ep10`) so downstream Arma 3 3D spatial audio renders cleanly from the dry studio master.
  - `'radio_comms'` on intercepted tactical and overwatch transmissions (`ep05`, `ep08`) where downstream DSP applies field radio bandpass and squelch.
- **Optional `openaiVoice` Adapter Hint:** `ballad` (non-colliding optional adapter hint; distinct from all Tier 1 regular hints `cedar`, `fable`, `coral`, `echo`, `onyx`, `ash`, `nova`).
- **Locked ElevenLabs `elevenlabsVoiceId`:** `YVZEUdYBt7m9hsnGPzRv` (`SG2 First Prime Baken`, saved from `baken_v1_p1` preview `YVZEUdYBt7m9hsnGPzRv` -> `YVZEUdYBt7m9hsnGPzRv`, Voice Lab Slot 8/10).
- **R2 Vault Golden Reference:** `voice/auditions/vp_baken_ref.wav` (`sha256`: `627faf31f9152bf5bda0985bbdab4fa90e0ea86d18ee312d718ac167f747ad96`).

#### Elder Kasuf (`vp_kasuf`)

- **`castingTier`:** `recurring_guest`
- **`cultureVoiceId`:** `culture_abydonian`
- **`role`:** Elder Leader of Nagada (Abydos) - Nagada's elder patriarch, father of Sha're and Skaara, and adoptive family guardian to orphaned Talia (not Talia's biological father)
- **Acoustic Spec:**
  - **`ageRange`:** `58-64`
  - **`gender`:** `male`
  - **`timbre`:** `warm weathered baritone`
  - **`accent`:** `thick, unmistakable non-native Egyptian Arabic second-language English (rolled/tapped R sounds, heavy throat and dental consonants, non-native vowel coloring; zero British/RP or American accent)`
  - **`cadence`:** `steady earnest momentum (~160-185 WPM) with word-by-word conviction, avoiding trailing-off`
  - **`deliveryTraits`:**
    - `warm, protective hospitality as Nagada's elder patriarch and adoptive family guardian to Talia`
    - `steady earnest momentum (~160-185 WPM) with word-by-word conviction, avoiding trailing-off or theatrical weeping`
    - `simple direct uncontracted second-language English spoken with heavy Arabic consonant weight`
    - `quiet steel beneath gentle bearing when pleading for captured scholars and kin`
- **Dry Studio Master `actorPrompt`:**
  > `Affect: 58-64 year old native Egyptian and Middle Eastern desert village patriarch who recently learned English as a second language, carrying a warm weathered baritone, earnest word-by-word conviction, and protective gravity. Accent: Thick, unmistakable non-native Egyptian Arabic accent with rolled and tapped R sounds, heavy throat and dental consonants, and non-native vowel coloring; explicitly zero British accent, zero British RP, zero standard American accent, and zero polished Western theater elocution. Cadence: Steady earnest momentum (~160-185 WPM), moving forward cleanly without dragging or trailing off. Diction: Direct uncontracted second-language English spoken earnestly word by word with solid Arabic consonant weight. Studio: Dry close-mic recording on a pristine studio condenser microphone with full-range clarity, zero hiss, no room echo, radio static, or background music; speak naturally like a real elder in the room, never like a polished voice-over announcer.`
- **`persona`:** `Warm weathered baritone; Nagada's 58-64 year old desert village patriarch (father of Sha're and Skaara, adoptive family guardian to Talia) speaking direct second-language English (~160-185 WPM) with a thick non-native Egyptian Arabic accent, rolled/tapped R sounds, heavy throat and dental consonants, and earnest word-by-word conviction.`
- **`defaultTone`:** `Earnest word-by-word urgency in a thick non-native Egyptian Arabic accent delivered as dry close-miked studio speech.`
- **`audioEffect` Usage Rule:**
  - `'none'` across face-to-face **Portrait Dialogue** in Nagada (`ep01`) and return Abydos dispatches so downstream Arma 3 3D spatial audio renders cleanly from the dry studio master.
- **Optional `openaiVoice` Adapter Hint:** `sage` (non-colliding optional adapter hint; distinct from all Tier 1 regular hints and `vp_baken`'s `ballad`).
- **Locked ElevenLabs `elevenlabsVoiceId`:** `KmfXvKGCgN7Lk3Xy5xZt` (`SG2 Elder Kasuf`, imported from ElevenLabs Shared Voice Library `public_owner_id: fad0c8e7d8a0a0bd5c38dfaa532887fadd0b45819f69bcc63cc4b37bb67ea750`, Voice Lab Slot 9/10; custom `kasuf_v3_p2` `UcveyqHgwFWc3CPq9h6l` deleted).
- **R2 Vault Golden Reference:** `voice/auditions/vp_kasuf_ref.wav` (`sha256`: `f7731b21a1fb3e80dceda554c3f5b7bbc940094ef797223851fa49dc7495450a`).
- **Studio Pacing Guidance (`eleven_v3`):** `KmfXvKGCgN7Lk3Xy5xZt` speaks naturally on `eleven_v3` (`10.56s` / `147.7 WPM` on 26 words) with no `--profile-pacing` tempo override required.

#### Lord Khnum (`vp_khnum`)

- **`castingTier`:** `recurring_guest`
- **`cultureVoiceId`:** `culture_goauld`
- **`role`:** Goa'uld System Lord & Master Shipwright (House Khnum)
- **Acoustic Spec:**
  - **`ageRange`:** `35-44` (prime male host carrying ancient symbiote)
  - **`gender`:** `male`
  - **`timbre`:** `commanding velvet-obsidian dark baritone`
  - **`accent`:** `refined archaic-formal transatlantic scholarly cadence`
  - **`cadence`:** `crisp razor-sharp imperial precision (~180-195 WPM)`
  - **`deliveryTraits`:**
    - `cold technician-tyrant calculation treating legions and ships as orbital logistics`
    - `crisp razor-sharp imperial precision (~180-195 WPM) with zero cartoonish screaming, zero raspy snarling, and zero video-game boss yell`
    - `formal uncontracted archaic syntax and immaculate surgical consonants`
    - `100% dry single-voice studio master (zero baked dual-voice flange, chorus, pitch-shift, or cavern reverb); audioEffect: 'goauld_symbiote' is applied strictly downstream at runtime`
- **Dry Studio Master `actorPrompt`:**
  > `Affect: Prime male host aged 35-44 with a commanding velvet-obsidian dark baritone, impatient cold-blooded intellect, and crisp executive authority, zero cartoonish screaming, zero raspy snarling, and zero video-game boss yell. Accent: Refined transatlantic scholarly inflection with clean crisp vowels and dry understated superiority. Cadence: Brisk, razor-sharp rapid-fire command tempo (~195-210 WPM) with tight uninterrupted clause flow, impatient urgency, and zero theatrical pauses. Diction: Concise uncontracted syntax delivered swiftly and incisively with sharp consonants, like an impatient master shipwright issuing brisk tactical orders. Studio: Single-voice natural studio condenser clarity on a dry close-mic recording with zero hiss, no room echo, zero baked dual-voice flange, zero chorus, zero pitch-shift, zero cavern reverb, no radio static, and no background music; speak briskly like one real person in the room, never like a theatrical narrator.`
- **`persona`:** `Commanding velvet-obsidian dark baritone Goa'uld shipwright; refined archaic-formal transatlantic scholarly cadence, crisp imperial precision (~180-195 WPM), strictly single-voice dry studio master for runtime goauld_symbiote DSP.`
- **`defaultTone`:** `Cold, razor-sharp patrician precision delivered as strictly single-voice dry close-miked studio speech.`
- **`audioEffect` Usage Rule:**
  - `'goauld_symbiote'` applied strictly downstream at runtime for all Lord Khnum **Portrait Dialogue** and intercepted dockyard/relay transmissions (`ep01`, `ep08`, `ep10`) so dual-voice Goa'uld resonance never double-modulates the dry single-voice master.
- **Optional `openaiVoice` Adapter Hint:** `verse` (non-colliding optional adapter hint; distinct from all Tier 1 regular hints and `vp_baken`'s `ballad` / `vp_kasuf`'s `sage`).
- **Locked ElevenLabs `elevenlabsVoiceId`:** `sa16WMvoAogt3p3PSmNn` (`SG2 Lord Khnum`, saved from `khnum_v2_p2` preview `sa16WMvoAogt3p3PSmNn` -> `sa16WMvoAogt3p3PSmNn`, Voice Lab Slot 10/10).
- **R2 Vault Golden Reference:** `voice/auditions/vp_khnum_ref.wav` (`sha256`: `f6dd6d1d6b737e410bd97a838cb4d381d74996c798d1d3985101a0167fed174b`).
- **Studio Pacing Guidance (`eleven_v3`):** Raw `eleven_v3` output (`11.12s` / `124.1 WPM`) inserts dramatic clause gaps; render `standard_banter` lines with `--max-pause-sec 0.24 --tempo 1.12` (verified `8.45s` / `163.2 WPM` with 0 QA warnings, preserving dry single-voice dark baritone and crisp `hah-TAHK`).

---

## 5. Phonetic Pronunciation Glossary (Two Speaker-Aware Pronunciation Registers)

All TTS requests built by `src/assets/render-voice.ts` resolve Stargate vocabulary and SGC acronyms through **Two Speaker-Aware Pronunciation Registers** (`PHONETIC_GLOSSARY`) without mutating `DialogueLineSpec.text` or `ttsCacheKey`:

- **`scholarly_or_native` (`Scholarly / Native Register`):** Applied to `vp_sterling`, `vp_talia`, `vp_hale`, `culture_abydonian`, `culture_jaffa`, and `culture_goauld`.
- **`colloquial_earth_military` (`Colloquial Earth Military Register`):** Applied to `vp_mercer`, `vp_boone`, `vp_hammond`, `vp_fraiser`, `culture_sgc_usaf`, and default `culture_sgc_civilian_academic` speakers (`vp_sterling` overrides to `scholarly_or_native`).

| Term | `Scholarly / Native Register` (`scholarly_or_native`) | `Colloquial Earth Military Register` (`colloquial_earth_military`) | Category |
|---|---|---|---|
| `Chappa'ai` | `chah-pah-EYE` | `chah-pah-EYE (Earth usually says Stargate)` | Stargate Term |
| `Goa'uld` | `go ah OOLD` | `GOO-ald` | Stargate Term |
| `Naquadah` | `nah-KWAH-dah` | `nuh-KWAH-duh` | Stargate Term |
| `Jaffa` | `JAH-fah` | `JAH-fuh` | Stargate Term |
| `Kree` | `KREE` | `kree` | Stargate Term |
| `Shol'va` | `SHOHL-vah` | `SHOHL-vuh` | Stargate Term |
| `Khnum` | `kuh-NOOM` | `NOOM` | Stargate Term |
| `Sha're` | `shah-RAY` | `shuh-RAY` | Stargate Term |
| `Bak'en` | `bahk-EN` | `BAH-ken` | Stargate Term |
| `Pel'kesh` | `pel-KESH` | `PEL-kesh` | Stargate Term |
| `Ha'tak` | `hah-TAHK` | `HAH-tak` | Stargate Term |
| `Abydos` | `ah-BYE-doss` | `ah-BYE-doss` | Stargate Term |
| `Nagada` | `nah-GAH-dah` | `nuh-GAH-duh` | Stargate Term |
| `Skaara` | `SKAH-rah` | `SKAR-uh` | Stargate Term |
| `Ma'tok` | `mah-TOHK` | `MAH-tok` | Stargate Term |
| `DHD` | `D H D` | `D H D` | SGC Acronym |
| `GDO` | `G D O` | `G D O` | SGC Acronym |
| `MALP` | `malp` | `malp` | SGC Acronym |
| `CSAR` | `see-sar` | `see-sar` | SGC Acronym |
| `ROE` | `R O E` | `R O E` | SGC Acronym |

*Supplemental Season 1 proper noun and military callout note:* The 20 core entries in `PHONETIC_GLOSSARY` (`src/assets/render-voice.ts`) match the verified instruction-hint spellings in the table above 1:1 (`go ah OOLD`, `ah-BYE-doss`, `D H D`, `G D O`, `R O E`, etc.), while `SPOKEN_INPUT_GLOSSARY` and the 53-rule ElevenLabs pronunciation dictionaries carry lowercase runtime forms (`ah-buy-doss` / `ah-buy-doss's`, `go ah oold`, `D H D`, `G D O`, `R O E`, `Abydonian` / `Abydonian's` / `Abydonians` as `ab-ih-doh-nee-uhn` / `ab-ih-doh-nee-uhn's` / `ab-ih-doh-nee-uhnz`, `all-SG-leaders` as `all S G leaders`, `Teal'c` as `tee-ulk`, `Ma'tok` as `mah-tok`, `Zat'nik'tel` as `zat-nik-tel`, `Chulak` as `choo-lahk`, `Shak'l` as `shack-ul`, `Kasuf` as `kah-soof`, `Tek'ma'te` as `tek-mah-tay`, `Naquadria` as `nah-kwah-dree-uh`, `DEVGRU` as `dev-groo`, and `0800 hours` as `oh eight hundred hours` alongside `SGC`, `SG-1`, and `SG-2`) governing runtime TTS pronunciation across both registers.

### 5.1 ElevenLabs Alias Authoring Rules (`--sync-dictionaries`)

All custom alias entries in `SPOKEN_INPUT_GLOSSARY` and the ElevenLabs pronunciation dictionaries (`sg2_colloquial_military` and `sg2_scholarly_native`) follow four authoring rules:

1. **Avoid Ambiguous `"uh-"` Prefixes & `"-dohs/-dose"` Endings:** Write `'ah-buy-doss'` (and `'ah-buy-doss's'`) instead of `'uh-'` or `'-dohs'`, and `'ab-ih-doh-nee-uhn(z)'` for `Abydonian(s)`.
2. **Space Adjacent Vowels That Slur:** Separate adjacent vowels across syllable breaks so models do not fuse them (e.g., `Goa'uld` scholarly = `'go ah oold'`).
3. **Space Out Initialisms & Military Compounds:** Break acronyms and hyphenated military callouts with spaces so each letter or token speaks cleanly (`'G D O'`, `'D H D'`, `'R O E'`, `'S G C'`, `'S G one'`, `'S G two'`, `'all S G leaders'`, `'oh eight hundred hours'`).
4. **Anchor Apostrophe Names to Familiar English Syllables:** Map glottal-stop alien names to unambiguous familiar-word syllables (e.g., `Shak'l` = `'shack-ul'`, `Teal'c` = `'tee-ulk'`, `Naquadria` = `'nah-kwah-dree-uh'`). Whenever `SPOKEN_INPUT_GLOSSARY` or dictionary rules change, run `npm run voice:render -- --sync-dictionaries --live` (after `--dry-run`) to execute in-place `set-rules` updates across `sg2_colloquial_military` and `sg2_scholarly_native`.
