---
type: Intent
id: LAG-INT-001
title: "Global Intent — Boiuna (Xbuka) Engineering Platform & Lago Brain"
description: "Canonical owner direction hosted in lago (Platform Brain): ADLC/ACP goals, 3-plane CQRS, target indio doctrine, Option A PR Artifacts, PR-only rules, and non-negotiable invariants."
repo: lago
pause: false
rag_index: true
tags: [boiuna, xbuka, lago, intent, adlc, acp, cqrs]
related:
  - docs/vision/VISION.md
  - docs/vision/LORE.md
  - docs/glossary.yaml
  - docs/adr/ADR-001-lago-platform-brain-and-cqrs.md
created: 2026-12-28
updated: 2026-12-30
---

# Global Intent — Boiuna (`Xbuka`)

> This document belongs to the owner and lives canonically in **`lago`** (*Lago das
> Verdades* — Platform Brain). Every repo, workflow, and automation in `Xbuka` aligns
> with this direction. When a spec, task, or request contradicts this intent, stop and
> escalate to the owner instead of guessing.

## 1. Purpose

Build a portable engineering platform uniting Software Engineering, Support, DevOps,
Platform Engineering, AI Engineering, and local inference research to **maximize verified
changes per dollar without sacrificing quality**.

- **ADLC (*Agentic Development Lifecycle*):** `intent -> spec -> code -> tests/verify -> CI/CD -> infra/deploy -> observability -> learning/autoresearch`.
- **ACP (*Agent Control Plane*):** control plane governing execution, policy, state, retries, async escalation, graduated autonomy, and telemetry across agents.

### Independence

The platform depends on nothing external to run a full cycle.

- **GitHub is a trigger, not the owner of the logic.** Every step runs through a command of
  ours, also without GitHub.
- **Every model can be swapped for a local one.**

External services and hosted models stay usable as options. This is the direction, not the
current state: the known gaps are listed in the vision, and `v1.0` proves the principle.

## 2. Success Metrics (Measured Independently)

1. **Defect recurrence rate** drops and stays below the calibrated project threshold.
2. **Verified changes per dollar (`verified_changes / USD`)** rises against a real baseline.
3. **Owner interventions per verified change** falls: every time the work needs the owner
   (question, approval, unblock, rework request) counts once.
4. **Quota per verified change** falls: on flat-rate subscription plans, where the dollar
   cost of one run says little, track the tokens or plan quota a verified change consumes.

Metrics 3 and 4 are not instrumented yet; until each has a measured baseline it is reported
as missing, never assumed.

Capacity milestones (`alpha`, `beta`) build the instruments; starting at `v0.1`, changes
to process, harness, models, or engines must prove measurable improvement without
regressing any measured metric.

## 3. Governance — 3-Plane CQRS & `lago` Brain

- **Plane 1 — Contracts (Git, READ-ONLY during execution, canonical home: `lago`):**
  OKF Markdown (`Intent`, `Vision`, `Lore`, `ADR`) + schema-validated YAML (`Milestones`,
  `Specs`, `Tasks`, `ACs`, `glossary.yaml`). Code repos declare `brain.repo: Xbuka/lago`
  (`ref: main`). Read (`indio` CLI, optional thin MCP adapter for shell-less clients) and
  deterministic Write stay strictly separated. Zero live `running` state in Git.
- **Plane 2 — Live Execution / Lease (GitHub):** Issues, Labels, Projects, atomic Actions
  `concurrency` locks (`state:claimed`, `owner:<agent>`, `branch`, `run_id`, TTL).
- **Plane 3 — Evidence & Telemetry (Append-Only):** `run_record/1` (UUID), OTLP JSONL,
  GitHub PR Artifacts tab (**Option A**: `Contract`, mandatory HEAD-pinned `Proof`,
  `Review`, `Decisions`, optional `Bench A-B`), and DuckDB/Parquet behind a Storage Port.

## 4. Non-Negotiable Invariants

1. **Bronze is strictly READ-ONLY.** Raw sessions, traces, and corpora are never mutated.
2. **Zero secrets or infrastructure leakage (public or private):** no keys, tokens,
   passwords, real IPs, hostnames, ports, or local home paths in git or CI logs
   (`localhost` / `127.0.0.1` allowed).
3. **Fail-closed verification:** invalid config, schema drift, `0 tests run`, tampered
   receipts, or stale tree hashes exit non-zero.
4. **PR-only into `main` + Option A PR Artifacts:** concise purpose-tailored PR cover
   sheet; `Contract` (PR-level) + mandatory **`Proof`** (HEAD SHA) + `Review` + `Decisions`
   (+ `Bench A-B` for `bench`/`perf` labels, and `Questions`
   while a proposal asks the owner). Per-milestone SemVer GitHub Releases publish
   post-merge on `main` (`alpha -> v0.0.1-alpha`, ..., `v1.0 -> v1.0.0`).
5. **Security rules are fixed (non-configurable):** taint, secrets, supply chain, and
   `unsafe`/eval gates cannot be disabled per project.
6. **Kill switch:** `pause: true` in frontmatter halts routine automation until reset.
7. **English-only git & GitHub artifacts;** chat with owner in Portuguese.
8. **No vendor lock-in:** Student Pack services sit behind open standards and Ports & Adapters.
9. **AST anchors only — zero line numbers in ADLC artifacts:** anchor strictly by
   `{ repo?, path, symbol, kind, ast_hash? }`, enforced fail-closed by JSON Schema.
