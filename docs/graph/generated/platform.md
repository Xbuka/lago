# Platform dependency graph

Generated (`dependency_graph/1`, LAG-ADR-020). Do not edit. Commits read:

- lago: `922d3b8f1461fd0f8d9a773f6d185486b4f81759`
- quilombo: `6fc0342ad97e21af2985f546a8ed1687927f2f5a`
- chapeleira: `72bb5d94aead8abe362505fe30ebddf2a4d63859`
- escarlate: `61bc7015a3a8bf87bef7f0b7092e17340d3d96fd`
- tempo: `73870675462423c2dbe35fc63f9742d899fd9726`
- capoeira: `7166f87b2ece2e0963d1e32aa00334a751cc2a75`
- paje: `6ccf1e7d5553ffd012d25f19932aae0454b6f43d`

## Repos

```mermaid
flowchart LR
  capoeira -->|builds_on| quilombo
  capoeira -->|pins| lago
  capoeira -->|pins| quilombo
  chapeleira -->|builds_on| escarlate
  chapeleira -->|builds_on| quilombo
  chapeleira -->|builds_on| tempo
  chapeleira -->|pins| lago
  chapeleira -->|pins| quilombo
  escarlate -->|builds_on| chapeleira
  escarlate -->|builds_on| lago
  escarlate -->|builds_on| quilombo
  escarlate -->|builds_on| tempo
  escarlate -->|calls| chapeleira
  escarlate -->|pins| lago
  escarlate -->|pins| quilombo
  lago -->|builds_on| quilombo
  lago -->|pins| capoeira
  lago -->|pins| chapeleira
  lago -->|pins| escarlate
  lago -->|pins| paje
  lago -->|pins| quilombo
  lago -->|pins| tempo
  paje -->|builds_on| quilombo
  paje -->|pins| lago
  paje -->|pins| quilombo
  quilombo -->|builds_on| lago
  quilombo -->|calls| tempo
  quilombo -->|pins| lago
  quilombo -->|pins| tempo
  quilombo -->|provisions| capoeira
  quilombo -->|provisions| chapeleira
  quilombo -->|provisions| escarlate
  quilombo -->|provisions| lago
  quilombo -->|provisions| paje
  quilombo -->|provisions| tempo
  tempo -->|builds_on| chapeleira
  tempo -->|builds_on| escarlate
  tempo -->|builds_on| lago
  tempo -->|builds_on| quilombo
  tempo -->|calls| chapeleira
  tempo -->|pins| lago
  tempo -->|pins| quilombo
```

## Flows

### A pushed agent branch gets a pull request

- Flow: `flow:agent-pull-request`
- Parts: `quilombo/.github/workflows/reusable-agent-pr.yml`
- Tests: none

### A pull request gets an automatic review

- Flow: `flow:auto-review`
- Parts: `quilombo/.github/workflows/reusable-auto-review.yml`
- Tests: `tempo/tests/test_saci_review.py`

### A red pr-artifacts gate blocks the merge

- Flow: `flow:blocked-merge`
- Parts: `quilombo/scripts/pr_artifacts_auto.ts`, `quilombo/scripts/pr_artifacts_check.ts`
- Tests: `quilombo/scripts/pr_artifacts_check.test.ts`

### grio runs the hkit gate on the work of an agent

- Flow: `flow:goal-gate`
- Parts: `escarlate/projects/grio`
- Tests: `escarlate/projects/grio/test/grio/harness/hkit_test.exs`

### A comment on a proposal gets a planner answer

- Flow: `flow:planner-answer`
- Parts: `quilombo/scripts/planner_apply.ts`, `quilombo/.github/workflows/reusable-planner.yml`
- Tests: `quilombo/scripts/planner_workflow.test.ts`

### A proposal is judged before the owner reads it

- Flow: `flow:proposal-judge`
- Parts: `quilombo/.github/workflows/reusable-proposal-judge.yml`
- Tests: `tempo/tests/test_saci_proposal.py`
