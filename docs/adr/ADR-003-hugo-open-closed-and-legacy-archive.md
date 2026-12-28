---
type: ADR
id: LAG-ADR-003
title: "ADR-003: Open-Closed hugo, Neutral paje & Read-Only Legacy Archives"
description: "Permanent architectural boundaries preventing coupling inside hugo, Python creep inside paje, and edits to retired legacy repositories."
repo: lago
status: accepted
date: 2026-12-28
tags: [adr, hugo, grio, paje, legacy, boundaries]
---

# ADR-003: Open-Closed `hugo`, Neutral `paje` & Read-Only Legacy Archives

## Status
Accepted (2026-12-28)

## Context
During earlier prototyping, agent runtime code, control-plane orchestration, Python
benchmarks, and self-improvement loops started blurring together. Future sessions must
not re-introduce those couplings.

## Decision
1. **`escarlate/apps/hugo` is minimal and open-closed:** zero dependency on `chapeleira`
   or `grio`, and **zero native self-learning or autoresearch loop**. Extensions plug in
   externally from `grio`.
2. **`paje` is neutral and zero-Python:** Bun/TS + `mise` only. `tempo` is the **sole
   Python repository** in Boiuna.
3. **`capoeira` is decoupled:** communicates solely via OpenAI-compatible HTTP/SSE.
4. **Legacy repos are read-only reference archives:** `agent-harness`, `melusine`, and
   `llm-homelab` are slated for retirement — never commit or push changes to them. Carve
   and validate code inside Boiuna repos instead.

## Consequences
- Clean vertical boundaries suitable for independent evaluation and consulting demos.
- Single clear home for every capability (`Decision Ladder`, `Medallion`, `ACP`, `Bench`).
