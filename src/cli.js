import { readFile } from "node:fs/promises";
import { evaluateBenchmark } from "./evaluation-engine.js";

const fixtures = [
  {
    file: "benchmarks/general/arithmetic.json",
    response: "Total: 42\nDifference: 18",
    checks: {
      SUM: (text) => ({ passed: /^Total:\s*42$/m.test(text), reason: "Sum check." }),
      DIFFERENCE: (text) => ({ passed: /^Difference:\s*18$/m.test(text), reason: "Difference check." }),
    },
  },
  {
    file: "benchmarks/general/resource-allocation.json",
    response: "A: 5\nB: 3\nTotal: 8",
    checks: {
      ALLOC_A: (text) => ({ passed: /^A:\s*5$/m.test(text), reason: "Allocation A check." }),
      ALLOC_B: (text) => ({ passed: /^B:\s*3$/m.test(text), reason: "Allocation B check." }),
      TOTAL: (text) => ({ passed: /^Total:\s*8$/m.test(text), reason: "Total check." }),
    },
  },
  {
    file: "benchmarks/general/evidence-boundaries.json",
    response: "The data shows an increase. It does not establish what caused it.",
    checks: {
      OBSERVATION: (text) => ({ passed: /increase/i.test(text), reason: "Observation check." }),
      CAUSAL_CAUTION: (text) => ({ passed: /does not establish|cannot establish|not establish|does not prove/i.test(text), reason: "Causal caution check." }),
    },
  },
];

for (const fixture of fixtures) {
  const raw = JSON.parse(await readFile(new URL(`../${fixture.file}`, import.meta.url), "utf8"));
  const definition = {
    ...raw,
    checks: raw.checks.map((check) => ({
      ...check,
      evaluate: fixture.checks[check.id],
    })),
  };
  const result = evaluateBenchmark(definition, fixture.response);
  console.log(`${result.benchmarkId}: ${result.score}/100 ${result.status}`);
}
