# Boiuna — Live Status & Roadmap

_Generated deterministically from Plane 1 (`lago` + sibling ADLC contracts) and Plane 2 (GitHub Releases / PRs / Issues). Zero manual drift._

- **GitHub Project Board (Plane 2):** [https://github.com/orgs/Xbuka/projects/1](https://github.com/orgs/Xbuka/projects/1)
- **BDD Glossary Terms (`lago/docs/glossary.yaml`):** `22`

## Global Milestone Roadmap (`lago`)

| Version | ID | Status | Title |
| --- | --- | --- | --- |
| `alpha` | `LAG-M-ALPHA` | `done` | Lago das Verdades — Platform Brain Foundation |
| `alpha` | `QUI-M-ALPHA` | `done` | Live Artisanal Dogfood, CI/CD & Org-as-Code |
| `beta` | `LAG-M-BETA` | `done` | Harden Dogfood Learnings (chapeleira, lago wiring & backlog) |
| `v0.1` | `LAG-M-V0.1` | `done` | Real Evidence, Medallion & Measured Judge (tempo) |
| `v0.1` | `TEM-M-V0.1` | `done` | Real Evidence, Medallion Gold & Measured Qualitative Judge |
| `v0.2` | `LAG-M-V0.2` | `done` | Local Engine ($0), Secrets Port/Adapter & Paired Arena |
| `v0.3` | `LAG-M-V0.3` | `done` | Autonomous Agent Control Plane (escarlate) |
| `v0.4` | `LAG-M-V0.4` | `active` | Decision Ladder, Intelligence, Bootstrap & Deploy |
| `v1.0` | `LAG-M-V1.0` | `planned` | Ideal Vision — Complete Portable Boiuna Platform |

## Repository Health

| Repo | Milestones (`done/total`) | Specs (`verified/total`) | Latest Release | Open PRs | Open Issues |
| --- | --- | --- | --- | ---: | ---: |
| `capoeira` | 2/2 | 2/2 | `v0.2.0` | 0 | 1 |
| `chapeleira` | 3/3 | 7/7 | `v0.1.0` | 0 | 2 |
| `escarlate` | 3/3 | 8/8 | `v0.3.0` | 0 | 0 |
| `lago` | 5/7 | 5/5 | `v0.3.0` | 1 | 3 |
| `paje` | 2/2 | 2/2 | `v0.2.0` | 0 | 1 |
| `quilombo` | 4/4 | 9/9 | `v0.2.0` | 0 | 3 |
| `tempo` | 3/3 | 9/9 | `v0.1.0` | 0 | 3 |

## Open Pull Requests

| Repo | PR | Title |
| --- | --- | --- |
| `lago` | [#20](https://github.com/Xbuka/lago/pull/20) | feat(v0.4): propose LAG-M-V0.4 architecture (ADR-009), v0.4 schemas & Plane 2 backlog |

## Plane 2 Queue (Open Issues)

| Repo | Issue | Labels | Title |
| --- | --- | --- | --- |
| `capoeira` | [#12](https://github.com/Xbuka/capoeira/issues/12) | `state:blocked` `exec:claude` `exec:local` | [v0.4] Add agent-ready context/budget preset (LLMH_BATCH_CAP / LLMH_MIN_GEN_TOKENS) for out-of-the-box hugo+grio tool-calling (CAP-S-003) |
| `chapeleira` | [#15](https://github.com/Xbuka/chapeleira/issues/15) | `state:blocked` `exec:claude` | [v0.4] hkit run-record Metrics 3-4 flags for early baseline (CHA-S-009) |
| `chapeleira` | [#14](https://github.com/Xbuka/chapeleira/issues/14) | `state:blocked` `exec:claude` | [v0.4] Consume knowledge_pack/1 & scoped OKF memory in indio/context_advice (CHA-S-008) |
| `lago` | [#21](https://github.com/Xbuka/lago/issues/21) | `state:blocked` `exec:claude` | [v0.4] Sync run_record/1 mirrors with canonical lago schema and add CI hash check (LAG-S-006) |
| `lago` | [#19](https://github.com/Xbuka/lago/issues/19) | `state:blocked` `exec:claude` `exec:owner` | [v0.4] Owner Gate closeout: verify EC-1 & EC-2 receipts, refresh STATUS.md & publish immutable v0.4.0 releases |
| `lago` | [#18](https://github.com/Xbuka/lago/issues/18) | `state:ready` `exec:claude` `exec:owner` | [v0.4] Review & lock Wave 0 Plane 1 contracts: LAG-M-V0.4, ADR-009, v0.4 schemas & EC-2 target decision (LAG-S-005) |
| `paje` | [#12](https://github.com/Xbuka/paje/issues/12) | `state:blocked` `exec:claude` `exec:local` | [v0.4] Paired A/B benchmark proving Decision Ladder routing_cost_savings_pct > 0% with zero quality regression (EC-1) & incident-to-eval gate (PAJ-S-003) |
| `quilombo` | [#23](https://github.com/Xbuka/quilombo/issues/23) | `state:blocked` `exec:claude` `exec:owner` | [v0.4] 22b: live PaaS deploy with ec2_pass receipt (Owner Gate, QUI-S-011) |
| `quilombo` | [#22](https://github.com/Xbuka/quilombo/issues/22) | `state:blocked` `exec:claude` | [v0.4] 22a: Deploy Port & container adapter, Compose swap test and rollback, no cloud account (QUI-S-011) |
| `quilombo` | [#21](https://github.com/Xbuka/quilombo/issues/21) | `state:blocked` `exec:claude` | [v0.4] Guided stack bootstrap CLI & skill (< 15 min onboarding, NFR trade-offs & Legacy SoT modes) (QUI-S-010) |
| `tempo` | [#23](https://github.com/Xbuka/tempo/issues/23) | `state:blocked` `exec:claude` | [v0.4] Build doc-grounded RAG knowledge_pack/1 generator with provenance, SHA256 verification & TTL/redaction checks (TEM-S-012) |
| `tempo` | [#22](https://github.com/Xbuka/tempo/issues/22) | `state:blocked` `exec:claude` | [v0.4] Enforce Western Electric Control Bands (policies/bands.yaml, control_band_event/1) with 3sigma incident-to-eval & Metrics 3-4 Gold rollups (TEM-S-011) |
| `tempo` | [#21](https://github.com/Xbuka/tempo/issues/21) | `state:blocked` `exec:claude` | [v0.4] Train tempo/palavras local classifiers & Laya Decision Ladder on Gold with routing_decision/1 & deterministic fallback (TEM-S-010) |
