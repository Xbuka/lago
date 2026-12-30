---
type: ADR
id: LAG-ADR-014
title: "ADR-014: Who Decides, Who Judges, and Where the Proposal Judge Runs"
description: "escarlate decides, tempo/saci judges, lago holds the rubric and verdict contracts, quilombo runs it in CI on a Mac runner without needing escarlate."
repo: lago
status: accepted
date: 2026-12-30
tags: [adr, judge, saci, escarlate, ci, runner]
related:
  - docs/adr/ADR-006-gemini-decisions-api-and-local-engine-boundary.md
---

# ADR-014: Who Decides, Who Judges, and Where the Proposal Judge Runs

## Status
**Accepted (2026-12-30)** by the owner.

## Context
The judge of ADR and spec proposals should also serve the ADLC (and later judge plans). `escarlate` is the control plane, and `projects/grio` already has `Grio.Pipeline.Judge`: it runs an external judge command, fails closed, escalates, and requires a judge from another model family than the author. The owner has no API key and wants the CI run on the Mac.

## Decision
| Concern | Owner |
| --- | --- |
| Rubric and verdict contracts | `lago` |
| Evaluator and model adapters | `tempo/saci` |
| When to call and what blocks, inside the ADLC pipeline | `escarlate/projects/grio` |
| When to call, on pull requests | `quilombo` reusable workflow and the repository ruleset |
| Where it runs today | a runner on the owner's Mac, chosen by label |

The pull request check never depends on `escarlate` being up. So the pull request policy lives in CI, not in `grio`: this is the limit of "escarlate decides".

## Guardrails
The workflow comes from `main` (`workflow_run`, because GitHub blocks `pull_request_target` by default in public repositories); the pull request is never checked out or executed; only proposal text reaches the Mac, as data; fork pull requests never do; the Mac job has no write scope; any error rejects.

## Runner
- A dedicated label (`agy-judge`), so no other job lands there by accident.
- A separate, non-admin macOS user with only the `agy` login, plus the `codex` login once the reserve engine is on. It keeps a hostile job away from the owner's private files, not from the network. That user's session probably has to be logged in for `agy` to read its login; not verified.
- A public repository lets any workflow, including one added by a fork pull request, ask for the runner. Before registering it, require approval for all external contributors. The workflow cannot enforce this.

- The runner is registered on `lago` and `quilombo` under a separate macOS user. The switch is the `enabled` input of the caller workflow, not a repository variable.

## Reserve engine (amended 2026-12-30)
`agy` stays the engine. When it gives no answer (not installed, crash, timeout or spent quota), `tempo/saci` may ask the Codex CLI. A refused or unreadable answer is never taken to a second engine, so the reserve cannot be used to shop for a second opinion.

Codex is an agent with tools and it reads untrusted text on the owner's Mac. There are three defences:

1. Before sending anything, the adapter proves on that host that a file in the home directory, and in the Codex folder inside it, cannot be read through the permission profile.
2. Every tool that can be switched off is off. The ones left can read system files and write nothing, and none of them reaches the network.
3. A run that produced anything but text is refused.

The credential is the file that `codex login` writes under the home directory, also for an API key. No key is put in the environment. What a tool reads can only leave through the answer, which is published, so the first defence covers where the credential is. It does not cover other files the runner user can read outside the home directory. The `agy` login on the same user is covered only as far as it is a file under that directory.

The reserve is off until the owner signs Codex in on the runner. Which credential to use is the owner's choice: the OpenAI documentation advises against a ChatGPT login file in CI for public repositories (LAG-S-019).

## Later: Jev triage with a local model (owner's idea, not built)
The owner wants judges to use a System One classifier, to judge better for much less, and named the pair: Jev triages, and a model served by `capoeira` reviews what is left. This is the lower part of the Decision Ladder (ADR-006, `VISION.md`). Codex stays the reserve meanwhile.

- The local model is reached through `capoeira` on loopback, never through Ollama, which ADR-006 prohibits.
- Jev answers with labels only, so a finding still needs a model. Jev needs its own key, which belongs to the owner.
- The local review uses the Mac's GPU, so it waits its turn behind other GPU jobs.
- First measurement, reported by the owner's Mac and not reproduced in CI: the Qwen model served by `capoeira` reviewed 8 pull requests and agreed with `agy` on 4 (3 when run with reasoning). It approved nothing that should have been refused, but 3 of the 3 `important` findings checked were false.
- Second measurement, also reported by the Mac and not reproduced in CI: Jev plus the Qwen model, on more pull requests. Outside the set used for tuning it rejected 1 of 5 and found none of the 15 `important` findings of `agy`, so an earlier 12 of 12 was optimistic. A list of 8 criteria in one call did not improve detection. The Mac's conclusion: do not use this pair as an engine.
- Quality is measured before any switch: run the pair on the `saci` gold set and on past pull requests, next to the current reviewer. It approves nothing on its own until the owner signs off the gold set and the run shows no under-classification (`TEM-S-008`).

## Record
The verdict is a pull request comment and the `proposal-judge` status. The judge workflow also copies it, with the rubric used, into the pull request's `Review` artifact for that commit. A verdict alone does not count as the rubric review that `pr-artifacts` asks for.

## What Is Left to Change
1. Move the canonical rubric (`evals/saci/rubric.json`) and add a verdict schema to `lago`; `tempo` keeps a mirror checked in CI, and keeps the gold set.
2. Make `saci` print what `grio` reads (`verdict`, `confidence`, `reason`, `model`). `agy` reports no confidence, so this needs a rule before `grio` can gate on it.
3. Pin the `agy` model to a family other than the author's; the workflow has a `model` input, unset today.

## Consequences
One evaluator for CI and pipeline. A sleeping or logged-out Mac leaves the status red or queued. The judge stays advisory until calibrated and made required by the owner.
