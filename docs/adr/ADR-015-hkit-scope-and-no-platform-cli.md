---
type: ADR
id: LAG-ADR-015
title: "ADR-015: Narrow hkit to Policy and Evidence, and Do Not Build a Platform CLI"
description: "Proposal: keep the handmade harness only where agent hosts cannot do the job, move the rest to the repo that owns it, and use mise tasks as the platform command surface."
repo: lago
status: proposed
date: 2026-12-30
tags: [adr, harness, hkit, chapeleira, platform-cli, golden-path]
related:
  - docs/intent.md
  - docs/vision/VISION.md
  - docs/vision/LORE.md
---

# ADR-015: Narrow `hkit` to Policy and Evidence, and Do Not Build a Platform CLI

## Status
**Proposed (2026-12-30).** Nothing here is implemented. It needs the owner's decision.

## Context
The **handmade harness** is the layer of rules, hooks, gates, skills and adapters written
around off-the-shelf agents. `SPEC-H59` (in `chapeleira`) describes `hkit` as the shared
substrate on which each repo composes its own. It grew inside one repo and is now spread
over a platform with other owners.

### What `hkit` is today
From `Xbuka/chapeleira` `main`, 2026-12-30:

- 24 subcommands plus external plugins, about 45k lines of Rust outside the dedicated
  test files and 23k lines in them, and about 3.7k lines of TypeScript and JSON adapters
  (counted by file, approximate).
- Calls found by text search from other repos: `escarlate/grio` (`verify`, `risk`) and
  `tempo` (`route`, `risk`, `verify`, `hook stop`, `run wrap`, `attach`, `install-user`).
  No other `Xbuka` repo had a committed host hook file. User-level installs were not checked.
- The release workflow publishes a Linux binary only; on a Mac it is built from source.

### Where it overlaps with other repos
| `hkit` | Also in | Owner by `VISION.md` |
| --- | --- | --- |
| `run-record` | `quilombo/scripts/emit_run_record.ts` | `chapeleira/caimana` |
| `indio` contract validation | `quilombo/scripts/validate_adlc.ts` | `indio` reads; CI validates |
| `autoresearch`, model proposer | `paje` | `paje` |
| `route` | Decision Ladder | `tempo/palavras` |
| `run wrap`, run lifecycle | ACP retries and traces | `escarlate/grio` |
| frozen-test and RED rules | copied into `paje/src/evals` | `chapeleira/capi` |

The model proposer also starts a model server and asks it for patches, while the
`chapeleira` intent says it is never a model loop or an LLM caller.

### What agent hosts now do natively
Checked in vendor documentation on 2026-12-30:

- **Claude Code** has pre-tool hooks that can deny and stop hooks that can block, at
  user, project, plugin and managed level
  ([hooks](https://code.claude.com/docs/en/hooks)); an OS sandbox for shell commands, off
  by default and documented as *not* a security boundary
  ([sandboxing](https://code.claude.com/docs/en/sandboxing)); and OpenTelemetry metrics for
  cost, tokens, commits and pull requests
  ([monitoring](https://code.claude.com/docs/en/monitoring-usage)).
- **Codex** has pre-tool hooks that can deny, with per-hook trust review
  ([hooks](https://learn.chatgpt.com/docs/hooks)).

So the hook engine is no longer ours to build. The **policy** (what to deny, what proves a
change) still is. Other hosts were not checked.

### What we measured before the migration
From reports in the archived `agent-harness` repo (December 2026, small tasks, one host).
They predate the current tree and are signals, not proof:

- Stop gate ablation: no real defect caught in 60 runs with the gate on, 4 false blocks
  (flaky tests), about 54 s (+53%) more median wall time per run.
- Read-only source guard: sampled precision 0.16 (3 true, 16 false, 1 unclear).
- Loop guard: precision 1.00 (8 of 8).
- Several feature groups never fired, some because that log could not observe them.

The same project also recorded work that passed tests and was still wrong, so verification
evidence keeps its value; the question is where it runs.

### How platform teams approach a CLI
The [CNCF Platforms white paper](https://tag-app-delivery.cncf.io/whitepapers/platforms/)
lists CLIs as one interface among several and advises the thinnest reasonable layer, built
where providers do not already offer the capability.
[Team Topologies](https://teamtopologies.com/key-concepts-content/what-is-a-thinnest-viable-platform-tvp)
calls this the thinnest viable platform, which can be a wiki page.

## Decision (proposed)

### 1. The handmade harness stays, and gets smaller
A rule lives at the first layer that can hold it: host permissions and sandbox, then
linters and compilers, then git hooks and CI, and only then an `hkit` hook.

| Area | Proposal |
| --- | --- |
| `capi` rules hosts cannot express (read-only sources, secret in argv, hook bypass, frozen tests) | keep, thin |
| `caimana` `verify`, receipts, `run_record/1` | keep; this is the core |
| `indio` read-from-`main` | keep; drop its second validator once `quilombo`'s covers it |
| `viny` | freeze until its use is measured |
| `autoresearch`, model proposer | move to `paje` if `paje` lacks it, then delete |
| `route` | move to `tempo` with its callers |
| `run wrap`, run lifecycle | `grio` owns it; delete after callers move |
| cost and token collection from transcripts | replace with host OpenTelemetry into `tempo` |
| bot curation, process profiler, adapters for hosts not in use | delete |

Secret scanning does not depend on `hkit`: it is `gitleaks` in git hooks and CI.

### 2. No platform CLI now
The command surface already exists. Make it uniform instead of wrapping it:

- **Same verbs in every repo** through `mise` tasks: `mise install`, then `mise run check`.
  Today `quilombo`, `tempo`, `capoeira` and `paje` have `check`; `lago`, `chapeleira` and
  `escarlate` do not.
- **New repo:** the existing `quilombo` bootstrap script.
- **Shared pipelines:** `quilombo` reusable workflows. **Pull requests and issues:** `gh`.
- `hkit` stays a tool these tasks call. It is not the platform's front door.

**Revisit when** a weekly task needs state from several repos that `mise` and `gh` cannot
provide, or onboarding an external repo takes more than 15 minutes because of command
sprawl.

## Options considered
| Option | Gain | Cost |
| --- | --- | --- |
| **A. Narrow `hkit`, no new CLI (proposed)** | less code to keep, one owner per capability | several pull requests in `chapeleira`, `tempo`, `paje` and `escarlate`; callers must move first |
| B. Keep `hkit` as is and fix precision | no migration | keeps about 68k lines of Rust and the overlaps |
| C. Retire `hkit`; host hooks plus small scripts | least upkeep | loses receipts and `run_record/1`, which the intent's metrics need; `grio` and `tempo` must be rewritten against something else |
| D. One `boiuna` CLI over everything | a single entry point to show | a new product to build, release and document, wrapping `mise` and `gh`, for one user |

## Consequences
- A portfolio reader sees small repos with clear boundaries and standard tools.
- Behaviour that only `hkit` enforces on a host must be listed before anything is deleted.
- The native sandbox is not a security boundary, so read-only source protection keeps its
  own tests while it moves.

## Rollback
Each removal is its own pull request and can be reverted. The last release before the
first removal stays published.

## Exit criteria
- `grio` and `tempo` tests pass against the narrowed `hkit`.
- No capability in the overlap table has two implementations.
- `mise run check` works in all 7 repos.
- `run_record/1` is still produced, and the metrics of `intent.md` §2 do not get worse.
