---
type: Research
title: "Control planes, agent control planes and the platform dependency graph"
description: "What a control plane and an agent control plane are, what Boiuna already has of each, and how other tools map dependencies and pick the tests for a change."
repo: lago
date: 2026-12-30
tags: [research, control-plane, acp, dependency-graph, gitops, testing]
---

# Control planes and the dependency map

Checked on 2026-12-30. Used by `ADR-020`.

## What a control plane is

- A platform control plane holds the **desired state**, set directly (an API) or indirectly
  (GitOps), **watches** the actual state and **reconciles** the difference
  ([Microsoft platform engineering playbook](https://learn.microsoft.com/en-us/platform-engineering/playbook/capabilities/platform/control-plane)).
- An **agent** control plane deploys, operates, monitors and governs agents, above the data
  plane where they do the work. Its core parts include a registry of agents, tools and
  dependencies, access control, execution and lifecycle management, policy, routing, state
  and telemetry ([IBM](https://www.ibm.com/think/topics/agent-control-plane)).
- Forrester names five functions: agent inventory and identity; policies and guardrails;
  monitoring; control and coordination; risk, compliance and audit
  ([Forrester, 2025](https://www.forrester.com/blogs/announcing-our-evaluation-of-the-agent-control-plane-market/)).

## What Boiuna has today

Read from `main` of the repos on 2026-12-30. The right column is our reading, not a claim of
any source above.

| Function | In Boiuna | Gap |
| --- | --- | --- |
| Desired state in Git | contracts in `lago`, OpenTofu in `quilombo` | |
| Reconciliation | OpenTofu applies on merge when enabled | no scheduled drift check in the `tofu` workflows |
| Policy and guardrails | rulesets, `hkit` hooks, `REVIEW.md`, the `pr-artifacts` check | |
| State and coordination | issues, leases, `escarlate/grio` | one real `grio` cycle; later work ran outside it (`docs/reports/2026-12-30-vision-audit.md`, C11) |
| Telemetry and audit | `run_record/1`, OTLP, PR artifacts | success metrics 3 and 4 have no published value |
| Agent inventory and identity | `exec:*` labels, a tool registry in `grio` | no inventory of agents |
| Dependency map | per-repo file import graph (`hkit graph`, `SPEC-H69`), test impact analysis in `hkit`, `depends_on` in contracts | **nothing across repos** |

So the control plane exists as separate parts, and nothing says how those parts depend on
each other.

### Dependencies that exist today and are declared in no single place

- The workflows of the seven repos pin **five different commits of `quilombo`** at once
  (action and reusable workflow pins, and checkout refs).
- Shared schemas are copied into code repos. Some copies are guarded by a `cmp` step written
  by hand in that repo's CI; the list of copies is nowhere.
- `quilombo/docs/intent.md` has drifted from `lago/docs/intent.md`.
- `grio` and `tempo` call the `hkit` command at run time. No manifest says so.
- The Mermaid diagram of the constellation in `VISION.md` is drawn by hand.

## How others map dependencies

- **Software catalog.** Backstage builds a graph from YAML descriptors (entities are nodes,
  relations are edges). The files in Git are the source of truth and the catalog is a cache
  ([catalog graph](https://backstage.io/docs/features/software-catalog/creating-the-catalog-graph)).
  Its relations are written by people.
- **Generated graph.** One published platform knowledge graph is extracted from live systems
  and answers blast radius by walking edges backwards. Its author notes that the starter
  extractors do not produce the runtime `dependsOn` edges, so those must be written
  separately ([article](https://spencersmolen.com/articles/platform-knowledge-graph-part-3/)).
- **Infrastructure.** `tofu graph` prints the resource graph of one configuration as DOT
  ([docs](https://opentofu.org/docs/cli/commands/graph)). It does not know about other repos
  or about behaviour.
- **GitOps.** The intended state is declarative, versioned and immutable, pulled
  automatically and continuously reconciled ([OpenGitOps](https://opengitops.dev/)).

## Picking the tests for a change

- Test impact analysis runs only the tests that a change can affect, from a static
  dependency graph or a coverage map. Its safeguards include always running new tests and
  the ones that failed before ([Martin Fowler](https://martinfowler.com/articles/rise-test-impact-analysis.html)).
- `tofu test` creates real infrastructure by default, checks assertions and destroys what it
  made; `command = plan` and `mock_provider` avoid real resources
  ([docs](https://opentofu.org/docs/cli/commands/test)).
- Rafael Gomes (Gomex) argues that test-first TDD fits declarative infrastructure code badly,
  because the test repeats the definition, and that automated integration tests on a freshly
  built environment are still worth having
  ([TDD para código de infraestrutura? Acho que não…](https://medium.com/@gomex/tdd-para-c%C3%B3digo-de-infraestrutura-acho-que-n%C3%A3o-e8414dab1b88)).
  No newer piece of his on this was found.

Inferred, not from a source: for Boiuna the useful test is of the **behaviour a change can
break** (a merge is blocked, a release is published), and the graph is what connects a
changed file to that behaviour.
