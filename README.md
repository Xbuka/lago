# lago (*Lago das Verdades*) — Boiuna Platform Brain

Single **Plane 1** source of truth for the `Xbuka` (**Boiuna**) ecosystem:
OKF `Intent`, `Vision`, `Lore`, `ADRs`, BDD `glossary.yaml`, canonical JSON Schemas,
global `REVIEW.md`, deterministic `policies/bands.yaml`, and cross-repo ADLC contracts.

Code repositories point here declaratively instead of duplicating prose:

```yaml
brain:
  repo: Xbuka/lago
  ref: main
```

- Start here: [`AGENTS.md`](AGENTS.md)
- Read vs Write: `indio` CLI reads strictly from `main` (optional thin MCP adapter later for shell-less clients); updates arrive strictly via PR validated by JSON Schema.
- Platform Infra (`OpenTofu`, reusable CI/CD, releases, deploy, secrets) lives separately in `Xbuka/quilombo`.
