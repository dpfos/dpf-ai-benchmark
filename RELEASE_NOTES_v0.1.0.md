# DPF AI Benchmark v0.1.0

Initial public release of a provider-neutral,
dependency-free framework for evaluating AI model
responses against explicit, reproducible criteria.

## Features
- Deterministic offline benchmark execution.
- Weighted evaluation and scoring.
- Three general-purpose benchmark examples.
- Optional OpenAI-compatible and Google Gemini adapters.
- Shared provider request handling.
- Timeout and external abort support.
- Private API key fields.
- Sanitized provider HTTP error messages.

## Quality
- 25 automated tests passing.
- Three benchmark cases passing.
- GitHub Actions CI on Node.js 22, 24, and 26.
- Mocked provider tests, without real API credentials.

## Documentation
- MIT License.
- Contributor guidelines.
- Security policy.
- Clean-room separation from private DPF OS materials.

## Scope
This is an initial foundation. Benchmark scores reflect
the included criteria and are not universal model rankings.
