# SG-2 Visual Direction & Art Bible (`ART-BIBLE.md`)

Provider-agnostic visual specification for House Style, **Culture Visual Guides**, 7 Armory Kits, 3-tier **Visual Profiles**, **Neutral-Lit Transparent Cutouts**, **Swappable Zone Backdrops**, `16:9` scenes, and **Motion Shot-Lists** owned by Stage 2c (`ART-DIRECTOR`) per [`ADR-0008`](adr/0008-external-media-asset-vault-and-hybrid-voice-overrides.md), [`ADR-0009`](adr/0009-provider-agnostic-visual-direction-and-art-bible.md), and [`ADR-0012`](adr/0012-structured-registries-and-owner-split-episode-files.md).

Structured asset registries and verbatim prompts live in [`docs/art/`](art/README.md) (`profiles/*.yaml`, `backdrops/*.yaml`, `shotlists/*.yaml`); approved binaries stay outside Git in R2 (`sg2-media-vault`) pinned via `assetLock`.

---

## 1. House Art Style Lock, Two-Layer Cutout Standard, Aspect Ratios & Negative Rules

### 1.1 Core House Art Style (Reverse-Engineered from Locked Vault Assets)

All assets MUST share the visual language derived from the 5 frozen **SG-2** anchor portraits (`portrait_mercer`, `portrait_sterling`, `portrait_talia`, `portrait_hale`, `portrait_boone`) and tonal anchor `khnum_shipyard.png`:

- **Medium & Ink:** Gritty inked graphic-novel digital illustration with bold, varied-weight charcoal-black ink contours (`#0b0f14` shadows) on `1:1` / `2:3` cutouts and subtle ink cross-hatching across fabric folds, weathered skin creases, and beard stubble.
- **Wide Vista Chiaroscuro (`~20-24%` Scale):** `1536x1024` -> `1536x864` hero vistas match `khnum_shipyard.png`: `~65-70%` `#0b0f14` dark shadow weight, desaturated pigments, fine charcoal grit without thick sticker outlines, dense haze, and 3 depth planes (`Shadowed Outcrop -> Hazy Midground Gulf -> Distant POI`). Wide base renders omit `2:3` cutout `--ref`s and `hero_gate_room.png` (§6.1).
- **Surface Grit & Dual-Tone Lighting:** Painterly cel-shading across brushed steel, concrete, Cordura, tweed, sandstone, and obsidian/gold. Wide `16:9` scenes, **Motion Shot-Lists**, and locked **SGC Hub** anchors balance warm amber/ochre key light (`#f59e0b` / `#b45309`) against cool cyan-teal rim light (`#38bdf8` / `#0284c7`) in `#0b0f14`/`#111822`/`#172130` shadows with occasional CRT phosphor-green (`#22c55e`) accents, matching `arma3-sg2-portal` zero-radius CRT frames.

### 1.2 Two-Layer Cutout Standard & Same-Agent 2-Pass Workflow

Default 2D **Portrait Dialogue** composites transparent character cutouts over blank opaque `zoneId` plates; `16:9` scenes and motion keyframes reuse approved cutouts via `--ref` for **Reference-Anchored Relighting**.

- **Neutral-Lit Transparent Cutout (`1:1` Portraits & Off-World Variants):** `1024x1024` master (`512x512` runtime) transparent alpha PNG. Balanced neutral studio comic key light from slightly above-front, bold `#0b0f14` outlines, crisp silhouette separation, and **zero baked cyan CRT, green phosphor, or orange environmental casts** (handheld emissives like Hale's tablet stay tightly localized to screen/knuckles).
- **`2:3` Full-Frame Standing Cutout (`character_ref`):** `1024x1536` vertical transparent alpha PNG, zero floor shadows or rooms, centered unbroken head-to-boots silhouette with clean edge margins, neutral lighting, full footwear, holsters, harnesses, patches, scarves, and signature weapons/props.
- **Same-Agent 2-Pass Workflow (`1:1 Portrait -> 2:3 Full-Frame`):** (1) Pass 1: preview (`--dry-run`, then `--live` only after explicit user confirmation) the `1024x1024` cutout to lock face, hair, and torso kit, then pause for user approval. (2) Pass 2: continue the **same** active `ART-DIRECTOR` agent via `send_message` to render `1024x1536` `fullbody_*` anchored via `--ref` to Pass 1.
- **Stateless Render CLI (`npm run art:render`):** Resolves `--asset <id>` (or `--list`) from `docs/art/`, or inline `--prompt`/`--prompt-file`, using repo-local `.env` and writing to `.sg2-vault/drafts/`. Always preview `--dry-run` first; `--live` requires `--confirm` / `SG2_ALLOW_LIVE=1`.

```bash
npm run art:render -- --list
npm run art:render -- --asset portrait_hammond --quality medium --dry-run
npm run art:render -- --asset fullbody_hammond_onbase --ref .sg2-vault/drafts/portrait_hammond.png --dry-run
```

### 1.3 Aspect Ratios & Framing Standards

| `MediaAssetKind` | Aspect & Size | Framing & Composition Rules |
|---|---|---|
| `portrait` | `1:1` (`1024x1024` / `512x512`) | Head-and-shoulders bust (mid-torso for props), subtle 3/4 turn, eyes near upper-third. Locked cutouts and off-world variants render as **Neutral-Lit Transparent Cutouts** (alpha PNG, zero background casts). |
| `character_ref` | `2:3` (`1024x1536`) / `3:2` (`1536x1024`) | Centered head-to-boots transparent alpha cutout anchored via `--ref` to the `1:1` portrait. Optional `3:2` turnaround sheets use flat `#172130` bunker-grey. |
| `backdrop` | `1:1` (`1024x1024`) or `16:9` (`1536x864`, `1920x1080`, `1536x1024`, `1376x768`) | **Portrait (`backdrop_portrait_<zone>_<angle>`):** `1:1` blank opaque plate, upper-quadrant landmarks (`y=40..620`), clear lower-center (`x=280..740`, `y=680..1024`). **Wide Stage (`backdrop_wide_<zone>_<angle>`):** `1536x1024`. **Episode Scenes (`backdrop_scene_<slug>`):** `1536x864` lossless `16:9` via §6.1 pipeline. |
| Motion Keyframe | `16:9` (`1920x1080` or `1376x768`) | Matching House Style and ink weight; consumes cutouts via `--ref` for environmental relighting across start/end keyframes. |

### 1.4 Standard Negative Prompt Rules

- **UI:** No baked HUD text, CRT scanlines, nameplates, reticles, frame borders, stamps, watermarks, or signatures.
- **Style:** No photorealism, glossy 3D plastic skin, flat cartoon vectors, un-textured cel animation, or soft airbrushing erasing ink lines.
- **Cutouts (`portrait` / `character_ref`):** No walls, bunker corridors, floor shadows, baked cyan/orange ambient rim wash, or cropped boots/headgear.
- **Backdrops (`backdrop_portrait_*` / `backdrop_wide_*`):** No characters, silhouettes, crowds, hovering heads, dead-center tables/pillars, or readable text/digits on `flippable: true` plates.

### 1.5 Zero-Likeness & Zero-Living-Artist Hygiene Policy

All prompts in `docs/ART-BIBLE.md`, `docs/art/**/*.yaml`, and `src/episodes/epXX/` are strictly provider-agnostic and likeness-safe:
1. **Zero Real-World Names:** NEVER include real actor, model, or living-artist names in positive or negative prompts.
2. **Zero Impersonation Phrasing:** NEVER use celebrity likeness shortcuts or mimicry phrasing; specify facial geometry, age markers, hair, wardrobe, ink weights, and lighting directly.
3. **3-Layer Composable Structure:** `[Layer 1: Immutable Identity] + [Layer 2: Armory Kit & Props] + [Layer 3: Scene, Lighting & Framing]`.

---

## 2. Culture Visual Guides (`visual_*`)

| Culture ID | Scope & Origin | Uniform Cuts, Armor & Textiles | Insignia, Props & Hardware | Lighting & Palette |
|---|---|---|---|---|
| `visual_sgc_usaf` | Earth USAF / Navy **SGC Hub** personnel | Heavy cotton-ripstop BDUs (slate blue on base; dark olive-green, desert tan, arctic white, or matte stealth charcoal off-world), raised stand collars, black Cordura MOLLE vests, PASGT helmets or headsets. Service Dress: dark navy wool, white shirt, tie. | Circular **SGC** winged-sword & subdued US flag patches; collar/epaulette rank; drop-leg holsters, C4 pouches, **GDO** transmitters, US/NATO small arms. | Cool `#38bdf8` CRT/Gate rim + warm `#f59e0b` tungsten key; deep `#0b0f14` shadows. |
| `visual_sgc_civilian_academic` | Earth scholars, medical & R&D specialists | Tailored 1990s textiles: brown herringbone tweed blazers, Oxford shirts, muted ties, or white lab coats over SGC tees/scrubs; leather boots, field satchels; vests fit slightly awkwardly over lapels. | Gold-capped fountain pens in chest pockets, wire-frame spectacles, Cartouche rubbings, stethoscopes, caduceus badges, multimeters, diagnostic tablets. | Warm wool/linen or crisp white vs. cool `#38bdf8` CRT reflections on glasses/metal. |
| `visual_abydonian` | Abydos (desert & quarry culture) | Hand-loomed natural cotton/linen wraps, loose earth-toned tunics (ochre, terracotta, faded charcoal, bleached sand), headscarves, cross-woven neck scarves; salvaged SGC webbing or gifted Earth jackets (**Talia**). | Incised Pre-Ra sandstone tablets, brass oil lamps, woven geometric trims. | Warm golden-ochre torchlight & sandstone (`#f59e0b`, `#b45309`) vs. slate shadows & dusk rim. |
| `visual_jaffa` | Chulak & Goa'uld vassal warriors | Matte steel-grey/gunmetal & tarnished bronze scale mail, segmented pauldrons, bracers, leather kilts; **House Khnum `Ram-Guard` variant** (`Stargate ARMA Beta` parity) uses **crimson/furnace-red enameled scale & plate armor + commander cloak** (`ep06`, `ep08`, `ep10`). Folding serpent/jackal helmets or bare scarred heads. | Gold (First Prime) or black-iron forehead emblems; embossed sigils; brass-and-obsidian **Ma'tok** staves and wrist **`zat'nik'tel`** sidearms. | Torch amber, plasma flare (`#f59e0b`), steel vs. furnace-red highlights, smoky haze. |
| `visual_goauld` | System Lords & Underlords | Hammered obsidian-black sculpted armor & ceremonial robes with antique-gold filigree, geometric pauldrons, animal-totem breastplates, high collars, split capes, silk vestments. | Patron-beast helmets (curled ram horns for **Lord Khnum**) with glowing amber eye slits; gold ribbon devices (`kara kesh`); gilded scepters; glowing **Naquadah** obelisks. | Theatrical chiaroscuro: fierce molten lava/amber under-lighting (`#f59e0b`, `#ef4444`) vs. obsidian black. |

---

## 3. Canonical Armory Deployment Kits & SG-1 Weapons / Props Palette

Maintains 1:1 parity with `../arma3-sg2-mod/docs/armory-loadouts.md` (`kit_01_onbase`..`kit_07_casual`) using **Season Core Modpack** items.

### 3.1 The 7 Canonical Armory Deployment Kits

| Visual Kit ID | Mod ID | Deployment Kit | Squad-Wide Uniform, Vest & Headgear Rules | Character Overrides (Full Variant Specs in `docs/art/profiles/vis_*.yaml`) |
|---|---|---|---|---|
| `kit_on_base_blue` | `kit_01_onbase` | **On-Base Blue** | Unarmored flip-safe **SGC Hub** utilities: flat slate-blue (`#3b4d63`) cotton-ripstop BDU shirt & cargo trousers, plain black web belt, matte black boots, emblem-only circular sleeve patches (zero readable letters/numbers/nameplates), bare empty hands (zero weapons, holsters, vests, C4 pouches, headsets, bandoliers, gloves, or handheld props). | **Hammond:** USAF Service Dress (2 silver stars/epaulette). **Fraiser:** white lab coat, caduceus, stethoscope over olive tee (Captain bars) or scrubs. **Mercer:** open-collar slate-blue BDU over dark navy tee, sleeves down (`portrait_mercer_onbase`, `fullbody_mercer_onbase`). **Hale:** slate-blue BDU buttoned cleanly to collar, crisp cuffs (`portrait_hale_onbase`, `fullbody_hale_onbase`). **Boone:** slate-blue BDU over dark navy tee, sleeves rolled to mid-forearm (`portrait_boone_onbase`, `fullbody_boone_onbase`). **Sterling:** unarmored brown herringbone tweed blazer, powder-blue Oxford, tan-grey tie, 2 upright gold pens in blazer breast pocket + slate-blue BDU trousers (`portrait_sterling_onbase`, `fullbody_sterling_onbase`). **Talia:** open weathered 1994 olive jacket (left-shoulder repair patch, blank olive chest strip) over plain white ribbed tank top + slate-blue BDU trousers, zero scarf (`portrait_talia_onbase`, `fullbody_talia_onbase`). |
| `kit_temperate_green` | `kit_02_temperate` | **Temperate Dark Flat Green** | **Fresh Quartermaster Standard:** solid unpatterned dark flat olive-green (`#3D4A30` mid, `#2A3321` shadow, `#4F5E3F` highlight) BDU jacket & trousers (zero camo, fading, or mud). Fold/stand collar over olive tee, covered placket, **Left sleeve = `SGC` patch**, **Right sleeve = `SG-2` patch**, matte charcoal-black Cordura vest (`#1C2126`), black rigger belt, matte black combat boots, PASGT/headset. | **Talia (sole weathered exception):** Daniel Jackson's faded 1994 olive jacket (cuffed sleeves, left-shoulder repair patch) + brown scarf under clean matte-black harness (zero center-chest SGC patch) + `#3D4A30` trousers, satchel, drop-leg `Beretta M9`, empty hands. **Jules:** tweed blazer/tie under `#1C2126` vest (2 upright gold pens) + `#3D4A30` trousers. **Boone:** diagonal brass ammo bandolier. **Hale:** 4 symmetrical C4 chest pouches + closed belt pouch + `1997 M4A1`. |
| `kit_desert_recon` | `kit_03_desert` | **Desert Recon** | **1990s US 3-color Desert Camo (`DCU`)** BDUs with light sandstone dust, `SGC`/`SG-2` patches, black/tan rigs, tan boots. **1997 TV Hero 'Faces & Hair Uncovered' Rule:** faces, hair, scars, Mercer's headset, and Jules's glasses stay 100% uncovered (shemaghs/goggles on neck ONLY; zero helmets/masks). | **`talia_abydos` (`ep01`):** weathered 1994 olive jacket + scarf over Abydonian tunic/leg wraps, worn boots, crossbody satchel (no SGC vest/patches, hands empty). **`talia_desert`:** `DCU` BDU + scarf + clean black harness (no chest patch), satchel, `Beretta M9`, hands empty. **Jules:** tan-dusted tweed/Oxford, 2 gold pens, `DCU`/khaki trousers. **Hale/Boone:** `DCU` preserving C4 pouches (`M4A1`) and brass bandolier (`M249 SAW`). |
| `kit_arctic` | `kit_04_arctic` | **Arctic Cold-Weather** | Insulated **white & slate-grey alpine parkas** with frost-rimmed hoods **pushed back cleanly behind shoulders/collar**, snow-camo trousers, winter boots, matte charcoal rigs (`ep08`). **'Faces & Hair Uncovered' Rule:** zero raised hoods, helmets, goggles over eyes, or balaclavas. | **Talia:** alpine parka (hood back) + scarf + clean black harness (no chest patch), satchel, `Beretta M9`, hands empty. **Hale:** parka + 4 symmetrical C4 pouches + fingerless/cold gloves + `M4A1`. **Boone:** parka + diagonal brass bandolier + `M249 SAW`. *(Jules omitted post-`ep01` abduction; keep glasses uncovered if rendered.)* |
| `kit_black_ops` | `kit_05_stealth` | **Black Ops Stealth** | Matte charcoal/black low-vis fatigues, monochrome dark-grey SGC patches, stripped plate carriers, watch caps or stealth helmets, suppressed rigs. | **Talia:** charcoal low-vis jacket + dark-dyed scarf. **Jules:** charcoal shirt under low-vis vest (pens stowed in zipped pouch). **Hale:** fingerless gloves, dimmed diagnostic tablet. |
| `kit_service_formal` | `kit_06_formal` | **Service Dress & Formal** | Formal dress uniforms for inquiries and ceremonial **Episode Debriefs**. | **Mercer, Hale, Hammond, Fraiser:** dark navy USAF Service Dress. **Boone:** Navy Service Dress Blues (MCPO) or charcoal suit. **Jules:** dark charcoal suit, striped tie, pocket pen. **Talia:** dark civilian blazer/trousers + folded scarf. |
| `kit_off_duty` | `kit_07_casual` | **Off-Duty Casual** | Grounded 1997 civilian wear in SGC quarters or off-base scenes. | **Mercer:** flannel/leather flight jacket. **Jules:** knit cardigan/tweed. **Hale:** green nylon windbreaker. **Boone:** canvas deck jacket/olive hoodie. **Hammond:** polo & khakis. **Fraiser:** plum/slate knit sweater. **Talia:** 1997 denim jacket or earth-toned sweater + scarf. |

### 3.2 Canonical SG-1 Weapons & Signature Props Palette

- **`HK MP5A3` / `FN P90` / `M4A1` / `M16A2` / `G36`:** Standard SGC 9mm SMGs (`ep01_abydos_quarry.png`), 5.7mm top-mag PDWs, and 5.56mm carry-handle/rail carbines.
- **`M249 SAW` & `Beretta M9`:** Belt-fed 5.56mm LMG with drum box (**Boone** bandolier pairing) and standard 9mm matte-black service pistol in drop-leg/belt holsters.
- **Character Signature Props:** **Hale**'s 4 symmetrical matte-olive **C4** chest blocks and shockproof **cyan-glowing (`#38bdf8`) Naquadah Diagnostic Tablet** (bio portrait only); **Jules**'s worn leather field satchel + upright **gold-capped fountain pens**; **Talia**'s **Carved Abydonian Sandstone Tablet** (bio portrait only).
- **`Ma'tok Staff Weapon` & `Zat'nik'tel`:** Sleek narrow 1990s Jaffa plasma lance with compact **four-petal closed almond-pod metallic emitter** (`~1.6x-2x` shaft width, narrower than forearm, blunt closed tip; First Primes add tight swept-back collar sleeve), slender ribbed gunmetal-and-bronze shaft (`~38mm`), and blunt cylindrical counterweight capsule (zero spear spikes; strictly forbid wide lantern heads, fantasy orbs, or splayed trident wings). Coiled serpentine brass-and-obsidian `Zat` wears at wrist or hip.

---

## 4. Tier 1 Series Regulars (`Visual Profiles` - Index)

All 7 Tier 1 (`regular`) profiles live in `docs/art/profiles/<id>.yaml` (`14` Wave 1 locked + `12` Wave 2 Desert + `8` Wave 3 Arctic + `10` Wave 4 On-Base Blue + `2` Temperate Hands-Free; `49` total profile assets across Tiers 1-2). Never alter Layer 1 Immutable Identity traits across **Episodes**.

| Profile YAML | Character & Unit | Locked / Pre-Staged Cutout Asset IDs |
|---|---|---|
| [`vis_mercer`](art/profiles/vis_mercer.yaml) | Maj. Cal Mercer (`sg2_mercer`) | `portrait_mercer`, `fullbody_mercer_temperate`, `portrait_mercer_desert`, `fullbody_mercer_desert`, `portrait_mercer_arctic`, `fullbody_mercer_arctic`, `portrait_mercer_onbase`, `fullbody_mercer_onbase` |
| [`vis_sterling`](art/profiles/vis_sterling.yaml) | Dr. Julian Sterling (`sg2_sterling`) | `portrait_sterling`, `fullbody_sterling_temperate`, `portrait_sterling_desert`, `fullbody_sterling_desert`, `portrait_sterling_onbase`, `fullbody_sterling_onbase` |
| [`vis_talia`](art/profiles/vis_talia.yaml) | Talia of Abydos (`sg2_talia`) | `portrait_talia`, `fullbody_talia_temperate`, `portrait_talia_temperate`, `portrait_talia_abydos`, `fullbody_talia_abydos`, `portrait_talia_desert`, `fullbody_talia_desert`, `portrait_talia_arctic`, `fullbody_talia_arctic`, `portrait_talia_onbase`, `fullbody_talia_onbase` |
| [`vis_hale`](art/profiles/vis_hale.yaml) | Capt. Simon Hale (`sg2_hale`) | `portrait_hale`, `fullbody_hale_temperate`, `portrait_hale_temperate`, `portrait_hale_desert`, `fullbody_hale_desert`, `portrait_hale_arctic`, `fullbody_hale_arctic`, `portrait_hale_onbase`, `fullbody_hale_onbase` |
| [`vis_boone`](art/profiles/vis_boone.yaml) | MCPO Mac Boone (`sg2_boone`) | `portrait_boone`, `fullbody_boone_temperate`, `portrait_boone_desert`, `fullbody_boone_desert`, `portrait_boone_arctic`, `fullbody_boone_arctic`, `portrait_boone_onbase`, `fullbody_boone_onbase` |
| [`vis_hammond`](art/profiles/vis_hammond.yaml) | Maj. Gen. George Hammond (`npc_hammond`) | `portrait_hammond`, `fullbody_hammond_onbase` |
| [`vis_fraiser`](art/profiles/vis_fraiser.yaml) | Dr. Janet Fraiser (`npc_fraiser`) | `portrait_fraiser`, `fullbody_fraiser_onbase` |

---

## 5. Tier 2 Recurring Guests & Tier 3 Inheritance Rules

### 5.1 Registered Tier 2 Slots (`recurring_guest`)

| Profile YAML | Character | Culture | Debut | Status & Asset IDs |
|---|---|---|---|---|
| [`vis_khnum`](art/profiles/vis_khnum.yaml) | Lord Khnum | `visual_goauld` | `ep01`/`ep08`/`ep10` | Style-locked (`khnum_shipyard.png`); `portrait_khnum` pending |
| [`vis_baken`](art/profiles/vis_baken.yaml) | First Prime Bak'en | `visual_jaffa` | `ep01` | Locked in R2 (`portrait_baken`, `fullbody_baken`) |
| [`vis_kasuf`](art/profiles/vis_kasuf.yaml) | Elder Kasuf | `visual_abydonian` | `ep01` | Pre-staged in R2 (`portrait_kasuf`, `fullbody_kasuf`) |
| [`vis_hathor`](art/profiles/vis_hathor.yaml) | Hathor | `visual_goauld` | `ep07` | Pending `ep07` Stage 2c |
| [`vis_ep07_detachment`](art/profiles/vis_ep07_detachment.yaml) | Ep 7 Female **Guest Detachment** | `visual_sgc_*` | `ep07` | Pending `ep07` Stage 1 |
| [`vis_rebel_warlord`](art/profiles/vis_rebel_warlord.yaml) | Rebel Jaffa Warlord | `visual_jaffa` | `ep09` | Pending `ep09` Stage 2c |

### 5.4 Tier 3 One-Off Guest Inheritance Rules (`one_off_guest`)

Episode-only NPCs (Abydonian quarry lookouts, coerced P3X-412 miners, patrol Jaffa in **Yielded State**, Cheyenne Mountain guards and lab technicians) do NOT receive custom `character_ref` turnaround sheets. Compose their `1:1` **Portrait Dialogue** prompts using:

```text
[Culture Visual Guide Base: visual_*]
+ 3 Lightweight Overrides: (1) ageRange & build, (2) distinguishing hair / scar / facial expression, (3) local kit / prop variant
+ [House Style Lock + Scene Key/Rim Lighting + Standard Negative Rules]
```

If a Tier 3 NPC returns in a subsequent **Episode**, promote them to §5.1 (Tier 2 `recurring_guest`) and generate a dedicated `character_ref` sheet.

#### Registered Episode 1 Tier 3 Profiles (`one_off_guest`)

| Profile YAML | Character & Unit | Culture | Gaze & Asset ID |
|---|---|---|---|
| [`vis_ep01_greeter`](art/profiles/vis_ep01_greeter.yaml) | Abydonian Gate Greeter (`npc_abydos_greeter`) | `visual_abydonian` | Right-gazing `10-15 deg`; `portrait_ep01_greeter_right` (pre-staged in R2) |
| [`vis_ep01_watcher`](art/profiles/vis_ep01_watcher.yaml) | Abydonian Watcher Scout (`npc_abydos_watcher`) | `visual_abydonian` | Right-gazing `10-15 deg`; `portrait_ep01_watcher_right` (pre-staged in R2) |
| [`vis_ep01_scribe`](art/profiles/vis_ep01_scribe.yaml) | Nagada Scribe (`npc_nagada_scribe`) | `visual_abydonian` | Right-gazing `10-15 deg`; `portrait_ep01_scribe_right` (pre-staged in R2) |
| [`vis_ep01_hostage`](art/profiles/vis_ep01_hostage.yaml) | Escaped Abydonian Hostage (`npc_abydos_hostage`) | `visual_abydonian` | Right-gazing `10-15 deg`; `portrait_ep01_hostage_right` (pre-staged in R2) |
| [`vis_ep01_ramguard_leader`](art/profiles/vis_ep01_ramguard_leader.yaml) | Ram-Guard Patrol Leader (`npc_ramguard_leader`) | `visual_jaffa` | Right-gazing `10-15 deg`; `portrait_ep01_ramguard_leader_right` (pre-staged in R2) |

---

## 6. Episode Backdrops, Swappable Zone Backdrops & Motion Shot-Lists

### 6.1 `16:9` Showcases & Season 1 Hero Wide Scenes (`1536x864`)

#### `16:9` Backdrop Master Prompt Template (For New Episodes `ep02`-`ep09`)

> `Gritty inked graphic-novel digital illustration, 16:9 widescreen cinematic establishing shot. [Scene Architecture, Biome & Canon Props], [Focal Character / Squad Silhouette & Placement], [Atmospheric Weather / Dust / Mist]. Bold charcoal-black ink linework, painterly cel-shading, weathered surface textures, warm amber/ochre focal light balanced against cool cyan-teal rim highlights and deep obsidian shadows (#0b0f14). Negative: no baked-in HUD text, no CRT scanlines, no frame borders, no watermarks, no photorealism, no flat cartoon vector.`

**Two-Stage Widescreen Pipeline (`backdrop_scene_*`):** Base `1536x1024` environments omit `2:3` cutout `--ref`s and `hero_gate_room.png` to preserve `~20-24%` base (`~22-30%` `16:9`) **SG-2** figure scale on Plane 1 (`x=26%..48%`), vast hazy Plane 2 midground, and distant Plane 3 POI (`x=56%..94%`). Stage (a) refines a cropped `1024x1024` squad cluster via portrait/fullbody `--ref`s; Stage (b) scales to `1296x864`, outpaints panoramic wings in `1536x1024`, and extracts lossless `1536x864` (`y=80..944`). Gate Room hero finale splits Version A (`ep00`/`ep01`, Sterling) and Version B (`ep02`-`ep10`, Talia) across identical windowless concrete silo wings (see [`docs/art/README.md`](art/README.md)).

| Backdrop YAML | Category | Scope / Kit |
|---|---|---|
| [`hero_gate_room`](art/backdrops/hero_gate_room.yaml) | `showcase_16_9` | Primary **SGC Hub** showcase |
| [`ep01_abydos_quarry`](art/backdrops/ep01_abydos_quarry.yaml) | `showcase_16_9` | `ep01` quarry combat anchor |
| [`khnum_shipyard`](art/backdrops/khnum_shipyard.yaml) | `showcase_16_9` | `ep10` tonal anchor |
| [`backdrop_scene_sgc_gate_hero_sterling`](art/backdrops/backdrop_scene_sgc_gate_hero_sterling.yaml) | `hero_scene` | Gate Room Finale Version A (`ep00`/`ep01`) |
| [`backdrop_scene_sgc_gate_hero_talia`](art/backdrops/backdrop_scene_sgc_gate_hero_talia.yaml) | `hero_scene` | Gate Room Finale Version B (`ep02`-`ep10`) |
| [`backdrop_scene_ep01_abydos_pyramid`](art/backdrops/backdrop_scene_ep01_abydos_pyramid.yaml) | `hero_scene` | `ep01` Desert Recon (Slot 4 Sterling) |
| [`backdrop_scene_ep02_forest_mine`](art/backdrops/backdrop_scene_ep02_forest_mine.yaml) | `hero_scene` | `ep02` Temperate (P3X-412) |
| [`backdrop_scene_ep04_misty_swamp`](art/backdrops/backdrop_scene_ep04_misty_swamp.yaml) | `hero_scene` | `ep04` Temperate (pixel-locked `ep02`) |
| [`backdrop_scene_ep07_hathor_palace`](art/backdrops/backdrop_scene_ep07_hathor_palace.yaml) | `hero_scene` | `ep07` Desert (`talia_desert`) |
| [`backdrop_scene_ep08_arctic_hatak`](art/backdrops/backdrop_scene_ep08_arctic_hatak.yaml) | `hero_scene` | `ep08` Arctic (`kit_arctic`) |
| [`backdrop_scene_ep10_volcanic_shipyard`](art/backdrops/backdrop_scene_ep10_volcanic_shipyard.yaml) | `hero_scene` | `ep10` Temperate (P9X-777 dual Ha'tak) |
| [`backdrop_scene_sgc_observation_finale`](art/backdrops/backdrop_scene_sgc_observation_finale.yaml) | `hero_scene` | `ep00` Observation Window cold open |

### 6.2 Multi-Angle & Flippable Portrait Backdrops (`1:1`, `1024x1024`)

1. **Eye-Level `50mm-85mm` Framing & 1997 SGC Realism:** Cropped strictly above floor level (zero floors or ramp railings), subtle shallow DOF, human-scale fixtures grounded below frame. **SGC Hub** plates use light-to-mid-grey painted concrete, grey steel conduits, and cool-white rectangular fluorescent panels (never dark orange submarine corridors).
2. **Flip-Safety & Anti-Cloning:** `flippable: true` plates forbid readable text, numerals, and asymmetric canon geometry so `backdropFlip: true` mirrors cleanly; `flippable: false` canon plates (`briefing_*`, `gateroom_*`, `sgc_controlroom*`) never flip. Never pass `--ref` across interchangeable rooms (`infirmary_a/b/c`, `armory_a/b`), distinct Briefing walls, or opposite interiors (`controlroom` <- `gateroom`). Off-world POI plates (`abydos_dunes_pyramid`, `abydos_minecamp`, `temperate_forest_mine`) anchor via `--ref` to `_left`/`_right` in a 2-layer stack.
3. **180-Degree Eyeline Pairing:** Rightward-receding plates pair natively with **Right-gazing** portraits (`hale`, `boone`, `hammond`, `fraiser`); leftward-receding plates pair natively with **Left-gazing** portraits (`mercer`, `sterling`, `talia`). Flip `flippable: true` plates for opposite-gazing speakers; `flippable: false` plates bake direction natively (`briefing_window` shoots camera-left receding rightward).

#### Deterministic `(zoneId, unitId)` Binding & Portrait Backdrop Index

| `zoneId` (`flippable`) | Default Bindings & Flip Rules (`docs/art/backdrops/*.yaml`) | Registry YAMLs |
|---|---|---|
| `zone_sgc_elevator` (`false`) | `mercer` -> `briefing_stairs`; `hammond` (`sgc_intercom`) -> `controlroom_idle` (`controlroom` active). | (Shares `briefing_stairs` / `controlroom_idle`) |
| `zone_sgc_controlroom` (`false`) | Standby (`ep00`) -> `controlroom_idle`; active Gate -> `controlroom`; never flip. | [`sgc_controlroom`](art/backdrops/backdrop_portrait_sgc_controlroom.yaml), [`sgc_controlroom_idle`](art/backdrops/backdrop_portrait_sgc_controlroom_idle.yaml) (`backdrop_portrait_sgc_controlroom`, `backdrop_portrait_sgc_controlroom_idle`) |
| `zone_sgc_malpbay` (`true`) | `malpbay` (`rightward`); `backdropFlip: true` for Left-gazing speakers. | [`backdrop_portrait_sgc_malpbay`](art/backdrops/backdrop_portrait_sgc_malpbay.yaml) |
| `zone_sgc_briefing` (`false`) | `hammond`->`head`; `mercer`/`hale`->`window`; `boone`/`sterling`/`talia`->`stairs`; podium->`podium`. | [`briefing_head`](art/backdrops/backdrop_portrait_sgc_briefing_head.yaml), [`briefing_window`](art/backdrops/backdrop_portrait_sgc_briefing_window.yaml), [`briefing_stairs`](art/backdrops/backdrop_portrait_sgc_briefing_stairs.yaml), [`briefing_podium`](art/backdrops/backdrop_portrait_sgc_briefing_podium.yaml) (`backdrop_portrait_sgc_briefing_head`, `backdrop_portrait_sgc_briefing_window`, `backdrop_portrait_sgc_briefing_stairs`, `backdrop_portrait_sgc_briefing_podium`) |
| `zone_sgc_infirmary` (`true`) | `fraiser`->`c` (`rightward`); `a` (`rightward`) / `b` (`leftward`); flip opposite gaze. | [`infirmary_a`](art/backdrops/backdrop_portrait_sgc_infirmary_a.yaml), [`infirmary_b`](art/backdrops/backdrop_portrait_sgc_infirmary_b.yaml), [`infirmary_c`](art/backdrops/backdrop_portrait_sgc_infirmary_c.yaml) (`backdrop_portrait_sgc_infirmary_a`, `backdrop_portrait_sgc_infirmary_b`, `backdrop_portrait_sgc_infirmary_c`) |
| `zone_sgc_armory` (`true`) | `a` (`rightward`, `boone` native/`mercer` flip); `b` (`leftward`, `sterling`/`talia` native/`hale` flip). | [`armory_a`](art/backdrops/backdrop_portrait_sgc_armory_a.yaml), [`armory_b`](art/backdrops/backdrop_portrait_sgc_armory_b.yaml) (`backdrop_portrait_sgc_armory_a`, `backdrop_portrait_sgc_armory_b`) |
| `zone_sgc_commissary` (`true`) | `a` (`rightward`, Right-gazing native / Left-gazing flip); `b` (`leftward`, Left-gazing native / Right-gazing flip). | [`commissary_a`](art/backdrops/backdrop_portrait_sgc_commissary_a.yaml), [`commissary_b`](art/backdrops/backdrop_portrait_sgc_commissary_b.yaml) (`backdrop_portrait_sgc_commissary_a`, `backdrop_portrait_sgc_commissary_b`) |
| `zone_sgc_sciencelab` (`true`) | `a` (`rightward`, Right-gazing native / Left-gazing flip); `b` (`leftward`, Left-gazing native / Right-gazing flip). | [`sciencelab_a`](art/backdrops/backdrop_portrait_sgc_sciencelab_a.yaml), [`sciencelab_b`](art/backdrops/backdrop_portrait_sgc_sciencelab_b.yaml) (`backdrop_portrait_sgc_sciencelab_a`, `backdrop_portrait_sgc_sciencelab_b`) |
| `zone_sgc_archlab` (`true`) | `a` (`rightward`, Right-gazing native / Left-gazing flip); `b` (`leftward`, Left-gazing native / Right-gazing flip). | [`archlab_a`](art/backdrops/backdrop_portrait_sgc_archlab_a.yaml), [`archlab_b`](art/backdrops/backdrop_portrait_sgc_archlab_b.yaml) (`backdrop_portrait_sgc_archlab_a`, `backdrop_portrait_sgc_archlab_b`) |
| `zone_sgc_gateroom` (`false`) | Right-gazing->`left`; Left-gazing->`right`; `sgc_intercom`->`controlroom*`. | [`gateroom_left`](art/backdrops/backdrop_portrait_sgc_gateroom_left.yaml), [`gateroom_right`](art/backdrops/backdrop_portrait_sgc_gateroom_right.yaml) (`backdrop_portrait_sgc_gateroom_left`, `backdrop_portrait_sgc_gateroom_right`) |
| `zone_abydos_quarry` (`true`) | `a`/`c` (`rightward`), `b` (`leftward`); flip opposite-gazing speakers. | [`quarry_a`](art/backdrops/backdrop_portrait_abydos_quarry_a.yaml), [`quarry_b`](art/backdrops/backdrop_portrait_abydos_quarry_b.yaml), [`quarry_c`](art/backdrops/backdrop_portrait_abydos_quarry_c.yaml) (`backdrop_portrait_abydos_quarry_a`, `backdrop_portrait_abydos_quarry_b`, `backdrop_portrait_abydos_quarry_c`) |
| `zone_abydos_dunes` (`true`) | `left` (`rightward`), `right` (`leftward`), `pyramid` (`--ref`, `rightward`); flip opposite gaze. | [`dunes_left`](art/backdrops/backdrop_portrait_abydos_dunes_left.yaml), [`dunes_right`](art/backdrops/backdrop_portrait_abydos_dunes_right.yaml), [`dunes_pyramid`](art/backdrops/backdrop_portrait_abydos_dunes_pyramid.yaml) (`backdrop_portrait_abydos_dunes_left`, `backdrop_portrait_abydos_dunes_right`, `backdrop_portrait_abydos_dunes_pyramid`) |
| `zone_abydos_nagada` (`true`) | `a`/`study` (`rightward`), `b` (`leftward`); flip opposite gaze (pre-staged in R2). | [`nagada_a`](art/backdrops/backdrop_portrait_abydos_nagada_a.yaml), [`nagada_b`](art/backdrops/backdrop_portrait_abydos_nagada_b.yaml), [`study`](art/backdrops/backdrop_portrait_abydos_study.yaml) (`backdrop_portrait_abydos_nagada_a`, `backdrop_portrait_abydos_nagada_b`, `backdrop_portrait_abydos_study`) |
| `zone_abydos_minecamp` (`true`) | `minecamp` (`--ref` to `dunes_left`, `rightward`); flip opposite gaze (pre-staged in R2). | [`minecamp`](art/backdrops/backdrop_portrait_abydos_minecamp.yaml) (`backdrop_portrait_abydos_minecamp`) |
| `zone_temperate_forest` (`true`) | `left` (`rightward`), `right` (`leftward`), `mine` (pending `ep02` `--ref`); flip opposite gaze. | [`forest_left`](art/backdrops/backdrop_portrait_temperate_forest_left.yaml), [`forest_right`](art/backdrops/backdrop_portrait_temperate_forest_right.yaml), [`forest_mine`](art/backdrops/backdrop_portrait_temperate_forest_mine.yaml) (`backdrop_portrait_temperate_forest_left`, `backdrop_portrait_temperate_forest_right`, `backdrop_portrait_temperate_forest_mine`) |

### 6.3 Reusable Motion / Title-Sequence Shot-List Template (`B-006` / `B-012`)

All animated intro, teaser, and **Gate Transit** sequence specs use paired Start/End keyframes plus explicit camera, motion, and lighting-transition prompts anchored to locked Vault references.

| Field | Purpose |
|---|---|
| `Shot ID` | Sequential slug (`S01_INTRO_01` .. `S01_INTRO_NN`) |
| `Duration` | Target clip length in seconds (`3s` to `6s` per cut for crisp 1997 action-drama pacing) |
| `Start Keyframe Prompt` | Complete `16:9` House-Style composition at `t = 0.0s` |
| `End Keyframe Prompt` | Complete `16:9` House-Style composition at `t = end`, keeping exact wardrobe kits and key light polarity continuous |
| `Camera / Motion / Lighting Prompt` | Concise camera trajectory, character micro-motion, atmospheric particle movement, and color/light shift |
| `Reference Assets` | Exact `portrait_*`, `character_ref`, or `backdrop` keys from `.sg2-vault/` anchoring the shot |

Upstream video masters remain **100% clean and textless** (`MediaAssetKind: 'video_clip'`, `video/mp4`) assembled from `docs/video/intro_s01.plan.json` via `npm run video:render`; `B-012` credits overlay at runtime (`0:02-0:35.50` Season Core + SG-2, `0:37.50-0:51.00` Episode Add-On + Guest, `0:55.85-0:59.60` Series & Episode Title).

| Asset / Shotlist ID | Kind / Role | Registry YAMLs |
|---|---|---|
| [`S01_INTRO_HERO`](art/shotlists/S01_INTRO_HERO.yaml) | Hero Finale Keyframe Anchor (`5s`) | `S01_INTRO_HERO` |
| [`intro_s01`](art/shotlists/intro_s01.yaml) | 14-Shot Opening Sequence + `video_clip` Masters + `B-012` Safe-Zones | `intro_s01_sterling`, `intro_s01_talia` |
| Dark Naquadah Intro Plates | 7 `backdrop` plates (`#1e293b`/`#334155`, `~85%` `#0b0f14` chiaroscuro) | [`intro_s01_gate_glyphs_01`](art/backdrops/intro_s01_gate_glyphs_01.yaml), [`intro_s01_gate_glyphs_02`](art/backdrops/intro_s01_gate_glyphs_02.yaml), [`intro_s01_gate_glyphs_03`](art/backdrops/intro_s01_gate_glyphs_03.yaml), [`intro_s01_gate_origin_03`](art/backdrops/intro_s01_gate_origin_03.yaml), [`intro_s01_gate_glyphs_05`](art/backdrops/intro_s01_gate_glyphs_05.yaml), [`intro_s01_gate_chevron_04`](art/backdrops/intro_s01_gate_chevron_04.yaml), [`intro_s01_khnum_pharaoh_bust_05`](art/backdrops/intro_s01_khnum_pharaoh_bust_05.yaml) |
