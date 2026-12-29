---
type: ADR
id: LAG-ADR-009
title: "ADR-009: v0.3 Snapshot & v0.4 Decision Ladder, Intelligence, Bootstrap & Deploy Backlog (2026-12-29)"
description: "Records the verified post-v0.3.0 baseline, the 10-issue 5-wave LAG-M-V0.4 execution DAG for Claude dogfooding, and 5 open architecture decisions (including EC-2 deploy target) for Claude + Owner review."
repo: lago
status: proposed
date: 2026-12-29
tags: [adr, v0.3, v0.4, backlog, decision-ladder, laya, rag, control-bands, bootstrap, deploy, claude-dogfood]
---

# ADR-009: `v0.3` Snapshot & `v0.4` Decision Ladder, Intelligence, Bootstrap & Deploy Backlog (2026-12-29)

## Status
**Proposed (2026-12-29)** — intentionally held open on the Wave 0 PR until Claude and the owner review the 5 open architecture decisions below (especially **Open Decision #1: `EC-2` first live service & Deploy Adapter target**).

## Verified Post-`v0.3.0` Baseline
- **Milestone completion:** `LAG-M-V0.3` and `ESC-M-V0.3` are `done` with immutable `v0.3.0` releases published under org-wide release immutability (`annotations=0`):
  - `Xbuka/escarlate` `v0.3.0` (`8d242c9`)
  - `Xbuka/lago` `v0.3.0` (`3e8dffc`)
- **Live `EC-1` Autonomous ADLC Cycle Proof (`v0.3`):**
  - `https://github.com/Xbuka/escarlate/pull/21` (squash commit `c0b381f`, closed `Xbuka/escarlate#19`) executed end-to-end by `mix grio.cycle` with local Apple Silicon Metal `capoeira/qwen4-mtplx` (`$0.00` marginal cost, `tokens_in: 10888`, `tokens_out: 558`, `latency_s: 40.544`, `record_id: run-255876730100-1`).
  - Real Plane 2 lease audit trail (`boiuna:plane2_lease/1`) recorded on `Xbuka/escarlate#19`.
- **Governance & evidence baseline (prior to opening `v0.4` queue):**
  - `0` open issues and `0` open PRs across all 7 Boiuna repositories.
  - `123/123` ADLC files validated (`24` milestones, `41` specs, `57` tasks, `1` glossary).
  - `gold_real_run_records: 56`, `bronze_ingested: 5112`, `silver_rows: 5093`, `quarantine_rows: 19`, `conservation_ok: true`, `ec1_satisfied: true`.
- **Empirical `v0.3` dogfood findings carried into `v0.4`:**
  1. `capoeira` default `LLMH_BATCH_CAP` (`2048`) vs `LLMH_MIN_GEN_TOKENS` (`2048`) rejected a 738-token `hugo+grio` tool-calling prompt until explicitly overridden (`LLMH_BATCH_CAP=16384 LLMH_KV_CAP=16384 LLMH_MAX_BATCH_SLOTS=1 LLMH_MIN_GEN_TOKENS=256`) -> addressed by `Xbuka/capoeira#12`.
  2. `lago/docs/intent.md` now tracks Metrics 3 & 4 (*Owner interventions per verified change* and *Quota per verified change*), currently unmeasured -> addressed by optional nullable fields in `run_record/1` plus `chapeleira#14` and `tempo#22`.
  3. `Grio.Pipeline.Judge` operates safely in `:advisory` fail-closed mode; human-signed `saci` calibration remains optional until Open Decision #5 is approved.
  4. `Xbuka/escarlate` `release.yml` confirmed draft -> upload -> publish works cleanly under org-wide Immutable Releases (`isImmutable: true`).

## `LAG-M-V0.4` Execution DAG (10 Issues, 5 Waves)
GitHub Project Board: https://github.com/orgs/Xbuka/projects/1 (enriched with `Release: v0.4`, `Wave: Wave 0..4`, `Executor: claude|owner`).

| Wave | Issue | Repo | Executor | Depends On | Summary |
| --- | --- | --- | --- | --- | --- |
| **0** | [Xbuka/lago#18](https://github.com/Xbuka/lago/issues/18) | `lago` | `claude` (+ `owner` review) | — | Review & lock `LAG-M-V0.4`, `ADR-009`, 4 new `v0.4` schemas, `run_record/1` Metrics 3–4 extension & `EC-2` target decision (`LAG-S-005`) |
| **1** | [Xbuka/tempo#21](https://github.com/Xbuka/tempo/issues/21) | `tempo` | `claude` | `lago#18` | Train `tempo/palavras` local classifiers & `Laya` Decision Ladder on Gold with `routing_decision/1` & deterministic fallback (`TEM-S-010`) |
| **1** | [Xbuka/capoeira#12](https://github.com/Xbuka/capoeira/issues/12) | `capoeira` | `claude` (`exec:local`) | `lago#18` | Agent-ready context/budget preset (`LLMH_BATCH_CAP` / `LLMH_MIN_GEN_TOKENS`) for out-of-the-box `hugo+grio` tool-calling (`CAP-S-003`) |
| **2** | [Xbuka/tempo#22](https://github.com/Xbuka/tempo/issues/22) | `tempo` | `claude` | `lago#18`, `tempo#21` | Enforce Western Electric Control Bands (`policies/bands.yaml`, `control_band_event/1`), `3sigma` incident-to-eval & Metrics 3–4 Gold rollups (`TEM-S-011`) |
| **2** | [Xbuka/tempo#23](https://github.com/Xbuka/tempo/issues/23) | `tempo` | `claude` | `lago#18` | Doc-grounded RAG `knowledge_pack/1` generator with provenance, SHA256 verification & TTL/redaction checks (`TEM-S-012`) |
| **2** | [Xbuka/chapeleira#14](https://github.com/Xbuka/chapeleira/issues/14) | `chapeleira` | `claude` | `lago#18`, `tempo#23` | Consume `knowledge_pack/1` & scoped OKF memory in `indio`/`context_advice` + `hkit run-record` Metrics 3–4 flags (`CHA-S-008`) |
| **3** | [Xbuka/quilombo#21](https://github.com/Xbuka/quilombo/issues/21) | `quilombo` | `claude` | `lago#18` | Guided stack bootstrap CLI & skill (`< 15 min` onboarding, NFR trade-offs & Legacy SoT modes) (`QUI-S-010`) |
| **3** | [Xbuka/quilombo#22](https://github.com/Xbuka/quilombo/issues/22) | `quilombo` | `claude` (+ `owner`) | `lago#18`, `quilombo#21` | Deploy Port & Adapter, `reusable-deploy.yml`, first live service deploy with `deploy_smoke_receipt/1`, OTel export & rollback rehearsal (`EC-2`, `QUI-S-011`) |
| **4** | [Xbuka/paje#12](https://github.com/Xbuka/paje/issues/12) | `paje` | `claude` (`exec:local`) | `tempo#21`, `capoeira#12`, `tempo#22` | Paired A/B benchmark (`bench_ab/1`) proving `routing_cost_savings_pct > 0%` with zero quality regression (`EC-1`) & incident-to-eval gate (`PAJ-S-003`) |
| **4** | [Xbuka/lago#19](https://github.com/Xbuka/lago/issues/19) | `lago` | `owner` (+ `claude`) | `quilombo#22`, `paje#12` | Owner Gate closeout: verify `EC-1` & `EC-2` receipts, refresh `STATUS.md` & publish immutable `v0.4.0` releases |

## Open Architecture Decisions for Claude + Owner Review
Before merging Wave 0 and unblocking Waves 1–4, Claude should analyze these 5 decisions against the actual repo code and discuss concrete recommendations with the owner:

1. **`EC-2` First Live Service & Deploy Target (`Xbuka/quilombo#22`):**
   - What service should be deployed? Options: (a) lightweight bootstrap-generated HTTP service (`health` + OTel + smoke), or (b) read-only Boiuna `indio/status` API over `lago`.
   - Which portable Deploy Adapter should be primary vs fallback swap-test target? Options: Fly.io / Cloudflare Workers / Render (free/Student Pack tier) + local OCI/Docker Compose fallback, vs GHCR + Docker Compose first (zero external cloud account in `v0.4`).
   - Required invariants regardless of target: `ADR-002` zero vendor lock-in, `swap_test_passed: true`, `onboarding_minutes < 15`, real `otel_trace_id`, `rollback_rehearsed: true`, zero secrets or personal IPs in Git/CI.
2. **`run_record/1` Metrics 3 & 4 Evolution (`run_record.schema.json`):**
   - Confirm whether optional nullable `owner_interventions` (root) and `cost.quota_units` on `run_record/1` are sufficient vs bumping to `run_record/2`.
   - Define deterministic counting rules (what counts as 1 owner intervention across interactive chat, PR review, `needs-owner` answers, and rework) and subscription quota units (`quota_units` normalization across Claude/OpenRouter/local `$0`).
   - Confirm downstream schema mirror sync strategy across `quilombo`, `tempo`, `chapeleira`, and `escarlate`.
3. **`tempo/palavras` + `Laya` Classifier Design (`Xbuka/tempo#21`):**
   - Select model family (e.g., logistic/linear/calibrated tree on deterministic features vs embedding/small local model) suitable for `56+` Gold `run_records` and `5,037+` sessions without overfitting.
   - Define confidence threshold calibration and exact deterministic fallback target (`cheap_frontier` vs `strong_frontier` vs `human_escalate`).
4. **`knowledge_pack/1` & Scoped OKF Memory Boundary (`Xbuka/tempo#23`, `Xbuka/chapeleira#14`):**
   - Decide canonical storage location (off-Git `.storage/knowledge_packs/` vs committed read-only packs), default `ttl_days`, incremental refresh trigger, and redaction enforcement (`redacted: true`).
5. **`saci` Judge Calibration Sign-Off:**
   - Decide whether `v0.4` runs a human-signed `judge_calibration/1` round (`judge_under_classification == 0`) to let the Decision Ladder reference calibrated Judge verdicts, or keeps Judge strictly `:advisory` through `v0.4`.

## Claude Dogfood Execution Protocol (Waves 1–4)
Every Wave 1–4 issue executed in dogfood by Claude follows the exact Boiuna protocol:
1. Check dependencies are `CLOSED` before claiming; swap `state:blocked` -> `state:ready` when unblocked.
2. Claim and release atomic Plane 2 lease comment (`<!-- boiuna:plane2_lease/1 ... -->`).
3. Keep all changes inside the issue's repo, PR-only into `main`, zero secrets or local home paths, AST anchors only (zero line numbers in Plane 1 YAML).
4. Publish Option A PR Artifacts (`Contract` PR-level + HEAD-pinned `Proof`, `Review`, `Decisions`, plus `Bench A-B` for `paje#12`) and `### Review: rubric v1` with unbolded ``Reviewed SHA `<40-char-sha>` ``.
5. Verify `conclusion == success` AND `annotations_count == 0` on every check-run before merge.
6. Emit `hkit run-record` into `chapeleira/.storage/evidence/` and run `tempo-medallion run` confirming `conservation_ok: true`.
7. Respect strict repo boundaries: `paje` zero Python; `tempo` sole Python repo; `apps/hugo` untouched & open-closed; zero Ollama; Bronze strictly read-only & off-Git; L4 hard-off.

## Exit Criteria (`docs/milestones/v0.4.yaml`)
- **`EC-1`:** `routing_cost_savings_pct > 0%` with zero quality regression, proven by paired `paje` `bench_ab/1` report.
- **`EC-2`:** `bootstrap_onboarding_minutes < 15` with live `deploy_smoke_receipt/1` (`smoke_passed: true`, `rollback_rehearsed: true`, `swap_test_passed: true`) and real OTel trace ID.

## Rollback Plan
- Wave 0 consists solely of additive schemas, optional nullable fields on `run_record/1`, proposed `ADR-009`, `LAG-S-005`/`LAG-T-005-*`, and refreshed `STATUS.md`. Closing or reverting the Wave 0 PR restores the post-`v0.3.0` baseline cleanly with zero data migration required.
