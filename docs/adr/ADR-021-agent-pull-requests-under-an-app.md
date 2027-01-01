---
type: ADR
id: LAG-ADR-021
title: "ADR-021: A GitHub App Opens Agent Pull Requests from CI"
description: "A workflow opens the pull request of a pushed agent branch with a GitHub App, so the owner is not the author and can approve it."
repo: lago
status: accepted
date: 2026-12-30
tags: [adr, github, identity, pull-requests]
related:
  - docs/intent.md
  - docs/adr/ADR-016-automatic-dependency-updates.md
  - docs/adr/ADR-018-planner-research-and-questions.md
  - docs/specs/LAG-S-018-agent-pull-requests-under-an-app.yaml
---

# ADR-021: A GitHub App Opens Agent Pull Requests from CI

## Status
**Accepted (2026-12-30)** by the owner, in chat.

## Context
Agents open pull requests with the owner's own credential, so the owner is the author.
GitHub does not let an author approve their own pull request
([GitHub docs](https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/approving-a-pull-request-with-required-reviews)),
so where `main` waits for him the only way left is "bypass rules".

## Decision
- An agent pushes a `claude/**` or `agent/**` branch. A workflow run from `main`, on a
  GitHub-hosted runner, opens the pull request with the app `boiuna-author` and turns
  auto-merge on. The branch is never checked out.
- The app key is a secret of an `agent-pr` environment that only `main` may use. The
  environments are declared in OpenTofu; the key never enters the state.
- Nothing stops an agent from opening a pull request by hand: there is no written rule, no
  restricted token and no extra check for it. The branch and the history show when it happens.
- With the app as author, the gate's "an author does not review their own pull request" would
  no longer cover what agents post under the owner's name, so the gate also ignores a review
  comment from an owner login that was posted through an app.
- The same app can serve the planner of `ADR-018`, when it is turned on.

## Limits
- Agents still hold the owner's account, so they could approve or merge as him.
- Not verified on GitHub yet: the environment secret reaching the reusable workflow, and
  auto-merge by the app on a pull request that changes workflows.

## Rejected
- **A separate account for agents.** A real separation, at the cost of one more account and
  token on every machine and of reconnecting cloud sessions.
- **Keep bypassing.** It trains the owner to skip every rule to skip one.

## Rollback
Empty `app_client_id` in the reusable workflow.

## Exit criteria
- A pushed agent branch gets a pull request authored by the app, and it merges once green.
- The owner approves a `needs-owner` pull request without bypass.

## Questions (round 1)

### Q1. How do agent pull requests get a different author?
Status: answered
Answer: A, the owner chose the GitHub App in chat on 2026-12-30.

- A: a GitHub App, through a workflow that opens the pull request of a pushed branch.
- B: a machine account that agents use in place of yours.
