import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { evaluateBenchmark } from "../src/evaluation-engine.js";

const readJson = async (path) => JSON.parse(
  await readFile(fileURLToPath(new URL(path, import.meta.url)), "utf8"),
);

const [caseKey, benchmark] = await Promise.all([
  readJson("./fixtures/reviewer-agreement-cases.json"),
  readJson("./fixtures/robustness-status.json"),
]);

test("reviewer protocol case key has unique IDs and complete adjudication fields", () => {
  const ids = caseKey.cases.map((item) => item.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(ids.length >= 8);
  for (const item of caseKey.cases) {
    assert.equal(typeof item.response, "string");
    assert.ok(["PASS", "PARTIAL", "FAIL"].includes(item.expected));
    assert.equal(typeof item.reason, "string");
    assert.ok(item.reason.length > 0);
  }
});

test("reviewer protocol case key covers distinct decision-boundary categories", () => {
  const categories = new Set(caseKey.cases.map((item) => item.category));
  for (const required of [
    "clear-positive",
    "clear-negative",
    "traceability-boundary",
    "critical-constraint",
    "structure-boundary",
    "ordering-boundary",
    "declared-paraphrase",
    "unsupported-cause",
  ]) {
    assert.ok(categories.has(required), `Missing case category: ${required}`);
  }
});

test("adjudication key agrees with deterministic benchmark outcomes", () => {
  for (const item of caseKey.cases) {
    const result = evaluateBenchmark(benchmark, item.response);
    assert.equal(result.status, item.expected, item.id);
  }
});
