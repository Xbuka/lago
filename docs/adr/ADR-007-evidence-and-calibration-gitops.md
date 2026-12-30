---
type: ADR
id: LAG-ADR-007
title: "ADR-007: Evidence & Calibration GitOps in quilombo (No 8th Repo)"
description: "Assigns Evidence & Calibration GitOps orchestration strictly to Xbuka/quilombo (no new repo), defines the sanitized CI vs local-Bronze privacy boundary, and hands off continuous saci criteria/threshold tuning to paje paired autoresearch in v0.2."
repo: lago
status: accepted
date: 2026-12-28
tags: [adr, v0.1, v0.2, gitops, quilombo, tempo, saci, paje, privacy]
---

# ADR-007: Evidence & Calibration GitOps in `quilombo` (No 8th Repo)

## Status
Accepted (2026-12-28)

## Context
During `LAG-M-V0.1` Wave 4 validation, running `tempo-medallion`, `tempo-baselines`, and `tempo-judge-eval` manually confirmed `EC-1` (`27` real `run_record/1` receipts, exact conservation) and `EC-2` (`judge_under_classification == 0`). However, manual runs do not scale into continuous operations, and the owner asked whether GitOps should live in `quilombo` or a new 8th repository. At the same time, tuning `saci` `noul` criteria and thresholds by hand surfaced borderline variance best solved by `paje` paired autoresearch.

## Decisions
1. **No 8th Repository — `Xbuka/quilombo` Owns GitOps Orchestration:**
   - All CI/GitOps automation lives in `Xbuka/quilombo` alongside OpenTofu Org-as-Code, reusable workflows, `pr-artifacts.yml`, `auto-release.yml`, and `status.ts`.
   - `reusable-ci.yml` emits sanitized `run_record/1` receipts on every CI run (cost, latency, exit code, verdict — zero secrets or home paths).
   - A scheduled `reusable-evidence-gitops.yml` workflow invokes `tempo` CLIs (`tempo-medallion`, `tempo-git-pr-metrics`, `tempo-baselines`, `tempo-rule-scores`, `tempo-judge-eval`, `tempo-otlp-export`) without duplicating Python logic inside `quilombo`.
   - Control-plane outputs (`rule_scores.json`, `STATUS.md`, baseline snapshots) update declarative state in `Xbuka/lago` strictly through automated GitOps PRs (auto-mergeable only when within `3σ` control bands and `0` CI warnings), feeding `rule_scores/1` safely into `chapeleira/capi` (security rules remain immutable).
2. **Strict Privacy Boundary (Bronze RO Stays Local):**
   - Raw local agent sessions (`claude`, `pi`, `opencode`, `agy`) and private corpora NEVER enter Git or GitHub Actions.
   - CI/GitOps operates exclusively on sanitized `run_record/1` receipts, Git/PR metrics, and redacted Gold/aggregate summaries.
   - Optional local runs may continue merging private Bronze sessions locally read-only without changing CI contracts.
   - **Amended by `ADR-011` (2026-12-29):** an encrypted copy of raw data may be stored off the Mac. It still never enters Git or GitHub Actions.
3. **Continuous `saci` Calibration Tuning Moves to `paje` (`v0.2`):**
   - After establishing an orthogonal `params.criteria` baseline and fail-closed `0.60` `pass_threshold` on `jev-1.13-free` (`judge_under_classification == 0`), further iterative tuning of `criteria`, thresholds, and holdout gold splits moves to `paje` paired autoresearch (A/A noise calibration + `min_gain` + 8 confirmation gates) at `$0` marginal cost.

## Consequences
- **Improves:** Zero extra repository overhead, continuous evidence freshness without manual CLI runs, strict Bronze privacy, and statistically sound `saci` tuning via `paje`.
- **Degrades:** Adds scheduled workflow maintenance and cross-repo SHA pinning updates per release.
- **Mitigation:** Reuse existing `quilombo` pinned release tags, keep GitOps PRs auto-validated by `validate_adlc.ts` + `gitleaks`, and require explicit human approval for any security-policy or `3σ` band breach.
