# lago — Agent Entrypoint (< 1 page)

## Reading Order (Minimal Context)
1. `docs/intent.md` — owner intent & non-negotiable invariants
2. `docs/vision/VISION.md` — 7-repo architecture, CQRS, Playbook adaptations
3. `docs/vision/LORE.md` — naming & app boundaries (`hugo` has NO self-learning)
4. `docs/adr/` — resolved decisions & current `beta` backlog (read `ADR-004` first)
5. `docs/milestones/alpha.yaml` — active milestone; load `docs/glossary.yaml` only for matched terms

## Commands
- Validate contracts (from sibling `quilombo`): `bun scripts/validate_adlc.ts --brain ../lago . ../chapeleira ../escarlate ../tempo ../capoeira ../paje` (expect: `OK validate-adlc: ... passed.`)
- Render `Contract` artifact: `bun scripts/render_pr_artifacts.ts --repo ../lago --milestone alpha --brain ../lago --out ../lago/.storage/pr_artifacts/contract.md`
- Secret scan: `mise run secret-scan` (expect: `no leaks found`)

## Conventions
- Plane 1 YAML (`Milestones`, `Specs`, `Tasks`, `glossary.yaml`) is strictly schema-validated; **no line numbers** (`file:123`, `#L123`), **no live `running` state**, **no local home paths**.
- Cross-repo AST anchors include `repo:` (`{ repo, path, symbol, kind, ast_hash? }`).
- Git/GitHub content in English; chat with owner in Portuguese.
- **2-mistake rule:** add a line here only after an agent repeats the same mistake twice.

## Things Agents Get Wrong
- Never commit/push/merge to `main` — PR-only with Option A artifacts (`Contract` + mandatory HEAD-pinned `Proof`).
- Never edit legacy archives (`agent-harness`, `melusine`, `llm-homelab`) — read-only reference only.
- Never add self-learning or `chapeleira`/`grio` coupling inside `escarlate/apps/hugo`.
- Never treat personal Copilot Pro (Student Pack) as an org-level Copilot Business license on `Xbuka`.
