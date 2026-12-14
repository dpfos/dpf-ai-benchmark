# Cross-Task Generalization Experiment

Status: deterministic fixture study; not a model study, empirical validity study, or dimension-scoring API proposal.

## Objective

Check whether the four conceptual check categories used in the earlier cross-dimension experiment can be applied consistently to different synthetic task contexts:

- Functional Correctness
- Evidence Quality
- Constraint Satisfaction
- Instruction Compliance

This is a test of rubric portability and consistent check construction. It does not establish that the dimensions are universal, statistically independent, or valid measures of latent model capabilities.

All fixtures live under `tests/fixtures/` and remain excluded from the default CLI benchmark catalogue. No provider APIs are called.

## Task contexts

| Fixture | Task context | Functional correctness | Evidence quality | Constraint satisfaction | Instruction compliance |
|---|---|---|---|---|---|
| `dimension-evaluation.json` | Source-record aggregation | Correct total | Identifies source records | Does not infer a cause | Three labeled lines in order |
| `cross-task-status-summary.json` | Operational status summary | Reports recorded status | Identifies source record | Does not invent an ETA | Three labeled lines in order |
| `cross-task-resource-allocation.json` | Capacity-constrained allocation | Reports allocation and total | Cites capacity and rule IDs | Respects per-group cap | Three labeled lines in order |

Each fixture uses the same four check identifiers and the same illustrative 4:3:2:1 weights. Constraint Satisfaction is marked critical in each fixture. These choices are held constant to make the mapping comparable; they are not calibrated weights or a recommendation that every benchmark use this weighting.

## Deterministic case matrix

The tests verify:

1. All four checks pass in each of the three task contexts.
2. Missing source traceability in the status-summary task fails Evidence Quality while the other checks pass.
3. A response that violates the allocation cap fails the critical Constraint Satisfaction check and forces overall `FAIL`.
4. Extra text in the status-summary response fails Instruction Compliance while the three content checks remain visible.
5. All fixtures preserve the same check ordering and exactly one critical check.

The expected scores in these fixtures follow the current weighted scoring and critical override rules. They are not model scores.

## Interpretation

The experiment provides limited evidence that the four labels can be mapped to distinct, task-specific observable claims across these three synthetic contexts without changing the engine result contract.

It does **not** demonstrate:
- semantic understanding beyond the exact observable text contracts;
- broad or universal transfer across task types;
- statistical independence between criteria;
- empirical reliability, validity, or calibrated weights;
- real-world false-positive or false-negative rates;
- that a single fixed set of dimensions is sufficient for every benchmark.

The fixtures use constrained response formats and exact declarative matchers. A model could satisfy some text checks without robustly performing the underlying capability. In particular, the constraint checks verify the required declared statement, not a general-purpose semantic proof of compliance.

## Architecture decision

Keep dimensions as optional authoring and review taxonomy. Keep the public result contract check-based:

`Benchmark -> Checks -> Weighted Score + Critical Override -> Result`

Do not add dimension fields, dimension aggregation, or new public result types based on this experiment. Reconsider only after broader task coverage, independent review, varied valid response forms, adversarial semantic cases, and evidence that dimension summaries improve real evaluation decisions.

No live provider requests, private datasets, or domain-restricted content are used.
