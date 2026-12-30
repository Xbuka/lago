---
type: ADR
id: LAG-ADR-020
title: "ADR-020: One Generated Dependency Graph of the Platform, Kept in lago"
description: "Extract the dependencies of the seven repos, declare only what cannot be extracted, keep the generated graph in lago through a GitOps flow, and use it to pick the end-to-end tests of a change."
repo: lago
status: accepted
date: 2026-12-30
tags: [adr, control-plane, acp, dependency-graph, gitops, testing]
related:
  - docs/intent.md
  - docs/vision/VISION.md
  - docs/research/control-plane.md
  - docs/specs/LAG-S-017-platform-dependency-graph.yaml
---

# ADR-020: One Generated Dependency Graph of the Platform, Kept in `lago`

## Status
**Accepted (2026-12-30)** by the owner, who took every recommendation of round 1. Nothing is
built. Research is in
[`docs/research/control-plane.md`](../research/control-plane.md).

## Context
The platform has the parts of a control plane (desired state in Git, leases, gates,
evidence) but no map of how its repos, components, contracts, pipelines and infrastructure
depend on each other. Today nothing can answer "what does this change affect", so nothing can
answer "which behaviour must be tested end to end".

Some dependencies are visible in files (workflow pins, path dependencies, contract
`depends_on`, OpenTofu references). Others exist only at run time (`grio` and `tempo` calling
`hkit`) and no extractor will find them reliably.

## Decision

### 1. A graph with two kinds of edge
Nodes are repos, components, contracts, infrastructure, pipelines, **flows** (a behaviour a
person would notice, such as "a red gate blocks the merge") and end-to-end tests. Edges are
`builds_on`, `calls`, `reads`, `writes`, `pins`, `provisions`, `part_of` and `verified_by`.

Each kind has a fixed **impact rule**, the way a change travels along it:

| Edge | A change in | affects |
| --- | --- | --- |
| `A builds_on B`, `A calls B`, `A pins B`, `A reads B` | B | A |
| `A writes B` (a producer and its contract) | A or B | the other one |
| `A provisions B` | A | B |
| `A part_of F` (component and flow) | A | F |
| `F verified_by T` | F | T runs |

Every edge says where it comes from and carries an anchor (`repo`, `path`, `symbol`), never a
line number:

- **Extracted** by a deterministic program, with no model, from files that already exist.
- **Declared** by hand only where it cannot be extracted: run-time calls, flows, and which
  test proves each flow. A declared edge whose anchor no longer exists on `main` fails the generator.

### 2. Generated files, never edited by hand
The generator writes a machine file (`docs/graph/generated/platform.json`,
`dependency_graph/1`) and a Mermaid view (`docs/graph/generated/platform.md`), with the
commit of each repo it read. The declared edges stay outside that folder, in
`docs/graph/flows.yaml`. The generator lives in `quilombo` beside `status.ts`; contracts, schema and
declared edges live in `lago`.

### 3. GitOps into `lago`
A workflow in `lago` runs on a schedule and on demand. It **pulls** `main` of the public
repos, regenerates the graph and opens a pull request when it changed. Code repos need no
write access to `lago`.

### 4. Which tests a change runs
The graph is read by the end-to-end job; this decision only fixes the rule.

1. Map the changed paths to nodes, follow each edge by its impact rule (the table in
   section 1) until no new node appears, and run the tests of the flows reached.
2. Use the **union** of the graph on `lago` `main` and those generated from the pull request's
   base and head (with `main` of the other repos), so a pull request can add an edge but cannot
   remove one to skip its own test, even one that has not reached `lago` yet.
3. A new or modified end-to-end test always runs, whether or not its flow was reached.
4. Any other changed path runs **every** flow (fail closed) when it maps to no node, only to
   nodes from which no flow is reached, or to a flow that has no test yet, which is also
   reported by name. A repo node is never a catch-all for its paths. So does a declared edge
   whose anchor is missing on the pull request head, so that a rename does not block the
   change that makes it. A scheduled full run catches a wrong map.

For infrastructure, a flow is tested by its behaviour in an environment created for the test
and destroyed after it, not by repeating the declaration. Which environment that is, and what
it costs, belongs to the work that builds the job; anything paid needs the owner first. Some
resources, such as the GitHub organization itself, may have no disposable copy and are then
checked with plan assertions.

### 5. What this is not
No service, database or catalog product is added. Agent inventory, the other missing part
of the control plane, is not covered here.

## Options considered
| Option | Gain | Cost |
| --- | --- | --- |
| **A. Generated graph plus a few declared edges, in Git (recommended)** | no service to run, works offline, reviewable in a diff, fits the three planes | we write and keep the extractors; declared edges can go stale, which the anchor check only partly catches |
| B. A software catalog product (Backstage) | ready UI and graph | a service and a database to run for one owner, relations written by hand, one more dependency against `intent.md` §1 |
| C. `grio` builds and holds the graph at run time | one place for the control plane and its map | needs `grio` running for every pull request, and most work runs outside it today |

B is rejected for its upkeep, and because hand written relations are what the hand drawn
diagram already gets wrong. C is rejected for now; `grio` can later read the same file.

## Consequences
- **Improves:** a change shows its blast radius; the end-to-end job has a rule to choose
  tests; drifted copies and old pins become visible (intent metrics 1 and 3).
- **Degrades:** one more generated file to keep fresh, and a wrong or missing edge can skip a
  test. Rules 2 to 4 above limit that; they do not remove it.
- **Also changes:** graph-only pull requests merge by themselves (question 3), so `REVIEW.md`
  and the `v0.4` milestone must record that exception before the workflow starts merging its own pull requests.
- **Rollback:** turn the workflow off and run every end-to-end test.

## Owner actions

Needed before the `lago` workflow can open its pull request (option A of question 2): a
GitHub App with write access to contents and pull requests on `lago` only, installed there,
with its key stored as a secret. Agents cannot do this. The workflow merges its own
graph-only pull request by its exact head commit and does not use GitHub auto-merge, which
would stay on after a later push.

## Later: a code graph of every service (owner's ideas, not built)
The owner finds the scope above right for now and wants the graph to grow later:

- Parse the code of every service (AST), follow each flow, and read from what a flow takes in
  and puts out which services it depends on, internal and third-party, kept in the control plane.
- Two levels: the summary (services, flows, dependencies) in the control plane, and the full
  detail local, for agents, so they read symbols instead of whole files and specs cite no
  line numbers.
- The local detail follows file changes without blocking the work.
- The index comes from a light, incremental parser, not from language servers, which the owner
  finds heavy. A language server is used on demand at most. `pixies` already parses this way,
  with `tree-sitter`.

### What exists today
`pixies` in `chapeleira` already parses one repo at a time, on demand, read from its code:

| Command | Gives | Languages | Refresh |
| --- | --- | --- | --- |
| `viny symbols`, `body`, `callers` | symbols, signatures, bodies and callers, without line numbers | Rust, Python, JavaScript, TypeScript | parses again on every call |
| `graph` | file to import edges | the same, plus Elixir and Go by line matching | `--incremental` parses only changed files |
| `intel --impact` | files affected by a change, linking HTTP routes to their callers | routes in Python, JavaScript, TypeScript | cache by content hash |
| `symbol-map` | a symbol index written for the agent | Rust, Python, JavaScript, TypeScript | generated at setup, not on change |

Missing for flows with inputs and outputs: following a flow from its entry to its exits,
outputs other than HTTP (database, queue, process), Rust routes, Elixir and Go syntax trees,
and anything across repos.

Static reading cannot see addresses that come from configuration or the environment, dynamic
calls or what exists only as infrastructure. The declared file, OpenTofu and runtime traces
have to complete it.

### Where the data would live (proposed)
- `lago` keeps the generated summary and the declared edges, as above.
- The full detail is derived from each commit and stays out of Git.
- The repos are public (ADR-002), so the summary names services and third parties and never an
  address, host or port (`intent.md` §4).
- The local level refreshes when queried, parsing only files whose content hash changed. No
  watcher; background work only if a measurement shows it is slow.

### To decide before building
- ADR-015 freezes `viny` until its use is measured, and `viny` is the symbol level of this idea.
- Question 4 left third-party packages out of version 1. Third-party services called at run
  time would be new scope, and section 5 still rules out a service or database for the graph.

## Questions (round 1)

The owner answered all five in chat on 2026-12-30: take the recommendations if the
proposal judge approves the proposal with them. The judge passed this ADR and `LAG-S-017`
with no critical point
([run](https://github.com/Xbuka/lago/actions/runs/52763270904), second attempt).

### Q1. Where are the edges that cannot be extracted declared?
Status: answered
Answer: A, one file in `lago`, given in chat on 2026-12-30.

- A: one file in `lago` with every run-time call and flow.
- B: one descriptor file in each code repo, as a software catalog does.

Recommendation: **A**, one place to review and code repos stay lean. The cost is that a code
change and its declaration travel in two pull requests.

### Q2. How does the generated graph reach the platform?
Status: answered
Answer: A, a scheduled `lago` workflow that opens a pull request, given in chat on 2026-12-30.

- A: a scheduled `lago` workflow pulls the repos and opens a pull request with the new graph.
- B: it is not committed; every job that needs it generates it, and it is published as a pull request artifact.
- C: each code repo pushes its own part to `lago` when it merges.

Recommendation: **A**, it is the GitOps flow you described, with history in Git. It needs a
GitHub App token so the checks start on that pull request, which is an owner action.

### Q3. May a pull request that changes only the generated graph merge by itself when every gate is green?
Status: answered
Answer: yes, given in chat on 2026-12-30.

Recommendation: yes, because it only records what is already on `main`, and asking you each
time would add an intervention per change. Declared edges and the generator stay merged by
you. This would be a second exception to the merge rule, after dependency updates.

### Q4. What does the first version cover?
Status: answered
Answer: A, our own dependencies, given in chat on 2026-12-30.

- A: our own dependencies (repos, components, contracts, pipelines, infrastructure, flows); third-party packages stay with Renovate and the lockfiles.
- B: also every third-party package, read from the lockfiles.

Recommendation: **A**, it answers which behaviour to test; B adds many nodes and repeats what
Renovate already tracks.

### Q5. Which milestone?
Status: answered
Answer: A, `v0.4`, given in chat on 2026-12-30.

- A: `v0.4`.
- B: `v1.0`.

Recommendation: **A**, the end-to-end proof you asked for needs the flows now. The cost is
more scope in a milestone that is still open.
