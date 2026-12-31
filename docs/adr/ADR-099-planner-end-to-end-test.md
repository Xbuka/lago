---
type: ADR
id: LAG-ADR-099
title: "ADR-099: Planner End-to-End Test"
description: "Throwaway proposal to check that the planner records the owner's answers. Close without merging."
repo: lago
status: proposed
date: 2026-12-31
tags: [adr, planner, test]
related:
  - docs/adr/ADR-018-planner-research-and-questions.md
---

# ADR-099: Planner End-to-End Test

## Status
**Proposed (2026-12-31).** A test of the planner (`LAG-ADR-018`, `LAG-T-014-04`). Close the
pull request without merging.

## Questions (round 1)

### Q1. Which language should the planner use in the questions it asks you?
Status: open

- A: English, like the rest of the repositories.
- B: Portuguese, like our chat.

Recommendation: **A**, because what is in git is in English.

### Q2. Should a test proposal like this one be closed after it works?
Status: open

Recommendation: **yes**.
