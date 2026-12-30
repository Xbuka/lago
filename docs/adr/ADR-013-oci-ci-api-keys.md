---
type: ADR
id: LAG-ADR-013
title: "ADR-013: CI Reaches OCI With API Keys, Not Federation (Proposed)"
description: "Amends ADR-011 and ADR-012: the backup CI identities sign with OCI API keys kept in GitHub environments limited to main, because the tenancy already has a GitHub identity propagation trust."
repo: lago
status: proposed
date: 2026-12-29
tags: [adr, backup, ci, credentials, amendment]
related:
  - docs/adr/ADR-011-encrypted-off-host-backup-and-run-record-ci.md
  - docs/adr/ADR-012-backup-hardening-and-volume.md
---

# ADR-013: CI Reaches OCI With API Keys, Not Federation

## Status
**Proposed (2026-12-29).** It becomes accepted when the owner merges it. The keys already exist: the owner asked for them in the session that set up the storage.

## Context
`ADR-012` chose OCI and accepted an OAuth client secret for the GitHub OIDC token exchange. Creating the trust for GitHub failed with HTTP 409: the tenancy already has one for the same issuer, used by another project, with a different subject type. That OCI allows one trust per issuer is an inference from this result. Changing the existing trust could break that project, and it was not touched.

## Decisions
1. The CI identities that apply the bucket settings and read the records bucket are regular OCI users with only the API key capability. Service users cannot hold API keys.
2. Each private key is a secret of a GitHub environment limited to `main`, with a copy in the owner's Keychain. Keys are not in Git or OpenTofu state.
3. The OCI stack has no plan on pull requests, because such a job cannot reach those environments. The apply job plans and refuses deletions.
4. The permissions of each identity do not change.

## Consequences
- **Improves:** CI works without changing another project's trust.
- **Degrades:** long-lived cloud keys in GitHub, which `ADR-011` set out to avoid; the owner rotates them by hand. A change to the OCI stack is reviewed without a plan.

## Rollback Plan
Delete the API keys from the two users and the environment secrets. A dedicated identity domain for this trust, not checked, could restore federation.
