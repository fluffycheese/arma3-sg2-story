# Stargate SG-2 Art Registry (`docs/art/`)

Structured machine-readable YAML registries extracted from [`docs/ART-BIBLE.md`](../ART-BIBLE.md) per [`ADR-0012`](../adr/0012-structured-registries-and-owner-split-episode-files.md), loaded at runtime by [`src/assets/art-registry.ts`](../../src/assets/art-registry.ts), [`src/assets/render-art.ts`](../../src/assets/render-art.ts), and [`scripts/gates/gate2.mjs`](../../scripts/gates/gate2.mjs).

Prose rules (House Art Style, Two-Layer Cutouts, Culture Visual Guides, Armory Kits, Tier 3 one-off guest inheritance, 180-degree eyeline framing, and Shot-List template rules) live in [`docs/ART-BIBLE.md`](../ART-BIBLE.md).

---

## Directory Layout

- `docs/art/profiles/<id>.yaml`: One file per **Visual Profile** (`vis_*` for Tier 1 `regular` and Tier 2 `recurring_guest`).
- `docs/art/backdrops/<id>.yaml`: One file per backdrop or plate (`hero_*` / `ep01_*` / `khnum_*` 16:9 showcases, `backdrop_scene_*` wide hero scenes, `backdrop_portrait_*` 1:1 zone plates, and `intro_s01_*` dark Naquadah intro plates).
- `docs/art/shotlists/<id>.yaml`: One file per Motion / Title-Sequence Shot-List (`S01_INTRO_HERO`, `intro_s01`), including `video_clip` master metadata and credits safe-zone tables.

All YAML files must use `.yaml` (never `.yml`), match `id` exactly to the filename stem (`<id>.yaml`), contain zero em-dashes, and preserve Zero-Likeness, Zero-Living-Artist, and Zero-Baked-HUD-Text prompt hygiene.

---

## 1. Visual Profile Schema (`docs/art/profiles/<id>.yaml`)

| Field | Required | Type / Values | Notes |
|---|---|---|---|
| `id` | Yes | `string` (`vis_*`) | Matches filename stem `<id>.yaml`. |
| `characterName` | Yes | `string` | Canonical character display name. |
| `unitId` | Tier 1 | `string` (`sg2_*` / `npc_*`) | **Thin Spatial Map** unit identifier when applicable. |
| `voiceProfileId` | Optional | `string` (`vp_*`) | Paired **Voice Profile** ID. |
| `castingTier` | Yes | `'regular' \| 'recurring_guest'` | Tier 1 or Tier 2 casting tier. |
| `cultureVisualId` | Yes | `string` (`visual_*`) | Parent **Culture Visual Guide** ID. |
| `targetDebut` | Tier 2 | `string` | Target debut **Episode** (`ep01`, `ep07`, etc.). |
| `status` / `vaultStatus` | Optional | `string` | **Media Asset Vault** status summary. |
| `statusNotes` | Optional | `string` | Continuity or pending lock notes. |
| `layer1Identity` | Locked/Active | `string \| string[]` | Immutable Layer 1 facial geometry, hair, scars, build. |
| `gazeRule` | Optional | `string` | 180-degree bust gaze orientation note. |
| `layer2Overrides` | Optional | `string \| string[]` | Layer 2 wardrobe, patches, and loadout overrides. |
| `armorAndSilhouette` | Optional | `string[]` | Goa'uld/Jaffa armor specification lines. |
| `signatureWeapon` | Optional | `string` | Signature weapon specification. |
| `composableFormula` | Optional | `string` | Reusable `[Layer 1] + [Kit] + [Lighting]` template. |
| `turnaroundPrompt` | Optional | `string` | `3:2` studio turnaround prompt template. |
| `notes` | Optional | `string` | Special wave exclusion or continuity note. |
| `assets` | Yes | `ArtProfileAssetSpec[]` | Embedded `portrait` and `character_ref` specs (`[]` when pending). |

### Embedded `assets[]` Entry Fields

- `id` (`portrait_*` / `fullbody_*`), `kind` (`'portrait' | 'character_ref'`), `status` (`'locked' | 'pre_staged' | 'pending'`), `wave`, `kit`
- `r2Key`, `mimeType`, `sha256` (required once locked/pre-staged in R2)
- `size` (`'1024x1024' | '1024x1536'`), `background` (`'transparent' | 'opaque'`), `refs` (`string[]`), `refNote`, `promptLabel`, `prompt`

---

## 2. Backdrop & Plate Schema (`docs/art/backdrops/<id>.yaml`)

| Field | Required | Type / Values | Notes |
|---|---|---|---|
| `id` | Yes | `string` | Matches filename stem `<id>.yaml`. |
| `kind` | Yes | `'backdrop'` | Matches `MediaAssetKind: 'backdrop'`. |
| `category` | Yes | `'showcase_16_9' \| 'hero_scene' \| 'portrait_backdrop' \| 'intro_plate'` | Backdrop group (`hero_scene` uses Two-Stage Widescreen Pipeline). |
| `status` | Yes | `'locked' \| 'pre_staged' \| 'pending'` | Vault lock status. |
| `r2Key` | Yes | `string` | Canonical R2 object key (`backdrops/...`). |
| `mimeType` / `sha256` | Locked | `string` | Pinned Vault MIME type and SHA-256 digest. |
| `zoneId` | Portrait | `string` (`zone_*`) | Target spatial zone identifier. |
| `flippable` | Portrait | `boolean` | Horizontal mirror safety (`backdropFlip` allowed). |
| `basePerspective` | Optional | `string` | Vanishing-point direction (`receding rightward` / `receding leftward`). |
| `defaultBindings` / `overrideNotes` | Optional | `string` | `(zoneId, unitId)` default seat and `backdropFlip` rules. |
| `size` / `renderSize` / `background` | Optional | `string` | Target master size (`1536x864`, `1024x1024`, etc.), OpenAI render canvas (`1536x1024`), and `'opaque'`. |
| `refs` / `refSpec` / `workflowNotes` | Optional | `string[] \| string` | Reference inputs and Two-Stage Widescreen Pipeline notes (`1024x1024` squad-cluster `--ref` -> `1296x864` proportional scale + panoramic wing outpaint inside `1536x1024` -> `y = 80..944` `1536x864`). |
| `placement` / `visualComposition` | Showcase | `string` | Episode placement and visual composition notes (`showcase_16_9`). |
| `poiPatternNote` / `shotRef` | Optional | `string` | Pending POI `--ref` guidance or intro shot ID (`S01_INTRO_NN`). |
| `prompt` | Renderable | `string` | Verbatim image generation prompt (omitted only on `status: pending` stubs). |

---

## 3. Shot-List Schema (`docs/art/shotlists/<id>.yaml`)

| Field | Required | Type / Values | Notes |
|---|---|---|---|
| `id` | Yes | `string` | Matches filename stem `<id>.yaml` (`S01_INTRO_HERO`, `intro_s01`). |
| `kind` | Yes | `'shotlist'` | Registry document kind. |
| `title` / `description` | Optional | `string` | Sequence title and timing summary. |
| `planFile` / `audioTrack` | Sequence | `string` | Paired `docs/video/*.plan.json` and `music/*.mp3` master. |
| `duration` / `resolution` / `fps` / `totalFrames` | Sequence | `string \| number` | Master video output spec (`1920x1080`, `30`, `1801`). |
| `fadeInSec` / `fadeOutStartSec` / `fadeOutDurationSec` | Sequence | `number` | Master fade envelope timing. |
| `variants` | Optional | `Record<string, string>` | Episode-aware hero variant mapping. |
| `startKeyframePrompt` / `endKeyframePrompt` / `cameraMotionLightingPrompt` | Keyframe Anchor | `string` | Paired keyframe and motion cues (`S01_INTRO_HERO`). |
| `referenceAssets` | Optional | `Array<string \| object>` | Anchoring R2 vault keys and exclusions. |
| `shots` | Sequence | `ArtShotlistShotSpec[]` | Ordered shots (`id`, `window`, `transitionIn`, `plateR2Key`, `sourceSize`, `camera`, `notes`). |
| `videoMasters` | Sequence | `ArtVideoMasterSpec[]` | Clean textless `kind: 'video_clip'` R2 registry entries (`id`, `r2Key`, `kind`, `mimeType`, `sha256`, `episodeScopeAndNotes`). |
| `creditsSafeZones` | Optional | `ArtCreditsSafeZoneSpec[]` | `B-012` dynamic mod-credits safe-zone coordinates and contrast rules. |
