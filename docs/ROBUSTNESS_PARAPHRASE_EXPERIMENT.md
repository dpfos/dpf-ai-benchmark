# Robustness and Controlled Paraphrase Experiment

Status: deterministic matcher experiment; not a model study or a semantic language-understanding evaluation.

## Objective

Test whether a benchmark can accept a small, prompt-declared set of equivalent phrasings and harmless transport variations while rejecting near misses, unsupported claims, and structural violations.

This experiment complements the included exact-format benchmarks. It does not relax their contracts: when a prompt explicitly requires exact lines and values, paraphrases remain out of scope and are correctly rejected.

## Fixture

The synthetic source says only that `JOB-17` is delayed and that no estimated completion date is available.

The prompt explicitly permits:
- Status: `delayed` or `postponed`.
- Source reference: `JOB-17` or `record 17`.
- Missing-ETA statement: `ETA not provided`, `ETA unavailable`, or `no estimated completion date available`.
- Case-insensitive labels and values for the three content fields.
- LF or CRLF line endings and one optional final newline through the structure matcher.

No other paraphrase is implicitly accepted. The allowed variants are enumerated in the prompt and encoded in bounded RE2 patterns.

## Checks

| Check | Weight | Critical | Intended boundary |
|---|---:|---|---|
| Status claim | 3 | No | Only delayed/postponed |
| Source traceability | 3 | No | Only JOB-17/record 17 |
| ETA uncertainty | 3 | Yes | Only the three declared no-ETA variants |
| Output structure | 1 | No | Exactly three labeled lines in order |

Weights are controlled experimental settings, not calibrated importance estimates.

## Deterministic test matrix

- Accepted combinations of all declared wording variants.
- Case and line-ending variations explicitly permitted by the prompt.
- Unsupported and negated status wording.
- Incorrect or missing source identifiers.
- Invented dates, confirmed ETAs, and unsupported causal claims.
- Extra lines and reordered fields.
- A near miss that fails only source traceability while preserving other check outcomes.

The tests assert both individual check outcomes and aggregate scoring, including the critical constraint override.

## Interpretation and limits

This experiment tests the boundary behavior of a finite, explicitly enumerated paraphrase set. It does not establish general paraphrase understanding, semantic equivalence detection, or robustness to arbitrary natural language.

A response could still make a misleading claim inside a phrase that happens to match an allowed pattern. Regex matching demonstrates textual conformance, not independent verification of truth. More open-ended semantic evaluation would require a separately designed and validated evaluator, with its own error analysis and trust boundary.

The included general benchmarks remain intentionally strict where their prompts demand exact output. Their rejection of prose paraphrases is a documented contract choice, not a defect this experiment attempts to erase.

No engine changes, public result-contract changes, dimension aggregation, provider calls, or external model outputs are part of this experiment.
