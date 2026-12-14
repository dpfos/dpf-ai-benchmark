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
