---
type: ADR
id: LAG-ADR-011
title: "ADR-011: Encrypted Off-Host Backup of Agent Data and Ephemeral CI Processing of Run Records (Proposed)"
description: "Proposes a scheduled, create-only, age-encrypted copy of raw agent sessions and run records off the Mac, with CI able to decrypt run records only."
repo: lago
status: proposed
date: 2026-12-29
tags: [adr, evidence, backup, encryption, privacy, gitops]
related:
  - docs/adr/ADR-007-evidence-and-calibration-gitops.md
  - docs/intent.md
---

# ADR-011: Encrypted Off-Host Backup of Agent Data and Ephemeral CI Processing of Run Records

## Status
**Proposed (2026-12-29).** It becomes accepted only if the owner accepts it, and nothing is implemented. If accepted, it amends one part of `ADR-007` decision 2 ("Bronze RO Stays Local"): an **encrypted copy** of raw data may be stored off the Mac. The rest stands: raw sessions and private corpora never enter Git or GitHub Actions, in plaintext or encrypted, and Bronze stays read-only.

## Context
- Raw agent sessions live only in each agent's own store on the Mac, and `hook_events.jsonl` lives in each checkout's `.storage/`. Losing the disk loses the input of evaluation and self-improvement.
- Local `run_record/1` files also live on the Mac, outside Git. Hosted runners cannot read them, so `tempo` runs Gold conservation on a self-hosted runner (`TEM-S-013`, `mac-medallion.yml`, off until a repository variable enables it). The scheduled `evidence-gitops` workflow runs on a hosted runner but ingests only a record it creates itself.
- All `Xbuka` repositories are public (`ADR-002`), so a self-hosted runner and every CI log need care.

## Decision
### 1. A scheduled job on the Mac, not a hook
A `launchd` job collects new data, encrypts it and uploads it. Hooks make no network call and need no change. The job reads the agents' stores without writing to them; a live SQLite store is copied with the SQLite backup API into a private temporary directory that is removed after upload. No new Bronze location is created.

### 2. Two data classes, two `age` keys
| Class | Content | Recipient | Private key lives in |
| --- | --- | --- | --- |
| Raw | Sessions and `hook_events` | raw key | The owner's password manager only. Never on the Mac's disk or Keychain, never in GitHub |
| Records | `run_record/1` | raw key and CI key | CI key: a GitHub environment secret |

The Mac holds public keys only. Only records are ever downloaded by CI.

A record is not safe just because of its name: `acceptance.command` and `artifacts[].path` are free text. Before encryption, the job validates each record against `schemas/run_record.schema.json` and scans it for secrets and home paths. A failing record is not uploaded.

### 3. Create-only storage
- The Mac credential can create objects and cannot read, list, overwrite or delete them.
- Every upload has a new unique name that carries no path, repository or project name, and is sent with a "do not overwrite" precondition. Appended sessions are uploaded as new segments, tracked in a local manifest.
- This credential is a secret stored on the Mac (Keychain item read by the job). It is not one of the `age` keys. If stolen, it can add junk or forged records and consume quota, but cannot read or destroy history.
- Records and raw data go to **separate buckets**, so that the CI grant does not depend on an object-name condition, which does not restrict listing.

### 4. CI reads records only
- The workflow lives in `quilombo` and calls the `tempo` CLIs (`ADR-007` decision 1).
- It runs only on `schedule` and `workflow_dispatch` from `main`, never on `pull_request`, with secrets in a GitHub environment restricted to `main`.
- Its cloud identity has read access to the records bucket only.
- Plaintext, including DuckDB temporary files, stays in `/dev/shm` of a disposable hosted runner and is never cached or uploaded as an artifact. This limits exposure; it does not guarantee that nothing touches the runner's disk.
- Invalid records fail the run. Logs and artifacts carry only counts, hashes and aggregate metrics.

## Architecture
```mermaid
flowchart LR
  subgraph Mac["Mac (data origin)"]
    stores["Agent stores and hook_events (read-only)"]
    rec["run_record/1 files"]
    job["launchd job: validate, age encrypt"]
    stores --> job
    rec --> job
  end
  subgraph Cloud["Private object storage"]
    raw[("raw bucket: raw/")]
    rr[("records bucket: run_record/")]
  end
  subgraph CI["Hosted Linux runner (quilombo workflow)"]
    med["tempo medallion: decrypt and process in /dev/shm"]
    out["Counts, hashes, aggregate metrics"]
    med --> out
  end
  job -- "create only, raw key" --> raw
  job -- "create only, raw key + CI key" --> rr
  rr -- "read only, CI key" --> med
  pm["Owner password manager: raw private key"] -. "restore drill only" .-> raw
```

## Implementation Plan
Each phase has its own spec, task and pull request. **Owner** marks what only the owner can do; every merge is the owner's.

| Phase | Repo | Delivers | Owner |
| --- | --- | --- | --- |
| 1 | `quilombo` | OpenTofu for the two buckets; a create-only identity for the Mac; a CI identity that reads the records bucket only | Accept this ADR and choose the provider; approve the apply; merge |
| 2 | `chapeleira` | Local split into `raw/` and `run_record/` upload sets, with record validation and no network in hooks | Merge |
| 3 | `chapeleira` | Upload job: `age` encryption, manifest and `launchd` schedule | Generate both `age` key pairs and keep the private keys; store the Mac credential; install the job once; merge |
| 4 | `quilombo`, `tempo` | Medallion on a hosted Linux runner over `run_record/` | Add the CI key to the GitHub environment; merge |
| 5 | `tempo` | Retire `mac-medallion.yml` and the `mac-light` use it has, after conservation counts match | Remove the runner label or registration; merge |

The Mac remains the origin of the data and must run the upload job. Phases 4 and 5 remove its role as a CI runner for Medallion, not as a data source. `run_record/1` files exist only when `hkit run-record` is run; producing them automatically is a separate decision.

## Open decision: storage provider
| | Google Cloud Storage | OCI Object Storage |
| --- | --- | --- |
| Free storage | 5 GB-months, only in three US regions; 5,000 write-class and 50,000 read-class operations a month | 20 GB on an Always Free only tenancy; 10 GB per tier on a paid one; 50,000 requests a month |
| CI authentication | Keyless: GitHub OIDC with Workload Identity Federation, already used by `quilombo` for another purpose | Today `quilombo` uses static keys for OpenTofu state; a keyless option was not checked |
| Mac authentication | A stored service account key | A stored API or S3-compatible key |
| Create-only | `roles/storage.objectCreator` | A policy allowing `OBJECT_CREATE` without `OBJECT_OVERWRITE` or `OBJECT_DELETE` |

**Recommendation:** Google Cloud Storage, because CI then holds no long-lived cloud key, **if** the measured size and growth of the data fit the free allowance; otherwise OCI. Usage above a free allowance can be billed, and a budget alert does not stop spending.

## Not verified
- Size and growth of sessions and `hook_events` (not measured). It decides the provider.
- Hook coverage per agent: `chapeleira` has adapters for Claude Code, Codex, Antigravity, OpenCode and pi, but their behaviour was not tested. Updating `hkit` is a manual reinstall. The backup job does not depend on either for sessions.
- The IAM grants above come from provider documentation and were not exercised.

## Alternatives discarded
- **Upload from a hook:** couples network latency and retries to the agent loop.
- **One `age` key for everything:** one leaked CI secret would open the raw history.
- **Redacted plaintext in the bucket:** depends on redaction being perfect.
- **Restate (durable execution):** discarded for now. The daily job can simply run again, and it would add a server or a hosted service.
- **Argo CD on the Mac:** needs Kubernetes.

## Consequences
- **Improves:** raw data survives the loss of the Mac; CI can process real records; CI cannot decrypt raw data.
- **Degrades:** a key, two buckets and a scheduled job to maintain. Losing the raw private key makes the raw backup unreadable, so a restore drill on a trusted machine is part of the work. Gold computed in CI depends on the Mac having uploaded.
- **Runners:** `mac-medallion.yml` can be retired once the hosted path reports the same conservation counts. Other self-hosted Mac work, such as the `capoeira` GPU jobs, is unaffected.

## Rollback Plan
Before implementation: close or revert this record. After: disable the `launchd` job and the workflow; the local stores were never changed. Deleting the buckets is a separate owner decision.

## Sources
- https://docs.cloud.google.com/storage/docs/access-control/iam-roles
- https://cloud.google.com/storage/pricing
- https://docs.oracle.com/en-us/iaas/Content/Identity/Reference/objectstoragepolicyreference.htm
- https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm
