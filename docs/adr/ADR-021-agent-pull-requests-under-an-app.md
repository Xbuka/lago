---
type: ADR
id: LAG-ADR-021
title: "ADR-021: Agent Pull Requests Are Opened by a GitHub App, Not by the Owner's Account"
description: "A workflow opens the pull request of a pushed agent branch with a dedicated GitHub App, so the owner can approve it without bypassing the ruleset."
repo: lago
status: proposed
date: 2026-12-30
tags: [adr, github, identity, pull-requests, ruleset]
related:
  - docs/intent.md
  - docs/adr/ADR-016-automatic-dependency-updates.md
  - docs/adr/ADR-018-planner-research-and-questions.md
  - docs/specs/LAG-S-018-agent-pull-requests-under-an-app.yaml
---

# ADR-021: Agent Pull Requests Are Opened by a GitHub App

## Status
**Proposed (2026-12-30).** Nothing is built. Two questions are open below.

## Context
Agents open pull requests with the owner's own credential, so the owner is the author.
GitHub does not let an author approve their own pull request
([GitHub docs](https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/approving-a-pull-request-with-required-reviews)).
Where `main` waits for his approval, the only way left is "bypass rules":

- a pull request labelled `needs-owner`, or one whose review says it needs the owner: the
  `pr-artifacts` status stays red until the owner's approval of the head commit;
- a repository that does not require `pr-artifacts` (today `.github`): the ruleset requires a
  code owner review.

Other pull requests merge on green checks and are not affected.

### Who opens pull requests today

| Who | Author today | Holds an app token? | Change |
| --- | --- | --- | --- |
| Claude cloud sessions (Claude Code on the web, Claude Duet) | owner | No. The GitHub credential is attached outside the session by a proxy ([docs](https://code.claude.com/docs/en/claude-code-on-the-web)) | Push the branch only |
| Agents on the Mac (with the owner's `gh` login) | owner | Could, but would need the private key on the Mac | Push the branch only |
| `evidence-gitops` workflow | `github-actions[bot]`, or the owner if `GITOPS_TOKEN` is his token (not checked) | Yes | Keep pushing the branch with the workflow token; open the pull request with the app token |
| Renovate | `renovate[bot]` | Already an app | None |
| Copilot coding agent (`exec:copilot`) | Copilot | Already an app | None. GitHub still refuses the approval of whoever assigned the issue |
| Planner workflow | does not open pull requests | n/a | None |
| `grio` / `escarlate` | no pull request creation found in the repository | n/a | None |

## Decision (recommended)

### 1. One app that only opens pull requests
A new organization app, `boiuna-author`, with **Pull requests: write** and **Contents: read**,
installed on every repository. It is not `boiuna-reviewer`: a review by the author of a pull
request is ignored by the gate, so the two identities must differ.

### 2. Agents push; a workflow opens the pull request
No agent holds the key.

1. `agent-pr-signal.yml` runs on a push to `claude/**`, with no permissions and no secrets.
2. `agent-pr.yml` runs from `main` when the first one completes (`workflow_run`, the pattern
   the automated review already uses). It calls a reusable workflow in `quilombo`, pinned to
   a commit.
3. That job never checks out the branch. It stops for a fork, a branch with nothing new and a
   branch that already has an open pull request. Otherwise it opens one with the app token.
   Title and body come from the first commit of the branch and are passed as data, never
   inside a shell command.

The agent then edits the title and body as usual. That does not change the author.

### 3. The key is only readable from `main`
The private key is a secret of an environment `agent-pr` whose deployment branch policy allows
`main` only. A workflow added on a branch cannot read it.

### 4. OpenTofu and the gate
- `quilombo/infra/github` declares the `agent-pr` environment and its `main` policy in every
  repository. The app, its installation and the secret values stay manual.
- Rulesets and required checks do not change. The admin bypass stays as a last resort.
- Pull request creation stays limited to collaborators. Renovate pull requests exist under that
  rule, so app pull requests are expected to pass (inferred, checked by the first run).
- `pr_artifacts_check.ts` needs one change. Today it ignores reviews by the pull request
  author, which also ignores what agents post under the owner's name. With the app as author
  those comments would start to count. It must ignore a review comment from an owner login
  that was posted through an app. The gate reads these reviews from issue comments, where
  GitHub exposes `performed_via_github_app`; comments from cloud sessions under the owner's
  name carry it (seen on #65). The filter does not cover comments made with a personal token,
  nor GitHub approvals.

## What this does not solve
An agent that holds the owner's own token still acts as the owner: from the Mac its comments
carry no app mark, so the filter in section 4 misses them, and it could submit an approval that looks like his. Today GitHub blocks
that approval only because he is the author. Agents must never approve. Closing this takes
a separate account for agents (`ADR-018`, section 5).

## Rejected
- **Agents hold app tokens.** Cloud sessions cannot, and the key would sit on the Mac.
- **A second user account for agents.** It closes the gap above, but it is one more account,
  token and login on every machine, and cloud sessions would have to be connected to it.
- **Keep bypassing.** It trains the owner to skip every rule to skip one.

## Owner actions
1. Create the app `boiuna-author` in `Xbuka` (no webhook, permissions above), install it on all
   repositories and download a private key.
2. Merge the `quilombo` change that declares the environments and check that it applied.
3. Store the client id as the organization variable `AUTHOR_APP_CLIENT_ID`.
4. Store the key as the secret `AUTHOR_APP_PRIVATE_KEY` of the `agent-pr` environment in each
   repository (`gh secret set AUTHOR_APP_PRIVATE_KEY --repo Xbuka/<repo> --env agent-pr < key.pem`),
   then delete the file.
5. Merge the workflow pull requests.

Open pull requests keep their author; close and push again the ones that still need it.

## Rollback
Delete the two caller workflows or uninstall the app. Agents open pull requests as before.

## Exit criteria
- A pushed `claude/**` branch gets a pull request authored by the app, and its checks run.
- The owner approves a `needs-owner` pull request and merges it without bypass.

## Questions (round 1)

### Q1. How do agent pull requests get a different author?
Status: open

- A: the app, through a workflow that opens the pull request of a pushed branch.
- B: a second GitHub user account that agents use for everything.

Recommendation: **A**, because it needs one key in one place and works for cloud sessions
with no new login. B is the stronger boundary and can come later.

### Q2. Should the gate stop counting review comments posted under your name through an app?
Status: open

Recommendation: **yes**, or an agent could review its own pull request as you once the app is
the author.
