import { afterAll, describe, expect, test } from "bun:test";
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

type Step = { name?: string; uses?: string; run?: string; env?: Record<string, string>; with?: Record<string, any> };
type Job = { permissions: Record<string, string>; steps: Step[] };
const file = join(import.meta.dir, "..", ".github", "workflows", "dependency-graph.yml");
const workflow = Bun.YAML.parse(readFileSync(file, "utf8")) as { permissions: object; jobs: Record<string, Job> };
const jobs = Object.values(workflow.jobs);
const steps = jobs.flatMap((j) => j.steps);

describe("dependency-graph workflow", () => {
  test("pins the generator and every action by commit", () => {
    const generator = steps.find((s) => s.with?.path === "generator")!;
    expect(generator.with).toMatchObject({ repository: "Xbuka/quilombo", ref: expect.stringMatching(/^[a-f0-9]{40}$/) });
    for (const s of steps.filter((s) => s.uses)) expect(s.uses).toMatch(/@[a-f0-9]{40}$/);
  });

  // No folder above the step names a bun version, so the bare shim fails on the runner.
  test("runs the generator with an explicit bun version", () => {
    const generate = steps.find((s) => s.name === "Generate the graph")!;
    expect(generate.run).toStartWith("mise x bun@1.5.0 -- bun ");
  });

  test("keeps no credential in a checkout and gives the workflow token no write", () => {
    for (const s of steps.filter((s) => s.uses?.startsWith("actions/checkout@"))) expect(s.with?.["persist-credentials"]).toBe(false);
    expect(workflow.permissions).toEqual({});
    for (const job of jobs) expect(Object.values(job.permissions).every((p) => p === "read")).toBe(true);
  });

  test("runs nothing inside a pulled checkout and gives the App token to no step that reads one", () => {
    for (const s of steps.filter((s) => s.run)) {
      expect(s).not.toHaveProperty("working-directory");
      expect(s.run).not.toMatch(/\bcd\s|\bpushd\s/);
      if (/repos\/(lago|quilombo|chapeleira|escarlate|tempo|capoeira|paje)\b|--root repos/.test(s.run!))
        expect(JSON.stringify(s.env ?? {})).not.toContain("app-token");
    }
    for (const s of steps.filter((s) => s.uses?.includes("create-github-app-token")))
      expect(s.with).toMatchObject({ repositories: "lago", "permission-contents": "write", "permission-pull-requests": "write" });
  });

  test("commits only generated files and never turns on auto-merge", () => {
    const publish = steps.find((s) => s.name === "Open or update the graph pull request")!.run!;
    expect(publish).toContain("DIR=docs/graph/generated");
    expect([...publish.matchAll(/path: \\"([^"\\]+)/g)].map((m) => m[1])).toEqual(["$DIR/$f"]);
    expect(publish).toContain("for f in platform.json platform.md; do");
    for (const s of steps) expect(s.run ?? "").not.toMatch(/--auto\b|enablePullRequestAutoMerge/);
  });
});

describe("merge guard", () => {
  const guard = steps.find((s) => s.name === "Merge the graph pull request when every gate is green")!.run!;
  const dirs: string[] = [];
  afterAll(() => dirs.forEach((d) => rmSync(d, { recursive: true, force: true })));

  const HEAD = "a".repeat(40);
  const good = () => ({
    open: [{ number: 7 }],
    pr: {
      user: { login: "boiuna-author[bot]" },
      head: { ref: "graph/platform", sha: HEAD, repo: { full_name: "Xbuka/lago" } },
      base: { ref: "main" },
      draft: false,
      state: "open",
      labels: [] as { name: string }[],
      changed_files: 1,
    },
    files: [{ filename: "docs/graph/generated/platform.json" }] as object[],
    rules: [
      { type: "required_status_checks", parameters: { required_status_checks: [{ context: "adlc-check" }, { context: "pr-artifacts", integration_id: 15368 }] } },
    ] as any,
    runs: { check_runs: [{ name: "adlc-check", status: "completed", conclusion: "success", app: { id: 15368 } }] },
    statuses: [{ id: 2, context: "pr-artifacts", state: "success", creator: { login: "github-actions[bot]" } }],
  });
  type World = ReturnType<typeof good>;

  // Runs the guard with a gh that answers from files; a merge call leaves a mark.
  function merged(change: (w: World) => void = () => {}, unreadable?: string): boolean {
    const dir = mkdtempSync(join(tmpdir(), "guard-"));
    dirs.push(dir);
    const world = good();
    change(world);
    for (const [name, value] of Object.entries(world)) if (name !== unreadable) writeFileSync(join(dir, `${name}.answer`), JSON.stringify(value));
    writeFileSync(
      join(dir, "gh"),
      `#!/bin/bash
for a in "$@"; do case "$a" in repos/*) url="$a";; esac; done
case "$url" in
  */merge) echo "$*" > "${dir}/merged"; exit 0 ;;
  */pulls) f=open ;;
  */files*) f=files ;;
  */pulls/*) f=pr ;;
  */rules/*) f=rules ;;
  */check-runs*) f=runs ;;
  */statuses*) f=statuses ;;
esac
cat "${dir}/$f.answer"
`,
    );
    chmodSync(join(dir, "gh"), 0o755);
    Bun.spawnSync(["bash", "-c", guard], {
      cwd: dir,
      env: { PATH: `${dir}:${process.env.PATH}`, GITHUB_REPOSITORY: "Xbuka/lago", GITHUB_REPOSITORY_OWNER: "Xbuka", APP_TOKEN: "t" },
    });
    return existsSync(join(dir, "merged")) && readFileSync(join(dir, "merged"), "utf8").includes(`sha=${HEAD}`);
  }

  test("merges its own green pull request at the checked head", () => expect(merged()).toBe(true));

  const run = (conclusion: string | null, status = "completed") => (w: World) => {
    w.runs.check_runs[0] = { ...w.runs.check_runs[0], conclusion: conclusion!, status };
  };
  test.each<[string, (w: World) => void]>([
    ["another author", (w) => (w.pr.user.login = "someone")],
    ["another branch", (w) => (w.pr.head.ref = "claude/x")],
    ["a fork", (w) => (w.pr.head.repo.full_name = "x/lago")],
    ["the needs-owner label", (w) => w.pr.labels.push({ name: "needs-owner" })],
    ["a failed check", run("failure")],
    ["a pending check", run(null, "in_progress")],
    ["a skipped check", run("skipped")],
    ["a neutral check", run("neutral")],
    ["a cancelled check", run("cancelled")],
    ["a missing check", (w) => (w.statuses = [])],
    ["no check at all", (w) => ((w.statuses = []), (w.runs.check_runs = []))],
    ["a check from another app", (w) => (w.runs.check_runs[0].app.id = 1)],
    ["a status from another login", (w) => (w.statuses[0].creator.login = "someone")],
    ["a required check of another source", (w) => (w.rules[0].parameters.required_status_checks[1].integration_id = 1)],
    ["an empty required list", (w) => (w.rules = [])],
    ["a later failed status", (w) => w.statuses.push({ ...w.statuses[0], id: 3, state: "failure" })],
    ["a changed file outside the folder", (w) => ((w.pr.changed_files = 2), w.files.push({ filename: "REVIEW.md" }))],
    ["a rename from outside", (w) => (w.files = [{ filename: "docs/graph/generated/x", previous_filename: "REVIEW.md" }])],
    ["an incomplete file list", (w) => (w.pr.changed_files = 2)],
  ])("refuses %s", (_name, change) => expect(merged(change)).toBe(false));

  test.each(["open", "pr", "files", "rules", "runs", "statuses"])("refuses when %s cannot be read", (name) =>
    expect(merged(() => {}, name)).toBe(false),
  );
  // A head that moves after the checks is refused by GitHub itself, through the sha of the merge call.
});
