import test from "node:test";
import assert from "node:assert/strict";
import { validateBenchmark } from "../src/benchmark-schema.js";

const base = {
  id: "BOUNDARY-001",
  title: "Schema boundary audit",
  domain: "general",
  prompt: "Return PASS.",
  checks: [{
    id: "CHECK",
    weight: 1,
    matcher: { type: "regex", pattern: "^PASS$" },
  }],
};

test("accepts a regex pattern at the exact 500-character limit", () => {
  const result = validateBenchmark({
    ...base,
    checks: [{
      ...base.checks[0],
      matcher: { type: "regex", pattern: "a".repeat(500) },
    }],
  });

  assert.deepEqual(result, { valid: true, errors: [] });
});

test("rejects an empty regex pattern", () => {
  const result = validateBenchmark({
    ...base,
    checks: [{
      ...base.checks[0],
      matcher: { type: "regex", pattern: "" },
    }],
  });

  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /non-empty string up to 500 characters/);
});

test("accepts each documented matcher flag and their unique combination", () => {
  for (const flags of ["i", "m", "s", "u", "imsu"]) {
    const result = validateBenchmark({
      ...base,
      checks: [{
        ...base.checks[0],
        matcher: { type: "regex", pattern: "^PASS$", flags },
      }],
    });

    assert.equal(result.valid, true, `Expected flags ${flags} to be accepted`);
  }
});

test("rejects matcher flags outside the documented allowlist", () => {
  for (const flags of ["g", "y", "d", "v", "iuu"]) {
    const result = validateBenchmark({
      ...base,
      checks: [{
        ...base.checks[0],
        matcher: { type: "regex", pattern: "^PASS$", flags },
      }],
    });

    assert.equal(result.valid, false, `Expected flags ${flags} to be rejected`);
    assert.match(result.errors.join(" "), /flags/);
  }
});
