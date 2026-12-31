# Review Policy — Boiuna (`Xbuka`)

Shared review policy for Copilot Code Review, frontier reviewers, and `tempo/saci`.
Humans remain accountable for merge approval; automated findings are advisory.
One exception, once `LAG-S-012` is in place: small dependency updates merge when all gates
are green, and a blocking verdict stops them (`ADR-016`).
A second one (`ADR-020`): the `dependency-graph` workflow merges its own pull request, by its exact
head commit and without GitHub auto-merge, when it changes only `docs/graph/generated` and every
required check passed on that commit. The `needs-owner` label stops it.

## Passes
Run three passes and tag every finding with its pass:
- **Bugs:** logic errors, broken edge cases, silent regressions, missing fail-closed exits.
- **Security:** secrets/tokens/PII, local home paths, homelab IPs/hostnames, Bronze RO violations, `unsafe`/`eval`/CORS without `// SAFETY:`, supply chain or workflow permission widening.
- **Compliance:** diff matches `Contract` (Intent, Spec, ACs, AST anchors, `verify_layers`), `REVIEW.md`, `docs/standards/APP_PRACTICES.md`, `glossary.yaml` terminology, and repo boundaries (`hugo` open-closed, `paje` zero Python, `tempo` sole Python repo).

## Important vs. Nit
- **Important:** breaks behavior, weakens a test or Bronze RO guard, leaks sensitive data/paths, violates an ADR/invariant, or misses declared `verify_layers` proof.
- **Nit:** minor readability, naming polish, or optional cleanup.

## Cap the Nits
Report at most **5 nits** per pull request; summarize any additional nits as a count.

## Do Not Report
- Formatting, lint rules, or schema checks already enforced by CI (`cargo fmt`, `clippy`, `ruff`, `mix format`, `actionlint`, `gitleaks`, `validate_adlc`).
- Generated files, lockfiles, vendored dependencies, or `.storage/` build outputs.
- Pre-existing legacy debt explicitly listed in `docs/adr/ADR-004-alpha-snapshot-and-beta-backlog.md` unless touched by the diff.
