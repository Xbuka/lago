# Research: the autoresearch loop

Checked on 2026-12-30. Used by `ADR-019`.

## What the public project does
[`karpathy/autoresearch`](https://github.com/karpathy/autoresearch) (read from a stored copy
dated 2026-12-11): the human edits `program.md`, the agent edits one file (`train.py`), each
experiment has a fixed five minute budget, and the change is kept or discarded on one metric.
The README does not say how run-to-run noise is handled.

## What we already ran
In the archived `llm-homelab`, on Metal kernels, with a local proposer:

- [First campaign](https://github.com/EduardoShibukawa/llm-homelab/blob/main/docs/benchmarks/2026-12-26-autoresearch-s03-report.md):
  12 rows, no change kept. Most of the time went to the parity gates, and the chosen file had
  little effect on the end-to-end metric.
- [Second campaign](https://github.com/EduardoShibukawa/llm-homelab/blob/main/docs/benchmarks/2026-12-27-autoresearch-s04-report.md):
  one change kept on a micro benchmark and then not promoted, because the end-to-end run did
  not confirm it. 7 of 12 rows were lost because the proposal's one-line hypothesis was longer
  than the parser allowed.

Lessons carried into the spec: run cheap checks first, confirm a kept change before anyone
promotes it, truncate a long hypothesis instead of rejecting the proposal, and do not sample
the proposer greedily (it repeated the same rejected idea).

## What exists today
| Piece | Where | State |
| --- | --- | --- |
| A/A calibration, paired runner, keep or discard rule, `bench_ab/1`, proposer proxy | `paje` | code and offline tests; the paired runner has no command of its own |
| Rubric optimizer over a fixed list of candidates | `paje` `saci-ar` | code and offline tests; no model proposes candidates |
| Supervisor: contract, scope check, time budget, ledger, model proposer, macOS sandbox | `chapeleira` before [`8e0228f`](https://github.com/Xbuka/chapeleira/commit/8e0228fcdeab53b3ceb1ef81015de3d01001922e) | removed by `ADR-015`, which names `paje` as its owner; not ported yet |

The gold set that the rubric optimizer reads has 24 cases
([`tempo`](https://github.com/Xbuka/tempo/blob/main/evals/saci/gold.jsonl)), so a holdout
split is about 12 cases.
