<!-- lago PR template: Platform Brain (Intent, Vision, Lore, BDD Glossary, ADRs, Schemas, Policies, Cross-Repo Specs). Keep concise; full audit detail lives in PR Artifacts (`Contract` + mandatory `Proof`). -->

## Intent & Spec Traceability
- **Milestone / Spec / Task:** `<LAG-M-... / LAG-S-... / LAG-T-...>` (Issue/Link)
- **Why:** <1–2 sentences on the contract, decision, or glossary change and ecosystem impact>

## Execution & Routing Summary
- **Agent / Model:** <e.g., Claude / Codex / Antigravity / Copilot>
- **Cost / Run Record:** <`N/A — docs/contracts` or `record_id`>
- **Scope:** <Affected `docs/`, `schemas/`, `policies/`, or `ADR` IDs — no line numbers>
- **Key Decisions:** <Non-obvious trade-offs or cross-repo contract impacts>

## Risk & Review Focus (Where to Look)
- **Blast Radius:** <Low / Medium / High — list impacted downstream Boiuna repos>
- **Security & Auth Impact:** <Zero secrets, zero local home paths, no PII in examples/glossary>
- **Uncertainties / Trade-offs:** <Open questions for owner decision>

## Verification & Gates

### Core (Required)
- [ ] ADLC & glossary validation passed (`validate_adlc.ts --brain . <all repos>`)
- [ ] Zero line numbers, zero live `running` state, zero local home paths
- [ ] Secret scan passed (`mise run secret-scan`)
- [ ] PR Artifacts published: `Contract` + **mandatory `Proof`** (HEAD SHA)

### Extended Layers (Required only when declared in Spec `verify_layers` — else `N/A`)
| Layer | Status | Command / Proof Artifact |
| --- | --- | --- |
| Contract / Cross-Repo Schema | `PASS` / `N/A` | |
| Glossary Consistency (no duplicate/forbidden terms) | `PASS` / `N/A` | |
| Diagram Syntax (Mermaid) | `PASS` / `N/A` | |
| Release Dry-Run (`milestone_release.ts --dry-run` + `SHA256SUMS`) | `PASS` / `N/A` | |
