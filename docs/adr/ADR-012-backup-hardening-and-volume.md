---
type: ADR
id: LAG-ADR-012
title: "ADR-012: Harden the Agent Data Backup and Size It From Measured Volume"
description: "Amends ADR-011: verify before decrypt, quarantine every failure, per-class caps, incremental SQLite export, no age-based deletion, and OCI as the storage provider, based on measured volume."
repo: lago
status: accepted
date: 2026-12-29
tags: [adr, evidence, backup, encryption, amendment]
related:
  - docs/adr/ADR-011-encrypted-off-host-backup-and-run-record-ci.md
---

# ADR-012: Harden the Agent Data Backup and Size It From Measured Volume

## Status
**Accepted (2026-12-29)** by the owner. Amends `ADR-011`; the points not listed here stand. Nothing is implemented.

## Context
A second external review of `ADR-011` and a first volume measurement arrived after it was accepted. The measurement read file metadata only, was made by another session on the owner's Mac and was not repeated here:

| Source | Size now |
| --- | --- |
| All sessions, uncompressed | about 4.6 GB, about 55 days of history, growing about 2.7 GB a month (short sample, weak projection) |
| OpenCode | one SQLite file of about 853 MB |
| Antigravity | per-conversation SQLite, about 1.4 GB; `brain`, about 1 GB in 30,000 files |
| Freebuff (not listed in `ADR-011`) | about 310 MB |
| `hook_events` / `run_record/1` | 5.6 MB / under 0.1 MB |

Assuming 3x to 5x compression (not measured), sending only new data means about 0.9 to 1.5 GB today and 7.5 to 12.5 GB after one year.

## Decisions
1. **Verify before decrypt.** The signature covers the ciphertext and travels outside it: each object is a fixed header, a signature and the `age` ciphertext. This applies to both classes. CI verifies before it uses its private key.
2. **Quarantine every failure:** header, size, signature, decryption, parsing or schema. The run still exits non-zero until the owner lists the object in Git.
3. **Floods.** CI lists first, skips listed objects without downloading them, rejects oversize objects by their listed size, and stops before downloading when one day holds more objects than the cap explains. The cap on the Mac does not restrain a stolen credential: the owner rotates it and removes the junk with an administrator credential.
4. **Separate daily caps per class**, so raw uploads cannot block records. The daily records batch carries the time and size of the last confirmed raw upload, and CI fails when it is older than 3 days. This is the Mac's report; CI still cannot see the raw bucket.
5. **No full snapshot per day**, replacing the SQLite rule of `ADR-011`. A large single store (OpenCode) is exported as new and changed rows after one initial full copy; per-conversation databases and `brain` files are uploaded only when changed. The export is not designed or checked against the real schemas.
6. **Increments can be reassembled.** Each manifest entry records source, generation, offset or watermark, order and hash. The manifest is written to a temporary file and renamed. For JSONL the job keeps the hash of the uploaded prefix; a mismatch (rotation or truncation) uploads the whole file as a new generation.
7. **No fixed splitting.** One request per object, bounded by the byte cap. The single-request limit on OCI is confirmed in phase 1.
8. **No age-based deletion.** An unchanged file is not sent again, so expiring by age could delete its only copy. The owner prunes by hand. OpenTofu sets the storage tier and retention rules explicitly.
9. **Restore drills** close phase 3 and repeat every 6 months: checksums, plus `PRAGMA integrity_check` on SQLite.
10. **Freebuff** joins the raw sources.

## Provider: OCI Object Storage
The owner chose OCI on 2026-12-29, after the measurement. It replaces the open decision and the Cloud Storage recommendation of `ADR-011`.
| Option | Free room | Lasts about |
| --- | --- | --- |
| Cloud Storage | 5 GB | 4 to 7 months |
| OCI, Always Free only tenancy | 20 GB across all tiers, shared with the OpenTofu state | 2 to 3 years |
| OCI, paid tenancy, raw in Standard | 10 GB | 9 to 17 months |
| OCI, paid tenancy, raw in Archive | 10 GB of its own | 9 to 17 months, leaving Standard for records and state |

The reason is room. The kind of tenancy is not confirmed, and it sets the limit: on a paid one the free Standard allowance is 10 GB, shared with the OpenTofu state. Phase 1 checks it and chooses Standard or Archive for the raw bucket. Usage above the free allowance on a paid tenancy is billed.

- CI then stores an OAuth client secret for the OIDC token exchange, which `ADR-011` wanted to avoid. It still reads records only.
- Archive objects take up to one hour to restore before download, have a 90-day minimum retention, and the bucket's default tier cannot be changed. Records stay in Standard.

## Candidates to exclude from the backup (not verified)
- Logs and caches.
- Parts of Antigravity `brain`, only those shown to be regenerable. Until then it is all kept.

## Consequences
- **Improves:** bad objects cannot reach the CI key or stop the run silently; storage lasts longer.
- **Degrades:** an export step per SQLite store, a cloud secret in CI, and manual pruning.

## Rollback Plan
Revert this record and the pointer in `ADR-011`. No code or cloud resource depends on it.

## Sources
- https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm
- https://docs.oracle.com/en-us/iaas/Content/Object/Concepts/understandingstoragetiers.htm
- https://docs.oracle.com/en-us/iaas/Content/Object/Tasks/usingmultipartuploads.htm
