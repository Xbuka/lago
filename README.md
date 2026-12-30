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
- Live status & roadmap: [`STATUS.md`](STATUS.md)
- Plane 2 GitHub Project Board: [Boiuna — ADLC Roadmap & Execution](https://github.com/orgs/Xbuka/projects/1)
- Global milestones (`alpha` → `v1.0`): `docs/milestones/`
- Read vs Write: `indio` CLI reads strictly from `main` (optional thin MCP adapter later for shell-less clients); updates arrive strictly via PR validated by JSON Schema.
- Platform Infra (`OpenTofu`, reusable CI/CD, releases, deploy, secrets) lives separately in `Xbuka/quilombo`.

## Setup

```bash
mise install   # installs the pinned tools and the secret-scan Git hook
```

The secret check is shared by every repo of the org: [how it works](https://github.com/Xbuka/quilombo/blob/main/docs/secrets.md).

## License

Licensed under [Apache-2.0](LICENSE). Redistributions must keep the [NOTICE](NOTICE) credit.
