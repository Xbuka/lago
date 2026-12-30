---
type: Research
title: "viny: speed, answer size and who calls it"
description: "First measurement of viny, which ADR-015 freezes until its use is measured. Speed and answer size are measured; real use by agents is not."
repo: lago
date: 2026-12-30
tags: [research, viny, pixies, measurement]
---

# viny, measured

Checked on 2026-12-30. About the `viny` freeze of `ADR-015`. This note does not change that
decision.

## How it was measured

`pixies` was built with `cargo build --release` from `chapeleira` at `06a1791` and run on a
4-core cloud Linux container, not on the owner's Mac, against `main` of each repo that day.

- Listing all symbols: median of 5 runs.
- `body`: 30 functions per repo picked at random, one run each; all 30 answered.
- `callers`: the first 10 of those functions, one run each.
- Answer size: bytes of the `body` JSON answer over bytes of the file that holds the
  function, median.

## Results

| Repo | Symbols | List all | `body` | `body` answer / whole file | `callers` median / max |
|---|---|---|---|---|---|
| `capoeira` | 5276 | 1.2 s | 15 ms | 2% | 1.4 s / 2.0 s |
| `chapeleira` | 2807 | 0.6 s | 13 ms | 6% | 0.6 s / 3.0 s |
| `tempo` | 1522 | 0.3 s | 14 ms | 8% | 0.3 s / 0.4 s |
| `quilombo` | 210 | 0.09 s | 17 ms | 8% | 0.09 s / 0.16 s |
| `paje` | 108 | 0.04 s | 17 ms | 10% | 0.05 s / 0.10 s |

`escarlate` was not measured: it is Elixir, which `viny` does not read.

## Limits found

- `callers` matches by name, not by resolved symbol: asking for `new` in `capoeira` gives
  938 direct callers.
- Nothing is cached, so every call parses again.
- The size figure compares a function with its whole file. An agent that searches or reads a
  range already spends less than the whole file, so the real saving is smaller.

## Who calls it

A text search of `main` of `lago`, `chapeleira`, `tempo`, `escarlate`, `quilombo`, `paje` and
`capoeira` for `pixies viny`, `hkit viny` and the subcommands found no skill, hook, adapter
or workflow that calls it. The automatic paths of `pixies` (hints, `intel`, `symbol-map`) use
the same parser without going through the `viny` command.

## Real use: not measured yet

The tool telemetry of `pixies` records the tool name, not the command, so it cannot count
`viny` calls. Counting needs the agent transcripts on the owner's Mac, read-only: how often
`pixies viny` or `hkit viny` was run in the last 30 days. Installs in the user's own settings
were not checked either.

## Recommendation

Keep `viny` frozen until that count exists.
