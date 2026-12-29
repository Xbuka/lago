---
type: ADR
id: LAG-ADR-008
title: "ADR-008: v0.2 Snapshot & v0.3 ACP Execution Backlog (2026-12-29)"
description: "Records the verified post-v0.2.0 platform baseline and the 5-wave LAG-M-V0.3 execution DAG for the autonomous Agent Control Plane in escarlate."
repo: lago
status: accepted
date: 2026-12-29
tags: [adr, v0.2, v0.3, backlog, acp, escarlate, hugo, grio, leases]
---

# ADR-008: `v0.2` Snapshot & `v0.3` ACP Execution Backlog (2026-12-29)

## Status
Accepted (2026-12-29)

## Verified Post-`v0.2.0` Baseline
- **Milestone completion:** `LAG-M-V0.2` is `done` with 4 immutable `v0.2.0` releases published under org-wide release immutability:
  - `Xbuka/quilombo` `v0.2.0` (`5df984208e78080d1dff16dd14ccd441f3642a10`)
  - `Xbuka/capoeira` `v0.2.0` (`72343a5375e43dc2b7002581ccac8eba13464012`)
  - `Xbuka/paje` `v0.2.0` (`bc5cb3394c84a0b1d1c967ade2526436fdc9e35a`)
  - `Xbuka/lago` `v0.2.0` (`098bba20a9ab55857a93990d4a2fe032dee2dbcb`)
- **Governance & evidence baseline:**
  - `0` open issues across all 7 Boiuna repositories prior to opening the `v0.3` queue.
  - `35/35` specs verified across `102/102` validated ADLC files.
  - `gold_real_run_records: 41` with `conservation_ok: true` and `ec1_satisfied: true`.
- **Empirical `escarlate` baseline findings (Wave 0 targets):**
  - `apps/hugo` passes `mise run hugo:check` with `14` compiler warnings inside `apps/hugo/test/`.
  - `projects/grio` passes `422/427` tests under `mise run grio:check-nospace`; `5` failures stem from unquoted `sh -c` in `Grio.Harness.FastCheck.run_muontrap/4` when `PATH` contains spaces and missing `/private/tmp/` prefix normalization in `WorktreeTest` and `EventLogTest`.
  - `escarlate` workflows still pin legacy Node-20 action SHAs, lack an `adlc-check` job, and trigger ShellCheck `SC2035` on `sha256sum *` in `release.yml`.

## `LAG-M-V0.3` Execution DAG (6 Issues, 5 Waves)
Project Board: https://github.com/orgs/Xbuka/projects/1

| Wave | Issue | Repo | Executor | Depends On | Summary |
| --- | --- | --- | --- | --- | --- |
| **0** | [Xbuka/lago#14](https://github.com/Xbuka/lago/issues/14) | `lago` | `exec:claude` | — | Activate `LAG-M-V0.3`, add `plane2_lease/1` & `escalation_packet/1` JSON Schemas, `ADR-008`, `LAG-S-004`, bump `quilombo` refs to `v0.2.0`, refresh `STATUS.md` |
| **0** | [Xbuka/escarlate#9](https://github.com/Xbuka/escarlate/issues/9) | `escarlate` | `exec:claude` | — | Add `ESC-M-V0.3` / `ESC-S-004`, upgrade CI/release to Node-24 + `adlc-check`, fix `SC2035`, fix `FastCheck` space-in-`PATH` & test hygiene, refresh `AGENTS.md` |
| **1** | [Xbuka/escarlate#10](https://github.com/Xbuka/escarlate/issues/10) | `escarlate` | `exec:grio`, `exec:local` | `lago#14`, `escarlate#9` | Minimal open-closed `apps/hugo` consuming `capoeira` (loopback port 8011, `$0`, zero Ollama) & frontier APIs with `TRACEPARENT` (`ESC-S-005`) |
| **2** | [Xbuka/escarlate#11](https://github.com/Xbuka/escarlate/issues/11) | `escarlate` | `exec:grio` | `lago#14`, `escarlate#9` | `projects/grio` atomic Plane 2 lease claiming (`plane2_lease/1`) & hardened Unix socket (`0600`) ACP server with SQLite WAL (`ESC-S-006`) |
| **3** | [Xbuka/escarlate#12](https://github.com/Xbuka/escarlate/issues/12) | `escarlate` | `exec:grio` | `escarlate#10`, `escarlate#11` | Real 3-attempt escalating retry loop, async `needs-owner` (`escalation_packet/1`, 7-day block rule), measured `tempo/saci` Judge & `run_record/1` cost trail (`ESC-S-007`) |
| **4** | [Xbuka/escarlate#13](https://github.com/Xbuka/escarlate/issues/13) | `escarlate` | `exec:owner`, `exec:grio` | `escarlate#12` | Execute one real autonomous ADLC cycle (`EC-1`), Option A PR Artifacts, cost receipt & Owner Gate `v0.3.0` release (`ESC-S-008`) |

## Exit Criteria (`docs/milestones/v0.3.yaml`)
- **`EC-1`:** One real autonomous ADLC cycle ends in a human-merged PR with full `run_record/1` cost trail (`autonomous_adlc_cycle_complete >= 1`).

## Non-Negotiable Constraints
1. **Open-closed `apps/hugo` (`ADR-003`):** zero dependency on `grio` or `chapeleira`, and zero native self-learning or autoresearch loop.
2. **L4 hard-off:** unsupervised production merges remain hard-disabled (`{:error, :L4_HARD_OFF}`).
3. **Fail-closed contracts:** `plane2_lease/1` rejects incomplete `claimed` leases; `escalation_packet/1` enforces `label: "needs-owner"`, `block_after_days: 7`, and timestamped `blocked`/`answered_*` transitions.
4. **Zero-Ollama boundary:** local `$0` inference uses strictly `capoeira` on loopback port 8011.
5. **No secrets, PII, or local home paths** in Git, fixtures, tests, or PR Artifacts; Bronze stays strictly read-only and off-Git.

## Rollback Plan
- Wave 0 changes are purely additive schemas, docs, workflow pins, and isolated bug fixes in `escarlate`; reverting either Wave 0 PR restores the post-`v0.2.0` baseline cleanly with zero data migration required.
