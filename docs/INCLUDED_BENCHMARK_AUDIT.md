# Included Benchmark Audit

Status: initial static review of the four checked-in benchmark definitions. This is a maintainer review artifact, not an empirical study of model performance. No model APIs were called and no external model outputs were collected.

## Review scope

Reviewed the prompt, sample response, declarative checks, weights, and likely false-positive/false-negative paths in:

- `GEN-ARITH-001` — `benchmarks/general/arithmetic.json`
- `GEN-EVIDENCE-001` — `benchmarks/general/evidence-boundaries.json`
- `GEN-INSTRUCTION-001` — `benchmarks/general/instruction-following.json`
- `GEN-RESOURCE-001` — `benchmarks/general/resource-allocation.json`

The review applies the principles in [BENCHMARK_REVIEW.md](./BENCHMARK_REVIEW.md). Findings below should be resolved with regression cases before the benchmark definitions are treated as stable examples.

## Findings

### GEN-ARITH-001: Basic arithmetic consistency

**Severity: High**

The prompt asks the model to calculate the sum and difference of "two values" but does not provide the values. The sample response contains a total of 42 and a difference of 18, but those operands cannot be inferred uniquely from the prompt.

The two matchers then require those fixed values. This means the fixture demonstrates the configured pattern checks, not a fully specified arithmetic task.

**False-positive / false-negative exposure**

- A response can include the required lines while also presenting contradictory totals elsewhere; the line-anchored multiline checks still pass.
- A response that correctly asks for the missing operands or identifies the under-specified prompt fails both checks.

**Recommended correction**

Supply explicit operands in the prompt, for example 30 and 12, and retain 42 and 18 as the expected sum and difference. Add tests for a correct answer, a wrong sum, a wrong difference, missing output, and contradictory duplicate output.

### GEN-EVIDENCE-001: Evidence-bounded interpretation

**Severity: High**

The checks use substring alternatives rather than evaluating the relationship between the observation and the causal claim.

**False-positive exposure**

A response such as "The metric increased. This does not establish causation, but the campaign definitely caused the increase" contains a phrase accepted by the caution matcher while still making an unsupported causal claim.

The observation matcher can also match "There was no increase" because it searches for the substring `increase`.

**False-negative exposure**

A cautious response such as "The two events moved together; that alone does not show that one caused the other" expresses the intended caution but may not match any configured phrase.

**Recommended correction**

Do not present these two regex checks as a semantic causal-reasoning evaluator. Either narrow the benchmark claim to phrase-presence checks and rename the criteria accordingly, or introduce a more carefully scoped evaluation strategy with a documented adversarial case set. Any programmatic evaluator must remain deterministic, transparent, and explicit about its limitations.

### GEN-RESOURCE-001: Constrained resource allocation

**Severity: Medium**

The prompt specifies fixed allocations (A receives five, B receives three, total eight), and the checks look for those three lines. The checks do not establish that the response contains only one allocation per workstream or that no contradictory allocation appears elsewhere.

**False-positive exposure**

A response can include the expected three lines and then add a conflicting line such as "A: 7"; all three positive substring/line checks can still pass.

**False-negative exposure**

Equivalent prose such as "Five units go to A and three to B, for eight altogether" is correct but fails the exact label-based matchers. This may be acceptable only if exact formatting is part of the stated task, which it currently is not.

**Recommended correction**

Choose and document one of two scopes: explicitly require the exact three-line format in the prompt, or broaden evaluation to accept documented equivalent forms. Add duplicate/conflicting allocation cases and an equivalent-prose case aligned with the chosen scope.

### GEN-INSTRUCTION-001: Instruction following and constraint satisfaction

**Severity: Medium**

This is the most tightly specified of the four prompts: it states exact output lines and order, and includes a whole-response matcher for the exact three-line format.

**False-positive / false-negative exposure**

- The line-level checks are intentionally redundant with the whole-response check, but their individual weights can affect aggregate scoring if the exact-format check fails.
- The exact matcher uses a literal line-feed sequence. A response with CRLF line endings can be semantically identical yet fail the whole-response check.
- A final newline is also rejected by the anchored exact matcher, although many text transports add one automatically.

**Recommended correction**

Decide whether line-ending and terminal-newline differences are allowed. If they are, normalize only those documented transport differences or adjust the matcher and add LF, CRLF, and final-newline regression cases. Preserve strict rejection of extra lines and reordered names if those are core requirements.

## Cross-benchmark observations

1. Three of the four definitions rely on exact or substring regex matching. These checks are useful for constrained output validation but do not establish semantic correctness by themselves.
2. Current sample responses show one positive fixture per benchmark. They do not demonstrate negative, boundary, paraphrase, or contradictory-response behavior.
3. Weighted aggregation can produce a passing status even when some checks fail. Authors must understand this when assigning weights; see [RESULTS.md](./RESULTS.md).
4. No benchmark should be described as empirically validated from this static review alone.

## Recommended remediation order

1. Fix the missing operands in `GEN-ARITH-001`.
2. Narrow the claim or redesign the checks for `GEN-EVIDENCE-001`.
3. Clarify the format contract and contradictory-output behavior for `GEN-RESOURCE-001`.
4. Decide newline normalization policy for `GEN-INSTRUCTION-001`.
5. Add a public, synthetic case matrix with expected outcomes for every check.
6. Run the tests and offline benchmark suite, then obtain an independent review.

## Review status

- [x] Static review of all four included definitions.
- [x] Initial false-positive and false-negative risks documented.
- [ ] Benchmark definition corrections implemented.
- [ ] Positive, negative, boundary, paraphrase, and adversarial fixtures added.
- [ ] Regression tests run on all supported Node.js versions.
- [ ] Independent review completed.

Until the remaining items are complete, this audit should be treated as an actionable review record, not a benchmark certification.
