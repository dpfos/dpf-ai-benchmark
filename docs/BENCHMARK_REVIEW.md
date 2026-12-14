# Benchmark Review Guide

Use this guide before adding or changing a benchmark. The goal is not to make a benchmark look difficult; it is to make its claims narrow, testable, and fair.

## 1. State the measurement claim

For every benchmark, write down:

- **Target capability:** the specific behavior being evaluated.
- **Observable evidence:** what must appear, or must not appear, in the response.
- **Out of scope:** related abilities the benchmark does not measure.
- **Intended users and context:** who would find the result useful and under what assumptions.

Avoid broad labels such as "reasoning", "intelligence", or "truthfulness" unless the benchmark defines the much narrower observable behavior it actually checks.

## 2. Inspect the prompt for ambiguity

A reviewer who did not author the benchmark should answer:

1. Is the task understandable without private background knowledge?
2. Are all necessary facts, constraints, units, and definitions included?
3. Could two reasonable readers interpret the requested output differently?
4. Does the prompt accidentally reward verbosity, a particular writing style, or irrelevant formatting?
5. Are there hidden assumptions that should be explicit?

If reasonable interpretations lead to different outcomes, revise the prompt or document the accepted interpretation before scoring responses.

## 3. Build a case matrix

Before accepting a check, create examples that exercise both sides of its decision boundary.

| Case | What to test | Review question |
|---|---|---|
| Positive | A response that clearly satisfies the criterion | Does the check accept it? |
| Negative | A response that clearly violates the criterion | Does the check reject it? |
| Boundary | A response near the criterion's edge | Is the expected decision defensible? |
| Counterexample | A response that looks superficially correct but misses the requirement | Does the check avoid a false positive? |
| Paraphrase | A semantically equivalent response with different wording | Does the check avoid an avoidable false negative? |
| Irrelevant addition | A correct response with unrelated extra content | Does the check behave as intended? |
| Conflict | A response satisfying one requirement while violating another | Are the priorities and weights explicit? |

Keep each test response synthetic and safe to publish. Record the expected result and the reason, not only the output string.

## 4. Review false positives and false negatives

A **false positive** occurs when a check passes a response that does not meet the stated criterion. A **false negative** occurs when a check fails a response that does meet it.

For every declarative regex matcher:

- Test the intended positive and negative examples.
- Test punctuation, whitespace, casing, and harmless formatting variations where relevant.
- Check whether a substring match is sufficient or whether token/line boundaries are required.
- Check whether the pattern accidentally matches quoted, negated, or hypothetical text.
- Confirm the pattern uses supported RE2 syntax.
- Prefer the narrowest pattern that captures the stated criterion without encoding one exact phrasing unnecessarily.

For every programmatic evaluator:

- Test normal, boundary, malformed, and unexpected input.
- Ensure the evaluator does not silently treat missing information as success.
- Keep the evaluator deterministic and side-effect free.
- Return a useful reason where possible.

A regex match is evidence that text matched a pattern. It is not, by itself, proof that the response is semantically correct.

## 5. Review weights and aggregate status

Weights express relative importance. They must not be selected merely to obtain a desired overall score.

- Explain why each check has its weight.
- Make critical requirements explicit with `critical: true`. A failed critical check forces `FAIL`, regardless of the weighted score.
- Keep a check atomic: one independently observable criterion with one defensible pass/fail decision. Do not split one inseparable exact-output contract into artificial checks just to create a more granular score.
- Use multiple checks when the requirements are genuinely distinct and can be judged independently. Give each check a documented weight rationale.
- Treat dimensions (for example, correctness, instruction compliance, and evidence quality) as an optional authoring taxonomy, not as separate scores or a new engine abstraction. The current result contract does not define dimension-level aggregation.
- If a benchmark measures several dimensions, avoid counting the same underlying evidence multiple times. Mark non-negotiable criteria critical rather than relying on their weight alone.
- Test score boundaries and rounding behavior.
- Confirm that the benchmark's interpretation explains what the score does and does not mean.

Current status thresholds are documented in [RESULTS.md](./RESULTS.md): `PASS` at 80 or above, `PARTIAL` from 60 to below 80, and `FAIL` below 60.

## 6. Check bias and unintended shortcuts

Ask whether the benchmark disproportionately rewards:

- A particular dialect, language variety, or cultural assumption.
- A specific answer format not required by the task.
- Verbosity, confidence, or rhetorical style instead of the target behavior.
- Memorization of a phrase that can be emitted without satisfying the task.
- A particular provider's formatting conventions.

Where practical, include equivalent paraphrases and alternate valid response forms. Document unavoidable language or context limitations.

## 7. Require independent review

A benchmark should not be approved solely by its author.

The reviewer should receive the prompt, criteria, case matrix, expected outcomes, weights, and limitations. They should be able to explain why each case passes or fails without relying on undocumented author intent.

Record unresolved disagreements as limitations or revise the benchmark. Do not hide ambiguity behind a numeric score.

## 8. Operationalize independent review

Use the [Benchmark Reliability and Reviewer Agreement Protocol](./RELIABILITY_REVIEWER_AGREEMENT.md) to prepare blinded packets, preserve independent ratings, classify disagreements, and adjudicate unresolved cases. Do not treat deterministic fixture tests or adjudicated consensus as measured human agreement.

## 9. Benchmark change checklist

- [ ] The target capability is narrow and observable.
- [ ] Prompt facts, constraints, units, and expected output are clear.
- [ ] Out-of-scope claims are documented.
- [ ] Positive and negative cases exist for every check.
- [ ] Boundary and counterexample cases have been reviewed.
- [ ] Paraphrases and harmless formatting changes are considered.
- [ ] False-positive and false-negative risks are documented.
- [ ] Weights have a written rationale.
- [ ] Aggregate status behavior is understood.
- [ ] Language, culture, style, and shortcut bias have been considered.
- [ ] A reviewer other than the author has examined the benchmark.
- [ ] All fixtures are synthetic and suitable for public distribution.

## 10. What approval does not mean

Passing this review means the benchmark definition is clearer and its checks have been examined against documented cases. It does not establish scientific validity, broad construct validity, provider neutrality in every context, or predictive performance on real-world tasks. Those claims require evidence beyond a passing local test suite.
