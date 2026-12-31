import { describe, expect, test } from "bun:test";
import Ajv2020 from "ajv/dist/2020";
import addFormats from "ajv-formats";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dir, "..", "..");
const fixtures = join(import.meta.dir, "fixtures");
const readJson = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const schemaFiles = readdirSync(join(root, "schemas")).filter((f) => f.endsWith(".schema.json"));

// All schemas are registered together so cross-file $ref resolves.
const ajv = new Ajv2020({ strict: false, allErrors: true });
addFormats(ajv);
for (const file of schemaFiles) ajv.addSchema(readJson(join(root, "schemas", file)), file);

const compile = (file: string) => ajv.getSchema(file)!;

describe("every schema compiles as Draft 2020-12", () => {
  for (const file of schemaFiles) {
    test(file, () => {
      expect(() => compile(file)).not.toThrow();
    });
  }
});

for (const name of ["run_record", "routing_decision", "control_band_event", "knowledge_pack", "deploy_smoke_receipt", "change_usage", "graph_flows", "dependency_graph"]) {
  describe(name, () => {
    const validate = compile(`${name}.schema.json`);
    for (const [kind, expected] of [["valid", true], ["invalid", false]] as const) {
      const files = readdirSync(join(fixtures, name, kind));
      test(`has ${kind} fixtures`, () => expect(files.length).toBeGreaterThan(0));
      for (const file of files) {
        test(`${kind}: ${file}`, () => {
          expect(validate(readJson(join(fixtures, name, kind, file)))).toBe(expected);
        });
      }
    }
  });
}

test("control_band_event.metric matches policies/bands.yaml", () => {
  const policy = Bun.YAML.parse(readFileSync(join(root, "policies", "bands.yaml"), "utf8")) as {
    metrics: { name: string }[];
  };
  const schema = readJson(join(root, "schemas", "control_band_event.schema.json"));
  expect([...schema.properties.metric.enum].sort()).toEqual(policy.metrics.map((m) => m.name).sort());
});

test("docs/graph/flows.yaml validates against graph_flows/1", () => {
  const validate = compile("graph_flows.schema.json");
  expect(validate(Bun.YAML.parse(readFileSync(join(root, "docs", "graph", "flows.yaml"), "utf8")))).toBe(true);
});

test("the generated graph, when present, validates against dependency_graph/1", () => {
  const file = join(root, "docs", "graph", "generated", "platform.json");
  if (existsSync(file)) expect(compile("dependency_graph.schema.json")(readJson(file))).toBe(true);
});
