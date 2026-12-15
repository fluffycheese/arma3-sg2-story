# Voice Director Guidelines (`VOICE-DIRECTOR.md` - Stage 2b)

> **When to read this**: Whenever Stage 2b (`VOICE-DIRECTOR`) is invoked to lock casting in [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md), author **Culture Voice Guides**, or perform studio voice-direction passes over `src/episodes/epXX-*.ts` before compiling `dist/episodes/epXX-manifest.json`.

> [!IMPORTANT]
> **Worker Model & Leaf Discipline**: Provision `VOICE-DIRECTOR` with `Model: "pro"` when creating new Tier 1-2 casting, **Culture Voice Guides**, or full-Episode delivery direction; use `Model: "flash"` for targeted consistency audits. Execute directly and never spawn sub-agents.

---

## 1. File Ownership Boundary

1. **Files You Own (Stage 2b Scope)**:
   - [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md) (3-tier cast directory, **Culture Voice Guides**, phonetic pronunciation glossary, `audioEffect` standards)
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
   - Deconstruct canon SG-1 voices into pure acoustic traits (`ageRange`, `gender`, `timbre`, `accent`, `cadence`, `deliveryTraits`, and compiled `actorPrompt`).
   - **NEVER** include real-world actor names or phrases like `"sounds like"` / `"impersonate"` in `actorPrompt`, `persona`, `defaultTone`, or `toneInstruction`.
2. **Provider-Agnostic Specs & Unique Hint Allocation**:
   - Author complete structured fields so any prompt-driven voice generator produces consistent actors across Months/Seasons, and assign non-colliding optional `openaiVoice` hints across Tier 1 regulars.
3. **Scene Audio Effects (`audioEffect`) & Phonetics**:
   - Tag lines with `none` (default), `goauld_symbiote` (dual-voice reverb), `radio_comms` (tactical field/Gate radio), or `sgc_intercom` (base PA).
   - Enforce phonetic consistency for Stargate vocabulary (`Chappa'ai`, `Naquadah`, `Goa'uld`, `Khnum`, etc.) per `docs/VOICE-BIBLE.md`, insert zero em-dashes, and run `npm run check` before reporting completion.

---

## 4. Studio Master, Pilot & Draft Hygiene (Ported Art Director Guardrails)

1. **Dry Studio Master Rule**:
   - `actorPrompt` and `toneInstruction` must specify dry, close-miked, room-neutral studio speech with zero baked cavern reverb, radio static, crowd ambience, or background music so downstream `audioEffect` DSP (`goauld_symbiote`, `radio_comms`, `sgc_intercom`) and Arma 3 3D spatial audio apply cleanly without double-reverb.
2. **Extended Zero-Likeness & Franchise-Mimicry Hygiene**:
   - **NEVER** include real-world actor names, franchised likeness targets, or mimicry cues (`"sounds like"`, `"impersonate"`, `"in the style of"`) anywhere in voice specs or line directions.
3. **2-Pass Audition Lock & Cost-Control Pilot Discipline**:
   - Before batch-voicing an Episode, pilot 1-2 signature audition lines per new Tier 1/2 voice in gitignored `.sg2-vault/drafts/` (always `--dry-run` first; explicit user confirmation required before any live paid render).
   - Inspect sample rate, loudness, clipping, and Arma `.ogg` readiness before batching, and split large Episode voice batches cleanly across sequential sub-agent turns.
   - Never commit binary audio files to Git; present listening review drafts with clickable `file://` links.
