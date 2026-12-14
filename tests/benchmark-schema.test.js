import test from "node:test";
import assert from "node:assert/strict";
import { validateBenchmark } from "../src/benchmark-schema.js";

const validDefinition = {
  id: "TEST-001",
  title: "Schema test",
  domain: "general",
  prompt: "Return a value.",
  sampleResponse: "PASS",
  checks: [
    {
      id: "PASS",
      weight: 1,
      matcher: {
        type: "regex",
        pattern: "^PASS$",
      },
    },
  ],
};

test("accepts a valid declarative regex benchmark", () => {
  assert.deepEqual(validateBenchmark(validDefinition), {
    valid: true,
    errors: [],
  });
});

test("rejects unknown matcher types", () => {
  const result = validateBenchmark({
    ...validDefinition,
    checks: [{
      ...validDefinition.checks[0],
      matcher: { type: "javascript", pattern: "true" },
    }],
  });

  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /matcher.type/);
});

test("rejects invalid regular expressions", () => {
  const result = validateBenchmark({
    ...validDefinition,
    checks: [{
      ...validDefinition.checks[0],
      matcher: { type: "regex", pattern: "[" },
    }],
  });

  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /valid regular expression/);
});

test("rejects unsupported regex flags", () => {
  const result = validateBenchmark({
    ...validDefinition,
    checks: [{
      ...validDefinition.checks[0],
      matcher: { type: "regex", pattern: "PASS", flags: "g" },
    }],
  });

  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /flags/);
});

test("rejects oversized regex patterns", () => {
  const result = validateBenchmark({
    ...validDefinition,
    checks: [{
      ...validDefinition.checks[0],
      matcher: { type: "regex", pattern: "a".repeat(501) },
    }],
  });

  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /500 characters/);
});

test("requires exactly one evaluator strategy", () => {
  const result = validateBenchmark({
    ...validDefinition,
    checks: [{
      id: "BOTH",
      weight: 1,
      evaluate: () => true,
      matcher: { type: "regex", pattern: "PASS" },
    }],
  });

  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /exactly one/);
});

test("rejects duplicate check identifiers", () => {
  const check = validDefinition.checks[0];
  const result = validateBenchmark({
    ...validDefinition,
    checks: [check, { ...check }],
  });

  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /Duplicate check id/);
});

test("rejects RE2-incompatible lookahead expressions", () => {
  const result = validateBenchmark({
    ...validDefinition,
    checks: [{
      ...validDefinition.checks[0],
      matcher: { type: "regex", pattern: "PASS(?=!)" },
    }],
  });

  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /regular expression supported by RE2/);
});

test("rejects RE2-incompatible backreferences", () => {
  const result = validateBenchmark({
    ...validDefinition,
    checks: [{
      ...validDefinition.checks[0],
      matcher: { type: "regex", pattern: "(PASS)\\1" },
    }],
  });

  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /regular expression supported by RE2/);
});

test("rejects duplicate matcher flags", () => {
  const result = validateBenchmark({
    ...validDefinition,
    checks: [{
      ...validDefinition.checks[0],
      matcher: { type: "regex", pattern: "PASS", flags: "ii" },
    }],
  });

  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /unique flags/);
});


test("rejects non-object benchmark definitions", () => {
  for (const value of [null, [], "benchmark"]) {
    const result = validateBenchmark(value);
    assert.equal(result.valid, false);
    assert.match(result.errors.join(" "), /Benchmark must be an object/);
  }
});

test("rejects missing or blank benchmark metadata", () => {
  const result = validateBenchmark({
    ...validDefinition,
    id: " ",
    title: "",
    domain: null,
    prompt: 42,
  });

  assert.equal(result.valid, false);
  for (const field of ["id", "title", "domain", "prompt"]) {
    assert.ok(result.errors.some((error) => error.startsWith(field)));
  }
});

test("rejects a non-string sample response when provided", () => {
  const result = validateBenchmark({
    ...validDefinition,
    sampleResponse: { text: "PASS" },
  });

  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /sampleResponse must be a string/);
});

test("rejects an empty checks array", () => {
  const result = validateBenchmark({
    ...validDefinition,
    checks: [],
  });

  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /checks must be a non-empty array/);
});

test("rejects malformed checks and invalid weights", () => {
  const result = validateBenchmark({
    ...validDefinition,
    checks: [
      null,
      { id: " ", weight: 0, matcher: { type: "regex", pattern: "PASS" } },
    ],
  });

  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /checks\[0\] must be an object/);
  assert.match(result.errors.join(" "), /checks\[1\]\.id must be a non-empty string/);
  assert.match(result.errors.join(" "), /checks\[1\]\.weight must be a positive finite number/);
});

test("rejects a matcher with a non-string pattern", () => {
  const result = validateBenchmark({
    ...validDefinition,
    checks: [{
      ...validDefinition.checks[0],
      matcher: { type: "regex", pattern: 123 },
    }],
  });

  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /pattern must be a non-empty string/);
});


test("accepts the maximum number of checks", () => {
  const checks = Array.from({ length: 100 }, (_, index) => ({
    id: `CHECK_${index}`,
    weight: 1,
    matcher: { type: "regex", pattern: "PASS" },
  }));

  assert.equal(validateBenchmark({ ...validDefinition, checks }).valid, true);
});

test("rejects a benchmark with more than 100 checks", () => {
  const checks = Array.from({ length: 101 }, (_, index) => ({
    id: `CHECK_${index}`,
    weight: 1,
    matcher: { type: "regex", pattern: "PASS" },
  }));

  const result = validateBenchmark({ ...validDefinition, checks });
  assert.equal(result.valid, false);
  assert.match(result.errors.join(" "), /no more than 100 items/);
});


test("accepts a boolean critical flag and rejects non-boolean values", () => {
  const accepted = validateBenchmark({
    ...validDefinition,
    checks: [{ ...validDefinition.checks[0], critical: true }],
  });
  assert.equal(accepted.valid, true);

  const rejected = validateBenchmark({
    ...validDefinition,
    checks: [{ ...validDefinition.checks[0], critical: "yes" }],
  });
  assert.equal(rejected.valid, false);
  assert.match(rejected.errors.join(" "), /critical must be a boolean/);
});
