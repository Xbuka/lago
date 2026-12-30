---
type: ADR
id: LAG-ADR-006
title: "ADR-006: Gemini Decisions API, Zero-Ollama Engine Boundary, OTel-First & EC-2 Review UX"
description: "Records owner decisions aligning Plane 1 Vision and v0.1 contracts: strictly Boiuna's own local engine (no Ollama), Gemini Decisions API (gemini-decision-2) for calibrated Judge calls, vendor-neutral OTel OTLP/HTTP (Datadog optional), and single-page GOLD_REVIEW.md UX for EC-2."
repo: lago
status: accepted
date: 2026-12-28
tags: [adr, v0.1, saci, gemini-decisions, opentelemetry, local-engine, ec-2]
---

# ADR-006: Gemini Decisions API, Zero-Ollama Boundary, OTel-First & `EC-2` Review UX

## Status
Accepted (2026-12-28)

## Context
During `LAG-M-V0.1` execution and Wave 4 readiness review, four concrete refinements were agreed with the owner before closing `v0.1.0`:
1. Local `$0` inference must never depend on or recommend Ollama; Boiuna uses its own engine (`llm-homelab` -> `capoeira` in `v0.2`).
2. The owner has a `$10/mo` Google AI Studio `GEMINI_API_KEY` budget, and Google AI Studio's **Gemini Decisions API** (`gemini-decision-2`) maps 1:1 to `saci`'s typed `noul`/`choice`/`score` calibrated Judge design with zero output tokens billed.
3. `tempo-otlp-export` must be validated as vendor-neutral OpenTelemetry (`OTLP/HTTP`) without requiring Datadog.
4. Reviewing 24 raw JSONL cases across folders is poor human UX; `EC-2` needs a single-page Markdown review sheet published strictly in the GitHub PR Artifacts tab (`Review`) rather than dumped into the PR description.

## Decisions
1. **Local Inference Boundary (Zero Ollama):**
   - Local `$0` inference uses strictly Boiuna's own engine (`llm-homelab` today, migrating into `capoeira` in `LAG-M-V0.2`, loopback `127.0.0.1:8011`/`8081`).
   - Ollama is prohibited in Boiuna pipelines, tooling, and documentation.
2. **Calibrated Judge via Pluggable Hexagonal `DecisionPort` (`gemini-decision-2` Adapter):**
   - Decision Ladder Layer 2 (`tempo/saci` & `judge_cascade.py`) isolates provider-specific inference behind a pure Hexagonal `DecisionPort` (`src/tempo_data/saci/port.py`) with swappable adapters under `src/tempo_data/saci/adapters/` selected via `--provider` (`gemini-decisions`, `jev`, `local-engine`, `command`).
   - The `gemini-decisions` adapter targets `POST https://generativelanguage.googleapis.com/v1beta/decisions` (`x-goog-api-key` header, stdlib HTTP, zero vendor SDK), evaluating typed closed-set questions (`noul`, `choice`, `score`) in one prefill pass with zero output tokens billed, staying well inside the `$10/mo` Studio budget.
   - The `local-engine` adapter targets Boiuna's own OpenAI-compatible engine (`llm-homelab` / `capoeira`, default `http://127.0.0.1:8011/v1/chat/completions`, `$0`, zero Ollama).
   - Escalates to frontier System-2 only when `min_confidence < 0.85` or `risk_hit == true`.
   - Any GitHub Actions integration runs strictly advisory via `workflow_dispatch` or explicit `judge:gemini` label on a protected Environment Secret (never on untrusted fork PRs; never secrets in Git).
   - **Amended by `LAG-S-010` (2026-12-30), for proposal review only:** ADR and spec pull requests are judged automatically, without a label and without an API key, by the Antigravity CLI (`agy`) signed in on the owner's Mac runner. The workflow runs from `main` (`pull_request_target`); a hosted job fetches only the proposal text, fork pull requests fail there, and nothing from the pull request is checked out or executed. `agy` runs headless in plan mode, sandboxed, with no pre-approved tools. It returns reasons, not calibrated probabilities, and is not calibrated against the gold set; making its status required is the owner's decision. The split of responsibilities is in `ADR-014`.
   - Per-repo and per-app architectural rules are codified in `docs/standards/APP_PRACTICES.md` (`LAG-STD-001`).
3. **Vendor-Neutral OpenTelemetry OTLP/HTTP:**
   - `tempo-otlp-export` targets standard `OTLP/HTTP` (`OTEL_EXPORTER_OTLP_ENDPOINT` + `OTEL_EXPORTER_OTLP_HEADERS`) validated via local OTel collector / Jaeger / Grafana LGTM / mock HTTP / offline JSONL.
   - Datadog (GitHub Student Pack) is strictly optional.
4. **Human-in-the-Loop Surfaces Live Strictly in PR Artifacts (Auto-Merge Ready):**
   - Every human-in-the-loop review surface (`saci` `GOLD_REVIEW.md` tables, calibration sign-offs, audit checklists, diff walkthroughs) MUST be published to the GitHub **PR Artifacts tab** (`Review`, `Proof`, `Decisions`, or `Bench A-B`), NEVER dumped into the PR description.
   - PR descriptions stay concise cover sheets so routine PRs remain clean and auto-merge-ready.
   - Every `saci` gold set still commits `evals/saci/GOLD_REVIEW.md` (generated deterministically via `tempo-judge-eval --render-review`) as the single-page source mirrored into the `Review` PR Artifact.

## Consequences
- **Improves:** Predictable `$0`/low-cost calibration, zero vendor lock-in via swappable `DecisionPort` adapters (`saci/` vertical slice), single-pass calibrated probabilities without brittle JSON parsing, and fast human `EC-2` sign-off.
- **Degrades:** Adds a small `saci/` vertical slice (`port.py` + thin stdlib adapters) and one generated Markdown view (`GOLD_REVIEW.md`) kept in sync by tests.
- **Mitigation:** Offline unit + local mock-HTTP contract tests cover every adapter and swap-test through `judge_eval.run_eval`; `judge.py`/`judge_cascade.py` remain fail-closed `advisory` until `judge_under_classification == 0` and `human_signed_off == true`.
