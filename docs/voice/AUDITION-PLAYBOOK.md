# SG-2 Voice Audition & Studio Synthesis Playbook (`AUDITION-PLAYBOOK.md`)

Operational Stage 2b playbook extracted from [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md) per [`ADR-0012`](../adr/0012-structured-registries-and-owner-split-episode-files.md), covering ElevenLabs Voice Lab sourcing, proven prompt anti-patterns, `eleven_v3` studio rendering, FFmpeg pacing tightening, and audition plan execution (`tier1-auditions.json`, `tier2-auditions.json`).

---

## 1. Voice Design vs. Shared Voice Library & `10/10` Voice Lab Cap

1. **Dual Sourcing Strategy:** Source cast voices using `elevenlabs-design` (`eleven_ttv_v3`) alongside the ElevenLabs Shared Voice Library (`--add-shared-voice <id> --voice-name "SG2 ..."`). Prefer Shared Voices for authentic, thick non-native second-language accents (such as `vp_kasuf`) when synthetic Voice Design prompts drift toward British RP.
2. **`10/10` Non-Premade Voice Lab Cap:** Both `--save-voice` and `--add-shared-voice` consume `1` of the `10` non-premade Voice Lab slots (`7` Tier 1 + `3` `ep01` Tier 2 = `10/10` active). Inspect `GET /v1/voices` and obtain explicit user approval before deleting or rotating an inactive guest slot via `--delete-voice` (never delete locked Tier 1 regulars).

---

## 2. Five Proven Audition Prompt Anti-Patterns

- **(a) Action-Game Machismo & Elderly Drift (`vp_hammond`):** Avoid *both* action-game machismo (`"commanding"`, `"authoritative"`, `"general"`, `"gravel"`, `"booming"`) *and* elderly/slow triggers (`"60-year-old"`, `"older"`, `"grandfatherly"`, `"soft-spoken"`, `"talking quietly"`) on senior command profiles; prompt an energetic `50-year-old` executive conference-table chest baritone instead (`zero elderly quaver, zero sleepy softness, zero machismo, zero theatrical booming`).
- **(b) Second-Language British RP Drift (`vp_kasuf`):** Strip `"fluent"`, `"nimble"`, `"articulate"`, `"eloquent"`, or `"scholarly"` on non-native English speakers; specify `"recently learned English as a second language"`, thick regional consonant weight (rolled/tapped R sounds, heavy throat/dental stops), word-by-word conviction, and `"explicitly zero British accent, zero British RP, zero standard American accent"`, or import a Shared Voice.
- **(c) Stiff Museum Narrator (`vp_sterling`):** Avoid `"cultured"`, `"academic"`, or `"British-New England"` elocution triggers; prompt fast coffee-fueled spontaneity (`~200-215 WPM`) and casual contractions.
- **(d) Goa'uld Boss-Yell & Baked Dual-Voice (`vp_khnum`):** Avoid `"thunderous"`, `"roar"`, or `"dual-tone"`; prompt strictly single-voice dry executive precision (`zero cartoonish screaming, zero raspy snarling, zero baked dual-voice flange/chorus/pitch-shift`; `audioEffect: 'goauld_symbiote'` applies strictly downstream at runtime).
- **(e) Flat `high_octane` Urgency:** Prose `toneInstruction` alone stays calm at `stability: 0.5`; urgent lines require `pacingMode: 'high_octane'` (`stability: 0` + `[tense] [rushed]`) or `--stability 0 --voice-tag "[tense] [rushed]"`.

---

## 3. `eleven_v3` `pcm_24000` Studio Masters, FFmpeg Pacing & Plan Packs

1. **Model & Stability Constraints:** Synthesize studio masters on `eleven_v3` (`pcm_24000`, 24 kHz 16-bit mono WAV; discrete stability `0 | 0.5 | 1` only; `--speed` is rejected on `eleven_v3`; square-bracket performance tags are suppressed on non-`eleven_v3` models).
2. **Delivery Tightening Without Losing Timbre:** When voice timbre fits on `eleven_v3` but raw delivery drags or inserts pauses, preserve the voice and tighten delivery via `--voice-tag "[brisk, matter-of-fact]"` plus pitch-preserving FFmpeg `--max-pause-sec <0.18..0.30> --tempo <1.10..1.25>` (or `--profile-pacing`).
3. **Dry Master Batching & Verification:** Batch **Episode** synthesis (`renderEpisodeManifestVoices` via `--episode`) strips `audioEffect` to keep R2 `voice/<epId>/<lineId>.wav` masters 100% dry, and every render must pass `$0` `npm run voice:inspect` AND direct `.wav` listening verification before locking.
4. **Multi-Provider Audition Plans:** Tier 1 (`docs/voice/tier1-auditions.json`) and Tier 2 (`docs/voice/tier2-auditions.json`) audition packs run through `npm run voice:render -- --plan <path> [--shootout | --primary-only] --dry-run` before any `--live` render (`--confirm` or `SG2_ALLOW_LIVE=1` required).

```bash
npm run voice:render -- --list
npm run voice:render -- --plan docs/voice/tier1-auditions.json --shootout --dry-run
npm run voice:render -- --episode ep00 --profile-pacing --dry-run
npm run voice:render -- --sync-dictionaries --dry-run
```
