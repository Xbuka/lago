---
type: ADR
id: LAG-ADR-021
title: "ADR-021: Agents Use Their Own GitHub Account"
description: "Agents stop using the owner's GitHub account, so he can approve their pull requests without bypassing the ruleset and they cannot approve as him."
repo: lago
status: proposed
date: 2026-12-30
tags: [adr, github, identity, pull-requests, ruleset, security]
related:
  - docs/intent.md
  - docs/adr/ADR-016-automatic-dependency-updates.md
  - docs/adr/ADR-018-planner-research-and-questions.md
  - docs/specs/LAG-S-018-agents-use-their-own-github-account.yaml
---

# ADR-021: Agents Use Their Own GitHub Account

## Status
**Proposed (2026-12-30).** Nothing is built. One question is open below.

## Context
Agents open pull requests with the owner's own credential, so the owner is the author.
GitHub does not let an author approve their own pull request
([GitHub docs](https://docs.github.com/en/pull-requests/how-tos/review-pull-requests/approving-a-pull-request-with-required-reviews)).
Where `main` waits for his approval, the only way left is "bypass rules":

- a pull request labelled `needs-owner`, or one whose review says it needs the owner: the
  `pr-artifacts` status stays red until the owner's approval of the head commit;
- a repository that does not require `pr-artifacts` (today `.github`): the ruleset requires a
  code owner review.

The same credential is also an admin, so an agent can already bypass the ruleset, post a
`/answer` under his name (`ADR-018`, section 5) and approve a waiting deployment.

The owner asked whether agents could open pull requests with a GitHub App.

### Who opens pull requests today

| Who | Author today | Can act as an app? |
| --- | --- | --- |
| Claude cloud sessions (Claude Code on the web, Claude Duet) | owner | No. The GitHub credential of the connected user is attached outside the session ([docs](https://code.claude.com/docs/en/claude-code-on-the-web)) |
| Agents on the Mac (with the owner's `gh` login) | owner | Only with the app key on the Mac |
| `evidence-gitops` workflow | `github-actions[bot]`, or the owner if `GITOPS_TOKEN` is his token (not checked) | Yes |
| Renovate, Copilot coding agent | their own bot | Already apps. GitHub still refuses the Copilot approval of whoever assigned the issue |
| Planner workflow, `grio` / `escarlate` | no pull request creation (none found in the repositories) | n/a |

## Decision (recommended)

### 1. One machine account for every agent
The owner creates one GitHub machine account. GitHub's terms allow one free machine account
per person, used only for automation
([terms](https://docs.github.com/en/site-policy/github-terms/github-terms-of-service)).

### 2. Write, never admin
It is a collaborator with **write** on the repositories agents work in, today every repository
managed by `quilombo/infra/github`, and is declared there. It cannot bypass the ruleset and it is in no `CODEOWNERS` line.

### 3. Agents hold only that account
Claude cloud sessions are connected to it in place of the owner's account. Agents on the Mac
get its token, not the owner's `gh` login. `GITOPS_TOKEN`, if set, belongs to it; that
workflow only pushes a branch and opens a pull request. Each token has an expiry, reaches only
the repositories agents work in and has no permission to edit workflows unless a task needs it.

### 4. Nothing else changes
Rulesets, required checks and the gate stay as they are. The gate already ignores a review by
the pull request author, and `/answer` already counts only from the owner's user id. The
account can approve pull requests of others (the owner's, Renovate's), but the gate's owner
approval counts only the owner's login and the account is in no `CODEOWNERS` line. Its review
comments on those pull requests count as a trusted review, as agent comments on Renovate pull
requests already do. `lago` and `quilombo` require no approval count today; if a ruleset ever does,
this account's approval would count toward it.

## Limits
- On the Mac the separation is a convention while agents run as the owner's macOS user,
  which can read his `gh` login. A separate macOS user closes it.
- A fine-grained token may require the account to be an organization member rather than an
  outside collaborator (not verified).
- Claude cloud sessions can then reach only what the machine account can reach, so it must
  also be added to any personal repository he wants them to work on.
- Not verified: that connecting Claude to the machine account keeps the existing projects
  working, and that automatic Copilot review still runs on its pull requests.

## The GitHub App option
It works for the approval button: agents push a branch and a workflow run from `main` opens
the pull request with an app token. It needs a new app, a private key in an environment of
every repository, two workflows per repository and a gate change. Agents would still hold the
owner's account, so they could submit an approval that looks like his, which GitHub blocks
today only because he is the author. The automated review and the proposal judge rejected it
for that reason.

## Also rejected
- **Keep bypassing.** It trains the owner to skip every rule to skip one.

## Owner actions
1. Create the machine account, with two-factor sign-in.
2. Merge the `quilombo` change that adds it as a collaborator, check that it applied, and
   accept the invitations signed in as that account.
3. Connect Claude to the machine account, and put its token on the Mac for agents.
4. Replace `GITOPS_TOKEN` if it is his.

Open pull requests keep their author; reopen the ones that still need his approval.

## Rollback
Reconnect Claude and the Mac to the owner's account, restore `GITOPS_TOKEN` if it was
replaced, revoke the machine account's tokens and remove the collaborator.

## Exit criteria
- A pull request from a cloud session is authored by the machine account and its checks run.
- The owner approves a `needs-owner` pull request and merges it without bypass.
- An agent's attempt to bypass the ruleset is refused.

## Questions (round 1)

### Q1. How do agent pull requests get a different author?
Status: open

- A: a GitHub App, through a workflow that opens the pull request of a pushed branch.
- B: a machine account that agents use in place of yours.

Recommendation: **B**, because only B stops an agent from approving or bypassing as you, and
it needs no new code in the gate. It costs one more account and reconnecting Claude and the
Mac.
