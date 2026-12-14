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
  }

  const totalWeight = checkResults.reduce((sum, item) => sum + item.weight, 0);

  if (!Number.isFinite(totalWeight) || totalWeight <= 0) {
    throw new TypeError("Total check weight must be positive and finite.");
  }

  const earnedWeight = checkResults.reduce(
    (sum, item) => sum + (item.passed ? item.weight : 0),
    0,
  );

  const score = Number(((earnedWeight / totalWeight) * 100).toFixed(2));
  const passed = checkResults.filter((item) => item.passed).length;

  return {
    score,
    maxScore: 100,
    status: score >= 80 ? "PASS" : score >= 60 ? "PARTIAL" : "FAIL",
    checks: {
      total: checkResults.length,
      passed,
      failed: checkResults.length - passed,
    },
  };
}
