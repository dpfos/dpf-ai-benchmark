export function calculateScore(checkResults) {
  if (!Array.isArray(checkResults) || checkResults.length === 0) {
    throw new TypeError("At least one check result is required.");
  }

  for (const [index, item] of checkResults.entries()) {
    if (item === null || typeof item !== "object") {
      throw new TypeError(`Check result at index ${index} must be an object.`);
    }

    if (
      typeof item.weight !== "number" ||
      !Number.isFinite(item.weight) ||
      item.weight <= 0
    ) {
      throw new TypeError(
        `Check result at index ${index} must have a positive finite weight.`,
      );
    }

    if (typeof item.passed !== "boolean") {
      throw new TypeError(
        `Check result at index ${index} must have a boolean passed value.`,
      );
    }

    if (item.critical !== undefined && typeof item.critical !== "boolean") {
      throw new TypeError(
        `Check result at index ${index} must have a boolean critical value when provided.`,
      );
    }

    if (
      item.measurementError !== undefined &&
      typeof item.measurementError !== "boolean"
    ) {
      throw new TypeError(
        `Check result at index ${index} must have a boolean measurementError value when provided.`,
      );
    }
  }

  const totalWeight = checkResults.reduce((sum, item) => sum + item.weight, 0);

  if (!Number.isFinite(totalWeight) || totalWeight <= 0) {
    throw new TypeError("Total check weight must be positive and finite.");
  }

  const measurementErrors = checkResults.filter(
    (item) => item.measurementError === true,
  );
  const measuredChecks = checkResults.filter(
    (item) => item.measurementError !== true,
  );
  const earnedWeight = measuredChecks.reduce(
    (sum, item) => sum + (item.passed ? item.weight : 0),
    0,
  );
  const measuredWeight = measuredChecks.reduce(
    (sum, item) => sum + item.weight,
    0,
  );
  const score = measurementErrors.length > 0
    ? null
    : Number(((earnedWeight / totalWeight) * 100).toFixed(2));
  const passed = measuredChecks.filter((item) => item.passed).length;
  const failed = measuredChecks.length - passed;
  const criticalFailures = measuredChecks.filter(
    (item) => item.critical === true && !item.passed,
  ).length;

  const status = measurementErrors.length > 0
    ? "ERROR"
    : criticalFailures > 0
      ? "FAIL"
      : score >= 80
        ? "PASS"
        : score >= 60
          ? "PARTIAL"
          : "FAIL";

  return {
    score,
    maxScore: 100,
    status,
    measurementStatus: measurementErrors.length > 0 ? "ERROR" : "COMPLETE",
    checks: {
      total: checkResults.length,
      passed,
      failed,
      unmeasurable: measurementErrors.length,
      criticalFailures,
    },
  };
}
