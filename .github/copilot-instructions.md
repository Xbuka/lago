# Copilot Code Review Instructions — `lago`

Follow the canonical policy in [`REVIEW.md`](../REVIEW.md). Humans remain accountable for merge approval; automated findings are advisory.

## Repository Role & Invariants
- **`lago`** (*Lago das Verdades*) is the Boiuna Platform Brain holding canonical Plane 1 contracts (`Intent`, `Vision`, `Lore`, `ADRs`, `glossary.yaml`, canonical JSON Schemas, `REVIEW.md`, `policies/bands.yaml`, and global milestones).
- **AST anchors only:** zero line numbers (`:<n>` / `#L<n>`) in Plane 1 YAML contracts, schemas, or PR artifacts.
- **Zero live `running` state** in Git contracts (live lease state belongs in GitHub Plane 2).
- **Zero secrets, homelab IPs, real hostnames, or local home paths** in committed files.
- **English-only** in git & GitHub artifacts.

## Passes (Tag Every Finding)
- **Bugs:** broken schema refs, duplicate glossary terms, conflicting milestone status vs verified specs.
- **Security:** secrets/tokens/PII, local home paths, homelab IPs/hostnames, workflow permission widening.
- **Compliance:** diff aligns with `docs/intent.md`, `REVIEW.md`, `LAG-ADR-001`..`004`, and `docs/glossary.yaml` terminology.

## Severity & Noise Cap
- Distinguish **Important** vs **Nit**; report at most **5 nits** per pull request and summarize extras as a count.
- Do **not** report issues already enforced by `validate_adlc.ts` or `gitleaks`, or legacy debt listed in `ADR-004` unless touched by the diff.
