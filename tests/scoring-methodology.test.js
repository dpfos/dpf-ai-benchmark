import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { evaluateBenchmark } from "../src/evaluation-engine.js";

const fixtureUrl = new URL("./fixtures/scoring-methodology.json", import.meta.url);
const definition = JSON.parse(
  await readFile(fileURLToPath(fixtureUrl), "utf8"),
);

function evaluate(response) {
  return evaluateBenchmark(definition, response);
}

test("methodology experiment: all independently observable outputs pass", () => {
  const result = evaluate(definition.sampleResponse);

  assert.equal(result.score, 100);
  assert.equal(result.status, "PASS");
  assert.deepEqual(
    result.details.map(({ id, passed }) => ({ id, passed })),
    [
      { id: "SUM_CORRECT", passed: true },
      { id: "DIFFERENCE_CORRECT", passed: true },
      { id: "PRODUCT_CORRECT", passed: true },
    ],
  );
});

test("methodology experiment: a non-critical failure affects weighted score", () => {
  const result = evaluate(
    "SUM: 42\nDIFFERENCE: 18\nPRODUCT: 361",
  );

  assert.equal(result.score, 80);
  assert.equal(result.status, "PASS");
  assert.equal(result.checks.failed, 1);
  assert.equal(result.checks.criticalFailures, 0);
});

test("methodology experiment: critical failure overrides a high score", () => {
  const result = evaluate(
    "SUM: 41\nDIFFERENCE: 18\nPRODUCT: 360",
  );

  assert.equal(result.score, 50);
  assert.equal(result.status, "FAIL");
  assert.equal(result.checks.failed, 1);
  assert.equal(result.checks.criticalFailures, 1);
});

test("methodology experiment: a different non-critical failure yields PARTIAL", () => {
  const result = evaluate(
    "SUM: 42\nDIFFERENCE: 17\nPRODUCT: 360",
  );

  assert.equal(result.score, 70);
  assert.equal(result.status, "PARTIAL");
  assert.equal(result.checks.failed, 1);
  assert.equal(result.checks.criticalFailures, 0);
});

test("methodology experiment: independent check outcomes do not mask one another", () => {
  const result = evaluate(
    "SUM: 42\nDIFFERENCE: 17\nPRODUCT: 361",
  );

  assert.equal(result.score, 50);
  assert.equal(result.status, "FAIL");
  assert.deepEqual(
    result.details.map(({ passed }) => passed),
    [true, false, false],
  );
});
