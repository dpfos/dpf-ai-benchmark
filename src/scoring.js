export function calculateScore(checkResults) {
  if (!Array.isArray(checkResults) || checkResults.length === 0) {
    throw new TypeError("At least one check result is required.");
  }

  const totalWeight = checkResults.reduce((sum, item) => sum + item.weight, 0);
  if (!Number.isFinite(totalWeight) || totalWeight <= 0) {
    throw new TypeError("Total check weight must be positive.");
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
