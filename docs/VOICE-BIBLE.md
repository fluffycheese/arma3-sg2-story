# SG-2 Voice Bible & Casting Specification (`VOICE-BIBLE.md`)

Authoritative specification for **Culture Voice Guides**, 3-tier voice casting, actor-agnostic acoustic prompts, phonetic pronunciation, and `audioEffect` standards owned by Stage 2b (`VOICE-DIRECTOR`).

---

## 1. Casting Rules & Zero-Likeness Policy

1. **Three Casting Tiers:**
   - **Tier 1 (`regular`):** Permanent SG-2 and core SGC Hub cast. Locked permanently across all Episodes; never modify their base `actorPrompt` or acoustic descriptors in Episode files, and never assign duplicate optional `openaiVoice` hints across Tier 1 regulars.
   - **Tier 2 (`recurring_guest`):** Named antagonists, returning allies, and recurring SGC cameos. Locked in Section 4 below, inheriting from a **Culture Voice Guide**.
   - **Tier 3 (`one_off_guest`):** Episode-only NPCs (guards, elders, miners). Inherit dialect/cadence from a registered **Culture Voice Guide** plus 3 lightweight overrides (`ageRange`, `gender`, vocal texture). Promote to Tier 2 if they return in a later Episode.
2. **Actor-Agnostic Acoustic Deconstruction:**
   - All `actorPrompt`, `persona`, `defaultTone`, and `toneInstruction` strings MUST describe pure acoustic traits (`ageRange`, `gender`, `timbre`, `accent`, `cadence`, `deliveryTraits`).
   - **NEVER** reference real-world actor names or use impersonation phrasing (`"sounds like"`, `"impersonate"`).
3. **Scene Audio Effects (`audioEffect`):**
   - `none`: Clear in-person **Portrait Dialogue** (default).
   - `goauld_symbiote`: Dual-tone resonant Goa'uld voice modulation.
   - `radio_comms`: Tactical field/Gate-guard radio bandpass and subtle squelch.
   - `sgc_intercom`: Cheyenne Mountain PA / Briefing intercom resonance.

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

| `VoiceProfile` | Character | Culture ID | Acoustic Spec (`ageRange`, `gender`, `timbre`, `accent`, `cadence`) | Likeness-Safe `actorPrompt` | `openaiVoice` Hint |
|---|---|---|---|---|---|
| `vp_mercer` | Major Callum "Cal" Mercer | `culture_sgc_usaf` | `38-44`, `male`, `measured dry baritone`, `Mid-Atlantic / Western American`, `unhurried deadpan` | Late-30s American special-operations officer with a measured, slightly dry baritone, calm unhurried delivery, and understated sardonic inflection even under gunfire. | `cedar` |
| `vp_sterling` | Dr. Julian "Jules" Sterling | `culture_sgc_civilian_academic` | `35-42`, `male`, `cultured light tenor`, `British-inflected New England academic`, `brisk, articulate, faintly fussy` | Late-30s civilian philologist with a crisp, cultured British-New England tenor, precise scholarly diction, audible sighs at military slang, and quiet grit under stress. | `fable` |
| `vp_talia` | Talia of Abydos | `culture_abydonian` | `21-26`, `female`, `warm clear alto`, `North African / Egyptian rhythmic English`, `measured, earnest, formal` | Early-20s Abydonian scribe with a warm, clear alto, subtle North African rhythmic cadence, textbook pronunciation on academic words, and earnest curiosity around idioms. | `coral` |
| `vp_hale` | Captain Simon Hale | `culture_sgc_usaf` | `27-32`, `male`, `crisp rapid tenor`, `flat analytical American`, `clipped, hyper-precise` | Late-20s applied physicist and engineer with a crisp, slightly rapid tenor, flat analytical cadence, exact numerical enunciation, and audible irritation at asymmetry. | `echo` |
| `vp_boone` | Master Chief Marcus "Mac" Boone | `culture_sgc_usaf` | `46-52`, `male`, `gravelly low baritone`, `weathered American NCO`, `deliberate tactical rasp` | Late-40s retired senior Navy NCO with a gravelly, weathered low baritone, unhurried tactical rasp, dry gallows humor, and quiet intensity that tightens around stress triggers. | `onyx` |
| `vp_hammond` | Maj. Gen. George S. Hammond | `culture_sgc_usaf` | `55-62`, `male`, `resonant command baritone`, `refined East Texas American`, `steady, measured gravity` | Late-50s Air Force general with a warm yet commanding Texas baritone, unhurried diplomatic gravity, polite firmness, and crisp institutional authority. | `ash` |
| `vp_fraiser` | Dr. Janet Fraiser | `culture_sgc_civilian_academic` | `32-38`, `female`, `clear grounded alto`, `neutral North American`, `direct, warm clinical poise` | Mid-30s military chief medical officer with a clear, grounded alto, calm clinical candor, gentle bedside warmth, and unwavering authority when overriding reckless orders. | `nova` |

---

## 4. Tier 2 Recurring Guests (Registered Roster)

*(To be locked by `VOICE-DIRECTOR` after Stage 0 acoustic recon prior to each Episode's Stage 2b pass.)*

| `VoiceProfile` | Character | Culture ID | Target Debut | Status |
|---|---|---|---|---|
| `vp_kasuf` | Elder Kasuf | `culture_abydonian` | `ep01` | Pending Ep 1 Stage 2b lock |
| `vp_khnum` | Lord Khnum | `culture_goauld` | `ep01` / `ep08` | Pending Stage 2b lock (`goauld_symbiote`) |
| `vp_hathor` | Hathor | `culture_goauld` | `ep06` | Pending Ep 6 Stage 0 acoustic recon |
| `vp_rebel_warlord` | Rebel Jaffa Warlord | `culture_jaffa` | `ep09` | Pending Ep 9 Stage 2b lock |

---

## 5. Phonetic Pronunciation Glossary

| Term | Phonetic / TTS Cue | Usage Rule |
|---|---|---|
| `Chappa'ai` | `chah-pah-EYE` | Used by Abydonians and Jaffa; Earth personnel say `Stargate`. |
| `Goa'uld` | `go-ah-OOLD` | Crisp two-to-three syllable glide; avoid flattening to `gold`. |
| `Naquadah` | `nah-KWAH-dah` | Stress on second syllable; technical clarity from Hale/Carter. |
| `Jaffa` | `JAH-fah` | Short open first vowel, crisp `f`. |
| `Kree` | `KREE` | Sharp, commanding imperative bark from Jaffa/Goa'uld. |
| `Shol'va` | `SHOHL-vah` | Measured contemptuous emphasis on first syllable. |
| `Khnum` | `kuh-NOOM` | Slight initial breath into `NOOM`. |
| `Sha're` | `shah-RAY` | Warm two-syllable pronunciation by Talia and Abydonians. |
