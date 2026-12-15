# SG-2 Music Registry (`docs/music/`)

Structured machine-readable music registries extracted from [`docs/MUSIC-BIBLE.md`](../MUSIC-BIBLE.md) per [`ADR-0012`](../adr/0012-structured-registries-and-owner-split-episode-files.md). Loaded at runtime by [`src/assets/music-registry.ts`](../../src/assets/music-registry.ts), [`src/assets/render-music.ts`](../../src/assets/render-music.ts), and [`scripts/gates/gate2.mjs`](../../scripts/gates/gate2.mjs).

Prose rules (House Sonic Identity, 1997 acoustic palette, 85/15 symphonic-to-cultural balance, zero-composer / zero-franchise / zero-mimicry hygiene, 3-layer prompt architecture, and CLI workflow) live in [`docs/MUSIC-BIBLE.md`](../MUSIC-BIBLE.md).

---

## Directory Layout

- `docs/music/cultures/<id>.yaml`: One file per **Culture Music Guide** (`music_*`).
- `docs/music/leitmotifs/<id>.yaml`: One file per Season Leitmotif (`motif_*`).
- `docs/music/cues/<id>.yaml`: One file per **Score Cue** (`theme_sg2_opening` and `cue_*` Arma 3 `CfgMusic` cue specs, including Vault lock metadata, chunk timelines, and prompt fallbacks).
- `docs/music/*.plan.json`: Plain-text ElevenLabs Music multi-chunk `composition_plan` JSON payloads (`theme_sg2_opening.plan.json`).

All YAML files must use `.yaml` (never `.yml`), match `id` exactly to the filename stem (`<id>.yaml`), contain zero em-dashes, and enforce Zero-Composer, Zero-Franchise-Title, Zero-Copyrighted-Audio-Ref, and Zero-Mimicry hygiene.

---

## 1. Culture Music Guide Schema (`docs/music/cultures/<id>.yaml`)

| Field | Required | Type / Values | Notes |
|---|---|---|---|
| `id` | Yes | `string` (`music_*`) | Matches filename stem `<id>.yaml`. |
| `originScope` | Yes | `string` | World / faction scope. |
| `acousticInstrumentation` | Yes | `string` | Orchestral and cultural soloist palette. |
| `harmonicModesAndRhythmicPulse` | Yes | `string` | Modes, intervals, and BPM meter range. |
| `mixGuardrails` | Yes | `string` | Headroom, 85/15 balance, and anti-anachronism rules. |

---

## 2. Leitmotif Schema (`docs/music/leitmotifs/<id>.yaml`)

| Field | Required | Type / Values | Notes |
|---|---|---|---|
| `id` | Yes | `string` (`motif_*`) | Matches filename stem `<id>.yaml`. |
| `narrativeAnchor` | Yes | `string` | Character, squad, or conspiracy thematic anchor. |
| `intervalAndMelodicContour` | Yes | `string` | Melodic pitch cell and rhythmic behavior. |
| `orchestrationAndCulturalColor` | Yes | `string` | Lead soloists, ensemble blend, and cultural color. |
| `cultureMusicIds` | Optional | `string[]` | Referenced `music_*` guides. |
| `primaryCueAppearances` | Yes | `string[]` | Primary **Score Cue** and **Episode** placements. |

---

## 3. Score Cue Schema (`docs/music/cues/<id>.yaml`)

| Field | Required | Type / Values | Notes |
|---|---|---|---|
| `id` | Yes | `string` (`theme_*` / `cue_*`) | Matches filename stem `<id>.yaml`. |
| `kind` | Yes | `'music_track'` | Matches `MediaAssetKind: 'music_track'`. |
| `mode` | Yes | `'one_shot' \| 'loopable'` | Linear cadence vs. seamless `CfgMusic` loop. |
| `status` | Yes | `'locked' \| 'pre_staged' \| 'planned'` | Vault lock status. |
| `r2Key` / `mimeType` / `sha256` | Locked | `string` | Pinned Vault key, MIME (`audio/mpeg`), and SHA-256 digest. |
| `provider` / `model` / `planFile` | Optional | `string` | Preferred synthesis provider and `docs/music/*.plan.json` path. |
| `cultureMusicIds` / `leitmotifIds` | Optional | `string[]` | Referenced `music_*` and `motif_*` IDs. |
| `targetDurationMs` / `masterSpecs` | Optional | `number` / `object` | Target duration and verified audio master metadata. |
| `chunks` | Optional | `MusicCueChunkSpec[]` | Multi-chunk timeline with visual sync and musical scoring notes. |
| `promptFallback` | Renderable | `string` | Distilled single-string synthesis prompt fallback (`--cue <id>`). |
| `targetScopeAndPosture` / `tempoKeyAndLoopEngineering` | Planned | `string` | Deployment scope, BPM/key, and loop seam engineering. |
