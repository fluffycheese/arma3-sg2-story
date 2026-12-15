# Season 1 Consequence Matrix (`docs/season-1/`)

Structured machine-readable Season 1 Consequence Matrix extracted from [`docs/SEASON-1-BIBLE.md`](../SEASON-1-BIBLE.md) (§7) per [`ADR-0012`](../adr/0012-structured-registries-and-owner-split-episode-files.md). Loaded at runtime by [`src/assets/consequence-registry.ts`](../../src/assets/consequence-registry.ts) and verified by [`scripts/gates/gate4.mjs`](../../scripts/gates/gate4.mjs).

Narrative arc rules, Khnum's double-game, Episodic pacing rules, and the *Stargate SG-1* Season 1 Watch-Along Companion Ledger live in [`docs/SEASON-1-BIBLE.md`](../SEASON-1-BIBLE.md).

---

## Directory Layout & Hygiene

- `docs/season-1/consequences.yaml`: Authoritative registry of every **World State Flag** (`flag_*`), **SGC Research Unlock** (`unlock_*`), and **Off-World Alliance** (`alliance_*`) emitted across Episodes 1 to 9 (`ep00` is a consequence-free Prologue emitting zero flags).
- YAML files must use `.yaml` (never `.yml`), remain parseable by [`src/assets/yaml-lite.ts`](../../src/assets/yaml-lite.ts), and contain zero em-dashes.

---

## Consequence Entry Schema (`docs/season-1/consequences.yaml`)

Top-level mapping fields: `id: consequences`, `season: season-1`, `entries: ConsequenceEntrySpec[]`.

| Field | Required | Type / Values | Notes |
|---|---|---|---|
| `id` | Yes | `string` (`flag_*`, `unlock_*`, `alliance_*`) | Unique identifier matching `worldStateFlags` keys in Episode manifests. |
| `kind` | Yes | `'world_state_flag' \| 'sgc_research_unlock' \| 'off_world_alliance'` | Canonical `FlagKind` matching the `id` prefix (`flag_`, `unlock_`, `alliance_`). |
| `type` | Yes | `'World State Flag' \| 'SGC Research Unlock' \| 'Off-World Alliance'` | Human-readable label paired 1:1 with `kind`. |
| `sourceEpisode` | Yes | `string` (`ep01`..`ep10`) | Originating **Episode** ID (`ep00` never emits flags). |
| `emittedIn` | Yes | `string` | Verbatim source POI / encounter context where the consequence is emitted. |
| `payoffEpisodes` | Yes | `string[]` (`ep01`..`ep10`) | Downstream **Episode** IDs where the consequence pays off. |
| `downstreamPayoff` | Yes | `string` | Verbatim downstream **Episode** 1 to Season Finale payoff specification. |
