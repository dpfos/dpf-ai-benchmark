import { RE2 } from "@adguard/re2-wasm";
import {
  validateBenchmark,
  MAX_REGEX_MEMORY_BYTES,
  MAX_RESPONSE_BYTES,
} from "./benchmark-schema.js";
import { calculateScore } from "./scoring.js";

function runCheck(check, responseText) {
  if (typeof check.evaluate === "function") {
    return check.evaluate(responseText);
  }

  const configuredFlags = check.matcher.flags ?? "";
  const flags = configuredFlags.includes("u")
    ? configuredFlags
    : `${configuredFlags}u`;

  let expression;

  try {
    expression = new RE2(
      check.matcher.pattern,
      flags,
      MAX_REGEX_MEMORY_BYTES,
    );

    return {
      passed: expression.test(responseText),
      reason: `Matched configured pattern: ${check.matcher.pattern}`,
    };
  } finally {
    expression?.delete();
  }
}

export function evaluateBenchmark(definition, responseText, { allowTrustedEvaluators = false } = {}) {
  const validation = validateBenchmark(definition);

  if (!validation.valid) {
    throw new TypeError(`Invalid benchmark: ${validation.errors.join(" ")}`);
  }

  if (typeof responseText !== "string") {
    throw new TypeError("responseText must be a string.");
  }

  const hasCustomEvaluator = definition.checks.some(
    (check) => typeof check?.evaluate === "function",
  );
  if (hasCustomEvaluator && allowTrustedEvaluators !== true) {
    throw new TypeError(
      "Custom JavaScript evaluators are trusted-only. Set allowTrustedEvaluators: true only for code you trust.",
    );
  }

  if (Buffer.byteLength(responseText, "utf8") > MAX_RESPONSE_BYTES) {
    throw new RangeError("responseText exceeds the 1 MB maximum size.");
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
