---
type: ADR
id: LAG-ADR-011
title: "ADR-011: Encrypted Off-Host Backup of Agent Data and Ephemeral CI Processing of Run Records"
description: "Adopts a scheduled, create-only, age-encrypted copy of raw agent sessions and run records off the Mac, with CI able to decrypt run records only."
repo: lago
status: accepted
date: 2026-12-29
tags: [adr, evidence, backup, encryption, privacy, gitops]
related:
  - docs/adr/ADR-007-evidence-and-calibration-gitops.md
  - docs/intent.md
---

# ADR-011: Encrypted Off-Host Backup of Agent Data and Ephemeral CI Processing of Run Records

## Status
**Accepted (2026-12-29)** by the owner. Nothing is implemented, and the storage provider stays an open decision. It amends one part of `ADR-007` decision 2 ("Bronze RO Stays Local"): an **encrypted copy** of raw data may be stored off the Mac. The rest stands: raw sessions and private corpora never enter Git or GitHub Actions, in plaintext or encrypted, and Bronze stays read-only.

**Amended by `ADR-012` (2026-12-29):** signature placement, quarantine, caps, SQLite handling, splitting, retention, restore drills and the storage provider, now OCI. Where the two differ, `ADR-012` holds.

**Amended by `ADR-017` (2026-12-30):** phases 2 and 3 are delivered in `tempo`, not in `chapeleira`.

## Context
- Raw agent sessions live only in each agent's own store on the Mac, and `hook_events.jsonl` lives in each checkout's `.storage/`. Losing the disk loses the input of evaluation and self-improvement.
- Local `run_record/1` files also live on the Mac, outside Git. Hosted runners cannot read them, so `tempo` runs Gold conservation on a self-hosted runner (`TEM-S-013`, `mac-medallion.yml`, off until a repository variable enables it). The scheduled `evidence-gitops` workflow runs on a hosted runner but ingests only a record it creates itself.
- All `Xbuka` repositories are public (`ADR-002`), so a self-hosted runner and every CI log need care.

## Decision
### 1. A scheduled job on the Mac, not a hook
A `launchd` job collects new data, encrypts it and uploads it. Hooks make no network call and need no change. The job reads the agents' stores without writing to them; a live SQLite store is copied with the SQLite backup API into a private temporary directory that is removed after upload. No new Bronze location is created.

- **Batches:** at most one object per class per day, split into parts when large, with a daily cap on objects and bytes. Reaching the cap stops the job and raises a local alert.
- **Metadata inside:** object names are opaque, so each archive carries its own encrypted manifest (source, offsets, hashes). The history can be rebuilt from the bucket alone.
- **Confirmed uploads only:** the local manifest is written after the provider confirms the upload and its checksum.
- **Silent failure:** the job alerts when nothing was uploaded for 3 days, and uploads a records batch daily, empty if need be, so CI can fail on a stale bucket.
- **SQLite stores** are not append-only: each backup is a whole compressed snapshot, which counts toward volume.

### 2. Two data classes, two `age` keys
| Class | Content | Recipient | Private key lives in |
| --- | --- | --- | --- |
| Raw | Sessions, `hook_events` and rejected records | raw key | The owner's password manager, plus one offline copy away from the Mac. Never on the Mac's disk or Keychain, never in GitHub |
| Records | `run_record/1` | raw key and CI key | CI key: a GitHub environment secret |

The Mac holds no decryption key. Only records are ever downloaded by CI.

`age` recipients do not authenticate the sender, so the Mac also signs each records batch with a signing key kept in its Keychain; the signature travels inside the archive and CI verifies it with the public key in Git. This protects against a stolen upload credential, not against a compromised Mac.

A record is not safe just because of its name: `acceptance.command` and `artifacts[].path` are free text. Before encryption, the job validates each record against `schemas/run_record.schema.json` and scans it for secrets and home paths. A failing record goes only into the raw class, so it is backed up and never reaches CI.

### 3. Create-only storage
- The Mac credential can create objects and cannot read, list, overwrite or delete them.
- Every upload has a new unique name that carries no path, repository or project name, and is sent with a "do not overwrite" precondition. Appended sessions are uploaded as new segments.
- On OCI, multipart upload needs `OBJECT_OVERWRITE`, so large data is split into separate single-request objects instead.
- OpenTofu sets the region, storage class and soft-delete or retention settings explicitly, separately for each bucket, with `prevent_destroy` on both.
- This credential is a secret stored on the Mac (Keychain item read by the job). It is not one of the `age` keys. If stolen, it can add junk or forged records and consume quota, but cannot read or destroy history.
- Records and raw data go to **separate buckets**, so that the CI grant does not depend on an object-name condition, which does not restrict listing.

### 4. CI reads records only
- The workflow lives in `quilombo` and calls the `tempo` CLIs (`ADR-007` decision 1).
- It runs only on `schedule` and `workflow_dispatch` from `main`, never on `pull_request`, with secrets in a GitHub environment restricted to `main`. The cloud identity is bound to that environment.
- The job that holds the key uses only actions pinned by commit SHA, and only the decrypt step sees the key.
- Its cloud identity has read access to the records bucket only.
- Plaintext, including `TMPDIR` and DuckDB temporary files, stays in `/dev/shm` of a disposable hosted runner and is never cached or uploaded as an artifact. This limits exposure; it does not guarantee that nothing touches the runner's disk.
- A batch that fails signature or schema checks is quarantined: excluded from Gold and counted, and the run exits non-zero until the owner lists its hash in Git. One bad object cannot block the others.
- Tool output is never echoed, because a validation or DuckDB error can quote a field. Logs and artifacts carry only counts, hashes, error classes and aggregate metrics.
- Each run reads all batches again. Daily batching keeps this within the free request limits for years; incremental processing would need CI to store state, and waits until volume requires it.

## Architecture
```mermaid
flowchart LR
  subgraph Mac["Mac (data origin)"]
    stores["Agent stores and hook_events (read-only)"]
    rec["run_record/1 files"]
    job["launchd job: validate, sign, age encrypt"]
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
| 0 | `chapeleira` | Measure the size and daily growth of sessions, SQLite stores and records; run it on the Mac once | Run it; choose the provider from the result; merge |
| 1 | `quilombo` | OpenTofu for the two buckets; a create-only identity for the Mac; a CI identity that reads the records bucket only | Approve the apply; merge |
| 2 | `chapeleira` | Local split into `raw/` and `run_record/` upload sets, with record validation and no network in hooks | Merge |
| 3 | `chapeleira` | Upload job: signing, `age` encryption, manifest, `launchd` schedule and alerts. **Done only after a real restore:** a raw batch downloaded and decrypted on a trusted machine, with matching checksums | Generate the `age` and signing keys and store the offline copy; store the Mac credential; install the job once; run the restore; merge |
| 4 | `quilombo`, `tempo` | Medallion on a hosted Linux runner over `run_record/` | Add the CI key to the GitHub environment; merge |
| 5 | `tempo` | Retire `mac-medallion.yml` and the `mac-light` use it has, after conservation counts match | Remove the runner label or registration; merge |

The raw backup is complete at phase 3 and does not wait for the CI migration. The Mac remains the origin of the data and must run the upload job. Phases 4 and 5 remove its role as a CI runner for Medallion, not as a data source. `run_record/1` files exist only when `hkit run-record` is run; producing them automatically is a separate decision.

## Open decision: storage provider
**Decided (2026-12-29):** the owner chose **OCI Object Storage**, see `ADR-012`. The comparison and recommendation below are kept as history.

| | Google Cloud Storage | OCI Object Storage |
| --- | --- | --- |
| Free storage | 5 GB-months, only in three US regions; 5,000 write-class and 50,000 read-class operations a month | Tenancy-wide and shared with the OpenTofu state: 20 GB on an Always Free only tenancy, 10 GB Standard on a paid one; 50,000 requests a month |
| Spending ceiling | None for Cloud Storage: budgets only alert, and spend cap budgets do not cover it | Not checked for a paid tenancy |
| Soft delete | 7 days by default, billed while retained | Not checked |
| CI authentication | GitHub OIDC with Workload Identity Federation and no stored secret, already used by `quilombo` for another purpose | GitHub OIDC token exchange exists, but needs a stored OAuth client secret |
| Mac authentication | A stored service account key | A stored API or S3-compatible key |
| Create-only | `roles/storage.objectCreator` | A policy allowing `OBJECT_CREATE` without `OBJECT_OVERWRITE` or `OBJECT_DELETE` |

**Recommendation:** Google Cloud Storage, because CI then stores no cloud secret, **if** the measured size and growth of the data fit the free allowance; otherwise OCI. Usage above a free allowance can be billed. With no ceiling, the daily cap on the Mac is the main protection against a resend loop.

## Not verified
- Size and growth of sessions and `hook_events` (not measured; phase 0). It decides the provider.
- Whether OCI reclaims storage in an idle account.
- Hook coverage per agent: `chapeleira` has adapters for Claude Code, Codex, Antigravity, OpenCode and pi, but their behaviour was not tested. Updating `hkit` is a manual reinstall. The backup job does not depend on either for sessions.
- The IAM grants and federation above come from provider documentation and were not exercised.

## Alternatives discarded
- **Upload from a hook:** couples network latency and retries to the agent loop.
- **One `age` key for everything:** one leaked CI secret would open the raw history.
- **Redacted plaintext in the bucket:** depends on redaction being perfect.
- **Restate (durable execution):** discarded for now. The daily job can simply run again, and it would add a server or a hosted service.
- **Argo CD on the Mac:** needs Kubernetes.

## Consequences
- **Improves:** raw data survives the loss of the Mac; CI can process real records; CI cannot decrypt raw data.
- **Degrades:** three keys, two buckets and a scheduled job to maintain. Losing both copies of the raw private key makes the raw backup unreadable. Gold computed in CI depends on the Mac having uploaded.
- **Runners:** `mac-medallion.yml` can be retired once the hosted path reports the same conservation counts. Other self-hosted Mac work, such as the `capoeira` GPU jobs, is unaffected.

## Rollback Plan
Before implementation: revert this record. After: disable the `launchd` job and the workflow; the local stores were never changed. Deleting the buckets is a separate owner decision.

## Sources
- https://docs.cloud.google.com/storage/docs/access-control/iam-roles
- https://cloud.google.com/storage/pricing
- https://docs.oracle.com/en-us/iaas/Content/Identity/Reference/objectstoragepolicyreference.htm
- https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm
- https://docs.cloud.google.com/storage/docs/soft-delete
- https://docs.cloud.google.com/billing/docs/how-to/budgets-spend-caps
- https://docs.oracle.com/en-us/iaas/Content/Object/Tasks/usingmultipartuploads.htm
- https://www.ateam-oracle.com/github-actions-oci-a-guide-to-secure-oidc-token-exchange
- https://words.filippo.io/age-authentication/
