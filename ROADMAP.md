# Project Roadmap

This roadmap describes intended work, not promised release dates. Priorities may change as maintainers and users provide feedback.

## Current foundation

- [x] Provider-neutral evaluation engine.
- [x] Weighted, deterministic scoring.
- [x] Offline JSON benchmark definitions with sample responses.
- [x] Optional OpenAI-compatible and Google Gemini provider adapters.
- [x] Automated tests and GitHub Actions across supported Node.js release lines.
- [x] RE2-backed declarative matching with input and pattern limits.
- [x] Security, contribution, and third-party license documentation.

## Next priorities

### 1. Usability and documentation
- [x] Add end-to-end examples for defining and running a benchmark.
- [x] Document result fields, scoring behavior, and interpretation limits.
- [ ] Improve error messages for invalid benchmark definitions.

### 2. Evaluation quality
- [x] Add an instruction-following benchmark with explicit output and constraint checks.
- [ ] Add more domain-neutral benchmark examples with explicit expected behavior.
- [ ] Add boundary and adversarial test cases for scoring and matcher behavior.
- [x] Document how to review benchmark criteria for ambiguity, false positives, false negatives, and unintended bias.
- [x] Document recommended run metadata and the limits of live-provider reproducibility.
- [x] Complete an initial static audit of all four included benchmark definitions.
- [x] Add a deterministic multi-check scoring experiment for weighted and critical outcomes.
- [x] Add a cross-dimension experiment to test criterion separation without introducing dimension-level scoring.
- [x] Add a cross-task generalization experiment across aggregation, operational summary, and resource allocation fixtures.
- [x] Add a controlled paraphrase and matcher-boundary robustness experiment without weakening exact-output benchmark contracts.
- [x] Correct the identified prompt and matcher weaknesses in all four included definitions.
- [x] Add deterministic positive, negative, and adversarial regression cases for the four included definitions.
- [x] Define a blinded human-review and adjudication protocol with synthetic rehearsal cases; collecting real reviewer observations remains future work.
- [ ] Add broader paraphrase and boundary fixtures where the explicit-format contracts permit them.
- [ ] Collect independent human ratings and report reviewer agreement for selected benchmark versions.

### 3. Provider workflows
- [x] Add examples for explicitly invoking provider adapters.
- [ ] Improve configuration guidance without storing credentials in benchmark files.
- [x] Define a recommended run-record format while keeping provider calls opt-in. Automated run-record generation remains future work.

### 4. Community and maintenance
- [ ] Gather feedback from early users and contributors.
- [ ] Triage issues and publish focused releases when changes are validated.
- [ ] Review dependency updates and security reports regularly.

## Non-goals

- Producing a universal ranking of AI models from the included examples.
- Claiming that a small benchmark suite measures general intelligence or overall model quality.
- Sending prompts to external providers during the default offline benchmark run.
- Including private, personal, proprietary, or domain-restricted datasets.

## How to influence the roadmap

Open a GitHub issue with the problem, a concrete use case, and (when possible) a reproducible example. Roadmap items are not commitments until accepted by the maintainers.
