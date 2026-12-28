---
type: ADR
id: LAG-ADR-001
title: "ADR-001: Separate lago (Platform Brain) from quilombo (Platform Infra)"
description: "Why Plane 1 contracts, ADRs, policies, and BDD glossary live in lago with separate Read (indio CLI) vs Write paths and declarative brain.repo config."
repo: lago
status: accepted
date: 2026-12-28
tags: [adr, lago, quilombo, cqrs, indio, mcp]
---

# ADR-001: Separate `lago` (Platform Brain) from `quilombo` (Platform Infra)

## Status
Accepted (2026-12-28)

## Context
Specs like `run_record/1`, PR Artifacts, and Control Bands span multiple repositories.
Storing them inside `quilombo` mixes fast-changing OpenTofu/CI infrastructure with
cross-repo domain contracts and knowledge.

## Decision
1. **Dedicated Brain repo:** `lago` (*Lago das Verdades*) owns Plane 1 contracts (`Intent`,
   `Vision`, `Lore`, `ADRs`, `glossary.yaml`, canonical JSON Schemas, `REVIEW.md`,
   `policies/bands.yaml`, and cross-repo specs). `quilombo` owns Platform Infra (OpenTofu,
   reusable CI/CD, releases, deploy, secrets).
2. **Declarative binding:** code repos declare `brain.repo: Xbuka/lago` (`ref: main`).
   Cross-repo AST anchors include an explicit `repo` field (`{ repo, path, symbol, kind, ast_hash? }`).
3. **Separate Read vs Write:** `indio` CLI reads strictly from `main` behind a
   `ContractStore` Port. Writes arrive via schema-validated PRs to `lago`.
4. **CLI-first, thin MCP later:** do **not** run a fat MCP server in `alpha`/`beta`
   (persistent tool schemas bloat context every turn). Ship `indio` CLI + JSON first; add
   a thin MCP adapter later only for shell-less clients (e.g. creating `Intent` from chat).

## Consequences
- Code repos stay lean (`README.md` + sub-1-page `AGENTS.md`).
- Matched glossary terms inject deterministically into `Contract` PR Artifacts with zero bloat.
- Consulting engagements swap `brain.repo` or plug in a Jira/ServiceNow adapter (`Legacy as SoT` / `Linkage`).
