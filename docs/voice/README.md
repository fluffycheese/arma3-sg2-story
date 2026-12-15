# Stargate SG-2 Voice Registry (`docs/voice/`)

Structured machine-readable voice registries extracted from [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md) per [`ADR-0012`](../adr/0012-structured-registries-and-owner-split-episode-files.md). Loaded at runtime as the single source of truth by [`src/assets/voice-registry.ts`](../../src/assets/voice-registry.ts), [`src/cast/phonetics.ts`](../../src/cast/phonetics.ts), [`src/cast/voice-profiles.ts`](../../src/cast/voice-profiles.ts), [`src/assets/voice/pacing.ts`](../../src/assets/voice/pacing.ts), and [`scripts/gates/gate2.mjs`](../../scripts/gates/gate2.mjs).

Prose rules (3-tier casting rules, 5-axis acoustic deconstruction, `audioEffect` standards, 4-part RPG pacing architecture, and dictionary authoring rules) live in [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md); Voice Lab sourcing and anti-patterns live in [`docs/voice/AUDITION-PLAYBOOK.md`](AUDITION-PLAYBOOK.md).

---

## Directory Layout

- `docs/voice/cultures/<id>.yaml`: One file per **Culture Voice Guide** (`culture_*`).
- `docs/voice/profiles/<id>.yaml`: One file per **Voice Profile** (`vp_*` for Tier 1 `regular` and Tier 2 `recurring_guest`).
- `docs/voice/phonetics.yaml`: Single source of truth for `PHONETIC_GLOSSARY`, `SPOKEN_INPUT_GLOSSARY`, and ElevenLabs pronunciation dictionary rules (`sg2_colloquial_military`, `sg2_scholarly_native`).
- `docs/voice/AUDITION-PLAYBOOK.md`: Voice Lab sourcing, 5 audition prompt anti-patterns, `eleven_v3` `pcm_24000` synthesis, and FFmpeg pacing tightening guidance.
- `docs/voice/tier1-auditions.json`, `docs/voice/tier2-auditions.json`: Multi-provider audition packs for `npm run voice:render -- --plan ...`.

All YAML files must use `.yaml` (never `.yml`), match `id` exactly to the filename stem (`<id>.yaml` for cultures/profiles; `id: phonetics` for `phonetics.yaml`), contain zero em-dashes, and enforce Zero-Likeness and Zero-Mimicry hygiene.

---

## 1. Culture Voice Guide Schema (`docs/voice/cultures/<id>.yaml`)

| Field | Required | Type / Values | Notes |
|---|---|---|---|
| `id` | Yes | `string` (`culture_*`) | Matches filename stem `<id>.yaml`. |
| `originScope` | Yes | `string` | World / faction origin scope. |
| `defaultPhoneticRegister` | Yes | `'colloquial_earth_military' \| 'scholarly_or_native'` | Culture-level phonetic register fallback. |
| `dialectRootAndAccent` | Yes | `string` | Dialect roots and accent profile. |
| `cadenceFormalityAndSpeechRules` | Yes | `string` | Cadence, formality, and syntax rules. |

---

## 2. Voice Profile Schema (`docs/voice/profiles/<id>.yaml`)

| Field | Required | Type / Values | Notes |
|---|---|---|---|
| `id` | Yes | `string` (`vp_*`) | Matches filename stem `<id>.yaml`. |
| `characterName` | Yes | `string` | Canonical character display name. |
| `unitId` | Tier 1 | `string` (`sg2_*` / `npc_*`) | **Thin Spatial Map** unit identifier when applicable. |
| `role` | Locked | `string` | Canonical team or antagonist role. |
| `castingTier` | Yes | `'regular' \| 'recurring_guest'` | Tier 1 or Tier 2 casting tier. |
| `cultureVoiceId` | Yes | `string` (`culture_*`) | Parent **Culture Voice Guide** ID. |
| `phoneticRegister` | Yes | `'colloquial_earth_military' \| 'scholarly_or_native'` | Speaker-aware phonetic register. |
| `status` | Yes | `'locked' \| 'pending'` | Voice Lab & R2 lock status. |
| `targetDebut` / `statusNotes` | Optional | `string` | Debut **Episode** or pending Stage 0/2b notes. |
| `registerGroup` | Tier 1 | `string` | Acoustic contrast group (`Group 1 Baritones`, etc.). |
| `ageRange`, `gender`, `timbre`, `accent`, `cadence` | Locked | `string` | Pure actor-agnostic acoustic descriptors. |
| `deliveryTraits` | Optional | `string[]` | Character delivery trait bullets. |
| `actorPrompt` | Locked | `string` | 5-axis Dry Studio Master prompt. |
| `persona` / `defaultTone` | Optional | `string` | Manifest-level persona and default delivery tone. |
| `openaiVoice` / `elevenlabsVoiceId` | Locked | `string` | Non-colliding Tier 1/2 provider hints. |
| `voiceLabSlot`, `elevenlabsVoiceName`, `elevenlabsVoiceNotes` | Optional | `string` | ElevenLabs Voice Lab slot audit metadata. |
| `audioEffectRules` / `studioPacingGuidance` | Optional | `string[]` / `string` | Runtime DSP and `eleven_v3` pacing notes. |
| `pacingOverrides` | Optional | `Record<PacingMode, Preset>` | Opt-in `--profile-pacing` presets (`vp_hammond`). |
| `vaultRef` | Locked | `{ r2Key: string, sha256: string }` | Cloudflare R2 golden audition reference master. |

---

## 3. Phonetics Registry Schema (`docs/voice/phonetics.yaml`)

- `validPhoneticRegisters`: Canonical register enum (`scholarly_or_native`, `colloquial_earth_military`).
- `elevenlabsDictionaryRegisterOrder` & `elevenlabsDictionaries`: Remote dictionary names and descriptions.
- `phoneticGlossary`: 20 core Stargate terms and SGC acronyms (`term`, `scholarly_or_native`, `colloquial_earth_military`).
- `spokenInputGlossary`: Deterministic runtime spoken-input substitutions (`renderSpokenInputText`).
- `elevenlabsSharedDictionaryRules` & `elevenlabsRegisterAliasEntries`: Canonical alias rules synced via `--sync-dictionaries`.
