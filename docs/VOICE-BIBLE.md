# SG-2 Voice Bible & Casting Rules (`VOICE-BIBLE.md`)

Authoritative prose specification for casting rules, Zero-Likeness policy, `audioEffect` standards, 4-part RPG dialogue pacing, and phonetic dictionary authoring owned by Stage 2b (`VOICE-DIRECTOR`) per [`ADR-0007`](adr/0007-provider-agnostic-voice-design-and-alternate-pov-manifest.md) and [`ADR-0012`](adr/0012-structured-registries-and-owner-split-episode-files.md).

Structured voice data lives in [`docs/voice/`](voice/README.md) (`cultures/*.yaml`, `profiles/*.yaml`, `phonetics.yaml`), loaded as the single source of truth by [`src/assets/voice-registry.ts`](../src/assets/voice-registry.ts), [`src/cast/voice-profiles.ts`](../src/cast/voice-profiles.ts), and [`src/cast/phonetics.ts`](../src/cast/phonetics.ts). Voice Lab sourcing, prompt anti-patterns, and `eleven_v3` studio workflows live in [`docs/voice/AUDITION-PLAYBOOK.md`](voice/AUDITION-PLAYBOOK.md).

---

## 1. Casting Rules, Zero-Likeness Policy & RPG Pacing

### 1.1 Three Casting Tiers

- **Tier 1 (`regular`):** Permanent SG-2 and core SGC Hub cast (`docs/voice/profiles/vp_*.yaml`). Locked permanently across all **Episodes**; never modify their base `actorPrompt` or acoustic descriptors in **Episode** files, and never assign duplicate optional `openaiVoice` or `elevenlabsVoiceId` hints across Tier 1 regulars.
- **Tier 2 (`recurring_guest`):** Named antagonists, returning allies, and recurring SGC cameos locked in `docs/voice/profiles/vp_*.yaml` inheriting from a **Culture Voice Guide**.
- **Tier 3 (`one_off_guest`):** **Episode**-only NPCs (guards, elders, miners). Inherit dialect/cadence from a registered **Culture Voice Guide** plus 3 lightweight overrides (`ageRange`, `gender`, vocal texture). Promote to Tier 2 if they return in a later **Episode**.

### 1.2 Actor-Agnostic Acoustic Deconstruction & 5-Axis Rubric

- All `actorPrompt`, `persona`, `defaultTone`, and `toneInstruction` strings MUST describe pure acoustic traits (`ageRange`, `gender`, `timbre`, `accent`, `cadence`, `deliveryTraits`) and follow the 5-Axis Structured Rubric (`Affect: ... Accent: ... Cadence: ... Diction: ... Studio: Dry close-mic recording with no room echo, radio static, or background music; speak casually like a real person in the room, never like a polished voice-over announcer.`).
- **NEVER** reference real-world actor names, insert combat-strain leaks (`"even under gunfire"`), or use impersonation phrasing (`"sounds like"`, `"impersonate"`, `"in the style of"`, `"voice of"`).

### 1.3 Scene Audio Effects (`audioEffect`)

- `none`: Clear in-person **Portrait Dialogue** (default).
- `goauld_symbiote`: Dual-tone resonant Goa'uld voice modulation (applied downstream at runtime; keep studio masters 100% dry single-voice).
- `radio_comms`: Tactical field/Gate-guard radio bandpass and subtle squelch.
- `sgc_intercom`: Cheyenne Mountain PA / Briefing intercom resonance.

### 1.4 4-Part RPG Dialogue Pacing System

To eliminate sluggish AI cadence and oversized text-box audio, all Voice Design prompts, **Episode** dialogue lines, and audio QA passes enforce a four-part pacing architecture:

1. **Base Voice Design Tempo (`~195-210 WPM`):** Every **Voice Profile** `actorPrompt` and ElevenLabs `voice_description` must establish an alert, quick-witted everyday conversational tempo (`~195-210 WPM`) with crisp natural flow and pristine high-fidelity studio condenser mic clarity. **NEVER** bake `"tired"`, `"unhurried"`, `"sluggish"`, `"rough"`, `"smoky"`, `"raspy"`, `"mutter"`, or `"1990s"` lo-fi channel-grain triggers into a base voice.
2. **RPG Bubble Word & Duration Budgets:** Author **Portrait Dialogue** and **Field Banter** lines within tight playable bubble budgets:
   - `standard_banter`: `15-24 words` (`4.5-6.5s` target duration)
   - `high_octane`: `6-14 word` bursts (`2.5-4.5s` target duration)
   - `reflective`: `15-22 words` with at most `1` earned pause
3. **Scene-Context Pacing Modes (`DialogueLineSpec.pacingMode`):** Optional line-level `pacingMode` drives spoken-only performance tags during ElevenLabs synthesis (`applyElevenLabsPacingTag` in `src/assets/voice/pacing.ts`) without mutating `DialogueLineSpec.text` or altering `computeTtsCacheKey`:
   - `high_octane`: Prefixes spoken input with `[tense] [rushed]` (with `stability: 0` Creative mode)
   - `standard_banter`: Default crisp baseline (no bracketed prefix tag)
   - `reflective`: Prefixes spoken input with `[quietly]` and at most `1` `[short pause]`
   - **Opt-In Profile Studio Pacing Presets (`--profile-pacing`):** Declared per profile via `pacingOverrides` in `docs/voice/profiles/*.yaml` (`vp_hammond` opts in; explicit `--voice-tag`, `--stability`, `--max-pause-sec`, and `--tempo` flags always override).
4. **Automated `voice:inspect` WPM QA:** Run `npm run voice:inspect` (`scripts/inspect-audio.mjs --mode voice`) on every audition preview and synthesized line to enforce a `>= 155 WPM` target for non-`reflective` lines (`standard_banter` and `high_octane`) and a `<= 8.5s` RPG dialogue bubble ceiling.

### 1.5 Audition Playbook & Render CLI (`npm run voice:render`)

Voice Design vs. Shared Voice Library sourcing, the `10/10` Voice Lab slot budget, the 5 proven audition prompt anti-patterns, `eleven_v3` `pcm_24000` synthesis + FFmpeg pacing tightening, and audition packs (`docs/voice/tier1-auditions.json`, `docs/voice/tier2-auditions.json`) live in [`docs/voice/AUDITION-PLAYBOOK.md`](voice/AUDITION-PLAYBOOK.md). Preview `--dry-run` first; `--live` requires `--confirm` or `SG2_ALLOW_LIVE=1`.

```bash
npm run voice:render -- --list
npm run voice:render -- --voice-profile vp_mercer --text "Check the DHD." --out mercer_test.wav --dry-run
npm run voice:render -- --episode ep00 --profile-pacing --dry-run
```

---

## 2. Culture Voice Guides (`culture_*` - Index)

Full dialect roots, cadence rules, and default phonetic registers live in `docs/voice/cultures/<id>.yaml`. Lock a permanent `culture_<world>` guide before casting Episode NPCs.

| Culture YAML | Origin / Scope | Default Register |
|---|---|---|
| [`culture_sgc_usaf`](voice/cultures/culture_sgc_usaf.yaml) | Earth (USAF / Navy / SGC Command) | `colloquial_earth_military` |
| [`culture_sgc_civilian_academic`](voice/cultures/culture_sgc_civilian_academic.yaml) | Earth (Civilian Scholars, Medical & Lab R&D) | `colloquial_earth_military` |
| [`culture_abydonian`](voice/cultures/culture_abydonian.yaml) | Abydos (Canon Culture) | `scholarly_or_native` |
| [`culture_jaffa`](voice/cultures/culture_jaffa.yaml) | Chulak & Goa'uld Vassal Worlds (Canon Culture) | `scholarly_or_native` |
| [`culture_goauld`](voice/cultures/culture_goauld.yaml) | System Lords & Underlords (Canon Culture) | `scholarly_or_native` |

---

## 3. Tier 1 Series Regulars (`vp_*` - Index)

All 7 Tier 1 (`regular`) profiles, 5-axis Dry Studio Master `actorPrompt`s, and R2 golden audition references (`voice/auditions/vp_<id>_ref.wav`) live in `docs/voice/profiles/<id>.yaml` and are imported into Episodes via [`src/cast/voice-profiles.ts`](../src/cast/voice-profiles.ts).

| Profile YAML | Character | Register Group | Culture ID | `openaiVoice` | `elevenlabsVoiceId` | Vault Ref Key |
|---|---|---|---|---|---|---|
| [`vp_mercer`](voice/profiles/vp_mercer.yaml) | Major Callum "Cal" Mercer | Group 1 Baritones | `culture_sgc_usaf` | `cedar` | `nNStecqvSG4ppEeXtuVl` | `voice/auditions/vp_mercer_ref.wav` |
| [`vp_boone`](voice/profiles/vp_boone.yaml) | Master Chief Marcus "Mac" Boone | Group 1 Baritones | `culture_sgc_usaf` | `onyx` | `BHRX6SmS1WQBX9ZBq2Gp` | `voice/auditions/vp_boone_ref.wav` |
| [`vp_hammond`](voice/profiles/vp_hammond.yaml) | Major General George S. Hammond | Group 1 Baritones | `culture_sgc_usaf` | `ash` | `ZnDRF9HcyBAEW0BJS7Ky` | `voice/auditions/vp_hammond_ref.wav` |
| [`vp_sterling`](voice/profiles/vp_sterling.yaml) | Dr. Julian "Jules" Sterling | Group 2 Tenors | `culture_sgc_civilian_academic` | `fable` | `RBMgyiY9qGVegc31DuA0` | `voice/auditions/vp_sterling_ref.wav` |
| [`vp_hale`](voice/profiles/vp_hale.yaml) | Captain Simon Hale | Group 2 Tenors | `culture_sgc_usaf` | `echo` | `3v71teRjgz8cDEajHEs7` | `voice/auditions/vp_hale_ref.wav` |
| [`vp_talia`](voice/profiles/vp_talia.yaml) | Talia of Abydos | Group 3 Altos | `culture_abydonian` | `coral` | `m60eNsrQ2ICn2EnDAkhq` | `voice/auditions/vp_talia_ref.wav` |
| [`vp_fraiser`](voice/profiles/vp_fraiser.yaml) | Dr. Janet Fraiser | Group 3 Altos | `culture_sgc_civilian_academic` | `nova` | `jlqgXVX8dzOYS1eqG0KG` | `voice/auditions/vp_fraiser_ref.wav` |

---

## 4. Tier 2 Recurring Guests (`vp_*` - Index)

Locked by `VOICE-DIRECTOR` after Stage 0 acoustic recon and 2-pass Voice Lab verification. Full acoustic specs, `audioEffectRules`, and studio pacing notes live in `docs/voice/profiles/<id>.yaml`.

| Profile YAML | Character | Culture ID | Debut | `openaiVoice` | `elevenlabsVoiceId` / Status |
|---|---|---|---|---|---|
| [`vp_baken`](voice/profiles/vp_baken.yaml) | First Prime Bak'en | `culture_jaffa` | `ep01` | `ballad` | Locked (`YVZEUdYBt7m9hsnGPzRv`, Slot 8/10) |
| [`vp_kasuf`](voice/profiles/vp_kasuf.yaml) | Elder Kasuf | `culture_abydonian` | `ep01` | `sage` | Locked (`KmfXvKGCgN7Lk3Xy5xZt`, Shared Voice Library, Slot 9/10) |
| [`vp_khnum`](voice/profiles/vp_khnum.yaml) | Lord Khnum | `culture_goauld` | `ep01` / `ep08` | `verse` | Locked (`sa16WMvoAogt3p3PSmNn`, Slot 10/10) |
| [`vp_hathor`](voice/profiles/vp_hathor.yaml) | Hathor | `culture_goauld` | `ep07` | - | Pending Ep 7 Stage 0 acoustic recon |
| [`vp_rebel_warlord`](voice/profiles/vp_rebel_warlord.yaml) | Rebel Jaffa Warlord | `culture_jaffa` | `ep09` | - | Pending Ep 9 Stage 2b lock |

---

## 5. Tier 3 One-Off Guests (`vp_*` - Index)

**Episode**-only guest specs inheriting from a registered **Culture Voice Guide** plus lightweight acoustic overrides (`ageRange`, `gender`, vocal texture) in `docs/voice/profiles/<id>.yaml`. Promote to Tier 2 if a character recurs in a later **Episode**.

| Profile YAML | Character | Episode / Unit ID | Culture ID | Status |
|---|---|---|---|---|
| [`vp_ep01_greeter`](voice/profiles/vp_ep01_greeter.yaml) | Abydonian Gate Greeter | `ep01` / `npc_abydos_greeter` | `culture_abydonian` | Locked (OpenRouter gpt-audio: `echo`) |
| [`vp_ep01_watcher`](voice/profiles/vp_ep01_watcher.yaml) | Abydonian Watcher Scout | `ep01` / `npc_abydos_watcher` | `culture_abydonian` | Locked (OpenRouter gpt-audio: `verse`) |
| [`vp_ep01_scribe`](voice/profiles/vp_ep01_scribe.yaml) | Nagada Scribe | `ep01` / `npc_nagada_scribe` | `culture_abydonian` | Locked (OpenRouter gpt-audio: `marin`) |
| [`vp_ep01_hostage`](voice/profiles/vp_ep01_hostage.yaml) | Escaped Abydonian Hostage | `ep01` / `npc_abydos_hostage` | `culture_abydonian` | Locked (OpenRouter gpt-audio: `cedar`) |
| [`vp_ep01_ramguard_leader`](voice/profiles/vp_ep01_ramguard_leader.yaml) | Ram-Guard Patrol Leader | `ep01` / `npc_ramguard_leader` | `culture_jaffa` | Locked (OpenRouter gpt-audio: `echo`) |

---

## 6. Phonetic Pronunciation Glossary & ElevenLabs Dictionary Rules

All TTS requests resolve Stargate vocabulary and SGC acronyms through **Two Speaker-Aware Pronunciation Registers** (`scholarly_or_native` vs. `colloquial_earth_military`) without mutating `DialogueLineSpec.text` or `ttsCacheKey`:

- **Single Source of Truth:** [`docs/voice/phonetics.yaml`](voice/phonetics.yaml) holds the 22 core `phoneticGlossary` entries, 36 `spokenInputGlossary` entries, 18 `elevenlabsSharedDictionaryRules`, and 49 `elevenlabsRegisterAliasEntries`, loaded directly by [`src/cast/phonetics.ts`](../src/cast/phonetics.ts) and [`src/assets/voice/dictionaries.ts`](../src/assets/voice/dictionaries.ts). Speaker-level and culture-level register assignments live in `docs/voice/profiles/*.yaml` and `docs/voice/cultures/*.yaml` and are exposed via [`src/cast/voice-profiles.ts`](../src/cast/voice-profiles.ts).

### 6.1 ElevenLabs Alias Authoring Rules (`--sync-dictionaries`)

All custom alias entries in [`docs/voice/phonetics.yaml`](voice/phonetics.yaml) (`sg2_colloquial_military` and `sg2_scholarly_native`) follow four authoring rules:

1. **Anchor Open & Unstressed Vowels Explicitly:** Write `'abbidose'` (and `'abbidose's'`) for TV canon `AB-ih-dose` instead of `'ah-buy-doss'` or `'abby-doss'`, `'ab-ih-doh-nee-uhn(z)'` for `Abydonian(s)`, `'nahk-wuh-duh'` for `Naquadah` so syllable 1 keeps broad *ah* instead of flat `"nack-"`, and `'uh-pah-fiss'` for `Apophis`.
2. **Hyphenate Connected Multi-Vowel Syllables:** Keep adjacent vowels inside a single hyphenated token so `eleven_v3` neither slurs them nor over-drawls spaces (e.g., `Goa'uld` scholarly = `'goh-uh-oold'` / `'goh-uh-oold's'`, colloquial = `'goold'` / `'goold's'`; `Jaffa` colloquial = `'jaf-uh'`, scholarly = `'jah-fah'`).
3. **Space Out Initialisms & Military Compounds:** Break acronyms and hyphenated military callouts with spaces so each letter or token speaks cleanly (`'G D O'`, `'D H D'`, `'D H D's'`, `'R O E'`, `'S G C'`, `'S G one'`, `'S G two'`, `'all S G leaders'`, `'oh eight hundred hours'`).
4. **Anchor Apostrophe Names to Familiar English Syllables:** Map glottal-stop alien names to unambiguous familiar-word syllables (e.g., `Tau'ri` = `'tao-ree'`, `Shak'l` = `'shack-ul'`, `Teal'c` = `'tee-ulk'`, `Naquadria` = `'nah-kwah-dree-uh'`), placing possessive and plural forms ahead of base forms. Whenever `docs/voice/phonetics.yaml` changes, run `npm run voice:render -- --sync-dictionaries --live` (after `--dry-run`) to execute in-place `set-rules` updates across both dictionaries.
