import test from "node:test";
import assert from "node:assert/strict";
import { evaluateBenchmark } from "../src/evaluation-engine.js";

const definition = {
  id: "TEST-001",
  title: "Sample deterministic check",
  domain: "general",
  prompt: "Return the word PASS.",
  checks: [
    {
      id: "HAS_PASS",
      title: "Contains PASS",
      weight: 2,
      evaluate: (text) => ({ passed: text.includes("PASS"), reason: "PASS token check." }),
    },
    {
      id: "SHORT",
      title: "Short response",
      weight: 1,
      evaluate: (text) => ({ passed: text.length < 20, reason: "Length check." }),
    },
  ],
};

test("evaluates a response and calculates a weighted score", () => {
  const result = evaluateBenchmark(definition, "PASS");
  assert.equal(result.score, 100);
  assert.equal(result.status, "PASS");
  assert.deepEqual(result.checks, {
    total: 2, passed: 2, failed: 0, unmeasurable: 0, criticalFailures: 0,
  });
});

test("records failed checks without crashing", () => {
  const result = evaluateBenchmark(definition, "This response is too long and has no token");
  assert.equal(result.status, "FAIL");
  assert.equal(result.checks.failed, 2);
});

test("rejects invalid benchmark definitions", () => {
  assert.throws(() => evaluateBenchmark({}, "response"), /Invalid benchmark/);
});

test("rejects non-string model responses", () => {
  assert.throws(() => evaluateBenchmark(definition, null), /responseText must be a string/);
});

test("isolates evaluator exceptions as failed checks", () => {
  const broken = {
    ...definition,
    checks: [{ id: "BROKEN", weight: 1, evaluate: () => { throw new Error("broken"); } }],
  };
  const result = evaluateBenchmark(broken, "anything");
  assert.equal(result.checks.failed, 0);
  assert.equal(result.checks.unmeasurable, 1);
  assert.equal(result.score, null);
  assert.equal(result.status, "ERROR");
  assert.equal(result.details[0].measurementError, true);
  assert.match(result.details[0].reason, /Evaluator error/);
});

test("evaluates declarative regex matchers from benchmark definitions", () => {
  const declarative = {
    id: "DECL-001",
    title: "Declarative check",
    domain: "general",
    prompt: "Return PASS.",
    checks: [{
      id: "PASS",
      weight: 1,
      matcher: {
        type: "regex",
        pattern: "^PASS$",
      },
    }],
  };

  const result = evaluateBenchmark(declarative, "PASS");
  assert.equal(result.score, 100);
  assert.equal(result.status, "PASS");
  assert.match(result.details[0].reason, /^Pattern matched:/);
});

test("fails a declarative check when its pattern does not match", () => {
  const declarative = {
    id: "DECL-002",
    title: "Declarative mismatch",
    domain: "general",
    prompt: "Return PASS.",
    checks: [{
      id: "PASS",
      weight: 1,
      matcher: {
        type: "regex",
        pattern: "^PASS$",
      },
    }],
  };

  const result = evaluateBenchmark(declarative, "FAIL");
  assert.equal(result.score, 0);
  assert.equal(result.status, "FAIL");
  assert.match(result.details[0].reason, /^Pattern did not match:/);
});

test("evaluates potentially expensive patterns using RE2", () => {
  const safe = {
    id: "REDOS-001",
    title: "RE2 safety",
    domain: "general",
    prompt: "Test a pattern.",
    checks: [{
      id: "PATTERN",
      weight: 1,
      matcher: { type: "regex", pattern: "^(a+)+$" },
    }],
  };

  const result = evaluateBenchmark(safe, `${"a".repeat(10000)}!`);

  assert.equal(result.status, "FAIL");
  assert.equal(result.checks.failed, 1);
});

test("rejects responses larger than 1 MB", () => {
  const declarative = {
    id: "SIZE-001",
    title: "Response size limit",
    domain: "general",
    prompt: "Return text.",
    checks: [{
      id: "ANY",
      weight: 1,
      matcher: { type: "regex", pattern: ".*" },
    }],
  };

  assert.throws(
    () => evaluateBenchmark(declarative, "x".repeat(1024 * 1024 + 1)),
    /1 MB maximum size/,
  );
});

test("accepts responses at the 1 MB boundary", () => {
  const declarative = {
    id: "SIZE-002",
    title: "Response size boundary",
    domain: "general",
    prompt: "Return text.",
    checks: [{
      id: "ANY",
      weight: 1,
      matcher: { type: "regex", pattern: "^x+$" },
    }],
  };

  const result = evaluateBenchmark(declarative, "x".repeat(1024 * 1024));
  assert.equal(result.status, "PASS");
});


test("fails closed when a custom evaluator returns a non-boolean passed value", () => {
  for (const malformedResult of [
    { passed: "false", reason: "not a boolean" },
    { passed: 1 },
    {},
    null,
  ]) {
    const malformed = {
      ...definition,
      checks: [{
        id: "MALFORMED",
        weight: 1,
        evaluate: () => malformedResult,
      }],
    };

    const result = evaluateBenchmark(malformed, "anything");
    assert.equal(result.score, null);
    assert.equal(result.status, "ERROR");
    assert.equal(result.checks.unmeasurable, 1);
    assert.match(
      result.details[0].reason,
      /Evaluator error: Evaluator must return an object with a boolean passed property/,
    );
  }
});

test("continues evaluating later checks after a malformed evaluator result", () => {
  const mixed = {
    ...definition,
    checks: [
      { id: "MALFORMED", weight: 1, evaluate: () => ({ passed: "false" }) },
      { id: "VALID", weight: 1, evaluate: () => ({ passed: true, reason: "valid" }) },
    ],
  };

  const result = evaluateBenchmark(mixed, "anything");
  assert.equal(result.score, null);
  assert.equal(result.status, "ERROR");
  assert.equal(result.checks.passed, 1);
  assert.equal(result.checks.failed, 0);
  assert.equal(result.checks.unmeasurable, 1);
});


test("rejects UTF-8 responses larger than 1 MiB by encoded byte length", () => {
  const declarative = {
    id: "UTF8-SIZE-001",
    title: "UTF-8 response byte limit",
    domain: "general",
    prompt: "Return text.",
    checks: [{
      id: "ANY",
      weight: 1,
      matcher: { type: "regex", pattern: ".*" },
    }],
  };

  const exact = "é".repeat(524288);
  assert.equal(Buffer.byteLength(exact, "utf8"), 1024 * 1024);
  assert.equal(evaluateBenchmark(declarative, exact).status, "PASS");

  const over = `${exact}é`;
  assert.equal(Buffer.byteLength(over, "utf8"), 1024 * 1024 + 2);
  assert.throws(
    () => evaluateBenchmark(declarative, over),
    /1 MB maximum size/,
  );
});

test("fails closed when a custom evaluator returns a promise", () => {
  const asyncDefinition = {
    ...definition,
    checks: [{
      id: "ASYNC",
      weight: 1,
      evaluate: async () => ({ passed: true }),
    }],
  };

  const result = evaluateBenchmark(asyncDefinition, "anything");
  assert.equal(result.status, "ERROR");
  assert.equal(result.score, null);
  assert.equal(result.details[0].measurementError, true);
  assert.match(result.details[0].reason, /boolean passed property/);
});


test("a critical requirement cannot be masked by a high weighted score", () => {
  const criticalDefinition = {
    ...definition,
    checks: [
      { id: "NON_CRITICAL", weight: 90, evaluate: () => ({ passed: true }) },
      { id: "CRITICAL", weight: 10, critical: true, evaluate: () => ({ passed: false }) },
    ],
  };

  const result = evaluateBenchmark(criticalDefinition, "anything");
  assert.equal(result.score, 90);
  assert.equal(result.status, "FAIL");
  assert.equal(result.checks.criticalFailures, 1);
  assert.equal(result.details[1].critical, true);
});
