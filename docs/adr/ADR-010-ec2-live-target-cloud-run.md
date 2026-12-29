---
type: ADR
id: LAG-ADR-010
title: "ADR-010: EC-2 Live Target Moves to Cloud Run, Behind a Swappable Deploy Adapter (2026-12-29)"
description: "Replaces the Render or Fly.io choice for the v0.4 EC-2 test deploy with Google Cloud Run, and records the boundary that keeps the provider swappable."
repo: lago
status: accepted
date: 2026-12-29
tags: [adr, v0.4, deploy, cloud-run, portability, ports-and-adapters]
related:
  - docs/adr/ADR-009-v03-snapshot-and-v04-intelligence-deploy-backlog.md
---

# ADR-010: `EC-2` Live Target Moves to Cloud Run, Behind a Swappable Deploy Adapter

## Status
**Accepted (2026-12-29)**. Supersedes one point of `ADR-009` decision 1: the live target "Render or Fly.io". The rest of `ADR-009` stands. The **Owner Gate** stands: `quilombo` 22b starts only after the owner confirms the account.

## Context
`EC-2` needs one small live service (`/healthz`, `/version`, OTel) to prove the platform can deploy, smoke-test and roll back. The owner wants no initial cost for this test, and wants a change of provider to be easy. This record is also a worked example of such a change for anyone auditing the platform.

## Options Considered
| Option | For | Against |
| --- | --- | --- |
| Render (chosen in `ADR-009`, with Fly.io) | Free instance tier | Free instances sleep when idle |
| Fly.io (the other `ADR-009` candidate) | Low price for a small app; free plan with USD 5 of monthly usage | The allowance needs a card on file |
| **Google Cloud Run** | Monthly free tier far above what this test uses; deploys public `ghcr.io` images directly | Needs an active billing account; usage above the free tier is charged |

## Decision
1. The live target for the `v0.4` `EC-2` test deploy is **Google Cloud Run**.
2. The provider stays behind the Deploy Port of `ADR-009`. The choice is expected to be revisited.

### What must not depend on the provider
- **The artifact:** one OCI image on GHCR, identified by `image_digest`.
- **The runtime contract:** the service listens on the port given in `PORT`, takes configuration from environment variables, serves `/healthz` and `/version`, and exports OTLP to a configured endpoint.
- **The proof:** `deploy_smoke_receipt/1` is unchanged. `deploy_adapter` names the adapter that produced it.
- **The checks:** smoke test, swap test and rollback by previous `image_digest` run against the port, not against provider commands.

### What belongs to the adapter
Everything that names Cloud Run or Google Cloud: authentication, deploy and rollback commands, service settings and their documentation. It lives in one place in `quilombo`, next to the local Compose adapter from 22a.

### Changing provider later
1. Write a new adapter for the same Deploy Port.
2. Pass the swap test with the same image.
3. Record the change in a new ADR that supersedes this one.
4. Produce a new `ec2_pass` receipt on the new provider before citing it as proof.

## Consequences
- No initial charge is expected for this test. A billing account needs a payment method, and on a paid account usage above the free tier is billed. A budget alert warns but does not stop spending.
- Free tier read on 2026-12-29: 2 million requests, 180,000 vCPU-seconds, 360,000 GB-seconds and 1 GB of egress from North America per month. It can change, so check it again before 22b.
- A private image would need an Artifact Registry remote repository (0.5 GB free). A public image on GHCR does not.
- Owner actions before 22b: create the Google Cloud project, attach billing and set a budget alert, and grant GitHub Actions access through Workload Identity Federation, so that no long-lived key is stored.
- To decide in 22b: whether the test service accepts unauthenticated requests or the smoke test calls it with an identity token.

## Rollback Plan
Revert this record and the reference updates: `ADR-009` returns as the current choice. No code or cloud resource depends on this decision yet.

## Sources
- https://docs.cloud.google.com/free/docs/free-cloud-features
- https://docs.cloud.google.com/run/docs/deploying
- https://render.com/docs/free
- https://docs.fly.io/about/pricing
