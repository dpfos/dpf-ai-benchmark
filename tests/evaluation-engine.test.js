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
  assert.deepEqual(result.checks, { total: 2, passed: 2, failed: 0 });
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
