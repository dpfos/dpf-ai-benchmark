# Evaluation Results

This document describes the result returned by `evaluateBenchmark(definition, responseText)` in the current implementation.

## Result shape

A successful evaluation returns:

```json
{
  "benchmarkId": "EXAMPLE-001",
  "title": "Example benchmark",
  "score": 100,
  "maxScore": 100,
  "status": "PASS",
  "checks": {
    "total": 2,
    "passed": 2,
    "failed": 0
  },
  "details": [
    {
      "id": "REQUIRED_VALUE",
      "title": "Contains the required value",
      "weight": 1,
      "passed": true,
      "reason": "..."
    }
  ],
  "evaluatedAt": "2026-12-14T08:00:00.000Z"
}
```

The timestamp above is illustrative. The implementation creates `evaluatedAt` using the current time in ISO 8601 format.

## Score calculation

Each check has a positive finite weight. A passing check contributes its full weight; a failing check contributes zero.

```text
score = (sum of weights for passing checks / sum of all check weights) * 100
```

The score is rounded to two decimal places before the status threshold is applied. Consequently, a raw score that rounds to 80.00 receives `PASS`. The current status thresholds are:

| Score | Status |
|---:|---|
| 80.00–100.00 | `PASS` |
| 60.00–79.99 | `PARTIAL` |
| 0.00–59.99 | `FAIL` |

The status is based on the weighted score, not on a requirement that every check pass. A benchmark can therefore have failed checks and still receive `PASS` when its weighted score is at least 80.

## Check details

Each item in `details` reports:

- `id`: the check identifier from the benchmark definition.
- `title`: the configured title, or the check identifier when no title is provided.
- `weight`: the check's contribution weight.
- `passed`: whether the check passed.
- `reason`: a human-readable explanation returned by the evaluator or generated for a declarative matcher.

For declarative regex matchers, the reason states whether the configured pattern matched. For programmatic evaluators, the reason is supplied by the evaluator when it returns a string reason.

If a check evaluator or matcher throws, the error is isolated to that check: the check is recorded as failed and its reason begins with `Evaluator error:`. The evaluation continues for the remaining checks.

## Validation and input limits

The current implementation:

- Requires a benchmark object with non-empty `id`, `title`, `domain`, and `prompt` strings.
- Requires between 1 and 100 checks, unique non-empty check IDs, and positive finite weights.
- Requires each check to define exactly one strategy: a synchronous programmatic `evaluate` function or a declarative `matcher`. Custom evaluators must return an object with a boolean `passed` property; promises and malformed results fail the check.
- Limits declarative regex patterns to 500 characters.
- Limits response text to 1 MiB (1,048,576 UTF-8 bytes), measured after UTF-8 encoding rather than by JavaScript string length.
- Uses RE2-compatible syntax for declarative regex matchers. Lookaround and backreferences are not supported.

The JSON CLI requires `sampleResponse` for every benchmark file and evaluates that fixture locally. The fixture result confirms that the benchmark definition and local evaluation path behave as configured. It is not a live model evaluation.

## Interpretation limits

A score describes only the checks, weights, response, and benchmark version used in that evaluation. It is not a universal model ranking and does not establish general intelligence, broad factual reliability, or performance outside the tested criteria.

For comparisons, preserve the benchmark definition, evaluator version, provider/model identifier when applicable, run configuration, and response data under appropriate data-handling controls. Do not compare scores as if they were equivalent when the criteria or weights differ.
