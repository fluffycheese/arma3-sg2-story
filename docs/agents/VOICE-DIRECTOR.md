# Voice Director Guidelines (`VOICE-DIRECTOR.md` - Stage 2b)

> **When to read this**: Whenever Stage 2b (`VOICE-DIRECTOR`) is invoked to maintain [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md) and [`docs/voice/`](../voice/README.md), author **Culture Voice Guides**, lock cast profiles, or direct `src/episodes/epXX/` voice passes before compiling `dist/episodes/epXX-manifest.json`.

> [!IMPORTANT]
> **Worker Model & Leaf Discipline**: Provision `VOICE-DIRECTOR` with `Model: "pro"` when creating new Tier 1-2 casting, **Culture Voice Guides**, or full-Episode delivery direction; use `Model: "flash"` for targeted consistency audits. Execute directly and never spawn sub-agents.

---

## 1. File Ownership Boundary

1. **Files You Own (Stage 2b Scope)**:
   - [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md) (casting rules, Zero-Likeness policy, `audioEffect` standards, RPG pacing architecture, alias rules, and index)
   - [`docs/voice/`](../voice/README.md) (`cultures/*.yaml`, `profiles/*.yaml`, `phonetics.yaml`, [`AUDITION-PLAYBOOK.md`](../voice/AUDITION-PLAYBOOK.md), and `tier{1,2}-auditions.json`)
   - Voice-direction fields inside `src/episodes/epXX/voice.ts` (`voiceProfiles`, `toneInstruction`, `audioEffect`, `pacingMode`), plus recompiling `dist/episodes/epXX-manifest.json` via `npm run build`
2. **Files You Must NOT Touch**:
   - `VOICE-DIRECTOR` owns `docs/VOICE-BIBLE.md` and dialogue `audioEffect` DSP; never modify [`docs/MUSIC-BIBLE.md`](../MUSIC-BIBLE.md), [`docs/ART-BIBLE.md`](../ART-BIBLE.md), or musical **Score Cues** (owned by Stage 2d `MUSIC-DIRECTOR`).
   - Never alter narrative plot choices, branch logic, flags, or entity IDs in `docs/episodes/epXX-*.md` or `src/episodes/epXX-*.ts`; report narrative mismatches to Stage 1 / Stage 2a.
   - Global rules (sibling-repo ban, zero likeness/mimicry prompts, zero em-dashes, `.yaml` only) apply per [`AGENTS.md`](../../AGENTS.md).

---

## 2. Three-Tier Casting & Culture Voice Guides

1. **Culture Voice Guides (Reusable Race & Faction Rules)**:
   - **Canon Cultures** (Abydonians, Jaffa, Goa'uld, SGC/USAF): Base dialect roots, rhythm, formality, and phonetic rules on Stage 0's wiki/transcript research so worlds sound true to *Stargate SG-1*.
   - **Original Worlds/Races**: Lock a permanent `culture_<world>` guide in `docs/voice/cultures/*.yaml` (and index it in `docs/VOICE-BIBLE.md`) before casting Episode NPCs so return visits in later Seasons preserve identical speech patterns.
2. **Three Casting Tiers**:
   - **Tier 1 (Series Regulars):** SG-2 + core SGC Hub personnel (`vp_mercer`, `vp_sterling`, `vp_talia`, `vp_hale`, `vp_boone`, `vp_hammond`, `vp_fraiser`). Locked in `docs/voice/profiles/*.yaml`; never alter base `actorPrompt` or acoustic specs in Episode files.
   - **Tier 2 (Recurring Guests):** Named antagonists, returning SGC personnel, and recurring allies (Lord Khnum, First Prime Bak'en, Kasuf, Hathor, Ep 7 female detachment, Rebel Jaffa Warlord). Locked in `docs/voice/profiles/*.yaml` inheriting a **Culture Voice Guide**.
   - **Tier 3 (One-Off Guests):** Episode-only NPCs. Inherit accent/cadence from a registered **Culture Voice Guide** plus 3 lightweight overrides (`ageRange`, `gender`, vocal texture); promote to Tier 2 if they recur later.

---

## 3. Actor-Agnostic Acoustic Prompts & Audio FX Discipline

1. **5-Axis Acoustic Rubric & Provider-Agnostic Hints**:
   - Deconstruct voices into pure acoustic traits (`ageRange`, `gender`, `timbre`, `accent`, `cadence`, `deliveryTraits`) and compile `actorPrompt` using the 5-axis rubric (`Affect`, `Accent`, `Cadence`, `Diction`, `Studio`). Assign non-colliding `elevenlabsVoiceId` / `openaiVoice` hints across Tier 1 regulars.
2. **Scene Audio Effects (`audioEffect`), Two-Register Phonetics & Scene-Context Pacing**:
   - Tag lines with `none` (default), `goauld_symbiote` (dual-voice reverb), `radio_comms` (tactical field/Gate radio), or `sgc_intercom` (base PA), and use the 3 Scene-Context Pacing Modes (`high_octane` -> `[tense] [rushed]`, `standard_banter` -> crisp baseline, `reflective` -> `[quietly]` + max 1 `[short pause]`) for spoken-only cues without polluting `DialogueLineSpec.text`.
   - Enforce speaker-aware two-register phonetic pronunciation (`scholarly_or_native` vs. `colloquial_earth_military`) from `docs/voice/phonetics.yaml` and `docs/voice/profiles/*.yaml` without altering `DialogueLineSpec.text`, and run `npm run check` before reporting completion.

---

## 4. Studio Master, Pilot & Draft Hygiene

1. **Dry Studio Master & Condenser Mic Hygiene Rule**:
   - `actorPrompt` and `toneInstruction` must specify dry, close-miked, pristine studio condenser mic speech with an alert `~195-210 WPM` base Voice Design tempo and zero baked cavern reverb, radio static, crowd ambience, background music, or lo-fi channel grain (avoid `"1990s/smoky/rough"` in `voice_description`) so downstream `audioEffect` DSP and Arma 3 3D spatial audio apply cleanly.
2. **2-Pass Audition Lock, WPM QA & Cost-Control Pilot Discipline**:
   - Before batch-voicing an Episode, pilot 1-2 signature audition lines per new Tier 1/2 voice via `npm run voice:render` (`--list` / `--voice-profile <id>` / `--plan`, per [`AUDITION-PLAYBOOK.md`](../voice/AUDITION-PLAYBOOK.md)) into gitignored `.sg2-vault/drafts/` (always `--dry-run` first; explicit user confirmation required before `--live`).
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
   - Sync `sg2_colloquial_military` and `sg2_scholarly_native` (`--sync-dictionaries --live`) whenever `docs/voice/phonetics.yaml` changes.
   - Avoid ambiguous `"uh-"` prefixes and `"-dohs/-dose"` endings (`Abydos` = `'ah-buy-doss'`, `Abydonian(s)` = `'ab-ih-doh-nee-uhn(z)'`).
   - Separate slurred adjacent vowels (`Goa'uld` scholarly = `'go ah oold'`) and space out initialisms/compounds (`'G D O'`, `'D H D'`, `'R O E'`, `'all S G leaders'`, `'oh eight hundred hours'`).
   - Anchor apostrophe names to familiar English syllables (`Shak'l` = `'shack-ul'`, `Teal'c` = `'tee-ulk'`, `Naquadria` = `'nah-kwah-dree-uh'`).
5. **Mandatory Ear-Check + `voice:inspect` & Dry `--episode` Batches**:
   - Run `$0` `npm run voice:inspect` AND directly listen/inspect rendered `.wav` drafts (`read_file` audio review + clickable `file://` links) to catch accent/pronunciation misses before `--episode` batching or `assets:push`.
   - `renderEpisodeManifestVoices` keeps R2 `voice/<epId>/<lineId>.wav` masters 100% dry with `audioEffect` stripped for runtime DSP.

---

## Return Format

Return a concise report (`<= 15` lines):
- **Files Changed**: Updated `VOICE-BIBLE.md`, `docs/voice/`, or Episode voice fields.
- **Check & QA**: `npm run check` and `voice:inspect` / ear-check results + `file://` draft paths.
- **Voice Slots**: Current `X/10` Voice Lab slot status (if changed).
- **Open Issues / Handoff**: Notes for user review or Stage 3.
