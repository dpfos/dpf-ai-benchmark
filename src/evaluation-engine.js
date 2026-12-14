import { validateBenchmark } from "./benchmark-schema.js";
import { calculateScore } from "./scoring.js";

function runCheck(check, responseText) {
  if (typeof check.evaluate === "function") {
    return check.evaluate(responseText);
  }

  const expression = new RegExp(check.matcher.pattern, check.matcher.flags);
  return {
    passed: expression.test(responseText),
    reason: `Matched configured pattern: ${check.matcher.pattern}`,
  };
}

export function evaluateBenchmark(definition, responseText) {
  const validation = validateBenchmark(definition);

  if (!validation.valid) {
    throw new TypeError(`Invalid benchmark: ${validation.errors.join(" ")}`);
  }

  if (typeof responseText !== "string") {
    throw new TypeError("responseText must be a string.");
  }

  const details = definition.checks.map((check) => {
    let passed = false;
    let reason = "";

    try {
      const result = runCheck(check, responseText);
      passed = Boolean(result?.passed);
      reason = typeof result?.reason === "string" ? result.reason : "";
    } catch (error) {
      reason = `Evaluator error: ${
        error instanceof Error ? error.message : "Unknown error"
      }`;
    }

    return {
      id: check.id,
      title: check.title ?? check.id,
      weight: check.weight,
      passed,
      reason,
    };
  });

  const score = calculateScore(details);

  return {
    benchmarkId: definition.id,
    title: definition.title,
    ...score,
    details,
    evaluatedAt: new Date().toISOString(),
  };
}
