---
type: ADR
id: LAG-ADR-017
title: "ADR-017: The Backup Split and Upload Job Live in tempo"
description: "Amends ADR-011: phases 2 and 3 of the agent data backup are delivered in tempo, not in chapeleira."
repo: lago
status: accepted
date: 2026-12-30
tags: [adr, evidence, backup, amendment]
related:
  - docs/adr/ADR-011-encrypted-off-host-backup-and-run-record-ci.md
  - docs/adr/ADR-012-backup-hardening-and-volume.md
  - docs/adr/ADR-015-hkit-scope-and-no-platform-cli.md
---

# ADR-017: The Backup Split and Upload Job Live in tempo

## Status
**Accepted (2026-12-30).** The owner chose `tempo` when asked; merging this record confirms it. Amends the implementation plan of `ADR-011`; everything else in `ADR-011` and `ADR-012` stands.

## Context
`ADR-011` placed the local split (phase 2) and the upload job (phase 3) in `chapeleira`. `ADR-015` later narrowed `hkit` to policy and evidence and moves other work to the repo that owns it. The backup is data collection over the agents' stores, which `tempo` already reads with read-only connectors, and `tempo` consumes the run records in phases 4 and 5.

## Decision
| Phase | Repo | Delivers |
| --- | --- | --- |
| 2 | `tempo` | Local split into `raw/` and `run_record/` upload sets, with record validation and no network |
| 3 | `tempo` | Signing, `age` encryption, confirmed manifest, `launchd` schedule, alerts and restore drill |

The job reads files that agents and hooks already write. Hooks make no network call and `chapeleira` needs no change. The owner's steps in both phases are unchanged.

## Consequences
- **Improves:** one repo owns the Bronze paths, the record schema check and the consumer of the records.
- **Degrades:** the job on the Mac needs a Python environment (`uv`) instead of one installed binary.

## Rollback Plan
Revert this record and the pointer in `ADR-011`.
