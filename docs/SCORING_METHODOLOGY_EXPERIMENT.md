# Scoring Methodology Experiment

Status: deterministic design experiment added; awaiting CI and independent review.

## Purpose

Exercise the existing weighted scoring contract with multiple independently observable checks. This is a mechanics test for score aggregation and critical-failure behavior, not a validation study of model capability or the scientific validity of the chosen weights.

The fixture is stored under `tests/fixtures/` and is intentionally excluded from the default benchmark CLI catalogue.

## Experimental task

Given 30 and 12, return their sum, difference (larger minus smaller), and product.

The three checks assert separate labeled output values:

| Check | Weight | Critical | Expected value |
|---|---:|---|---:|
| `SUM_CORRECT` | 5 | Yes | 42 |
| `DIFFERENCE_CORRECT` | 3 | No | 18 |
| `PRODUCT_CORRECT` | 2 | No | 360 |

Weights are deliberately simple demonstration values. The 5:3:2 ratio is not empirically calibrated and must not be interpreted as a recommended default. The sum is marked critical solely to exercise the critical override path.

The checks are separate observable output claims, but they are not statistically independent: all three calculations share the same two operands and task context. This fixture therefore tests score mechanics, not independence of latent capabilities.

## Expected experiment matrix

| Response condition | Weighted score | Expected status | Why |
|---|---:|---|---|
| All three values correct | 100 | `PASS` | All checks pass |
| Sum and difference correct; product incorrect | 80 | `PASS` | One non-critical failure remains below the score threshold |
| Sum incorrect; other values correct | 50 | `FAIL` | Critical failure overrides the weighted result |
| Sum and product correct; difference incorrect | 70 | `PARTIAL` | Non-critical failure reduces score below 80 |
| Only sum correct | 50 | `FAIL` | Two non-critical failures plus no critical failure; score below 60 |

The automated tests assert these outcomes and verify that each check reports its own result.

## Interpretation

This experiment demonstrates that:

1. Multiple checks can report distinct outcomes within one benchmark.
2. Weights change the aggregate score according to the configured ratio.
3. A non-critical failure can coexist with `PASS` when the weighted score remains at least 80.
4. A failed critical check forces `FAIL`, even when other checks pass.
5. A check-level result remains visible, so the aggregate does not hide which criterion failed.

It does **not** demonstrate that:
- the selected weights reflect real-world importance;
- the three checks are independent measures of separate capabilities;
- the regex checks establish semantic correctness beyond the exact labeled values;
- a 80/100 score predicts performance on other tasks or datasets.

## Design decision

Do not add Dimension-Level Scoring to the public result contract based on this experiment alone. Keep dimensions as optional benchmark-author metadata or documentation taxonomy until a broader suite demonstrates that dimension aggregation provides useful information without double-counting evidence.

Before adopting multi-check scoring for substantive benchmarks, require:
- a written rationale for each weight;
- explicit identification of critical requirements;
- evidence that checks measure distinct criteria rather than duplicate the same evidence;
- positive, negative, boundary, and adversarial fixtures per check;
- independent review of expected outcomes;
- CI passing on all supported Node.js versions.

## Validation boundary

The tests use synthetic fixed responses and the local deterministic evaluator. They make no provider API calls and do not represent model-generated results. CI status must be checked for the commit containing this experiment before treating the tests as verified.
