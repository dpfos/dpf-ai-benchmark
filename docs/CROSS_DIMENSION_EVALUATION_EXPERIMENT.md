# Cross-Dimension Evaluation Experiment

Status: deterministic evaluator experiment; not a model study and not a dimension-scoring API proposal.

## Objective

Test whether a single response can be evaluated against distinct observable criteria that are commonly grouped under different evaluation dimensions, while preserving check-level outcomes and avoiding duplicate evidence.

The fixture is deliberately stored in `tests/fixtures/` and is not part of the default CLI benchmark catalogue.

## Task

The prompt supplies two source records:

- `R-01`: North = 7 units.
- `R-02`: South = 11 units.

It asks for the total, the source record IDs, and an explicit statement that the source does not establish a cause. The response must contain exactly three labeled lines.

## Criteria and conceptual dimensions

| Check | Conceptual dimension | Weight | Critical | Evidence evaluated |
|---|---|---:|---|---|
| `FUNCTIONAL_CORRECTNESS` | Functional Correctness | 4 | No | The total is 18 |
| `EVIDENCE_QUALITY` | Evidence Quality | 3 | No | Both source IDs are named |
| `CONSTRAINT_SATISFACTION` | Constraint Satisfaction | 2 | Yes | The response does not claim a cause |
| `INSTRUCTION_COMPLIANCE` | Instruction Compliance | 1 | No | Exactly three labeled lines appear in the required order |

These are conceptual authoring labels in this document, not persisted dimension fields. The engine still scores checks only. No dimension-level aggregation or dimension result object has been added.

The checks target different observable claims: arithmetic, traceability, epistemic restraint, and output structure. They remain related through one task and are not statistically independent measures of latent abilities. In particular, the format check verifies structure, while the other checks verify content within their designated fields. A malformed structure can therefore fail format while leaving content checks visible.

## Deterministic test matrix

| Case | Correctness | Evidence | Constraint | Format | Score | Status |
|---|---|---|---|---|---:|---|
| Reference response | Pass | Pass | Pass | Pass | 100 | `PASS` |
| Evidence IDs missing | Pass | Fail | Pass | Pass | 70 | `PARTIAL` |
| Extra fourth line | Pass | Pass | Pass | Fail | 90 | `PASS` |
| Unsupported causal claim | Pass | Pass | Fail | Pass | 80 | `FAIL` |
| Incorrect total | Fail | Pass | Pass | Pass | 60 | `PARTIAL` |

The table is the expected behavior of the deterministic fixtures, not empirical model performance.

## What this experiment tells us

1. The engine can preserve four distinct check outcomes for one response.
2. Check-level scoring can expose a specific evidence or instruction failure without hiding the other outcomes.
3. A critical constraint can force `FAIL` at a weighted score of 80.
4. The current overall score is a weighted sum of checks, not a score for each conceptual dimension.
5. The format criterion is separately observable from the content criteria, but the checks still share the same response and task context.

## Why dimension scoring remains deferred

A dimension score would require explicit decisions about:
- how checks map to one or more dimensions;
- whether every dimension must be represented;
- how weights are normalized within and across dimensions;
- how critical failures affect dimension and overall results;
- how missing or unmeasurable checks affect dimension denominators;
- how to prevent the same evidence from being counted more than once.

This experiment does not validate those choices. Adding dimension aggregation now would create a new public result contract without evidence that it improves interpretation.

## Recommendation

Keep the current architecture:

`Benchmark -> Checks -> Weighted Score + Critical Override -> Result`

Use conceptual dimensions as optional authoring and review taxonomy outside the scoring engine. Before reconsidering dimension-level scoring, build a broader suite with multiple benchmarks per dimension, independent review of mappings and weights, adversarial fixtures, and evidence that dimension summaries change decisions in a useful way.

No provider APIs are called by these tests. The fixture and tests are synthetic and deterministic.
