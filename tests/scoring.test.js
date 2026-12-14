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
