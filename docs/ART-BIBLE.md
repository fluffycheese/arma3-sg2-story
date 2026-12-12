# SG-2 Visual Direction & Art Bible (`ART-BIBLE.md`)

Authoritative provider-agnostic visual specification for **Culture Visual Guides**, the 7 **SG-2** Armory Deployment Kits, 3-tier **Visual Profiles**, **Portrait Dialogue** bust prompts, `16:9` **Episode** backdrops, `character_ref` turnaround sheets, and **Motion / Title-Sequence Shot-Lists** owned by Stage 2c (`ART-DIRECTOR`) per [`ADR-0008`](adr/0008-external-media-asset-vault-and-hybrid-voice-overrides.md) and [`ADR-0009`](adr/0009-provider-agnostic-visual-direction-and-art-bible.md).

All visual prompts live as plain text in this repository while approved binary renders remain outside Git in the Cloudflare R2 **Media Asset Vault** (`sg2-media-vault`) pinned via `assetLock`.

---

## 1. House Art Style Lock, Aspect Ratios & Negative Prompt Rules

### 1.1 Core House Art Style (Reverse-Engineered from Locked Vault Assets)

Every still portrait, turnaround reference, **Episode** backdrop, and motion keyframe MUST adhere to one unified visual language derived directly from the five locked **SG-2** portraits (`portrait_mercer.jpg`, `portrait_sterling.jpg`, `portrait_talia.jpg`, `portrait_hale.jpg`, `portrait_boone.jpg`) and three locked `16:9` backdrops (`hero_gate_room.png`, `ep01_abydos_quarry.png`, `khnum_shipyard.png`):

- **Medium & Ink Discipline:** Gritty inked graphic-novel digital illustration featuring bold, varied-weight charcoal-black ink contour linework (`#0b0f14` ink shadows) with subtle ink cross-hatching in deep fabric folds, weathered skin creases, and beard stubble.
- **Shading & Surface Grit:** Painterly cel-shaded lighting planes layered with tactile grit across brushed steel, cracked concrete bunker bulkheads, scuffed tactical Cordura webbing, herringbone tweed weaves, carved sandstone, and hammered obsidian/gold armor.
- **Dual-Tone Lighting Signature:** Warm directional amber/ochre key light (`#f59e0b` / `#b45309`, tungsten bunker lamps, torchlight, molten Naquadah energy) balanced against a cool cyan-teal rim light (`#38bdf8` / `#0284c7`, active Stargate Event Horizon glow, SGC CRT terminals, diagnostic hardware), grounded in obsidian concrete shadow tones (`#0b0f14`, `#111822`, `#172130`) with occasional CRT phosphor-green (`#22c55e`) background monitor highlights.
- **Portal Palette Alignment:** Matches the **SGC Tactical Bunker & Event Horizon Sci-Fi** design tokens of `arma3-sg2-portal` so `1:1` portraits sit naturally inside zero-radius CRT monitor frames without visual mismatch.

### 1.2 Aspect Ratios & Framing Standards

| Asset Kind (`MediaAssetKind`) | Aspect Ratio & Target Resolution | Framing & Composition Rules |
|---|---|---|
| `portrait` (**Portrait Dialogue** Headshot) | `1:1` (`512x512` runtime / `1024x1024` master) | Head-and-shoulders bust (or mid-chest when holding signature handheld props like Hale's tablet or Talia's carved tablet). Subtle three-quarter torso turn with eyes near the upper-third line making steady contact or tactical focus. Atmospheric SGC concrete bunker or scene environment softly out of focus behind the subject; zero baked UI frames. |
| `backdrop` (**Episode** / Showcase Backdrop) | `16:9` (`1920x1080` or `1376x768`) | Sweeping cinematic wide-angle establishing frame with strong foreground, midground, and background depth separation. Anchor iconic architecture (Stargate ramp, Abydos quarry pillars, P9X-777 Ha'tak cradles) while preserving darker shadow breathing room near frame edges for UI legibility. |
| `character_ref` (Turnaround Reference) | `3:2` or `16:9` (`1536x1024` / `1920x1080`) | Neutral flat `#172130` bunker-grey studio backdrop with flat even key light. Left two-thirds: full-body front, three-quarter, and side-profile turnaround at consistent head-to-boot proportions. Right third: three close-up headshots showing neutral/guarded, determined/combat, and wry/empathetic expressions. |
| Motion Keyframe (`Start` / `End`) | `16:9` (`1920x1080` / `1376x768`) | Identical House Art Style, ink weight, and color tokens as `backdrop` assets, framed cleanly around clear spatial camera paths so start-to-end keyframe interpolation preserves uniform character proportions, lighting direction, and silhouettes. |

### 1.3 Standard Negative Prompt Rules

Append these exclusions to every image and video generation run (and avoid flat vector placeholders like the legacy `portrait_hammond.jpg` and `portrait_fraiser.jpg` drafts):

- **Forbidden UI Artifacts:** No baked-in HUD text, no CRT scanline overlays, no character nameplates, no corner targeting reticles, no frame borders, no classification stamps, no watermarks, no signatures.
- **Forbidden Rendering Styles:** No photorealistic stock-photo look, no glossy 3D plastic render skin, no flat cartoon vector look, no clean minimalist cel animation without ink grit, no soft airbrushed blur that erases charcoal ink contours.

### 1.4 Zero-Likeness & Zero-Living-Artist Hygiene Policy

All prompts in `docs/ART-BIBLE.md` and `src/episodes/epXX-*.ts` are strictly provider-agnostic and likeness-safe:

1. **Zero Real-World Names:** NEVER include any real-world actor name, real-world model name, or living-artist name anywhere in positive or negative prompt blocks.
2. **Zero Impersonation Phrasing:** NEVER use celebrity likeness shortcuts, voice/visual mimicry phrasing, or living-artist style-borrowing directives. Describe concrete facial geometry, age markers, hair texture, wardrobe cuts, ink line weights, and lighting values directly.
3. **3-Layer Composable Prompts (Portrait-to-3D Continuity):** Every character prompt composes:
   - **Layer 1 (Immutable Identity):** Structural bone structure, age lines, hair, scars, eyes, and signature silhouette.
   - **Layer 2 (Armory Deployment Kit & Props):** One of the 7 Deployment Kits matching `arma3-sg2-mod` plus accurate weapons or signature props.
   - **Layer 3 (Scene, Lighting & Framing):** Aspect ratio, bust/wide framing, expression, key/rim lighting colors, and background setting.

---

## 2. Culture Visual Guides (`visual_*`)

Reusable visual specifications mirroring `docs/VOICE-BIBLE.md` so recurring characters, Tier 2 guests, and Tier 3 **Episode** NPCs share cohesive silhouette, textile, weapon, and color grammar across **Seasons**.

| Culture ID | Scope & Origin | Uniform Cuts, Armor & Textiles | Insignia, Props & Hardware | Lighting & Color Palette |
|---|---|---|---|---|
| `visual_sgc_usaf` | Earth USAF / Navy **SGC Hub** Officers, Troops & Combat Specialists | Heavy cotton-ripstop utility BDUs (air-force slate blue on base; dark flat olive-green, desert tan, arctic white, or matte stealth charcoal off-world), raised stand collars, cuffed or pocketed sleeves, black Cordura MOLLE tactical vests, steel PASGT helmets or black tactical headsets. Service Dress uses crisp dark navy wool coats, white shirts, and ties. | Circular woven **SGC** winged-sword patch and subdued US flag shoulder patches; rank bars/stars on collars or epaulettes; heavy drop-leg holsters, C4 pouches, ruggedized **GDO** transmitters, standard US/NATO small arms. | Cool `#38bdf8` cyan-teal CRT terminal and Stargate rim highlights paired with warm `#f59e0b` bunker tungsten key light; deep `#0b0f14` concrete and gunmetal shadows. |
| `visual_sgc_civilian_academic` | Earth Civilian Scholars, Philologists, Medical & R&D Specialists | Tailored mid-1990s Earth textiles adapted uneasily for field work: brown herringbone tweed blazers, Oxford button-downs, muted neckties, or crisp white medical lab coats layered over SGC utility tees or scrubs; practical leather boots and worn leather field satchels. Tactical vests ride slightly awkwardly over civilian lapels. | Gold-capped fountain pens clipped into chest pockets, wire-frame spectacles, rolled charcoal Cartouche rubbings, stethoscopes, enamel caduceus medical badges, brass multimeters, and diagnostic tablets. | Crisp contrast between warm natural wool/linen tones or bright medical whites and cool `#38bdf8` lab/CRT reflections on eyeglasses and metal trims. |
| `visual_abydonian` | Abydos (Canon Desert & Quarry Culture) | Breathable hand-loomed natural cotton and coarse desert linen wraps, loose earth-toned tunics (ochre, terracotta, faded charcoal, sun-bleached sand), draped headscarves, and cross-woven neck scarves designed to shield against blowing quarry dust and desert glare. | Incised Pre-Ra / Old Kingdom sandstone cartouche tablets, brass oil lamps, woven geometric trim bands, and improvised salvaged SGC webbing or gifted Earth expedition jackets for close allies like **Talia**. | Warm golden-ochre torchlight and sun-baked sandstone highlights (`#f59e0b`, `#b45309`) balanced by dusty slate cavern shadows and subtle cool dusk rim light. |
| `visual_jaffa` | Chulak & Goa'uld Vassal Warriors | Overlapping matte gunmetal-grey and tarnished bronze scale armor (mail hauberks over dark padded tunics, segmented shoulder pauldrons, armored bracers, leather kilts/faulds). Standard troopers wear articulated **folding serpent or jackal battle helmets**; commanders or rebels bear battle-worn crests or bare scarred heads. | Metallic gold (First Prime) or stamped black-iron **Goa'uld** forehead emblems; house sigils embossed on breastplates; heavy brass-and-obsidian **staff weapons** firing amber plasma bolts and coiled wrist **zat'nik'tel** sidearms. | Flickering torch amber, hot golden plasma-bolt flare (`#f59e0b`), cold steel scale reflections, and smoky quarry/temple haze. |
| `visual_goauld` | System Lords & Underlords | Imperious sculpted armor and sweeping ceremonial robes crafted from hammered obsidian-black metal inlaid with antique-gold filigree, layered geometric pauldrons, animal-totem breastplates, high armored collars, and heavy floor-length split capes or draped silk vestments. | Patron-beast helmets (such as curled ram horns for **Lord Khnum**) with glowing amber optical slits; jewel-set gold ribbon devices (`kara kesh`) on the palm; ornate gilded staff scepters; carved **Naquadah** obelisks glowing with molten veins. | Theatrical high-contrast chiaroscuro: fierce molten lava/amber under-lighting (`#f59e0b`, `#ef4444`) grazing antique gold trim against pitch-black cavern obsidian. |

---

## 3. Canonical Armory Deployment Kits & SG-1 Weapons / Signature Props Palette

Maintains strict 1:1 visual parity with `../arma3-sg2-mod/docs/armory-loadouts.md` (`kit_01_onbase` through `kit_07_casual`). All recurring **SG-2** gear uses **Season Core Modpack** items so players never lose Armory continuity after unsubscribing a disposable **Episode Add-On Modpack**.

### 3.1 The 7 Canonical Armory Deployment Kits

| Visual Kit ID | Mod Armory ID | Deployment Kit | Squad-Wide Uniform, Vest & Headgear Rules | Character-Specific Overrides (`Talia`, `Jules`, `Boone`, `Hammond`, `Fraiser`) |
|---|---|---|---|---|
| `kit_on_base_blue` | `kit_01_onbase` | **On-Base Blue** | Deep air-force slate-blue SGC utility fatigues, circular SGC winged-sword sleeve patches, black garrison caps or bare heads, light black duty belts (no heavy combat plate inside Cheyenne Mountain corridors). | **Hammond**: USAF Service Dress (dark navy coat, two silver stars per epaulette, white shirt, tie, ribbons). **Fraiser**: crisp white lab coat with caduceus badge & stethoscope over dark olive utility tee (with silver Captain bars) or SGC blue scrubs/utilities. **Jules**: brown herringbone tweed blazer over light blue Oxford shirt & muted tie (light duty belt only). **Talia**: worn olive-drab 1994 field jacket gifted by Daniel Jackson layered over woven brown Abydonian scarf and SGC dark-blue utility trousers. |
| `kit_temperate_green` | `kit_02_temperate` | **Temperate Dark Flat Green** | Classic off-world dark flat olive-green SGC BDUs, matte black MOLLE tactical vests/plate carriers, SGC/SG-2 patches, patrol packs, PASGT helmets with goggles or tactical comms headsets / boonie hats. | **Talia override**: faded, weathered, slightly oversized olive-drab 1994 field jacket gifted by Daniel Jackson, sleeves cuffed back, scuffed seams, visible patched tear on left upper shoulder, layered over her woven brown Abydonian scarf beneath a light black SGC tactical harness. **Jules override**: brown herringbone tweed blazer over blue Oxford shirt & tie worn beneath a matte black tactical vest, with two gold fountain pens clipped visibly into the front left vest chest pocket. **Boone override**: diagonal brass rifle/SAW ammunition bandolier across chest over charcoal plate carrier. |
| `kit_desert_recon` | `kit_03_desert` | **Desert Recon** | Khaki/tan and 3-color desert BDUs with fine sandstone dust weathering, tan or matte-black chest rigs, desert boonies/shemaghs or goggled PASGT helmets, sand-dusted patrol packs. | **Talia (`ep01` Quarry Intro)**: weathered Abydonian desert robes and woven earth-brown scarf layered beneath Daniel Jackson's worn, cuffed 1994 olive-drab field jacket (patched left shoulder) prior to receiving an SGC harness. **Jules**: tan-dusted tweed blazer or khaki field shirt under black tactical vest with gold fountain pens intact. |
| `kit_arctic` | `kit_04_arctic` | **Arctic Cold-Weather** | Insulated white and slate-grey alpine parkas, quilted thermal liners, snow-camo overwhites, frost-rimmed hoods, thermal balaclavas, tinted cold-weather goggles, white/grey packs (`ep08`). | **Talia**: insulated slate-olive arctic parka layered over her woven brown Abydonian scarf wrapped tightly as a thermal neck gaiter. **Jules**: heavy slate-olive insulated parka over tweed collar, fog-resistant wire glasses. **Boone**: heavy insulated snow-camo shell over chest rig and cold-weather ammo bandolier. |
| `kit_black_ops` | `kit_05_stealth` | **Black Ops Stealth** | Matte charcoal and pitch-black low-visibility tactical fatigues, subdued monochrome dark-grey SGC patches, stripped low-profile plate carriers, black watch caps or matte stealth helmets, suppressed rigs. | **Talia**: matte charcoal low-vis field jacket over dark-dyed woven Abydonian scarf (retaining textured weave silhouette). **Jules**: dark charcoal field shirt/sweater under black low-profile vest (fountain pens tucked inside zipped pouch to kill glare). **Hale**: black fingerless gloves and dimmed-brightness diagnostic tablet screen. |
| `kit_service_formal` | `kit_06_formal` | **Service Dress & Civilian Formal** | Crisp formal dress uniforms for military inquiries, Pentagon oversight, and ceremonial **Episode Debriefs**. | **Mercer, Hale, Hammond, Fraiser**: dark navy USAF Service Dress coats with silver rank insignia, crisp white dress shirts, dark neckties, and service ribbon racks. **Boone**: US Navy Service Dress Blues with Master Chief Petty Officer chevrons and warfare pins (or tailored charcoal veteran suit fallback). **Jules**: tailored dark charcoal academic formal suit with subtle striped tie and gold pocket pen. **Talia**: modest dark tailored Earth civilian formal blazer/trousers accented subtly by a neatly folded woven Abydonian scarf or bronze clasp. |
| `kit_off_duty` | `kit_07_casual` | **Off-Duty Casual** | Grounded 1997 off-duty Earth civilian attire reflecting each character's personality inside Cheyenne Mountain quarters or off-base scenes. | **Mercer**: worn flannel overshirt or distressed dark leather flight jacket over grey Henley tee. **Jules**: brown knit cardigan or casual tweed jacket over open-collar Oxford shirt. **Hale**: neat dark-green nylon windbreaker over plain crew-neck tee and digital watch. **Boone**: weathered canvas deck jacket or faded olive hoodie over dark tee. **Hammond**: pressed polo shirt and khaki slacks. **Fraiser**: soft plum or slate-blue knit sweater and dark trousers. **Talia**: comfortable 1997 Earth denim jacket or earth-toned knit sweater paired with her woven brown Abydonian scarf. |

### 3.2 Canonical SG-1 Weapons & Signature Props Palette

- **`HK MP5A3`:** Compact 9mm submachine gun with curved steel magazine, collapsible stock, and ribbed black polymer handguard; primary SGC close-quarters carbine observed in `ep01_abydos_quarry.png`.
- **`FN P90`:** Signature SGC 5.7mm bullpup PDW in matte black polymer with horizontal translucent top-mounted magazine and compact reflex sight.
- **`M4A1 / M16A2`:** Standard 5.56mm SGC tactical carbines and rifles with carry-handle sights, black polymer handguards, and curved magazines observed in `hero_gate_room.png`.
- **`G36`:** Compact 5.56mm black polymer rifle option with carry-handle rail optic for mid-range off-world engagements.
- **`M249 SAW`:** Belt-fed 5.56mm light machine gun with perforated heat shield, polymer drum box, and brass linked ammunition (paired with **Boone**'s diagonal chest ammo bandolier).
- **`Beretta M9`:** Standard 9mm matte-black service pistol worn in tactical drop-leg or belt holsters by all armed SGC operatives.
- **`C4 Demolition Charges`:** Matte olive-green rectangular explosive blocks fitted symmetrically into chest vest pouches (observed on **Hale** in `portrait_hale.jpg`) plus compact clacker detonator.
- **Cyan-Glowing Ruggedized Naquadah Diagnostic Tablet:** Heavy olive-and-black shockproof field tablet featuring a recessed **glowing cyan (`#38bdf8`) diamond telemetry emitter** and tactile corner bumpers (observed in **Hale**'s hands in `portrait_hale.jpg`).
- **Leather Field Satchel & Gold Fountain Pens:** Worn brown leather document satchel stuffed with rolled Cartouche paper rubbings, paired with **gold-capped fountain pens** clipped upright in vest pockets (observed on **Jules** in `portrait_sterling.jpg`; two clipped visibly on his vest chest pocket, third spare stowed inside satchel/jacket).
- **Carved Abydonian Sandstone Hieroglyph Tablet:** Rough-hewn warm-sandstone slab incised with crisp vertical columns of Pre-Ra / Abydonian glyphs and cartouche borders (observed held by **Talia** in `portrait_talia.jpg`).

---

## 4. Tier 1 Series Regulars (`Visual Profiles` - Locked Cast)

All 7 Tier 1 regulars (`regular`) correspond 1:1 to `portrait_*` IDs in `src/episodes/ep00-prologue.ts` and `../arma3-sg2-portal/portal-asset-lock.json`. Never alter Layer 1 Immutable Identity traits across **Episodes**.

### 4.1 Major Callum "Cal" Mercer (`vis_mercer` / `portrait_mercer`)

- **Vault Status:** `Pinned Graphic-Novel Style` (`r2Key: portraits/portrait_mercer.jpg`)
- **Culture Visual Guide:** `visual_sgc_usaf` (`sg2_mercer` / `vp_mercer`)
- **Immutable Identity Block (Layer 1):** Caucasian male, late 30s to early 40s (`38-44`), lean athletic build, strong weathered jawline, short-cropped slightly tousled dark brown hair with **distinct salt-and-pepper silvering at the temples** and sideburns; creased expressive brow, steady blue-grey eyes with faint crow's feet, rugged short salt-and-pepper stubble beard, composed wry half-smirk conveying dry CSAR calm under fire.
- **Wardrobe & Signature Loadout Overrides (Layer 2):** Dark flat-green SGC BDU jacket with raised stand collar and circular **SGC winged-sword sleeve patch** on left arm; matte black/dark-olive tactical vest with dual chest magazine pouches and shoulder buckles; **single-ear black tactical comms headset** worn over left ear with curved boom mic crossing lower cheek and cable tucked down into collar.
- **Ready-to-Paste `1:1` Portrait Prompt:**
  > `Gritty inked graphic-novel digital illustration portrait, 1:1 square head-and-shoulders bust, late-30s to early-40s American Air Force special tactics major, strong weathered jaw, short tousled dark brown hair with salt-and-pepper temples, steady blue-grey eyes, rugged short salt-and-pepper stubble, wry understated half-smirk. Wearing dark flat olive-green tactical field jacket with circular SGC winged-sword left sleeve patch, black-olive tactical vest with front magazine pouches, and a single-ear black tactical comms headset with curved boom microphone. Bold charcoal-black ink outlines, painterly cel-shading with cross-hatched shadow grit, warm amber key light from front-left, cool cyan-teal rim light from an out-of-focus glowing cyan CRT terminal in a dark weathered Cheyenne Mountain concrete bunker behind him. Negative: no baked-in HUD text, no CRT scanlines, no nameplates, no watermarks, no photorealism, no flat cartoon vector.`
- **Composable Formula & `character_ref` Turnaround Template:**
  - *Formula:* `[vis_mercer Layer 1 Identity] + [Selected Kit: kit_temperate_green / kit_desert_recon / kit_on_base_blue / kit_arctic / kit_black_ops / kit_service_formal / kit_off_duty + M4A1 or FN P90] + [Scene / Lighting / Aspect]`
  - *`character_ref` Prompt:* `3:2 horizontal turnaround sheet on a flat neutral bunker-grey (#172130) background in gritty inked graphic-novel illustration style with bold charcoal ink outlines and clean cel-shading. Left two-thirds: full-body front, three-quarter, and side-profile views of [vis_mercer Layer 1 Identity] wearing [Selected Kit] with combat boots and single-ear comms headset. Right third: three head-and-shoulders expression insets (composed wry half-smirk, focused tactical command, quiet guarded concern). Even studio lighting, consistent height and proportions across all views, zero HUD text or watermarks.`

### 4.2 Dr. Julian "Jules" Sterling (`vis_sterling` / `portrait_sterling`)

- **Vault Status:** `Pinned Graphic-Novel Style` (`r2Key: portraits/portrait_sterling.jpg`)
- **Culture Visual Guide:** `visual_sgc_civilian_academic` (`sg2_sterling` / `vp_sterling`)
- **Immutable Identity Block (Layer 1):** Male, late 30s (`35-42`), slender academic build, refined sharp cheekbones and angular chin, faint five-o'clock jaw stubble; neat side-parted **warm medium-brown hair** with one loose lock curving across his right brow; thin **dark-rimmed rectangular-rounded wire-frame eyeglasses**; faintly fastidious, skeptical brow and pursed lips.
- **Wardrobe & Signature Loadout Overrides (Layer 2):** **Brown herringbone tweed jacket** layered over a crisp **powder-blue button-down Oxford shirt** and loose **muted tan-grey necktie**, fitted slightly awkwardly beneath a heavy **matte black MOLLE tactical plate carrier vest** with waist pouches; **two gold-capped fountain pens** clipped upright side-by-side inside a black vest chest pocket on his left chest (third spare stowed inside his worn leather field satchel with rolled Cartouche rubbings).
- **Ready-to-Paste `1:1` Portrait Prompt:**
  > `Gritty inked graphic-novel digital illustration portrait, 1:1 square head-and-shoulders bust, late-30s civilian Near-Eastern philologist, sharp cheekbones, angular jaw with light stubble, neat side-parted warm brown hair with a loose forehead lock, thin dark wire-frame eyeglasses, faintly skeptical scholar expression. Wearing a brown herringbone tweed blazer over a powder-blue button-down Oxford shirt and muted tan necktie, awkwardly layered beneath a matte black MOLLE tactical vest with two gold-capped fountain pens clipped upright in a chest vest pocket. Bold charcoal ink outlines, inked fabric texture, painterly cel-shading, warm amber key light on left cheek balanced by cool cyan-teal CRT monitor rim light from a cracked concrete Cheyenne Mountain bunker corridor with conduit cables and glowing terminal screens behind him. Negative: no baked-in HUD text, no CRT scanlines, no nameplates, no watermarks, no photorealism, no flat cartoon vector.`
- **Composable Formula & `character_ref` Turnaround Template:**
  - *Formula:* `[vis_sterling Layer 1 Identity] + [Selected Kit (preserving tweed/Oxford collar and gold fountain pens where applicable) + Leather Field Satchel & Beretta M9] + [Scene / Lighting / Aspect]`
  - *`character_ref` Prompt:* `3:2 horizontal turnaround sheet on a flat neutral bunker-grey (#172130) background in gritty inked graphic-novel illustration style with bold charcoal ink outlines. Left two-thirds: full-body front, three-quarter, and side-profile views of [vis_sterling Layer 1 Identity] wearing [Selected Kit] with leather field satchel and two gold fountain pens clipped to chest pocket. Right third: three expression insets (fussy scholarly skepticism, excited epigraphic discovery, quiet bruised grit). Consistent height and proportions, zero HUD text or watermarks.`

### 4.3 Talia of Abydos (`vis_talia` / `portrait_talia`)

- **Vault Status:** `Pinned Graphic-Novel Style` (`r2Key: portraits/portrait_talia.jpg`)
- **Culture Visual Guide:** `visual_abydonian` (`sg2_talia` / `vp_talia`)
- **Immutable Identity Block (Layer 1):** Middle Eastern / North African female, early 20s (`21-26`), graceful resilient posture, warm golden-olive complexion, expressive dark almond-shaped brown eyes, sculpted dark arched eyebrows, calm resolute mouth; **dark brunette hair** center-parted and **pulled back into a low nape bun** with soft loose curling strands framing her temples.
- **Wardrobe & Signature Loadout Overrides (Layer 2):** **Faded, weathered, slightly oversized olive-drab 1994 field jacket gifted by Daniel Jackson**, sleeves cuffed back, scuffed pocket flaps and faded chest name-tape strips, **visible stitched rectangular repair patch on upper left shoulder** and worn shoulder patch; layered over a **soft earth-brown woven textured Abydonian scarf** wrapped warmly around her neck over a pale undershirt, beneath a light black SGC tactical harness off-world; often cradling a **carved Abydonian sandstone hieroglyph tablet**.
- **Ready-to-Paste `1:1` Portrait Prompt:**
  > `Gritty inked graphic-novel digital illustration portrait, 1:1 square head-and-shoulders bust, early-20s Middle Eastern / North African woman, warm golden-olive skin, expressive dark brown almond eyes, dark brunette hair parted in the center and tied in a low nape bun with loose framing temple strands, earnest dignified expression. Wearing a faded, weathered, slightly oversized olive-drab 1994 field jacket with cuffed sleeves, scuffed seams, and a stitched repair patch on the left shoulder, layered over a textured earth-brown woven Abydonian scarf, holding a carved sandstone hieroglyph tablet against her chest. Bold charcoal ink outlines, painterly cel-shading, warm amber-ochre key light from front-left, cool cyan-teal bunker bulkhead rim light from right, dark riveted Cheyenne Mountain steel corridor behind her. Negative: no baked-in HUD text, no CRT scanlines, no nameplates, no watermarks, no photorealism, no flat cartoon vector.`
- **Composable Formula & `character_ref` Turnaround Template:**
  - *Formula:* `[vis_talia Layer 1 Identity] + [Selected Kit (preserving Daniel Jackson's weathered 1994 field jacket or woven Abydonian scarf accent per kit rules) + Sandstone Tablet / HK MP5A3 or FN P90] + [Scene / Lighting / Aspect]`
  - *`character_ref` Prompt:* `3:2 horizontal turnaround sheet on a flat neutral bunker-grey (#172130) background in gritty inked graphic-novel illustration style with bold charcoal ink outlines. Left two-thirds: full-body front, three-quarter, and side-profile views of [vis_talia Layer 1 Identity] wearing [Selected Kit] showing cuffed oversized olive field jacket with patched left shoulder over woven Abydonian scarf and field boots. Right third: three expression insets (earnest scholarly focus, fierce protective resolve, puzzled literal curiosity). Consistent proportions, zero HUD text or watermarks.`

### 4.4 Captain Simon Hale (`vis_hale` / `portrait_hale`)

- **Vault Status:** `Pinned Graphic-Novel Style` (`r2Key: portraits/portrait_hale.jpg`)
- **Culture Visual Guide:** `visual_sgc_usaf` (`sg2_hale` / `vp_hale`)
- **Immutable Identity Block (Layer 1):** Male, late 20s (`27-32`), lean upright posture, clean-shaven angular face with crisp cleft chin, neatly trimmed **short dark chestnut-brown hair** tapered cleanly at the sides; sharp green-hazel eyes with intently knitted calculating brow and tightly focused straight mouth.
- **Wardrobe & Signature Loadout Overrides (Layer 2):** **Olive-drab flat-green SGC BDU jacket** with zippered upper-arm pocket under a **zip-front matte black tactical vest** packed symmetrically with **four olive-green C4 / capacitor pouches** (two left, two right, perfectly aligned); **black fingerless tactical gloves**; holding a **ruggedized olive-and-black Naquadah diagnostic tablet** with a **glowing cyan (`#38bdf8`) diamond telemetry screen** illuminating his knuckles and jaw.
- **Ready-to-Paste `1:1` Portrait Prompt:**
  > `Gritty inked graphic-novel digital illustration portrait, 1:1 square bust-to-mid-torso framing, late-20s male combat engineer and applied physicist, clean-shaven angular face with cleft chin, neatly trimmed short dark chestnut hair, sharp green-hazel eyes, intensely calculating furrowed brow. Wearing an olive-drab SGC BDU jacket under a zip-front black tactical vest lined symmetrically with four identical olive-green rectangular C4 pouches, black fingerless tactical gloves, both hands holding a ruggedized olive-and-black handheld diagnostic tablet glowing bright cyan-blue upward onto his fingers and jaw. Bold charcoal ink outlines, painterly cel-shading, warm amber side key light balanced by intense cyan tablet under-glow and dim Cheyenne Mountain lab CRT monitors behind him. Negative: no baked-in HUD text, no CRT scanlines, no nameplates, no watermarks, no photorealism, no flat cartoon vector.`
- **Composable Formula & `character_ref` Turnaround Template:**
  - *Formula:* `[vis_hale Layer 1 Identity] + [Selected Kit + Symmetrical 4-Pouch C4 Rig + Fingerless Gloves + Cyan Naquadah Diagnostic Tablet + FN P90] + [Scene / Lighting / Aspect]`
  - *`character_ref` Prompt:* `3:2 horizontal turnaround sheet on a flat neutral bunker-grey (#172130) background in gritty inked graphic-novel illustration style with bold charcoal ink outlines. Left two-thirds: full-body front, three-quarter, and side-profile views of [vis_hale Layer 1 Identity] wearing [Selected Kit] with strictly symmetrical chest pouches, fingerless gloves, and ruggedized diagnostic tablet. Right third: three expression insets (hyper-focused analysis, irritated glare at asymmetry, tense sensory overload). Consistent proportions, zero HUD text or watermarks.`

### 4.5 Master Chief Marcus "Mac" Boone (`vis_boone` / `portrait_boone`)

- **Vault Status:** `Pinned Graphic-Novel Style` (`r2Key: portraits/portrait_boone.jpg`)
- **Culture Visual Guide:** `visual_sgc_usaf` (`sg2_boone` / `vp_boone`)
- **Immutable Identity Block (Layer 1):** Weathered Caucasian male, late 40s (`46-52`), broad powerful shoulders, rugged furrowed brow, **close-cropped steel-grey salt-and-pepper crewcut**, thick **full salt-and-pepper beard and mustache**; **distinct vertical scar slicing down through his right eyebrow and upper cheek**; weary yet hyper-vigilant pale grey-blue eyes.
- **Wardrobe & Signature Loadout Overrides (Layer 2):** Scuffed **muted olive / faded woodland BDU jacket** with subtle field soot on sleeve pocket under a heavy **matte charcoal MOLLE plate carrier** loaded with five lower magazine pouches and a dual chest pouch; **diagonal brass linked rifle/SAW ammunition belt bandolier** slung from his left shoulder across his chest toward his right hip (paired off-world with `M249 SAW`).
- **Ready-to-Paste `1:1` Portrait Prompt:**
  > `Gritty inked graphic-novel digital illustration portrait, 1:1 square head-and-shoulders bust, late-40s weathered retired Navy SEAL Master Chief, broad shoulders, close-cropped steel-grey salt-and-pepper crewcut, thick full salt-and-pepper beard, distinct vertical scar running down through his right eyebrow and cheek, deep forehead lines, hyper-vigilant pale grey-blue eyes. Wearing a scuffed olive-faded BDU field jacket under a heavy matte charcoal MOLLE plate carrier with waist pouches and a diagonal brass linked ammunition bandolier across his chest. Bold charcoal ink outlines, heavy cross-hatched shadow grit, warm amber overhead bunker light from upper-right balanced by green-phosphor CRT tactical monitors glowing behind him in a dark concrete Cheyenne Mountain room. Negative: no baked-in HUD text, no CRT scanlines, no nameplates, no watermarks, no photorealism, no flat cartoon vector.`
- **Composable Formula & `character_ref` Turnaround Template:**
  - *Formula:* `[vis_boone Layer 1 Identity] + [Selected Kit + Diagonal Brass Ammo Bandolier + M249 SAW & Beretta M9] + [Scene / Lighting / Aspect]`
  - *`character_ref` Prompt:* `3:2 horizontal turnaround sheet on a flat neutral bunker-grey (#172130) background in gritty inked graphic-novel illustration style with bold charcoal ink outlines. Left two-thirds: full-body front, three-quarter, and side-profile views of [vis_boone Layer 1 Identity] wearing [Selected Kit] with diagonal chest brass ammo bandolier and heavy M249 SAW sling. Right third: three expression insets (stoic watchfulness, dry NCO gallows smirk, tight jaw under stress trigger). Consistent proportions, zero HUD text or watermarks.`

### 4.6 Major General George S. Hammond (`vis_hammond` / `portrait_hammond`)

- **Vault Status:** `Upgrade Needed: replace flat CRT vector placeholder` (`r2Key: portraits/portrait_hammond.jpg`)
- **Culture Visual Guide:** `visual_sgc_usaf` (`npc_hammond` / `vp_hammond`)
- **Immutable Identity Block (Layer 1):** Caucasian male, late 50s (`55-62`), stout commanding build, **clean bald pate framed by neatly trimmed silver-white hair above the ears**, broad weathered forehead, steady compassionate yet exacting pale blue eyes, firm square jaw, calm fatherly gravitas and unmistakable institutional command.
- **Wardrobe & Signature Loadout Overrides (Layer 2):** **Dark navy USAF Service Dress jacket** with **two silver major-general stars on each shoulder epaulette**, crisp white dress shirt, dark navy necktie, silver command nameplate on right chest, and multi-row USAF medal ribbon rack on left chest (or **On-Base Blue** collar insignia when walking the base floor).
- **Ready-to-Paste `1:1` Portrait Prompt (Target Upgrade Replacement):**
  > `Gritty inked graphic-novel digital illustration portrait, 1:1 square head-and-shoulders bust, late-50s stout commanding US Air Force two-star general, clean bald pate with neatly trimmed silver-white hair at the sides, steady pale blue eyes, firm jaw, calm fatherly dignity and institutional command presence. Wearing a crisp dark navy USAF Service Dress coat with two silver stars on each shoulder epaulette, white dress shirt, dark blue tie, silver nameplate, and colorful military ribbon rack. Bold charcoal-black ink outlines, painterly cel-shading matching tactical bunker graphic-novel style, warm amber directional key light from front-left, cool cyan-teal rim light from out-of-focus glowing Stargate telemetry CRT monitors inside a dark Cheyenne Mountain concrete briefing room behind him. Negative: no baked-in HUD text, no CRT scanlines, no nameplates overlay, no corner reticles, no watermarks, no photorealism, no flat cartoon vector.`
- **Composable Formula & `character_ref` Turnaround Template:**
  - *Formula:* `[vis_hammond Layer 1 Identity] + [kit_service_formal / kit_on_base_blue (USAF Service Dress two-star variant)] + [Scene / Lighting / Aspect]`
  - *`character_ref` Prompt:* `3:2 horizontal turnaround sheet on a flat neutral bunker-grey (#172130) background in gritty inked graphic-novel illustration style with bold charcoal ink outlines. Left two-thirds: full-body front, three-quarter, and side-profile views of [vis_hammond Layer 1 Identity] in dark navy USAF Service Dress uniform with two-star epaulettes, ribbon rack, and polished black dress shoes. Right third: three expression insets (measured briefing gravity, polite dry warmth, stern Pentagon pushback). Consistent proportions, zero HUD text or watermarks.`

### 4.7 Dr. Janet Fraiser (`vis_fraiser` / `portrait_fraiser`)

- **Vault Status:** `Upgrade Needed: replace flat CRT vector placeholder` (`r2Key: portraits/portrait_fraiser.jpg`)
- **Culture Visual Guide:** `visual_sgc_civilian_academic` (`npc_fraiser` / `vp_fraiser`, dual medical/USAF Captain identity)
- **Immutable Identity Block (Layer 1):** Female, mid-30s (`32-38`), petite poised stature, clear balanced oval face, **shoulder-length sleek chestnut-brown hair** parted cleanly off her face, warm yet fiercely resolute dark brown eyes, gentle compassionate smile lines tempered by unflinching clinical candor.
- **Wardrobe & Signature Loadout Overrides (Layer 2):** **Crisp white medical lab coat** with a small **enamel blue-and-gold caduceus medical badge** pinned on her left chest pocket and a **black stethoscope draped neatly around her neck**, worn open over a **dark olive-green crew-neck utility tee** bearing **silver USAF Captain railroad-track rank bars** on the right collar/chest (or over SGC blue utilities / medical scrubs; wears **USAF Service Dress** in formal inquiry scenes).
- **Ready-to-Paste `1:1` Portrait Prompt (Target Upgrade Replacement):**
  > `Gritty inked graphic-novel digital illustration portrait, 1:1 square head-and-shoulders bust, mid-30s US Air Force chief medical officer, petite composed posture, smooth shoulder-length chestnut-brown hair parted cleanly, expressive warm yet resolute dark brown eyes, calm clinical poise. Wearing a crisp white medical lab coat with a small blue-and-gold caduceus badge on the left chest pocket and a black stethoscope around her neck, layered over a dark olive-green crew-neck utility tee showing silver Captain rank bars. Bold charcoal-black ink outlines, painterly cel-shading matching tactical bunker graphic-novel style, warm amber key light from front-left, cool cyan-teal rim light from dim medical telemetry CRT monitors inside a weathered Cheyenne Mountain concrete infirmary behind her. Negative: no baked-in HUD text, no CRT scanlines, no nameplates overlay, no corner reticles, no watermarks, no photorealism, no flat cartoon vector.`
- **Composable Formula & `character_ref` Turnaround Template:**
  - *Formula:* `[vis_fraiser Layer 1 Identity] + [kit_on_base_blue (White Lab Coat Variant) / kit_service_formal / kit_off_duty] + [Scene / Lighting / Aspect]`
  - *`character_ref` Prompt:* `3:2 horizontal turnaround sheet on a flat neutral bunker-grey (#172130) background in gritty inked graphic-novel illustration style with bold charcoal ink outlines. Left two-thirds: full-body front, three-quarter, and side-profile views of [vis_fraiser Layer 1 Identity] in crisp white lab coat with stethoscope, caduceus badge, dark olive utility shirt, SGC trousers, and practical medical boots. Right third: three expression insets (gentle bedside warmth, focused triage intensity, unwavering command override). Consistent proportions, zero HUD text or watermarks.`

---

## 5. Tier 2 Recurring Guests & Tier 3 Inheritance Rules

### 5.1 Locked Tier 2 Antagonist: Lord Khnum (`vis_khnum`)

- **Vault Status:** `Locked via Backdrop Debut` (`khnum_shipyard.png`, `r2Key: backdrops/khnum_shipyard.png`; pending dedicated `1:1` `portrait_khnum.jpg` crop/render for `ep01` / `ep08` / `ep10` **Portrait Dialogue** nodes)
- **Culture Visual Guide:** `visual_goauld` (`vp_khnum`)
- **Immutable Identity & Armor Spec (Reverse-Engineered from `khnum_shipyard.png`):**
  - Tall, broad-shouldered imposing armored figure radiating cruel patrician discipline.
  - **Helmet:** Ornate **obsidian-black and antique-gold ram-headed Goa'uld helmet** crowned with a central fluted crest and **heavy sweeping curled ram horns** wrapping behind the jawline, carved snout plates, segmented golden throat-guard rings, and **glowing molten-amber eye slits**.
  - **Armor & Silhouette:** Sculpted **obsidian-black and antique-gold breastplate** bearing a raised ram-head chest medallion, heavy filigree-engraved curved shoulder pauldrons, banded vambraces, articulated geometric faulds over a dark split war-skirt and floor-length black cloak, and plated greaves.
  - **Signature Weapon:** Gripping a tall **ornate black-and-gold Goa'uld staff weapon** with a winged amber-core emitter head.
- **Ready-to-Paste `1:1` Portrait Prompt (`portrait_khnum` Target):**
  > `Gritty inked graphic-novel digital illustration portrait, 1:1 square head-and-shoulders bust, tall imposing Goa'uld System Lord shipwright wearing an ornate obsidian-black and antique-gold ram-headed battle helmet with sweeping curled ram horns, central ridged crest, segmented golden neck guard, and glowing molten-amber eye slits. Dressed in sculpted black-and-gold armored shoulder pauldrons and ram-emblem breastplate with dark heavy cloak, gripping the shaft of an ornate gilded staff weapon. Bold charcoal ink outlines, painterly cel-shading, fierce molten orange-amber volcanic under-lighting contrasting against cold obsidian basalt cavern shadows and distant glowing Naquadah obelisk arcs. Negative: no baked-in HUD text, no CRT scanlines, no nameplates, no watermarks, no photorealism, no flat cartoon vector.`
- **Composable Formula & `character_ref` Turnaround Template:**
  - *Formula:* `[vis_khnum Armored Helmeted Identity (or unhelmeted golden-eyed host face for inner-sanctum scenes)] + [Obsidian-Gold Ram Armor + Staff Weapon + Kara Kesh] + [Volcanic Dockyard / Stargate Cavern Lighting]`

### 5.2 Registered Pending Tier 2 Slots (`recurring_guest`)

*(To be locked by `ART-DIRECTOR` after Stage 0 visual recon prior to each **Episode**'s Stage 2c pass.)*

| Visual Profile | Character | Culture Visual Guide | Target Debut | Status & Anchor Notes |
|---|---|---|---|---|
| `vis_khnum` | Lord Khnum | `visual_goauld` | `ep01` / `ep08` / `ep10` | **Style-Locked** from `khnum_shipyard.png`; pending `1:1` `portrait_khnum.jpg` vault asset |
| `vis_kasuf` | Elder Kasuf | `visual_abydonian` | `ep01` | Pending `ep01` Stage 2c lock (weathered late-50s Abydonian elder, silver-streaked beard, sun-baked ochre headscarf & linen robes, anxious protective warmth) |
| `vis_hathor` | Hathor | `visual_goauld` | `ep06` | Pending `ep06` Stage 0 visual recon & Stage 2c lock (regal ancient gold/turquoise Goa'uld ceremonial vestments, gold headband, pheromone staging camp backdrop) |
| `vis_rebel_warlord` | Rebel Jaffa Warlord | `visual_jaffa` | `ep09` | Pending `ep09` Stage 2c lock (scarred battle-hardened Jaffa commander, stripped house crest, tarnished scale armor, staff weapon) |
| `vis_ep06_detachment` | Ep 6 Female **Guest Detachment** (3 SGC Specialists) | `visual_sgc_usaf` / `visual_sgc_civilian_academic` | `ep06` | Pending `ep06` Stage 1 character lock (uses Season Core female head identities + standard Deployment Kits for 100% Armory compatibility) |

### 5.3 Tier 3 One-Off Guest Inheritance Rules (`one_off_guest`)

Episode-only NPCs (Abydonian quarry lookouts, coerced P3X-412 miners, patrol Jaffa in **Yielded State**, Cheyenne Mountain guards and lab technicians) do NOT receive custom `character_ref` turnaround sheets. Compose their `1:1` **Portrait Dialogue** prompts using:

```text
[Culture Visual Guide Base: visual_*]
+ 3 Lightweight Overrides: (1) ageRange & build, (2) distinguishing hair / scar / facial expression, (3) local kit / prop variant
+ [House Style Lock + Scene Key/Rim Lighting + Standard Negative Rules]
```

If a Tier 3 NPC returns in a subsequent **Episode**, promote them to Section 5.2 (Tier 2 `recurring_guest`) and generate a dedicated `character_ref` sheet.

---

## 6. Episode Backdrops & Motion / Title-Sequence Shot-List Template

### 6.1 Locked `16:9` Episode & Showcase Backdrops

| Asset ID (`r2Key`) | Placement & Target **Episode** | Locked Visual Composition, Lighting & Continuity Notes |
|---|---|---|
| `hero_gate_room` (`backdrops/hero_gate_room.png`) | Primary **SGC Hub** showcase & `ep00` Gate Room anchor | `16:9` wide angle looking toward the Stargate mounted in reinforced concrete. Blazing cyan-white swirling Event Horizon (`#38bdf8`) illuminates the steel grating embarkation ramp and wet concrete floor, framed by warm glowing amber chevrons, hanging conduit cables, and warm tungsten light inside the elevated glass Control Room on upper right. Four armed SGC operatives in olive BDUs, black vests, SGC sleeve patches, and M4 carbines march purposefully up the ramp into the wormhole. |
| `ep01_abydos_quarry` (`backdrops/ep01_abydos_quarry.png`) | `ep01` ("The Cartouche Quarry") combat & abduction anchor | `16:9` subterranean Abydos quarry cavern lined with massive sandstone pillars carved with glowing golden-amber Pre-Ra glyphs and lit by flaming wall torches. Dead center, four concentric golden Goa'uld transport rings descend through a swirling dust column. Four SGC troopers crouch behind cut sandstone blocks firing `HK MP5A3` SMGs (hot amber muzzle flashes) against flanking Jaffa in bronze-black scale armor and folded serpent/jackal helmets firing golden plasma bolts. |
| `khnum_shipyard` (`backdrops/khnum_shipyard.png`) | `ep10` ("Obelisk Triad") & Season 1 4-to-2 Finale anchor | `16:9` sweeping high-angle volcanic cavern dockyard on P9X-777 lit from below by molten orange-gold lava rivers and industrial work lamps. Two monumental pyramidal Ha'tak motherships hang suspended inside steel dry-dock cradles linked by crackling amber lightning arcing from three glowing Pre-Ra Relay Obelisks. On the dark obsidian ledge at right foreground stands **Lord Khnum** (`vis_khnum`) overlooking his fleet with ornate ram-headed helmet and staff weapon. |

#### Ready-to-Paste `16:9` Backdrop Master Prompt Template (For New Episodes `ep02` to `ep09`)

> `Gritty inked graphic-novel digital illustration, 16:9 widescreen cinematic establishing shot. [Scene Architecture, Biome & Canon Props], [Focal Character / Squad Silhouette & Placement], [Atmospheric Weather / Dust / Mist]. Bold charcoal-black ink linework, painterly cel-shading, weathered surface textures, warm amber/ochre focal light balanced against cool cyan-teal rim highlights and deep obsidian shadows (#0b0f14). Negative: no baked-in HUD text, no CRT scanlines, no frame borders, no watermarks, no photorealism, no flat cartoon vector.`

---

### 6.2 Reusable Motion / Title-Sequence Shot-List Template (Supports `B-006`)

All animated intro, teaser, and **Gate Transit** sequence specs use paired Start/End keyframes plus explicit camera, motion, and lighting-transition prompts anchored to locked Vault references.

| Field | Purpose |
|---|---|
| `Shot ID` | Sequential slug (`S01_INTRO_01` .. `S01_INTRO_NN`) |
| `Duration` | Target clip length in seconds (`3s` to `6s` per cut for crisp 1997 action-drama pacing) |
| `Start Keyframe Prompt` | Complete `16:9` House-Style composition at `t = 0.0s` |
| `End Keyframe Prompt` | Complete `16:9` House-Style composition at `t = end`, keeping exact wardrobe kits and key light polarity continuous |
| `Camera / Motion / Lighting Prompt` | Concise camera trajectory, character micro-motion, atmospheric particle movement, and color/light shift |
| `Reference Assets` | Exact `portrait_*`, `character_ref`, or `backdrop` keys from `.sg2-vault/` anchoring the shot |

#### Example Anchor: `B-006` Season 1 Title-Card Hero Finale (`S01_INTRO_HERO`)

- **Shot ID:** `S01_INTRO_HERO`
- **Duration:** `5s`
- **Start Keyframe Prompt:**
  > `Gritty inked graphic-novel digital illustration, 16:9 widescreen low-angle medium-wide shot inside the Cheyenne Mountain SGC Gate Room. At the foot of the steel-grating embarkation ramp stand the four members of SG-2 in steady V-formation facing toward the camera and away from the massive Stargate behind them: Major Cal Mercer center-front in dark flat-green BDU, black tactical vest, single-ear comms headset, and FN P90 slung ready; Talia of Abydos front-left in Daniel Jackson's weathered cuffed olive 1994 field jacket with patched left shoulder over her woven brown Abydonian scarf and SGC harness; Captain Simon Hale mid-right with symmetrical C4 pouches, fingerless gloves, and glowing cyan Naquadah diagnostic tablet; Master Chief Mac Boone towering rear-right with vertical eyebrow scar, salt-and-pepper beard, diagonal brass ammo bandolier, and M249 SAW. Behind their backs, the monumental Stargate ring looms dark with unlit chevrons above cold concrete shadows. Bold charcoal ink outlines, painterly cel-shading, dim overhead tungsten bunker light, zero HUD text.`
- **End Keyframe Prompt:**
  > `Gritty inked graphic-novel digital illustration, 16:9 widescreen dramatic low-angle close-mid formation hero shot inside the SGC Gate Room. The four SG-2 members stand locked in the exact same formation at the foot of the ramp facing the camera (away from the Stargate), weapons held steady: Mercer dead-center calm and wry, Talia determined beside him, Hale alert at right, Boone heavy anchor behind. Behind them, the Stargate erupts into a blazing, swirling cyan-white Event Horizon (#38bdf8) with all seven chevrons glowing fierce amber-orange (#f59e0b), blasting radiant cool cyan volumetric backlight around all four squad silhouettes, igniting bright cyan rim highlights along Mercer's headset, Talia's scarf and jacket shoulders, Hale's cheekbones, and Boone's beard while warm amber chevron light kisses their upper hair and concrete bunker beams. Bold charcoal ink outlines, painterly cel-shading, zero HUD text, zero title typography baked into art.`
- **Camera / Motion / Lighting Prompt:**
  > `Slow, steady low-angle dolly push-in toward SG-2's centered formation over 5 seconds as the massive Stargate directly behind them ignites with a sudden kawoosh flash into a swirling cyan-blue liquid Event Horizon; volumetric cyan light rays fan outward past all four shoulders, subtle dust motes drift through the beam, Talia's scarf edges and jacket hem stir gently in the air rush while all four operatives hold rock-steady eye-level poise facing away from the Gate toward the lens.`
- **Reference Assets:**
  - `backdrops/hero_gate_room.png` (architecture, ramp grating, Stargate Event Horizon glow, chevron amber)
  - `portraits/portrait_mercer.jpg` (`vis_mercer`)
  - `portraits/portrait_talia.jpg` (`vis_talia`)
  - `portraits/portrait_hale.jpg` (`vis_hale`)
  - `portraits/portrait_boone.jpg` (`vis_boone`)
