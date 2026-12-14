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
  const result = evaluateBenchmark(definition, "PASS", { allowTrustedEvaluators: true });
  assert.equal(result.score, 100);
  assert.equal(result.status, "PASS");
  assert.deepEqual(result.checks, { total: 2, passed: 2, failed: 0 });
});

test("records failed checks without crashing", () => {
  const result = evaluateBenchmark(definition, "This response is too long and has no token", { allowTrustedEvaluators: true });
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
  const result = evaluateBenchmark(broken, "anything", { allowTrustedEvaluators: true });
  assert.equal(result.checks.failed, 1);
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


test("does not execute custom JavaScript evaluators without explicit trusted opt-in", () => {
  let executed = false;
  const custom = {
    ...definition,
    checks: [{
      id: "CUSTOM",
      weight: 1,
      evaluate: () => {
        executed = true;
        return { passed: true };
      },
    }],
  };

  assert.throws(
    () => evaluateBenchmark(custom, "response"),
    /Custom JavaScript evaluators are trusted-only/,
  );
  assert.equal(executed, false);

  const trustedResult = evaluateBenchmark(custom, "response", {
    allowTrustedEvaluators: true,
  });
  assert.equal(trustedResult.status, "PASS");
  assert.equal(executed, true);
});
