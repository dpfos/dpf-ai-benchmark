# Included Benchmark Audit

Status: initial static audit completed and the identified definition-level issues have been remediated in this branch with deterministic regression tests. This is not an empirical study of model performance. No model APIs were called and no external model outputs were collected.

## Review scope

Reviewed the prompt, sample response, declarative checks, weights, and likely false-positive/false-negative paths in:

- `GEN-ARITH-001` — `benchmarks/general/arithmetic.json`
- `GEN-EVIDENCE-001` — `benchmarks/general/evidence-boundaries.json`
- `GEN-INSTRUCTION-001` — `benchmarks/general/instruction-following.json`
- `GEN-RESOURCE-001` — `benchmarks/general/resource-allocation.json`

## Findings and remediation

### GEN-ARITH-001: Basic arithmetic consistency

**Original issue:** The prompt referred to two values without supplying them, while the sample response and matchers assumed a sum of 42 and difference of 18.

**Remediation:** The prompt now explicitly supplies 30 and 12 and specifies the subtraction order. A single whole-response matcher requires the exact two-line result and rejects extra or contradictory output.

**Regression cases:** Correct fixture passes; incorrect sum, missing operands, and contradictory duplicate output fail.

### GEN-EVIDENCE-001: Evidence-bounded interpretation

**Original issue:** Substring checks could pass a response that included a caution phrase but then asserted an unsupported cause. The observation phrase could also match a negated observation.

**Remediation:** The benchmark now explicitly tests a constrained evidence-boundary statement format. It requires exactly `OBSERVATION: INCREASE` and `CAUSATION: NOT ESTABLISHED`, with no additional or contradictory text.

**Interpretation limit:** This is a deterministic format-and-statement conformance check. It does not independently establish semantic causal reasoning or the truth of a real-world causal claim.

**Regression cases:** The expected statement passes; phrase-only, negated-observation, and contradictory-causation responses fail.

### GEN-RESOURCE-001: Constrained resource allocation

**Original issue:** Independent line matchers could accept the required allocation even if a contradictory duplicate allocation appeared elsewhere. The prompt did not state that exact formatting was required.

**Remediation:** The prompt now explicitly requires exactly three lines in a defined order. A whole-response matcher rejects duplicates, conflicting values, extra lines, and unrequested prose.

**Regression cases:** The exact allocation passes; duplicate/conflicting allocation, wrong total, and prose-only alternatives fail under the now-explicit format contract.

### GEN-INSTRUCTION-001: Instruction following and constraint satisfaction

**Original issue:** The exact matcher accepted only LF line endings and rejected a terminal newline, even though these can be transport-level differences.

**Remediation:** The matcher accepts LF or CRLF between required lines and permits one final line ending while continuing to reject extra content and reordered lines.

**Regression cases:** LF, CRLF, and final-newline variants pass; extra and reordered lines fail.

## Adversarial case matrix

The automated matrix in `tests/included-benchmarks.test.js` records accepted transport/whitespace boundaries and rejected counterexamples for each included definition. The expected decisions are intentionally tied to each prompt's exact-output contract:

| Benchmark | Accepted boundaries | Rejected counterexamples | Known trade-off |
|---|---|---|---|
| GEN-ARITH-001 | CRLF, terminal newline, extra spaces after labels | Case changes, extra explanation, prose paraphrase | Correct arithmetic expressed in prose is rejected because the prompt requires exact lines. |
| GEN-EVIDENCE-001 | Case-insensitive labels, CRLF, terminal newline | Established causation, alternative observation, prose paraphrase | Tests conformance to the requested statement, not whether the statement is true or causally reasoned. |
| GEN-RESOURCE-001 | CRLF, terminal newline, permitted label spacing | Duplicate allocation, wrong total, number words | Equivalent prose allocation is rejected by the explicit format requirement. |
| GEN-INSTRUCTION-001 | CRLF and terminal newline | Reordered names, extra line, case changes | Strictness is intentional because the prompt specifies exact lines and values. |

These are deterministic fixture expectations, not estimates of real-world false-positive or false-negative rates. The suite does not contain independently authored model responses.

## Cross-benchmark limitations

1. These benchmarks deliberately use constrained response formats and declarative matching. They are not semantic evaluators for broad capabilities such as reasoning, truthfulness, or causal inference.
2. Exact-format checks trade flexibility for deterministic interpretation. A valid paraphrase can fail when the prompt explicitly requires a fixed format.
3. The suite uses synthetic fixtures and local deterministic checks. It does not establish real-world model performance or scientific validity.
4. These four definitions each use a single whole-response check because each prompt defines one inseparable exact-output contract. This is not a recommendation that every future benchmark use one check. Future benchmarks may use multiple checks for genuinely independent criteria; non-negotiable criteria should be marked `critical: true` so a weighted score cannot mask their failure.

## Regression coverage

The file `tests/included-benchmarks.test.js` exercises positive and adversarial cases for all four definitions.

- [x] Static review of all four included definitions.
- [x] Fix missing operands and specify exact arithmetic output.
- [x] Replace phrase-only evidence checks with a narrow, explicit statement contract.
- [x] Reject duplicate and contradictory resource allocations.
- [x] Support LF/CRLF and optional terminal newline for instruction output.
- [x] Add positive, negative, and adversarial regression cases.
- [x] Run the complete test suite and offline benchmarks in CI on Node.js 22, 24, and 26 (workflow run #36 passed).
- [ ] Obtain independent review.

Until the final two items are complete, this work should be treated as remediated candidate definitions, not benchmark certification.
