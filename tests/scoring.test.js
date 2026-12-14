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
