---
type: ADR
id: LAG-ADR-005
title: "ADR-005: Beta Snapshot & v0.1 Execution Backlog (2026-12-28)"
description: "Records the verified post-beta platform baseline (immutable v0.0.2-beta releases, OCI remote state, zero-warning CI) and the 5-wave LAG-M-V0.1 execution DAG linking all 10 [v0.1] issues."
repo: lago
status: accepted
date: 2026-12-28
tags: [adr, beta, v0.1, backlog, medallion, judge, supply-chain]
---

# ADR-005: `beta` Snapshot & `v0.1` Execution Backlog (2026-12-28)

## Status
Accepted (2026-12-28)

## Verified Post-`beta` Baseline
- **Milestone completion:** `LAG-M-BETA` is `done` across all active implementation repos (`chapeleira`, `escarlate`, `quilombo`, `tempo` at `2/2` milestones and `v0.0.2-beta`; `lago` at `2/7` milestones with live `STATUS.md`).
- **Supply-chain hardening:**
  - Org-wide **Immutable Releases** enabled (`enforced_repositories: all`).
  - `Xbuka/quilombo` `v0.0.2-beta` (`c42e4207133b1e46c67dd1b2b32f295799de793c`) published via draft -> upload -> publish flow in `scripts/milestone_release.ts`.
  - External GitHub Actions SHA-pinned to Node 24 releases (`actions/checkout`, `jdx/mise-action`, `Swatinem/rust-cache`, `dtolnay/rust-toolchain`, `gitleaks@8.28.0` via `mise`).
  - Internal `Xbuka/quilombo` workflow references pinned to `c42e4207133b1e46c67dd1b2b32f295799de793c # v0.0.2-beta` (Wave 0).
- **Org-as-Code (OpenTofu 1.10.10):**
  - `boiuna-tofu` GitHub App authentication (short-lived ephemeral tokens in CI).
  - OCI Object Storage Always Free remote state (`boiuna-tfstate`, Standard, `NoPublicAccess`, Object Versioning enabled, native S3 lockfile `use_lockfile = true`; zero secrets, OCIDs, or namespaces in Git).
  - 96 managed resources (8 repos, 8 `protect-main` rulesets, 8 `vulnerability_alerts`, 72 Plane 2 labels); `tofu-apply` on `main` clean (`No changes`).
- **Zero-warning CI:** `lago` `PR CI` (`adlc-check` + `secret-scan`) and `quilombo` workflows run with zero warnings once `opentofu@1.10.10` is pinned in `tofu.yml`.

## `LAG-M-V0.1` Execution DAG (10 Issues, 5 Waves)
Project Board: https://github.com/orgs/Xbuka/projects/1

| Wave | Issue | Repo | Executor | Depends On | Summary |
| --- | --- | --- | --- | --- | --- |
| **0** | [Xbuka/quilombo#10](https://github.com/Xbuka/quilombo/issues/10) | `quilombo` | `exec:claude` | — | Pin internal `Xbuka/quilombo` refs to `v0.0.2-beta`, pin `opentofu@1.10.10` in `tofu.yml`, add `lago/.github/workflows/auto-release.yml` |
| **0** | [Xbuka/lago#5](https://github.com/Xbuka/lago/issues/5) | `lago` | `exec:claude` | `quilombo#10` | Activate `LAG-M-V0.1`, add `rule_scores/1` & `judge_calibration/1` JSON Schemas, `ADR-005`, refresh `STATUS.md` |
| **1** | [Xbuka/tempo#8](https://github.com/Xbuka/tempo/issues/8) | `tempo` | `exec:claude` | `lago#5` | Ingest `run_record/1` & `agentsview` telemetry into `mefisto` Medallion Gold with exact conservation (`EC-1` pipeline) |
| **1** | [Xbuka/tempo#9](https://github.com/Xbuka/tempo/issues/9) | `tempo` | `exec:claude` | `lago#5` | Build `saci` qualitative Judge rubric, starter gold set (`>= 20` cases), and `judge_under_classification == 0` gating guard (`EC-2` engine) |
| **2** | [Xbuka/tempo#10](https://github.com/Xbuka/tempo/issues/10) | `tempo` | `exec:claude` | `tempo#8` | Real cost/defect baselines (`verified_changes / USD`, `defect_recurrence_rate`) + Western Electric control bands (`policies/bands.yaml`) |
| **2** | [Xbuka/tempo#11](https://github.com/Xbuka/tempo/issues/11) | `tempo` | `exec:claude` | `tempo#8` | Zero-cost Git/PR metrics collector (survival rate, spec rework, first-pass CI, rework cycles) |
| **2** | [Xbuka/tempo#12](https://github.com/Xbuka/tempo/issues/12) | `tempo` | `exec:claude` | `lago#5`, `tempo#8` | Score guardrail rules (`fire`, `false_block`, `precision`, `token_cost_usd`) emitting `rule_scores/1` (`security_fixed: true` immutable) |
| **2** | [Xbuka/tempo#13](https://github.com/Xbuka/tempo/issues/13) | `tempo` | `exec:claude` | `tempo#8` | Optional OTLP/HTTP export adapter behind `TelemetryExportPort` (Datadog Student Pack ready, zero vendor lock-in) |
| **3** | [Xbuka/chapeleira#11](https://github.com/Xbuka/chapeleira/issues/11) | `chapeleira` | `exec:claude` | `lago#5`, `tempo#12` | Consume advisory `rule_scores/1` in `capi` (fail-closed for security rules) & accumulate `>= 20` real dogfood `run_record/1` receipts (`EC-1`) |
| **4** | [Xbuka/tempo#14](https://github.com/Xbuka/tempo/issues/14) | `tempo` | `exec:owner` | `chapeleira#11`, `tempo#9`, `tempo#13` | Owner human gold-set review (`EC-2`), verify `gold_real_run_records >= 20` (`EC-1`), optional Datadog OTLP credentials, approve `v0.1.0` releases |

## Exit Criteria (`docs/milestones/v0.1.yaml`)
- **`EC-1`:** `gold_real_run_records >= 20` with exact conservation (`ingested == silver + quarantine`).
- **`EC-2`:** `judge_under_classification == 0` verified against a human-reviewed gold set (`human_signed_off == true`) before any Judge gating.

## Non-Negotiable Constraints
1. **Bronze is strictly READ-ONLY.**
2. **Security rules are immutable:** `rule_scores/1` enforces `security_fixed: true -> recommendation: "keep_block"` via JSON Schema and runtime fail-closed guards.
3. **Judge gating is fail-closed:** `judge_calibration/1` enforces `gating_eligible: true -> judge_under_classification == 0 && human_signed_off == true`.
4. **Zero secrets, OCIDs, OCI namespaces, real IPs, or local home paths** in Git or PR Artifacts.
5. **Local inference migration** (`capoeira` + `paje`) stays scoped to `LAG-M-V0.2`.
