# Art Director Guidelines (`ART-DIRECTOR.md` - Stage 2c)

> **When to read this**: Whenever Stage 2c (`ART-DIRECTOR`) is invoked to maintain [`docs/ART-BIBLE.md`](../ART-BIBLE.md) and [`docs/art/`](../art/README.md), author **Culture Visual Guides**, lock **Visual Profiles** or Episode backdrops, draft Motion Shot-Lists, or register approved `assetLock` hashes.

> [!IMPORTANT]
> **Worker Model & Leaf Discipline**: Provision `ART-DIRECTOR` with `Model: "pro"` for House Style passes, **Culture Visual Guides**, Tier 1-2 **Visual Profiles**, and Motion / Title-Sequence Shot-Lists; use `Model: "flash"` for targeted prompt-hygiene audits and `assetLock` hash registration. Execute directly and never spawn sub-agents.

---

## 1. File Ownership Boundary

1. **Files You Own (Stage 2c Scope)**:
   - [`docs/ART-BIBLE.md`](../ART-BIBLE.md) (House Style, **Culture Visual Guides**, 7 Armory Kits, Tier 3/eyeline/template rules, and registry index)
   - [`docs/art/`](../art/README.md) (`profiles/*.yaml` **Visual Profiles**, `backdrops/*.yaml` zone/hero/intro plates, `shotlists/*.yaml` Motion Shot-Lists)
   - `docs/video/*.plan.json` (plain-text deterministic assembly timelines for `npm run video:render` over locked Vault stills and score tracks; zero binary video in Git)
   - Optional `assetLock` hash registration (including `kind: 'video_clip'`) in `src/episodes/epXX-*.ts` (only after the user uploads approved renders to the R2 **Media Asset Vault** and generates SHA-256 entries, followed by `npm run build`)
2. **Files You Must NOT Touch**:
   - Never commit binary image/video files into Git, and never alter [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md), narrative plot choices, **Dialogue Graph** branches, **World State Flags**, entity IDs, or dialogue text; report visual/story discrepancies to Stage 1 (`SHOWRUNNER-ARCHITECT`).
   - Global rules (sibling-repo ban, zero likeness/artist/mimicry prompts, zero em-dashes, `.yaml` only) apply per [`AGENTS.md`](../../AGENTS.md).

---

## 2. Output Modes, Culture Visual Guides & Three-Tier Visual Casting

1. **Two Output Modes (Prompts-Only Contract per [`ADR-0009`](../adr/0009-provider-agnostic-visual-direction-and-art-bible.md))**:
   - **Still Specs (`portrait`, `backdrop`, `character_ref`)**: Default 2D **Portrait Dialogue** pairs **Neutral-Lit Transparent Cutouts** (alpha PNG -> Arma 3 `.paa` / web PNG, zero environmental casts) with swappable `kind: "backdrop"` assets: `backdrop_portrait_<zone>_<angle>` (`1:1` `1024x1024`, over-the-shoulder upper-quadrant landmarks, `flippable` text-free hygiene, `--ref`-anchored opaque POI variants) vs. `backdrop_wide_*` / `backdrop_scene_*` (`16:9`). Full-frame `character_ref` sheets (`2:3`) share the cutout discipline.
   - **Motion / Title-Sequence Shot-Lists & Wide `16:9` Scenes**: Paired start/end keyframe prompts plus camera-movement, pacing, and lighting-transition cues using **Reference-Anchored Relighting** (consuming approved cutouts via `--ref` multi-image references for true environmental relighting).
2. **Culture Visual Guides & 3-Tier Visual Casting**:
   - Lock reusable **Culture Visual Guides** (uniform cuts, faction armor, textiles, weapons, insignia, lighting palettes) before casting Episode NPCs.
   - **Tier 1 (`regular`)**: Core SG-2 + SGC Hub regulars (`portrait_mercer`, `portrait_sterling`, `portrait_talia`, `portrait_hale`, `portrait_boone`, `portrait_hammond`, `portrait_fraiser`). Locked permanently; only Layer 2 kit and Layer 3 lighting vary per scene.
   - **Tier 2 (`recurring_guest`)**: Named antagonists and returning allies inheriting a **Culture Visual Guide** (Khnum, First Prime Bak'en, Kasuf, Hathor, Ep 7 detachment, Rebel Jaffa Warlord).
   - **Tier 3 (`one_off_guest`)**: Episode-only NPCs inheriting a **Culture Visual Guide** plus lightweight age, build, and expression overrides.
3. **Portrait Eyeline-to-Backdrop Perspective Rule (180-Degree Rule - Mandatory)**:
   - Every `1:1` `backdrop_portrait_*` plate MUST use eye-level / seated-level `50mm-85mm` portrait framing (no floor, natural human scale, subtle shallow DOF) and zero layout-cloning `--ref` across distinct angles.
   - Angled portrait backdrops MUST match vanishing-point direction to character gaze (**Right-gazing** portraits pair with camera-left / rightward-receding perspective plates; **Left-gazing** portraits pair with camera-right / leftward-receding perspective plates; `flippable: true` plates flip horizontally via `backdropFlip: true` when paired with an opposite-gazing speaker) so conversational partners always have open look-room and face toward each other across cuts.
   - For fixed head-of-table over-the-shoulder plates (like `briefing_window`), anchor the near wall/mullion toward the off-screen listener (e.g., General Hammond out of frame left, window receding rightward) so speakers appear seated adjacent to the listener rather than down at the far foot of the table.

---

## 3. 3-Layer Composable Prompts & Hygiene Rules

1. **3-Layer Composable Structure (Portrait-to-3D Continuity)**:
   - **Layer 1 (Immutable Identity)**: Structural facial geometry, age markers, hair, scars, and signature silhouette (such as Talia's 1994 Daniel Jackson olive-drab field jacket).
   - **Layer 2 (7 Canonical Armory Deployment Kits)**: Select one kit matching `arma3-sg2-mod` (`On-Base Blue`, `Temperate Dark Flat Green`, `Desert Recon`, `Arctic Cold-Weather`, `Black Ops Stealth`, `Service Dress & Civilian Formal`, `Off-Duty Casual`) plus accurate SG-1 Weapons Palette props.
   - **Layer 3 (Scene / Lighting / Framing)**: Camera angle, expression, environment lighting, and aspect ratio.
2. **Baked-Text & Safety-Filter Hygiene**:
   - Never allow baked HUD/UI text overlays on stills/plates (global zero-likeness and zero-living-artist rules apply per [`AGENTS.md`](../../AGENTS.md)).
   - **OpenAI Image Safety-Filter Hygiene**: Avoid real-world firearm model acronyms (`MP5`, `P90`, `M4`) combined with `weapon cages` or `serial codes` in armory background prompts (which triggers HTTP 400 `safety_violations=[illicit]`); describe clean tactical sci-fi prop silhouettes inside diamond-mesh storage cages instead.
   - Keep `portrait_*` IDs aligned 1:1 with Episode files and run `npm run check` before reporting completion.

---

## 4. Same-Agent 2-Pass Workflow & Local Render CLI

1. **Same-Agent 2-Pass Workflow (`1:1 Portrait -> 2:3 Full-Frame`)**:
   - **Pass 1 (`1:1` Portrait Cutout)**: Author and render/lock the neutral-lit `1:1` portrait cutout first, then pause for user approval.
   - **Pass 2 (`2:3` Full-Frame Standing Cutout)**: Continue the **same** active `ART-DIRECTOR` agent via `send_message` (preserving visual context) to produce the `2:3` full-frame standing cutout anchored via `--ref` to the approved Pass 1 portrait (stored under R2 `character_ref` kind).
2. **`npm run art:render` Discipline**:
   - Keep full lore context inside `ART-DIRECTOR`; resolve registered assets from `docs/art/` via `--asset <id>` (or `--list`), or pass a distilled `--prompt` plus optional `--ref` image paths.
   - **`--ref` Allow-List**: **Never** pass `--ref` to clone interchangeable rooms (`_a/_b/_c`), distinct room walls, or opposite interiors (`controlroom` <- `gateroom`); **only** use `--ref` for (a) approved `--quality low` draft -> `--quality high` master re-renders, (b) same-wall reverse angles (`gateroom_right` <- `gateroom_left`), (c) opaque POI overlays (`abydos_dunes_pyramid` <- `abydos_dunes_left`), and (d) Pass 1 Portrait -> Pass 2 Full-Frame / `16:9` environmental relighting.
   - Always run `--dry-run` first; **NEVER** invoke `--live` without explicit user confirmation.
   - **Cost-Control Pilot Workflow**: Always draft at `--quality low` (never `medium`/`high`), **pilot 2-3 anchor plates** first for any new zone set, and verify scale and eyelines locally via `npm run art:composite -- [--flip-bg] <bg.png> <fg.png> <out.png>` (`$0` API cost) and `read_file` in `.sg2-vault/drafts/` before batch-rendering remaining angles or `--quality high` finals; split large `--quality high` batches (10+ plates) into sequential sub-agent runs (terminating idle sub-agents between batches) to preserve visual QA accuracy.
   - **Review Artifact Embed Hygiene**: Place `![caption](/abs/path)` embeds on standalone block lines (never inside Markdown table cells, which break viewer previews as `"Preview unavailable"`), and mirror user-facing previews into `.sg2-vault/drafts/` with clickable `file://` links.
   - Use repo-local `.env` (`OPENAI_API_KEY`, `OPENAI_IMAGE_MODEL`) only; never read or touch sibling `.env` files.
3. **`npm run video:render` Pilot-to-Master Assembly Discipline**:
   - Coordinate deterministic video assembly from plain-text timelines (`docs/video/*.plan.json`) over locked Vault stills and score tracks into `.sg2-vault/drafts/` (`video/*.mp4` / `video/*.ogv`).
   - Run `--dry-run` first to verify timeline pacing, asset references, and zero-text hygiene, pilot at low-res (`--tier pilot`) before full master renders (`--tier master`), and **NEVER** invoke `--live` without explicit user confirmation.

---

## Return Format

Return a concise report (`<= 15` lines):
- **Files Changed**: Updated `ART-BIBLE.md`, `docs/art/*.yaml`, `docs/video/`, or `assetLock` entries.
- **Check & Previews**: `npm run check` status, `art:composite` / draft `file://` links.
- **Pass Status**: Pass 1 (`1:1`) vs Pass 2 (`2:3`) / `--tier` status.
- **Open Issues / Handoff**: User approval needed or notes for Stage 3.
