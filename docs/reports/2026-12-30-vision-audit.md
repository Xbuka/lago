# Vision audit — 2026-12-30

Snapshot of `main` on the 8 `Xbuka` repos around 03:20 UTC on 2026-12-30. It changes no contract.
Not checked: anything on the owner's Mac (local sessions, installed hooks, local `.storage/`
evidence), GitHub org settings, and the Project board.

## Score

Levels, one per objective:

| Points | Level | Rule |
| ---: | --- | --- |
| 3 | proven | on `main`, with evidence of real use (run, receipt, merged PR, release) |
| 2 | partial | on `main` with tests, but used in some repos only, used once, or missing the proof the objective asks for |
| 1 | written | text, schema, spec or code that has not produced a real result |
| 0 | absent | neither text nor code |

Score = points / (3 x objectives). The objectives are the success metrics in `docs/intent.md` §2
plus the capabilities in `docs/vision/VISION.md` and the owner's questions on installation and docs.

| Block | Points | Score |
| --- | ---: | ---: |
| Success metrics (4) | 5 / 12 | 42% |
| Platform capabilities (20) | 37 / 60 | 62% |
| Total | 42 / 72 | 58% |

This measures how much is proven, not code quality. Milestones `alpha` to `v0.3` are `done`.

### Success metrics

| # | Metric | Level | Evidence and gap |
| --- | --- | ---: | --- |
| M1 | Defect recurrence falls below threshold | 2 | Baselines and bands exist (`TEM-S-005`, `TEM-S-011`). This audit found no series showing a fall. |
| M2 | Verified changes per USD rises | 1 | `quilombo/scripts/emit_run_record.ts` defaults `usd` to 0. No published real baseline. |
| M3 | Owner interventions per change falls | 1 | Fields and rollups exist (`CHA-S-009`, `TEM-S-011`). No published value. |
| M4 | Quota per change falls | 1 | Same as M3. |

### Capabilities

| # | Objective | Level | Evidence and gap |
| --- | --- | ---: | --- |
| C1 | Contracts validated across repos | 3 | `validate_adlc.ts --brain` over 7 repos passed on this snapshot: 178 files. |
| C2 | Live queue and lease on GitHub Issues | 2 | Lease comments on issues such as `escarlate#19`. Closed issues keep `state:claimed` or `state:blocked`; much work has no issue. |
| C3 | PR-only into `main` | 3 | Ruleset `protect-main` active on the 7 repos listed in `STATUS.md`. |
| C4 | PR artifacts | 3 | Published from CI (`QUI-S-016`); a few publish runs failed. |
| C5 | Deterministic floor (`hkit`) used in daily work | 2 | Only `chapeleira` has `.harness/config.yaml`, which the adapters require. No CI workflow runs the `hkit` gates. |
| C6 | `run_record/1` for real work | 2 | Schema and producers exist. No code repo CI calls the reusable workflow that emits it, and it is off by default. |
| C7 | Medallion data from real runs | 2 | `tempo` `mac-medallion` passed once (manual). The one scheduled `evidence-gitops` run failed. |
| C8 | Judge measured against a human gold set | 2 | `saci` and 24 cases exist; `evals/saci/GOLD_REVIEW.md` has 0 of 24 rows signed. Still advisory. |
| C9 | Local $0 engine with parity | 2 | Used in the `v0.3` cycle (`escarlate#21`). `capoeira` `mac-gpu` workflow has 0 runs. |
| C10 | Paired bench and autoresearch | 1 | Code and tests in `paje`; this audit found no report from a real paired run. |
| C11 | Control plane runs the lifecycle | 2 | One real cycle (`escarlate#21`). Later work ran outside `grio`. |
| C12 | Decision ladder saves cost | 2 | Router trained (`TEM-S-010`); local route never selected, `PAJ-S-003` partial, `paje#12` blocked. |
| C13 | Bootstrap a new stack in under 15 min | 2 | `bootstrap.ts` ran in this audit: 12 files, its 2 tests passed. New Bun service only. |
| C14 | Install the platform in an existing repo | 1 | No command does it. See below. |
| C15 | Deploy with smoke, traces and rollback | 2 | Local swap test ran; no `ec2_pass` receipt (`quilombo#23` blocked). |
| C16 | Observability | 1 | Exporters exist; no destination receiving traces found. |
| C17 | Learning loop back into rules and evals | 1 | Code exists; no published rule scores or incident eval from real data. |
| C18 | External consulting-style repo (`v1.0`) | 1 | Planned only. |
| C19 | Docs current per milestone | 1 | No generated docs beyond `STATUS.md`. See below. |
| C20 | Security floor before code leaves the machine | 2 | Secret scan in CI and push protection; the shared pre-commit hook is still `quilombo#51`. |

## Installation in any repo

- **New service:** `quilombo` `scripts/bootstrap.ts` creates contracts, a Bun service, a Dockerfile,
  `AGENTS.md` and a CI that calls `reusable-bun.yml`.
- **It does not add:** `hkit`, agent hooks, a PR template, PR artifacts, review policy, intent, or a
  `brain` link to `lago`.
- **Existing repo:** not possible with it. `--out` must be empty, in `legacy` mode too.
- **`hkit` binary:** the latest `chapeleira` release has Linux x86_64 only; a Mac builds from source.
- **Milestones:** `v0.4` covers new stacks; `v1.0` names one external repo. No spec covers
  "adopt the platform in an existing repo".

## Docs

- `STATUS.md` lists no open PRs; there were 16 across the 8 repos at this snapshot.
- `escarlate/README.md` calls `hugo` a self-learning agent, against the vision and lore.
- `escarlate` and `tempo` READMEs still point to `agent-harness` for vision and naming.
- `chapeleira/README.md` has no install steps.
- `quilombo/docs/intent.md` and `docs/vision/VISION.md` have diverged from the `lago` copies
  (quilombo's intent lacks metrics 3 and 4).
- `lago` `v0.1` and `v0.2` exit criteria describe the proof but link no run; `v0.3` links it.
- Specs: 54 `verified`, 9 `implemented-unverified`, 1 `partial`.

## Dogfood

The process dogfoods well (contracts, PRs, artifacts). The product dogfoods little: `hkit` gates are
configured in one repo, `grio` ran one cycle, and the bootstrap, reusable CI and run records are
not used by the platform's own code repos.

The proposal judge has **never run**: all 15 `proposal-judge` runs in `lago` ended in
`startup_failure`. Cause not diagnosed here.

## Local sessions and cloud together

Both are used in parallel, coordinated by issues, lease comments, branches and chat. Two approaches
to the judge were opened; the superseded drafts (`lago#35`, `quilombo#41`) are still open.

## Is git where we talk?

Partly. Git holds contracts, issues, PRs and review records. Much of the discussion and many
decisions happen in chat first.

- Merged PRs that cite neither a spec id nor an issue: 29 of 124 (title and body pattern match).
  Created after 17:00 UTC on 12-29: 8 of 52 (7 are one CI pin change, 1 an infra setting).
- GitHub Discussions is off on all 8 repos.
- No inline review comments. Review records are posted by agents under the owner's account, so
  git cannot show whether a person reviewed.

## Five largest gaps and proposed order

1. **Proposal judge does not start** (C8). Small; fix first, since it should check the next proposals.
2. **Metrics are not measured** (M1-M4, C6, C7). Emit `run_record/1` with real cost, quota and
   owner interventions from every repo, and publish a weekly number. Without it no goal can be proven.
3. **No adoption path for an existing repo** (C14). One command that adds `hkit` config, hooks, CI,
   PR template and `brain` link. Decide the `hkit`/CLI question first (`lago#39`, ADR-015).
4. **Own repos do not use the product** (C5, C6, C11). Turn on `.harness` and the reusable CI in the
   6 code repos.
5. **Decisions and docs outside git** (C19). Rule: a chat decision becomes an issue or ADR the same
   day; each milestone closes with a docs check.

Gaps 2 to 5 need a milestone or spec; none was found for adoption, dogfood coverage or docs.
