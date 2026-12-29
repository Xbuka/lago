---
type: ADR
id: LAG-ADR-009
title: "ADR-009: v0.3 Snapshot & v0.4 Decision Ladder, Intelligence, Bootstrap & Deploy Backlog (2026-12-29)"
description: "Records the verified post-v0.3.0 baseline, the 10-issue 5-wave LAG-M-V0.4 execution DAG for Claude dogfooding, and the 5 architecture decisions accepted by the owner (EC-2 target, run_record metrics, Decision Ladder, knowledge packs, Judge)."
repo: lago
status: accepted
date: 2026-12-29
tags: [adr, v0.3, v0.4, backlog, decision-ladder, laya, rag, control-bands, bootstrap, deploy, claude-dogfood]
---

# ADR-009: `v0.3` Snapshot & `v0.4` Decision Ladder, Intelligence, Bootstrap & Deploy Backlog (2026-12-29)

## Status
**Accepted (2026-12-29)** — the owner approved the 5 decisions below after architectural review. One choice stays open behind an explicit **Owner Gate**: the cloud PaaS account for `quilombo` 22b.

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
  2. `lago/docs/intent.md` now tracks Metrics 3 & 4 (*Owner interventions per verified change* and *Quota per verified change*), currently unmeasured -> addressed by optional nullable fields in `run_record/1` plus `chapeleira#15`, `lago#21` and `tempo#22`.
  3. `Grio.Pipeline.Judge` operates safely in `:advisory` fail-closed mode; human-signed `saci` calibration is deferred to `v0.5` (decision 5).
  4. `Xbuka/escarlate` `release.yml` confirmed draft -> upload -> publish works cleanly under org-wide Immutable Releases (`isImmutable: true`).

## `LAG-M-V0.4` Execution DAG (13 Issues, 5 Waves)
GitHub Project Board: https://github.com/orgs/Xbuka/projects/1 (`Release: v0.4`, `Wave: Wave 0..4`, `Executor: claude|owner`).

| Wave | Issue | Executor | Depends On | Summary |
| --- | --- | --- | --- | --- |
| **0** | [Xbuka/lago#18](https://github.com/Xbuka/lago/issues/18) | `claude` (+ `owner`) | — | Wave 0 contracts, `ADR-009`, `LAG-S-005` |
| **1** | [Xbuka/lago#21](https://github.com/Xbuka/lago/issues/21) | `claude` | `lago#18` | `run_record/1` mirror sync + CI hash check (`escarlate` first) |
| **1** | [Xbuka/chapeleira#15](https://github.com/Xbuka/chapeleira/issues/15) | `claude` | `lago#18`, `lago#21` | `hkit run-record` Metrics 3–4 flags, to start the baseline |
| **1** | [Xbuka/tempo#21](https://github.com/Xbuka/tempo/issues/21) | `claude` | `lago#18` | Train and calibrate the Decision Ladder (`TEM-S-010`) |
| **1** | [Xbuka/capoeira#12](https://github.com/Xbuka/capoeira/issues/12) | `claude` (`exec:local`) | `lago#18` | Agent-ready context/budget preset (`CAP-S-003`) |
| **2** | [Xbuka/tempo#22](https://github.com/Xbuka/tempo/issues/22) | `claude` | `lago#18`, `tempo#21` | Control Bands enforcement + Metrics 3–4 Gold rollups (`TEM-S-011`) |
| **2** | [Xbuka/tempo#23](https://github.com/Xbuka/tempo/issues/23) | `claude` | `lago#18` | `knowledge_pack/1` generator (`TEM-S-012`) |
| **2** | [Xbuka/chapeleira#14](https://github.com/Xbuka/chapeleira/issues/14) | `claude` | `lago#18`, `tempo#23` | Read-only `knowledge_pack/1` consumption (`CHA-S-008`) |
| **3** | [Xbuka/quilombo#21](https://github.com/Xbuka/quilombo/issues/21) | `claude` | `lago#18` | Guided stack bootstrap (`QUI-S-010`) |
| **3** | [Xbuka/quilombo#22](https://github.com/Xbuka/quilombo/issues/22) | `claude` | `lago#18`, `quilombo#21` | 22a: container adapter, Compose swap test, rollback, no cloud account (`QUI-S-011`) |
| **3** | [Xbuka/quilombo#23](https://github.com/Xbuka/quilombo/issues/23) | `claude` (+ `owner`) | `quilombo#22`, Owner Gate | 22b: live PaaS deploy, `EC-2` receipt (`QUI-S-011`) |
| **4** | [Xbuka/paje#12](https://github.com/Xbuka/paje/issues/12) | `claude` (`exec:local`) | `tempo#21`, `capoeira#12` | Paired A/B benchmark (`EC-1`) + incident-to-eval gate on fixtures (`PAJ-S-003`) |
| **4** | [Xbuka/lago#19](https://github.com/Xbuka/lago/issues/19) | `owner` (+ `claude`) | `quilombo#23`, `paje#12` | Owner Gate closeout |

`paje#12` no longer depends on `tempo#22`: the A/B needs only routing and the local preset, and its incident-to-eval loader is tested with canonical `control_band_event/1` fixtures.

## Decisions

### 1. `EC-2` service and Deploy Adapter
- First service: a minimal bootstrap-generated HTTP service (`/healthz`, `/version`, OTel). `indio/status` is not the first service.
- Container first: OCI image on GHCR, local Docker Compose as swap-test target, rollback by previous `image_digest`, no cloud account (22a).
- Live target: one container PaaS, Render or Fly.io (not Cloudflare Workers). **Owner Gate:** 22b starts only after the owner confirms the account.
  - **Superseded by `ADR-010` (2026-12-29):** the live target is Google Cloud Run. The line above is kept as history; the Owner Gate still applies.
- Only a `deploy_smoke_receipt/1` with `receipt_status: ec2_pass` is `EC-2` proof. It requires a live environment, smoke, swap test, rollback and onboarding under 15 minutes.

### 2. `run_record/1` and Metrics 3–4
- Stays `run_record/1`, additive: `owner_interventions`, `cost.quota_units`, and `cost.quota_kind` (`subscription` | `metered_usd` | `local_zero`), required when `quota_units` is a number. Kinds are never summed together.
- `owner_interventions` counts owner events recorded for the change: changes requested in review, `needs-owner` label, manual gate, manual rerun. `null` when not computed.
- Mirrors had drifted (`escarlate`). `lago#21` syncs them and adds a CI hash check before any producer emits the new fields.

### 3. Decision Ladder
- Laya escalation already exists in `chapeleira` (`crates/hkit-core/src/route.rs`); `v0.4` trains and calibrates it. `tempo/palavras` does not exist yet.
- L2-regularized logistic regression on about 10 deterministic features, Platt or isotonic calibration, temporal split, confidence intervals. No embeddings.
- Fallback is `cheap_frontier`, never `local_capoeira`; `human_escalate` below a lower floor. The emitter enforces `confidence < threshold => fallback_triggered` (JSON Schema cannot compare fields).

### 4. `knowledge_pack/1`
- Stored off-Git in `.storage/knowledge_packs/`; only the schema and a small fixture are in Git. Bronze never enters a pack.
- Refresh when a source `sha256` changes; 30-day TTL as safety net.
- A `redaction_report` (`gitleaks`, 0 findings) is required. Entries are nested under their source, so an unsourced entry cannot be represented. `scope: slice` names one spec or task in `slice_id`.
- `chapeleira` is read-only.

### 5. `saci` Judge
Stays `:advisory` through `v0.4`; re-evaluate in `v0.5`.

## Follow-ups Found in Review
- `tempo` control bands score the absolute z-value, so an improvement in a lower-is-better metric also reads as an incident. `tempo#22` must make detection directional.
- `tempo` `DEFAULT_BANDS` (fallback when `lago` is absent) lacks the two Metrics 3–4 entries now in `policies/bands.yaml` (`tempo#22`).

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
- **`EC-2`:** `bootstrap_onboarding_minutes < 15` with a `deploy_smoke_receipt/1` with `receipt_status: ec2_pass` and real OTel trace ID.

## Rollback Plan
- Wave 0 consists solely of additive schemas, optional nullable fields on `run_record/1`, `ADR-009`, schema fixtures and CI jobs, `LAG-S-005`/`LAG-T-005-*`, and refreshed `STATUS.md`. Closing or reverting the Wave 0 PR restores the post-`v0.3.0` baseline cleanly with zero data migration required.
