---
type: ADR
id: LAG-ADR-002
title: "ADR-002: Public Xbuka Org Repos & Student Pack Boundaries"
description: "Why all Xbuka repositories are public on the GitHub free org plan and how personal Student Pack Copilot Pro differs from org-level licenses."
repo: lago
status: accepted
date: 2026-12-28
tags: [adr, github, public, student-pack, copilot, opentofu]
---

# ADR-002: Public `Xbuka` Org Repos & Student Pack Boundaries

## Status
Accepted (2026-12-28)

## Context
GitHub Student Developer Pack upgrades the **personal** account (`EduardoShibukawa`) to
GitHub Pro + Copilot Pro, **not** the `Xbuka` organization (which remains on `plan: free`).
On an org `free` plan, private repos cap Actions at 2,000 min/month and block Rulesets and
Branch Protection.

## Decision
1. **All Boiuna repositories in `Xbuka` are `PUBLIC`** (`.github`, `lago`, `quilombo`,
   `chapeleira`, `escarlate`, `tempo`, `capoeira`, `paje`), enforced after full-history
   `gitleaks` audit confirms zero real secrets.
2. **Copilot Code Review:** use the owner's personal Copilot Pro quota (User Settings or
   manual PR review request) plus repo-tailored `.github/copilot-instructions.md` and
   `REVIEW.md` — **do not** assume org-level Copilot Business/ruleset licensing.
3. **Copilot findings in PR Artifacts:** fold `copilot-pull-request-reviewer[bot]` output
   into the existing `Review` artifact under `### External Review: GitHub Copilot` rather
   than adding a sixth artifact tab.
4. **Student Pack portability:** Datadog, Doppler, Sentry, and MongoDB Atlas remain behind
   open standards and Ports & Adapters with zero vendor lock-in.

## Consequences
- Unlimited free GitHub Actions, free Rulesets/CODEOWNERS, and public consulting portfolio.
- Zero secrets, homelab IPs, real hostnames, or local home paths allowed in any repo.
