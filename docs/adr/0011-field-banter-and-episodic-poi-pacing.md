# Field Banter and 1.5-Hour Episodic POI Pacing

Extending [`ADR-0001`](0001-arma-3-engine-with-2d-portrait-dialogue.md), [`ADR-0003`](0003-staged-episode-state-and-debrief-commit.md), and [`ADR-0007`](0007-provider-agnostic-voice-design-and-alternate-pov-manifest.md), **Stargate SG-2** formalizes two complementary voiced dialogue modes and a repeatable anti-formula pacing framework for Season 1 and beyond:

1. **Dual Dialogue Modes & Zero Passive Cutscenes:**
   - **Portrait Dialogue (Strictly Interactive):** Retains 2D **Portrait Dialogue** ([`ADR-0001`](0001-arma-3-engine-with-2d-portrait-dialogue.md)) exclusively for agency-preserving interactions with zero passive cutscenes. Every **Portrait Dialogue** encounter offers player decisions across dialogue lanes (`sardonic`, `diplomatic`, `pragmatic`), **Specialist Interjections**, or **Brute-Force Fallbacks**, including brief waypoint-triggered alternate-speaker vignettes strictly for local on-site POV moments (such as `ep01`'s Abydos DHD departure as captive Sterling, with zero off-planet mid-Season cutaways afterward, before returning control to **SG-2**).
   - **Field Banter (Non-Blocking Overland & Combat Reactivity):** Introduces **Field Banter** as trigger- or condition-driven voiced squad exchanges during real-time movement or combat without halting player control or opening a choice menu. Schema support (`fieldBanter` entries and node-level speaker POV in `EpisodeManifest`) is queued for `src/schema/manifest.ts` before `ep01` compilation (`B-011` in [`docs/BACKLOG.md`](../BACKLOG.md)).
2. **1.5-Hour Episodic RPG Structure:**
   - **Standard Off-World Episodes (~75 to 90 Minutes):** Structured around **3 Compulsory Major POIs + up to 3 Optional Tactical Side POIs**, where every optional POI tangibly modifies main-mission intel, infiltration routes, lore understanding, or enemy patrol strength (zero filler fetch chores).
   - **Tighter-Scope Compound Episodes (~45 to 60 Minutes):** Focused compound or split-front episodes (`ep07`, `ep09`) scale POI count while keeping high tactical density and player agency.
   - **SGC Hub Prologue (~15 to 20 Minutes):** `ep00` operates strictly as a non-combat **SGC Hub** exposition and character-introduction slice culminating in outbound **Gate Transit**.
3. **Five Tactical Pillars:** Each standard off-world **Episode** integrates all five pillars:
   1. **RPG Dialogue** (**Portrait Dialogue**, **Specialist Interjections**, **Yielded State** interrogations, and **Brute-Force Fallbacks**)
   2. **Stealth / Recon** (`Covert` **Engagement Posture** scouting, patrol tracking, and route selection)
   3. **Medium-Range Maneuver** (squad fire-and-movement across open off-world terrain)
   4. **Interior / Compound CQB** (tight mines, ruins, compounds, and ship interiors)
   5. **Planet-Specific Environmental / ROE Modifier** (distinct environmental hazards or rules of engagement such as sandstorm low-visibility, medical quarantine, extreme cold, or civilian-protection ROE)
4. **Five Rotating Structural Archetypes & Adjacent-Episode Anti-Clone Rule:**
   - Off-world Episodes rotate across five macro structures documented in [`docs/SEASON-1-BIBLE.md`](../SEASON-1-BIBLE.md): `Expedition Trail`, `Hub-and-Spoke Powderkeg`, `Hot Drop / Inverted Posture`, `Forensic / Strict-ROE Thriller`, and `Coordinated Multi-Front Raid`.
   - Under the **Adjacent-Episode Anti-Clone Rule**, back-to-back Episodes MUST NOT repeat the same **Structural Archetype**, the same opening Gate arrival state, or the same ending beat.
