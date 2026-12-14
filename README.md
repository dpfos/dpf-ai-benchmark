# DPF AI Benchmark

A provider-neutral, dependency-free starter framework for evaluating AI model responses against explicit, reproducible criteria.

## Project status

This is an independent, clean-room project. It does not include DPF OS source modules, football-domain benchmark prompts, DPF Library material, production data, credentials, or the original repository's Git history. It is designed to remain separate from the private DPF OS core.

Released under the MIT License. See [LICENSE](./LICENSE) for terms.

## Requirements

- Node.js 20 or newer
- npm

## Quick start

```bash
npm test
npm run benchmark
```

The included benchmark examples are deterministic and run without network access or API keys.

## Structure

```text
src/
  benchmark-schema.js
  evaluation-engine.js
  scoring.js
  cli.js
  providers/
    provider-contract.js
    openai-compatible.js
    gemini.js
benchmarks/
  general/
    arithmetic.json
    evidence-boundaries.json
    resource-allocation.json
tests/
  evaluation-engine.test.js
  scoring.test.js
docs/
  SECURITY.md
  CONTRIBUTING.md
.env.example
```

## Adding a benchmark

A benchmark definition contains an identifier, title, domain, prompt, and weighted checks. Each check has a stable ID and a deterministic evaluator function. Keep test inputs synthetic and avoid personal, confidential, proprietary, or domain-restricted material.

## Providers

Provider adapters are optional and are not used by the default offline test suite. They require explicit API credentials in the local environment. Never paste credentials into source files or commit `.env`.

## Scope and release notes

- The default benchmark suite is fully offline and deterministic.
- Provider adapters are opt-in and may transmit prompts to the selected provider when explicitly configured.
- No API keys, `.env` files, production data, or private DPF OS materials belong in this repository.
- The npm package is marked `private` to prevent accidental registry publication; this does not prevent publishing the source repository on GitHub.
- Public release applies only to this clean-room project snapshot, not to the private DPF OS repository or its history.
