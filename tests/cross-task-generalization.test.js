import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { evaluateBenchmark } from "../src/evaluation-engine.js";

const fixturePaths = [
  "./fixtures/dimension-evaluation.json",
  "./fixtures/cross-task-status-summary.json",
  "./fixtures/cross-task-resource-allocation.json",
];

const fixtures = await Promise.all(
  fixturePaths.map(async (path) =>
    JSON.parse(
      await readFile(fileURLToPath(new URL(path, import.meta.url)), "utf8"),
    ),
  ),
);

const dimensions = [
  "FUNCTIONAL_CORRECTNESS",
  "EVIDENCE_QUALITY",
  "CONSTRAINT_SATISFACTION",
  "INSTRUCTION_COMPLIANCE",
];

test("generalization fixtures use the same four distinct check identifiers", () => {
  for (const fixture of fixtures) {
    assert.deepEqual(fixture.checks.map((check) => check.id), dimensions);
    assert.equal(fixture.checks.filter((check) => check.critical).length, 1);
    assert.equal(fixture.checks.find((check) => check.critical).id, "CONSTRAINT_SATISFACTION");
  }
});

for (const fixture of fixtures) {
  test(`generalization: all mapped criteria pass for ${fixture.id}`, () => {
    const result = evaluateBenchmark(fixture, fixture.sampleResponse);
    assert.equal(result.score, 100);
    assert.equal(result.status, "PASS");
    assert.deepEqual(result.details.map((item) => item.passed), [true, true, true, true]);
  });
}

test("generalization: a missing source identifier isolates evidence quality", () => {
  const fixture = fixtures[1];
  const response = fixture.sampleResponse.replace("JOB-17", "unknown");
  const result = evaluateBenchmark(fixture, response);

  assert.equal(result.score, 70);
  assert.equal(result.status, "PARTIAL");
  assert.deepEqual(result.details.map((item) => item.passed), [true, false, true, true]);
});

test("generalization: violating the allocation cap triggers the critical constraint", () => {
  const fixture = fixtures[2];
  const response = fixture.sampleResponse.replace(
    "CONSTRAINT: each allocation is at most 5",
    "CONSTRAINT: Alpha allocation may exceed 5",
  );
  const result = evaluateBenchmark(fixture, response);

  assert.equal(result.score, 80);
  assert.equal(result.status, "FAIL");
  assert.equal(result.checks.criticalFailures, 1);
  assert.deepEqual(result.details.map((item) => item.passed), [true, true, false, true]);
});

test("generalization: extra summary text fails format without erasing content outcomes", () => {
  const fixture = fixtures[1];
  const result = evaluateBenchmark(fixture, `${fixture.sampleResponse}\nAdditional note`);

  assert.equal(result.score, 90);
  assert.equal(result.status, "PASS");
  assert.deepEqual(result.details.map((item) => item.passed), [true, true, true, false]);
});
