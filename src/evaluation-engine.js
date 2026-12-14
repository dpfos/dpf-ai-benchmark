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

    const passed = expression.test(responseText);

    return {
      passed,
      reason: passed
        ? `Pattern matched: ${check.matcher.pattern}`
        : `Pattern did not match: ${check.matcher.pattern}`,
    };
  } finally {
    expression?.delete();
  }
}

export function evaluateBenchmark(definition, responseText) {
  const validation = validateBenchmark(definition);

  if (!validation.valid) {
    throw new TypeError(`Invalid benchmark: ${validation.errors.join(" ")}`);
  }

  if (typeof responseText !== "string") {
    throw new TypeError("responseText must be a string.");
  }

  if (Buffer.byteLength(responseText, "utf8") > MAX_RESPONSE_BYTES) {
    throw new RangeError("responseText exceeds the 1 MB maximum size.");
  }

  const details = definition.checks.map((check) => {
    let passed = false;
    let reason = "";
    let measurementError = false;

    try {
      const result = runCheck(check, responseText);

      if (typeof result?.passed !== "boolean") {
        throw new TypeError(
          "Evaluator must return an object with a boolean passed property.",
        );
      }

      passed = result.passed;
      reason = typeof result.reason === "string" ? result.reason : "";
    } catch (error) {
      measurementError = true;
      reason = `Evaluator error: ${
        error instanceof Error ? error.message : "Unknown error"
      }`;
    }

    return {
      id: check.id,
      title: check.title ?? check.id,
      weight: check.weight,
      critical: check.critical === true,
      passed,
      measurementError,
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
