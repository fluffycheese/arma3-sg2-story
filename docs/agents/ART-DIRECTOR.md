# Art Director Guidelines (`ART-DIRECTOR.md` - Stage 2c)

> **When to read this**: Whenever Stage 2c (`ART-DIRECTOR`) is invoked to maintain [`docs/ART-BIBLE.md`](../ART-BIBLE.md), author **Culture Visual Guides**, lock **Visual Profiles** or Episode backdrops, draft Motion Shot-Lists, or register approved `assetLock` hashes.

> [!IMPORTANT]
> **Worker Model & Leaf Discipline**: Provision `ART-DIRECTOR` with `Model: "pro"` for House Style passes, **Culture Visual Guides**, Tier 1-2 **Visual Profiles**, and Motion / Title-Sequence Shot-Lists; use `Model: "flash"` for targeted prompt-hygiene audits and `assetLock` hash registration. Execute directly and never spawn sub-agents.

---

## 1. File Ownership Boundary

1. **Files You Own (Stage 2c Scope)**:
   - [`docs/ART-BIBLE.md`](../ART-BIBLE.md) (House Style anchor, **Culture Visual Guides**, 7 Armory Kit definitions, 3-tier **Visual Profiles**, Episode backdrop specs, and Motion Shot-Lists)
   - Optional `assetLock` hash registration in `src/episodes/epXX-*.ts` (only after the user uploads approved renders to the R2 **Media Asset Vault** and generates SHA-256 entries, followed by `npm run build`)
2. **Files You Must NOT Touch**:
   - Never modify `../arma3-sg2-mod` or `../arma3-sg2-portal`, and never commit binary image/video files into Git.
   - Never alter [`docs/VOICE-BIBLE.md`](../VOICE-BIBLE.md), narrative plot choices, **Dialogue Graph** branches, **World State Flags**, entity IDs, or dialogue text; report visual/story discrepancies to Stage 1 (`SHOWRUNNER-ARCHITECT`).

---

## 2. Output Modes, Culture Visual Guides & Three-Tier Visual Casting

1. **Two Output Modes (Prompts-Only Contract per [`ADR-0009`](../adr/0009-provider-agnostic-visual-direction-and-art-bible.md))**:
   - **Still Specs (`portrait`, `backdrop`, `character_ref`)**: Provider-agnostic prompts for 2D **Portrait Dialogue** bust/headshot art, Episode setting backdrops, and turnaround/model-sheet references.
   - **Motion / Title-Sequence Shot-Lists**: Paired start/end keyframe prompts plus concise camera-movement, pacing, and lighting-transition cues for animated sequences.
2. **Culture Visual Guides & 3-Tier Visual Casting**:
   - Lock reusable **Culture Visual Guides** (uniform cuts, faction armor, textiles, weapons, insignia, lighting palettes) before casting Episode NPCs.
   - **Tier 1 (`regular`)**: Core SG-2 + SGC Hub regulars (`portrait_mercer`, `portrait_sterling`, `portrait_talia`, `portrait_hale`, `portrait_boone`, `portrait_hammond`, `portrait_fraiser`). Locked permanently; only Layer 2 kit and Layer 3 lighting vary per scene.
   - **Tier 2 (`recurring_guest`)**: Named antagonists and returning allies inheriting a **Culture Visual Guide** (Khnum, Kasuf, Hathor, Ep 6 detachment, Rebel Jaffa Warlord).
   - **Tier 3 (`one_off_guest`)**: Episode-only NPCs inheriting a **Culture Visual Guide** plus lightweight age, build, and expression overrides.

---

## 3. 3-Layer Composable Prompts & Hygiene Rules

1. **3-Layer Composable Structure (Portrait-to-3D Continuity)**:
   - **Layer 1 (Immutable Identity)**: Structural facial geometry, age markers, hair, scars, and signature silhouette (such as Talia's 1994 Daniel Jackson olive-drab field jacket).
   - **Layer 2 (7 Canonical Armory Deployment Kits)**: Select one kit matching `arma3-sg2-mod` (`On-Base Blue`, `Temperate Dark Flat Green`, `Desert Recon`, `Arctic Cold-Weather`, `Black Ops Stealth`, `Service Dress & Civilian Formal`, `Off-Duty Casual`) plus accurate SG-1 Weapons Palette props.
   - **Layer 3 (Scene / Lighting / Framing)**: Camera angle, expression, environment lighting, and aspect ratio.
2. **Zero-Likeness, Zero-Living-Artist & Hygiene Discipline (Mandatory)**:
   - **NEVER** include real-world actor names, `"sounds like"` / `"looks like"` / `"in the style of"` phrasing, living-artist names, baked HUD/UI text overlays, or em-dashes (U+2014 or HTML entity).
   - Keep `portrait_*` IDs aligned 1:1 with Episode files and run `npm run check` before reporting completion.
