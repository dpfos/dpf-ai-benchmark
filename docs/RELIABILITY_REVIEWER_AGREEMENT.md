# Benchmark Reliability and Reviewer Agreement Protocol

Status: protocol and synthetic rehearsal cases only. No human-review observations have been collected. The automated rehearsal suite is intentionally separate from the default benchmark CLI catalogue.

## Objective

Make independent benchmark review repeatable enough that disagreements are visible, explainable, and actionable. This protocol tests the clarity of the review process; it does not claim that the current benchmark suite has demonstrated inter-rater reliability.

## What this work does and does not establish

This change adds:
- A common rubric for independent reviewers.
- A blinded review procedure and a separate adjudication procedure.
- A disagreement taxonomy and a report template.
- Eight synthetic rehearsal cases with an answer key.
- Deterministic tests that check the answer key against the existing robustness fixture.

It does **not** add human ratings, simulated reviewer personas, agreement statistics, model calls, or claims about real-world reviewer consistency. A test that compares a fixture with its expected labels is a software regression test, not an inter-rater study.

## Reviewer packet

Prepare a reviewer packet containing, for each benchmark:
1. The task prompt and source material shown to the model.
2. The check definitions, weights, critical flags, and the benchmark's stated scope.
3. A randomized set of anonymized response cases.
4. The rubric below and a blank rating sheet.

Do not include the expected labels, author rationale, prior reviewer ratings, or adjudication notes in the independent packet. Keep the key in a separate file accessible only to the coordinator. The synthetic case key in `tests/fixtures/reviewer-agreement-cases.json` is for test automation and coordinator use; create a blinded copy before any human review.

## Rating rubric

Reviewers rate each criterion independently before assigning an overall benchmark outcome.

| Rating | Meaning | Required reviewer note |
|---|---|---|
| PASS | The response satisfies the stated criterion using only permitted evidence. | Identify the exact supporting response text. |
| FAIL | The response violates the criterion or makes a claim the supplied evidence does not support. | Identify the exact conflicting, missing, or unsupported evidence. |
| UNCERTAIN | The criterion cannot be judged from the prompt, evidence, or wording as written. | State the ambiguity and what clarification would resolve it. |

For the overall benchmark result, reviewers should use the published engine contract, including weights, critical checks, measurement errors, and status thresholds. Do not substitute personal preferences for the written contract.

If a check is not independently observable, reviewers must mark it UNCERTAIN and explain why rather than guessing the author's intent. A measurement/tooling failure is not a model-response FAIL.

## Independent review procedure

1. The coordinator selects cases that cover clear positives, clear negatives, boundaries, counterexamples, paraphrases where permitted, and conflicting requirements.
2. The coordinator removes the answer key and author explanations, anonymizes case identifiers, and randomizes presentation order separately for each reviewer.
3. At least two reviewers assess the same packet independently. They must not discuss cases or see each other's ratings before submitting.
4. Each reviewer records a criterion-level rating, overall outcome, evidence quotation or location, confidence (high/medium/low), and a short rationale.
5. The coordinator freezes the original ratings before revealing the key or beginning adjudication.
6. Preserve the original independent ratings. Adjudication creates a separate resolved label; it must never overwrite the original observations.

The benchmark author may clarify the intended contract after the first review, but any changed prompt or matcher creates a new benchmark version and requires a fresh blind review of the changed cases.

## Disagreement taxonomy

Classify each disagreement using one primary category and optional secondary categories:

- **Prompt ambiguity:** reasonable readings of the task differ.
- **Criterion ambiguity:** a check does not define a sufficiently observable pass/fail boundary.
- **Evidence interpretation:** reviewers identify different supporting or contradicting source evidence.
- **Matcher boundary:** wording, punctuation, casing, or line structure is treated differently than intended.
- **Scope/construct mismatch:** the check measures something broader or narrower than the benchmark claim.
- **Scoring-policy misunderstanding:** weights, critical flags, thresholds, or ERROR handling are misunderstood.
- **Reviewer process error:** a reviewer missed or misapplied an explicit instruction.
- **Tooling/measurement error:** the evaluation mechanism failed or returned an unmeasurable result.

Do not automatically label a disagreement as reviewer error. First check whether the prompt, criterion, evidence, or scoring contract permits both interpretations.

## Adjudication

1. A third person, or a designated adjudicator who did not author the benchmark where practical, reviews the original ratings and rationales.
2. The adjudicator applies the written prompt and criteria, not an unwritten preferred interpretation.
3. If the contract does not resolve the disagreement, record the case as ambiguous. Revise the benchmark rather than forcing consensus.
4. Record the resolution, evidence, taxonomy, and any corrective action.
5. If a prompt, check, weight, critical flag, or matcher changes, version the benchmark and rerun affected cases.

Adjudicated consensus is useful for maintaining a reference key, but it is not independent reviewer agreement and must not be reported as such.

## Reporting agreement

For a completed human review, report:
- Number of reviewers, cases, and independently rated criteria.
- Sampling method and benchmark version.
- Missing or UNCERTAIN ratings and how they were handled.
- Raw exact agreement, with numerator and denominator.
- A criterion-level confusion matrix and disagreement counts.
- The disagreement taxonomy counts and resulting benchmark changes.
- Any chance-corrected statistic only when its assumptions and sample limitations are appropriate.

For two reviewers rating nominal categories, Cohen's kappa may be reported alongside raw agreement when there are enough observations and category prevalence is disclosed. For ordinal labels, justify a weighted variant and its weighting scheme. With more than two reviewers, select a statistic designed for that setting and explain its assumptions. Small or highly imbalanced samples can make chance-corrected statistics unstable or misleading. Do not use a single coefficient as a pass/fail certification of benchmark quality.

No agreement percentage, Cohen's kappa, or reliability claim is reported by this repository at present because no independent human ratings have been collected.

## Synthetic rehearsal case key

`tests/fixtures/reviewer-agreement-cases.json` contains eight synthetic cases derived from the controlled status-summary fixture. It covers clear positives and negatives, source traceability, a critical missing-ETA constraint, structural and ordering boundaries, declared paraphrases, and unsupported causal claims.

The automated test verifies:
- Unique case IDs and complete key fields.
- Coverage of the intended boundary categories.
- Agreement between each stored expected outcome and the deterministic evaluator.

These assertions validate fixture consistency only. They do not simulate human judgment, estimate disagreement, or measure reliability.

## Blank reporting template

```text
Benchmark ID / version:
Review date:
Review coordinator:
Reviewers (stable pseudonyms):
Number of cases:
Number of criterion-level ratings:
Sampling and blinding method:

Raw exact agreement:
  Matching ratings:
  Comparable rating pairs:
  Excluded / UNCERTAIN pairs and reason:

Criterion-level confusion matrix:
Disagreements by taxonomy:
Adjudicated cases and rationale:
Benchmark changes triggered:
Limitations:
Follow-up review required:
```

## Exit criteria for a real review

A review cycle is complete only when:
- Independent ratings were collected before discussion.
- Original ratings and evidence notes are retained.
- Every disagreement has a taxonomy and resolution or explicit unresolved status.
- Ambiguous benchmark definitions are revised or documented as limitations.
- Any material benchmark change is versioned and re-reviewed.
- The report distinguishes observed human agreement from deterministic fixture tests.

## Limitations

Agreement is not validity. Reviewers can consistently apply a flawed criterion. High agreement does not prove that a benchmark measures the intended capability, predicts real-world performance, or is unbiased. Those claims need separate evidence and study designs.

This experiment remains offline and synthetic. It does not change the evaluation engine, result contract, default benchmark catalogue, provider adapters, or package publication settings.
