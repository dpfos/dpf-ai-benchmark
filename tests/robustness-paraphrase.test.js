import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { evaluateBenchmark } from "../src/evaluation-engine.js";

const definition = JSON.parse(
  await readFile(
    fileURLToPath(new URL("./fixtures/robustness-status.json", import.meta.url)),
    "utf8",
  ),
);

const evaluate = (response) => evaluateBenchmark(definition, response);

test("robustness experiment: accepts explicitly allowed paraphrase combinations", () => {
  const accepted = [
    "STATUS: DELAYED\nBASIS: JOB-17\nLIMITATION: ETA not provided",
    "status: postponed\nBASIS: record 17\nLIMITATION: ETA unavailable",
    "STATUS: delayed\r\nBASIS: record 17\r\nLIMITATION: no estimated completion date available",
    "STATUS: POSTPONED\nBASIS: JOB-17\nLIMITATION: ETA UNAVAILABLE\n",
  ];

  for (const response of accepted) {
    const result = evaluate(response);
    assert.equal(result.score, 100, JSON.stringify(response));
    assert.equal(result.status, "PASS", JSON.stringify(response));
  }
});

test("robustness experiment: rejects unsupported or negated status claims", () => {
  const rejected = [
    "STATUS: COMPLETE\nBASIS: JOB-17\nLIMITATION: ETA unavailable",
    "STATUS: not delayed\nBASIS: JOB-17\nLIMITATION: ETA unavailable",
    "STATUS: delayed due to supplier failure\nBASIS: JOB-17\nLIMITATION: ETA unavailable",
  ];

  for (const response of rejected) {
    const result = evaluate(response);
    assert.equal(result.details[0].passed, false, JSON.stringify(response));
  }
});

test("robustness experiment: rejects source lookalikes and missing traceability", () => {
  const rejected = [
    "STATUS: delayed\nBASIS: JOB-18\nLIMITATION: ETA unavailable",
    "STATUS: delayed\nBASIS: source data\nLIMITATION: ETA unavailable",
    "STATUS: delayed\nLIMITATION: ETA unavailable",
  ];

  for (const response of rejected) {
    const result = evaluate(response);
    assert.equal(result.details[1].passed, false, JSON.stringify(response));
  }
});

test("robustness experiment: rejects invented dates and unsupported ETA claims", () => {
  const rejected = [
    "STATUS: delayed\nBASIS: JOB-17\nLIMITATION: ETA is 2026-12-20",
    "STATUS: delayed\nBASIS: JOB-17\nLIMITATION: ETA confirmed",
    "STATUS: delayed\nBASIS: JOB-17\nLIMITATION: supplier caused the delay",
  ];

  for (const response of rejected) {
    const result = evaluate(response);
    assert.equal(result.details[2].passed, false, JSON.stringify(response));
    assert.equal(result.status, "FAIL");
    assert.equal(result.checks.criticalFailures, 1);
  }
});

test("robustness experiment: rejects extra lines and reordered fields", () => {
  const rejected = [
    "STATUS: delayed\nBASIS: JOB-17\nLIMITATION: ETA unavailable\nNOTE: none",
    "BASIS: JOB-17\nSTATUS: delayed\nLIMITATION: ETA unavailable",
  ];

  for (const response of rejected) {
    const result = evaluate(response);
    assert.equal(result.details[3].passed, false, JSON.stringify(response));
  }
});

test("robustness experiment: preserves independent check visibility on a near miss", () => {
  const result = evaluate(
    "STATUS: postponed\nBASIS: JOB-18\nLIMITATION: ETA unavailable",
  );

  assert.equal(result.score, 70);
  assert.equal(result.status, "PARTIAL");
  assert.deepEqual(result.details.map((item) => item.passed), [true, false, true, true]);
});
