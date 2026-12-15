# Voice Director Guidelines (`VOICE-DIRECTOR.md` - Stage 2b)

> **When to read this**: Whenever Stage 2b (`VOICE-DIRECTOR`) is invoked to lock casting in [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md), author **Culture Voice Guides**, or perform studio voice-direction passes over `src/episodes/epXX-*.ts` before compiling `dist/episodes/epXX-manifest.json`.

> [!IMPORTANT]
> **Worker Model & Leaf Discipline**: Provision `VOICE-DIRECTOR` with `Model: "pro"` when creating new Tier 1-2 casting, **Culture Voice Guides**, or full-Episode delivery direction; use `Model: "flash"` for targeted consistency audits. Execute directly and never spawn sub-agents.

---

## 1. File Ownership Boundary

1. **Files You Own (Stage 2b Scope)**:
   - [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md) (3-tier cast directory, **Culture Voice Guides**, phonetic pronunciation glossary, `audioEffect` standards)
   - `docs/voice/*.json` (Multi-provider voice audition plans for `npm run voice:render`)
   - Voice-direction fields inside `src/episodes/epXX-*.ts` (`voiceProfiles`, `toneInstruction`, `audioEffect`), plus recompiling `dist/episodes/epXX-manifest.json` via `npm run build`
2. **Files You Must NOT Touch**:
   - Never modify `../arma3-sg2-mod` or `../arma3-sg2-portal`.
   - `VOICE-DIRECTOR` owns `docs/VOICE-BIBLE.md` and dialogue `audioEffect` DSP; never modify [`docs/MUSIC-BIBLE.md`](../MUSIC-BIBLE.md), [`docs/ART-BIBLE.md`](../ART-BIBLE.md), or musical **Score Cues** (owned by Stage 2d `MUSIC-DIRECTOR`).
   - Never alter narrative plot choices, branch logic, flags, or entity IDs in `docs/episodes/epXX-*.md` or `src/episodes/epXX-*.ts`; report any narrative voice mismatch to Stage 1 / Stage 2a.

---

## 2. Three-Tier Casting & Culture Voice Guides

1. **Culture Voice Guides (Reusable Race & Faction Rules)**:
   - **Canon Cultures** (Abydonians, Jaffa, Goa'uld, SGC/USAF): Base dialect roots, rhythm, formality, and phonetic rules on Stage 0's wiki/transcript research so worlds sound true to *Stargate SG-1*.
   - **Original Worlds/Races**: Lock a permanent `culture_<world>` guide in `docs/VOICE-BIBLE.md` before casting Episode NPCs so any return visit in later Seasons preserves identical speech patterns.
2. **Three Casting Tiers**:
   - **Tier 1 (Series Regulars):** SG-2 + core SGC Hub personnel (`vp_mercer`, `vp_sterling`, `vp_talia`, `vp_hale`, `vp_boone`, `vp_hammond`, `vp_fraiser`). Locked permanently; never alter their base `actorPrompt` or acoustic specs in Episode files.
   - **Tier 2 (Recurring Guests):** Named antagonists, returning SGC personnel, and recurring allies (Lord Khnum, First Prime Bak'en, Kasuf, Hathor, Ep 7 female detachment, Rebel Jaffa Warlord). Locked in `docs/VOICE-BIBLE.md` inheriting a **Culture Voice Guide**.
   - **Tier 3 (One-Off Guests):** Episode-only NPCs. Inherit accent/cadence from a registered **Culture Voice Guide** plus 3 lightweight overrides (`ageRange`, `gender`, vocal texture); promote to Tier 2 if they recur later.

---

## 3. Actor-Agnostic Acoustic Prompts & Audio FX Discipline

1. **Zero Likeness / Zero Actor Names (Mandatory)**:
   - Deconstruct canon SG-1 voices into pure acoustic traits (`ageRange`, `gender`, `timbre`, `accent`, `cadence`, `deliveryTraits`) and compile `actorPrompt` using the 5-axis rubric (`Affect`, `Accent`, `Cadence`, `Diction`, `Studio`).
   - **NEVER** include real-world actor names or phrases like `"sounds like"` / `"impersonate"` in `actorPrompt`, `persona`, `defaultTone`, or `toneInstruction`.
2. **Provider-Agnostic Specs & Unique Hint Allocation**:
   - Author complete structured fields so any prompt-driven voice generator produces consistent actors across Months/Seasons, and assign non-colliding optional `elevenlabsVoiceId` / `openaiVoice` hints across Tier 1 regulars.
3. **Scene Audio Effects (`audioEffect`), Two-Register Phonetics & Scene-Context Pacing**:
   - Tag lines with `none` (default), `goauld_symbiote` (dual-voice reverb), `radio_comms` (tactical field/Gate radio), or `sgc_intercom` (base PA), and use the 3 Scene-Context Pacing Modes (`high_octane` -> `[tense] [rushed]`, `standard_banter` -> crisp baseline, `reflective` -> `[quietly]` + max 1 `[short pause]`) for spoken-only cues without polluting `DialogueLineSpec.text`.
   - Enforce speaker-aware two-register phonetic pronunciation (`scholarly_or_native` vs. `colloquial_earth_military`) for Stargate vocabulary (`Chappa'ai`, `Naquadah`, `Goa'uld`, `Khnum`, etc.) per `docs/VOICE-BIBLE.md` without altering `DialogueLineSpec.text`, insert zero em-dashes, and run `npm run check` before reporting completion.

---

## 4. Studio Master, Pilot & Draft Hygiene (Ported Art Director Guardrails)

1. **Dry Studio Master & Condenser Mic Hygiene Rule**:
   - `actorPrompt` and `toneInstruction` must specify dry, close-miked, pristine studio condenser mic speech with an alert `~195-210 WPM` base Voice Design tempo and zero baked cavern reverb, radio static, crowd ambience, background music, or lo-fi channel grain (avoid `"1990s/smoky/rough"` in `voice_description`) so downstream `audioEffect` DSP (`goauld_symbiote`, `radio_comms`, `sgc_intercom`) and Arma 3 3D spatial audio apply cleanly without double-reverb.
2. **Extended Zero-Likeness & Franchise-Mimicry Hygiene**:
   - **NEVER** include real-world actor names, franchised likeness targets, or mimicry cues (`"sounds like"`, `"impersonate"`, `"in the style of"`) anywhere in voice specs or line directions.
3. **2-Pass Audition Lock, WPM QA & Cost-Control Pilot Discipline**:
   - Before batch-voicing an Episode, pilot 1-2 signature audition lines per new Tier 1/2 voice via `npm run voice:render` into gitignored `.sg2-vault/drafts/` (always `--dry-run` first; explicit user confirmation required before any `--live` paid render).
   - Never commit binary audio files to Git; present listening review drafts with clickable `file://` links.

---

## 5. Voice Design, Shared Voices, Pacing & Dictionary Rules

1. **Dual Sourcing & 10-Slot Voice Lab Budget**:
   - Use ElevenLabs Shared Voice Library (`--add-shared-voice <id> --voice-name "SG2 ..."`) alongside `elevenlabs-design`, especially for authentic thick non-native second-language accents (such as `vp_kasuf`) where synthetic prompts drift into British RP.
   - Both saved previews (`--save-voice`) and imported Shared Voices occupy `1` of the `10` non-premade Voice Lab slots (`10/10` active: `7` Tier 1 + `3` `ep01` Tier 2).
     - Check `GET /v1/voices` and obtain explicit user approval before deleting or rotating an inactive guest slot via `--delete-voice` (never delete locked Tier 1 regulars).
2. **5 Audition Prompt Anti-Patterns (Mandatory Guardrails)**:
   - **(a) Action-Game Machismo (`vp_hammond`)**: Avoid `"commanding"`, `"authoritative"`, `"general"`, `"gravel"`, or `"booming"` on senior leaders.
     - Prompt soft-spoken civilian-sounding desk warmth (`zero machismo, zero bravado, zero theatrical booming`).
   - **(b) Second-Language British RP Drift (`vp_kasuf`)**: Strip `"fluent"`, `"nimble"`, `"articulate"`, `"eloquent"`, or `"scholarly"` on non-native English speakers.
     - Specify `"recently learned English as a second language"`, thick regional consonant weight (rolled/tapped R sounds, heavy throat/dental stops), word-by-word conviction, and `"explicitly zero British accent, zero British RP, zero standard American accent"`, or use Shared Voice Library.
   - **(c) Museum-Narrator Stiffness (`vp_sterling`)**: Avoid `"cultured"`, `"academic"`, or `"British-New England"` elocution triggers; prompt fast coffee-fueled everyday spontaneity (`~200-215 WPM`) and casual contractions.
   - **(d) Goa'uld Boss-Yell & Baked Dual-Voice (`vp_khnum`)**: Avoid `"thunderous"`, `"roar"`, or `"dual-tone"`.
     - Prompt strictly single-voice dry executive precision (`zero cartoonish screaming, zero raspy snarling, zero baked dual-voice flange/chorus/pitch-shift`; `audioEffect: 'goauld_symbiote'` applies at runtime).
   - **(e) Flat `high_octane` Urgency**: Prose `toneInstruction` alone stays calm at `stability: 0.5`; urgent lines require `pacingMode: 'high_octane'` (`stability: 0` + `[tense] [rushed]`) or `--stability 0 --voice-tag "[tense] [rushed]"`.
3. **`eleven_v3` `pcm_24000` WAV & Pacing Tightening**:
   - Render studio masters on `eleven_v3` (`pcm_24000` `24 kHz` 16-bit mono WAV; discrete stability `0 | 0.5 | 1` only; `--speed` rejected on `eleven_v3`; square-bracket tags suppressed on non-`eleven_v3` models).
   - When voice timbre is right on `eleven_v3` but raw delivery drags or pauses too long, keep the voice and tighten via `--voice-tag "[brisk, matter-of-fact]"` plus pitch-preserving FFmpeg `--max-pause-sec <0.18..0.30> --tempo <1.10..1.25>` (or `--profile-pacing`).
4. **Phonetic Alias & Dictionary Hygiene (`--sync-dictionaries`)**:
   - Sync `sg2_colloquial_military` and `sg2_scholarly_native` (`--sync-dictionaries --live`) whenever `SPOKEN_INPUT_GLOSSARY` changes.
   - Avoid ambiguous `"uh-"` prefixes and `"-dohs/-dose"` endings (`Abydos` = `'ah-buy-doss'`, `Abydonian(s)` = `'ab-ih-doh-nee-uhn(z)'`).
   - Separate slurred adjacent vowels (`Goa'uld` scholarly = `'go ah oold'`) and space out initialisms/compounds (`'G D O'`, `'D H D'`, `'R O E'`, `'all S G leaders'`, `'oh eight hundred hours'`).
   - Anchor apostrophe names to familiar English syllables (`Shak'l` = `'shack-ul'`, `Teal'c` = `'tee-ulk'`, `Naquadria` = `'nah-kwah-dree-uh'`).
5. **Mandatory Ear-Check + `voice:inspect` & Dry `--episode` Batches**:
   - Run `$0` `npm run voice:inspect` AND directly listen/inspect rendered `.wav` drafts (`read_file` audio review + clickable `file://` links) to catch accent/pronunciation misses before `--episode` batching or `assets:push`.
   - `renderEpisodeManifestVoices` keeps R2 `voice/<epId>/<lineId>.wav` masters 100% dry with `audioEffect` stripped for runtime DSP.
