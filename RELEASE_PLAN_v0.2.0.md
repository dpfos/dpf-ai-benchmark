# v0.2.0 Release Preparation Plan

Status: planning only. This document does not declare v0.2.0 released or ready for publication.

## Release objective

Make the existing provider-neutral evaluator easier to adopt, easier to extend safely, and easier to interpret without changing its core promise: deterministic offline evaluation by default, with provider calls remaining explicit and opt-in.

## Baseline entering this cycle

The merged `main` branch contains:

- A provider-neutral evaluation engine and weighted scoring.
- Four general-purpose offline JSON benchmark examples.
- Declarative RE2-backed matchers with pattern and response-size limits.
- Optional OpenAI-compatible and Gemini adapters.
- Automated tests and CI on supported Node.js 22, 24, and 26 lines.
- Security, contribution, community, demo, roadmap, and third-party license documentation.
- A public project website.

The baseline CI passed on all three Node.js matrix versions for the merge candidate.

## Proposed v0.2.0 scope

### P0: usability and contract clarity

- [x] Add runnable OpenAI-compatible and Gemini examples that define, invoke, and evaluate a response.
- [x] Document the evaluation result schema, score calculation, pass/fail status, and error behavior.
- [ ] Improve invalid-definition and CLI error messages where tests demonstrate ambiguity.
- [x] Document the distinction between offline fixture evaluation and evaluation of live provider responses.

### P0: correctness and security

- [ ] Add boundary tests for every public schema constraint and matcher limit.
- [x] Add adversarial tests for malformed definitions, large inputs, unsupported RE2 syntax, and scoring edge cases.
- [ ] Review regex semantics and resource limits against the actual RE2-WASM API.
- [x] Ensure all matcher instances are released on both success and failure paths.
- [ ] Review dependency provenance, lockfile reproducibility, and third-party notices.

### P1: provider workflow examples

- [x] Add runnable examples for both provider adapters, backed by mocked adapter and cancellation tests.
- [x] Document required configuration and credential handling without embedding secrets in files.
- [x] Keep all provider network calls out of the default offline benchmark command.

### P1: benchmark quality

- [ ] Add a small number of domain-neutral examples only where criteria are deterministic and independently reviewable.
- [x] Add guidance for reviewing ambiguity, false positives, false negatives, scoring weights, and unintended bias.
- [x] State clearly what benchmark review does and does not establish.
- [x] Document run-record metadata, hashing guidance, sensitive-data boundaries, and live-provider reproducibility limitations.
- [x] Complete an initial static review of all four included benchmark definitions and document concrete risks.
- [x] Correct the identified prompt and matcher weaknesses in all four included definitions.
- [x] Add deterministic positive, negative, and adversarial regression cases.
- [x] Run the integrated regression suite, package checks, and offline benchmarks on Node.js 22, 24, and 26 in CI (workflow run #88 passed).
- [x] Add broader paraphrase and boundary fixtures where the explicit-format contracts permit them.

### P1: contributor experience

- [ ] Triage existing community feedback and convert accepted themes into scoped issues.
- [ ] Validate issue templates and contribution instructions from a contributor's perspective.
- [ ] Keep project claims aligned with actual usage; do not imply adoption, external validation, or model rankings without evidence.

## Release gates

A v0.2.0 release candidate is not ready until all of the following are true:

1. The scope above is either completed or explicitly deferred in the release notes.
2. A clean install using `npm ci` succeeds.
3. `npm test`, `npm run check`, and `npm run benchmark` pass.
4. CI passes on every supported Node.js matrix version.
5. The four included benchmark fixtures pass, and any added fixture has documented intent and limitations.
6. Documentation, website links, package metadata, and third-party notices agree with the shipped code.
7. The final diff is reviewed for secrets, private DPF OS material, proprietary datasets, and unrelated changes.
8. Release notes describe only changes actually included and validated.

## Versioning and publication decisions

- Current package version at the start of this plan: `0.1.0`.
- Proposed next version: `0.2.0`, subject to completion of the release gates.
- The repository's `package.json` currently has `private: true`. Do not remove this setting or publish to npm without a separate explicit decision about package distribution, package name ownership, and publication credentials.
- Do not create a Git tag or GitHub Release until the release gates pass and the release contents are approved.
- Do not merge this preparation branch into `main` without review and explicit approval.

## Suggested execution order

1. Define and test the public result contract.
2. Add end-to-end usage and provider examples.
3. Expand boundary and adversarial coverage.
4. Review benchmark quality and documentation.
5. Run the full CI matrix and inspect the final diff.
6. Draft final release notes, then request release approval.

## Non-goals for this release

- A universal model leaderboard or broad claims about model intelligence.
- Automatic provider calls during the default offline run.
- A hosted evaluation service or collection of user prompts.
- Inclusion of private DPF OS source, internal football-domain material, production data, or proprietary datasets.
