import test from "node:test";
import assert from "node:assert/strict";
import { calculateScore } from "../src/scoring.js";

test("calculates weighted score", () => {
  const result = calculateScore([
    { weight: 3, passed: true },
    { weight: 1, passed: false },
  ]);
  assert.equal(result.score, 75);
  assert.equal(result.status, "PARTIAL");
});

test("rejects an empty check list", () => {
  assert.throws(() => calculateScore([]), /At least one check/);
});

test("rejects non-positive or non-finite weights", () => {
  for (const weight of [0, -1, NaN, Infinity, -Infinity]) {
    assert.throws(
      () => calculateScore([{ weight, passed: true }]),
      /positive finite weight/,
    );
  }
});

test("rejects non-boolean passed values", () => {
  assert.throws(
    () => calculateScore([{ weight: 1, passed: "yes" }]),
    /boolean passed value/,
  );
});

test("rejects a non-finite total weight", () => {
  assert.throws(
    () => calculateScore([
      { weight: Number.MAX_VALUE, passed: true },
      { weight: Number.MAX_VALUE, passed: false },
    ]),
    /positive and finite/,
  );
});


test("uses the documented status thresholds at 60 and 80", () => {
  const cases = [
    { passedWeight: 59, totalWeight: 100, score: 59, status: "FAIL" },
    { passedWeight: 60, totalWeight: 100, score: 60, status: "PARTIAL" },
    { passedWeight: 79, totalWeight: 100, score: 79, status: "PARTIAL" },
    { passedWeight: 80, totalWeight: 100, score: 80, status: "PASS" },
  ];

  for (const item of cases) {
    const result = calculateScore([
      { weight: item.passedWeight, passed: true },
      { weight: item.totalWeight - item.passedWeight, passed: false },
    ]);

    assert.equal(result.score, item.score);
    assert.equal(result.status, item.status);
  }
});

test("a failed critical check forces FAIL despite a passing weighted score", () => {
  const result = calculateScore([
    { weight: 90, passed: true },
    { weight: 10, passed: false, critical: true },
  ]);

  assert.equal(result.score, 90);
  assert.equal(result.status, "FAIL");
  assert.equal(result.checks.criticalFailures, 1);
});

test("measurement errors withhold the score and return ERROR", () => {
  const result = calculateScore([
    { weight: 1, passed: true },
    { weight: 1, passed: false, measurementError: true },
  ]);

  assert.equal(result.score, null);
  assert.equal(result.status, "ERROR");
  assert.equal(result.measurementStatus, "ERROR");
  assert.deepEqual(result.checks, {
    total: 2,
    passed: 1,
    failed: 0,
    unmeasurable: 1,
    criticalFailures: 0,
  });
});

test("rejects non-boolean critical and measurementError values", () => {
  assert.throws(
    () => calculateScore([{ weight: 1, passed: true, critical: "yes" }]),
    /boolean critical value/,
  );
  assert.throws(
    () => calculateScore([{ weight: 1, passed: true, measurementError: 1 }]),
    /boolean measurementError value/,
  );
});

test("applies status thresholds to the rounded two-decimal score", () => {
  const result = calculateScore([
    { weight: 79996, passed: true },
    { weight: 20004, passed: false },
  ]);

  assert.equal(result.score, 80);
  assert.equal(result.status, "PASS");
});
