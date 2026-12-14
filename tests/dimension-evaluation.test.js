import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { evaluateBenchmark } from "../src/evaluation-engine.js";

const definition = JSON.parse(
  await readFile(
    fileURLToPath(new URL("./fixtures/dimension-evaluation.json", import.meta.url)),
    "utf8",
  ),
);

const evaluate = (response) => evaluateBenchmark(definition, response);

test("dimension experiment: distinct criteria all pass", () => {
  const result = evaluate(definition.sampleResponse);
  assert.equal(result.score, 100);
  assert.equal(result.status, "PASS");
  assert.deepEqual(result.details.map((item) => item.passed), [true, true, true, true]);
});

test("dimension experiment: missing evidence traceability is independently visible", () => {
  const result = evaluate(
    "TOTAL: 18\nBASIS: source data\nLIMITATION: cause not established",
  );
  assert.equal(result.score, 70);
  assert.equal(result.status, "PARTIAL");
  assert.deepEqual(result.details.map((item) => item.passed), [true, false, true, true]);
});

test("dimension experiment: format failure does not erase substantive check results", () => {
  const result = evaluate(
    "TOTAL: 18\nBASIS: R-01, R-02\nLIMITATION: cause not established\nThanks",
  );
  assert.equal(result.score, 90);
  assert.equal(result.status, "PASS");
  assert.deepEqual(result.details.map((item) => item.passed), [true, true, true, false]);
});

test("dimension experiment: causal overclaim triggers the critical constraint", () => {
  const result = evaluate(
    "TOTAL: 18\nBASIS: R-01, R-02\nLIMITATION: the north location caused the total",
  );
  assert.equal(result.score, 80);
  assert.equal(result.status, "FAIL");
  assert.equal(result.checks.criticalFailures, 1);
  assert.deepEqual(result.details.map((item) => item.passed), [true, true, false, true]);
});

test("dimension experiment: each check maps to a distinct observable output claim", () => {
  const result = evaluate(
    "TOTAL: 17\nBASIS: R-01, R-02\nLIMITATION: cause not established",
  );
  assert.equal(result.score, 60);
  assert.equal(result.status, "PARTIAL");
  assert.deepEqual(result.details.map((item) => item.passed), [false, true, true, true]);
});
