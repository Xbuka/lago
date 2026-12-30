# Research: the autoresearch loop

Checked on 2026-12-30. Used by `ADR-019`.

## The loop already works
It ran unattended on the Mac runner from the archived `llm-homelab`: a proposer changed one
Metal kernel file, the gates ran, the change was measured against the current best and kept
or reverted. Verdicts below were read from each run's summary annotation on GitHub.

| Run | Candidates | Target | Result |
| --- | --- | --- | --- |
| [52013516400](https://github.com/EduardoShibukawa/llm-homelab/actions/runs/52013516400) | fixed patches | `k_elem.metal` | `KEEP`, `REVERT`, `REVERT`, `SCOPE`; the kept one is a known gain applied again (median +13%) |
| [52016134844](https://github.com/EduardoShibukawa/llm-homelab/actions/runs/52016134844) | same patches | `k_elem.metal` | same four verdicts (median +17%) |
| [52028116513](https://github.com/EduardoShibukawa/llm-homelab/actions/runs/52028116513) | local model | `k_elem.metal` | 12 rows, none kept |
| [52042259906](https://github.com/EduardoShibukawa/llm-homelab/actions/runs/52042259906) | local model | `wide_qmv.metal` | 12 rows, one kept (+1.6%) |
| [52047375761](https://github.com/EduardoShibukawa/llm-homelab/actions/runs/52047375761) | local model | `verify_moe.metal` | 12 rows: 10 `REVERT`, 1 `CRASH`, 1 `NOPROPOSAL`, none kept |

The one kept model change was confirmed on the micro benchmark and then not promoted,
because the end-to-end run did not confirm it
([report](https://github.com/EduardoShibukawa/llm-homelab/blob/main/docs/benchmarks/2026-12-27-autoresearch-s04-report.md)).
So the machinery is proven, and no gain from the local model has been promoted yet. The last
run has no report, and its artifacts expire after the workflow's 14 day retention.

## Lessons from those runs
- Run a cheap smoke gate and micro benchmark first, the full gates only for winners
  ([second campaign](https://github.com/EduardoShibukawa/llm-homelab/blob/main/docs/benchmarks/2026-12-27-autoresearch-s04-report.md)).
- Pick a file that the end-to-end metric depends on
  ([first campaign](https://github.com/EduardoShibukawa/llm-homelab/blob/main/docs/benchmarks/2026-12-26-autoresearch-s03-report.md)).
- Confirm a kept change end to end before anyone promotes it.
- Truncate a long hypothesis instead of rejecting the proposal: 7 of 12 rows were lost that way.
- Do not sample the proposer greedily: it repeated the same rejected idea.

## Its parts and where they stand
| Part | In the working setup | In `Xbuka` today |
| --- | --- | --- |
| Supervisor: contract, scope check, budgets, ledger, model proposer, macOS sandbox | `hkit autoresearch`, Rust | removed from `chapeleira` by [`8e0228f`](https://github.com/Xbuka/chapeleira/commit/8e0228fcdeab53b3ceb1ef81015de3d01001922e) |
| Gates, statistics, validators, proposer proxy | `bench/autoresearch/ar.ts`, Bun | ported to `paje` |
| Bench commands, funnel orchestration, model server start and stop | `ar.ts` | not ported |
| Decode benchmark and GPU clock reader | `run_decode.py`, `gpufreq.py`, Python | not ported; `paje` has a simpler HTTP decode arm |
| Contracts and replay patches | `bench/autoresearch/` | not ported; paths differ in `capoeira` |
| Kernels, parity gates, GPU timestamp probe | `engine/` | in `capoeira` |
| Workflow on the Mac runner | `autoresearch.yml` | none |

Not checked: whether a Mac runner is registered for `Xbuka`, and which `hkit` build is
installed on the Mac.

## The public project it started from
[`karpathy/autoresearch`](https://github.com/karpathy/autoresearch) (read from a stored copy
dated 2026-12-11): the human edits `program.md`, the agent edits one file, each experiment has
a fixed time budget and the change is kept or discarded on one metric.
