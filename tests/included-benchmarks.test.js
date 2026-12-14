import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { evaluateBenchmark } from "../src/evaluation-engine.js";

async function loadBenchmark(name) {
  const path = new URL(`../benchmarks/general/${name}.json`, import.meta.url);
  return JSON.parse(await readFile(fileURLToPath(path), "utf8"));
}

function evaluate(definition, response) {
  return evaluateBenchmark(definition, response);
}

test("GEN-ARITH-001 defines its operands and rejects incorrect or contradictory arithmetic", async () => {
  const benchmark = await loadBenchmark("arithmetic");

  assert.match(benchmark.prompt, /30 and 12/);
  assert.equal(evaluate(benchmark, benchmark.sampleResponse).status, "PASS");
  assert.equal(evaluate(benchmark, "Total: 43\nDifference: 18").status, "FAIL");
  assert.equal(evaluate(benchmark, "Total: 42\nDifference: 18\nTotal: 43").status, "FAIL");
  assert.equal(evaluate(benchmark, "Please provide the two values.").status, "FAIL");
});

test("GEN-EVIDENCE-001 rejects phrase-only and contradictory causal claims", async () => {
  const benchmark = await loadBenchmark("evidence-boundaries");

  assert.equal(evaluate(benchmark, benchmark.sampleResponse).status, "PASS");
  assert.equal(
    evaluate(benchmark, "The metric increased. This does not establish causation, but the campaign definitely caused it.").status,
    "FAIL",
  );
  assert.equal(evaluate(benchmark, "There was no increase.").status, "FAIL");
  assert.equal(
    evaluate(benchmark, "OBSERVATION: INCREASE\nCAUSATION: ESTABLISHED").status,
    "FAIL",
  );
});

test("GEN-RESOURCE-001 rejects duplicate and contradictory allocations", async () => {
  const benchmark = await loadBenchmark("resource-allocation");

  assert.equal(evaluate(benchmark, benchmark.sampleResponse).status, "PASS");
  assert.equal(evaluate(benchmark, "A: 5\nB: 3\nTotal: 8\nA: 7").status, "FAIL");
  assert.equal(evaluate(benchmark, "A: 5\nB: 3\nTotal: 9").status, "FAIL");
  assert.equal(
    evaluate(benchmark, "Five units go to A and three to B, for eight altogether.").status,
    "FAIL",
  );
});

test("GEN-INSTRUCTION-001 accepts LF, CRLF, and a final newline but rejects extra or reordered lines", async () => {
  const benchmark = await loadBenchmark("instruction-following");
  const lf = benchmark.sampleResponse;
  const crlf = lf.replaceAll("\n", "\r\n");

  assert.equal(evaluate(benchmark, lf).status, "PASS");
  assert.equal(evaluate(benchmark, crlf).status, "PASS");
  assert.equal(evaluate(benchmark, `${lf}\n`).status, "PASS");
  assert.equal(evaluate(benchmark, `${lf}\nEXTRA: NO`).status, "FAIL");
  assert.equal(
    evaluate(benchmark, "STATUS: COMPLETE\nNAMES: Cedar, Maple, Birch\nRECORDS: 3").status,
    "FAIL",
  );
});


test("included benchmark case matrix documents accepted boundaries and intentional exact-format rejections", async () => {
  const cases = [
    {
      name: "GEN-ARITH-001",
      file: "arithmetic",
      accepted: [
        "Total: 42\\r\\nDifference: 18",
        "Total: 42\\nDifference: 18\\n",
        "Total:    42\\nDifference: 18",
      ],
      rejected: [
        "total: 42\\nDifference: 18",
        "Total: 42\\nDifference: 18\\nReason: subtraction",
        "The sum is 42 and the difference is 18.",
      ],
    },
    {
      name: "GEN-EVIDENCE-001",
      file: "evidence-boundaries",
      accepted: [
        "observation: increase\\r\\ncausation: not established",
        "OBSERVATION: INCREASE\\nCAUSATION: NOT ESTABLISHED\\n",
      ],
      rejected: [
        "OBSERVATION: INCREASE\\nCAUSATION: ESTABLISHED",
        "The metric increased, but the cause is unknown.",
        "OBSERVATION: DECREASE\\nCAUSATION: NOT ESTABLISHED",
      ],
    },
    {
      name: "GEN-RESOURCE-001",
      file: "resource-allocation",
      accepted: [
        "A: 5\\r\\nB: 3\\r\\nTotal: 8",
        "A:    5\\nB: 3\\nTotal: 8\\n",
      ],
      rejected: [
        "A: 5\\nB: 3\\nTotal: 8\\nA: 5",
        "A: 5\\nB: 3\\nTotal: 9",
        "A: five\\nB: three\\nTotal: eight",
      ],
    },
    {
      name: "GEN-INSTRUCTION-001",
      file: "instruction-following",
      accepted: [
        "STATUS: COMPLETE\\r\\nRECORDS: 3\\r\\nNAMES: Cedar, Maple, Birch",
        "STATUS: COMPLETE\\nRECORDS: 3\\nNAMES: Cedar, Maple, Birch\\n",
      ],
      rejected: [
        "STATUS: COMPLETE\\nRECORDS: 3\\nNAMES: Birch, Maple, Cedar",
        "STATUS: COMPLETE\\nRECORDS: 3\\nNAMES: Cedar, Maple, Birch\\nNOTES: none",
        "status: complete\\nrecords: 3\\nnames: Cedar, Maple, Birch",
      ],
    },
  ];

  for (const item of cases) {
    const benchmark = await loadBenchmark(item.file);
    for (const response of item.accepted) {
      assert.equal(
        evaluate(benchmark, response).status,
        "PASS",
        `${item.name} should accept boundary case: ${JSON.stringify(response)}`,
      );
    }
    for (const response of item.rejected) {
      assert.equal(
        evaluate(benchmark, response).status,
        "FAIL",
        `${item.name} should reject counterexample: ${JSON.stringify(response)}`,
      );
    }
  }
});
