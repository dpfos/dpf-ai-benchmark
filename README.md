# DPF AI Benchmark

A provider-neutral framework for evaluating AI model responses against explicit, reproducible criteria, with deterministic scoring and RE2-backed declarative matchers.

## Project status

DPF AI Benchmark is an independent, clean-room open-source project.

It does not contain DPF OS source modules, football-domain benchmark prompts, DPF Library material, production data, credentials, or the Git history of any private repository.

The project is designed to remain separate from the private DPF OS core.

Released under the MIT License. See [LICENSE](./LICENSE).

## Goals

- Evaluate AI responses against explicit criteria.
- Keep benchmark definitions understandable and reproducible.
- Support deterministic, offline benchmark execution.
- Provide optional provider adapters without coupling the evaluation engine to a specific AI provider.
- Encourage synthetic, domain-neutral benchmark datasets.

## Requirements

- Node.js 22.23.5+, 24.22.1+, or 26.12.1+
- npm

## Quick start

Clone the repository and install its pinned dependencies:

```bash
git clone https://github.com/dpfos/dpf-ai-benchmark.git
cd dpf-ai-benchmark
npm ci
npm test
npm run benchmark
```

The default benchmark suite is deterministic and offline. It does not call model APIs or require API keys. Install dependencies once with `npm ci` before running it.

## Available commands

| Command | Purpose |
|---|---|
| `npm test` | Run the test suite |
| `npm run benchmark` | Execute the included benchmarks |
| `npm run check` | Run the configured syntax check and tests |

## Included benchmarks

The current general benchmark examples cover:

- `GEN-ARITH-001`: arithmetic evaluation.
- `GEN-RESOURCE-001`: resource allocation.
- `GEN-EVIDENCE-001`: evidence-boundary statement conformance.
- `GEN-INSTRUCTION-001`: instruction following and constraint satisfaction.

These examples use deterministic, constrained output checks. Their scores should not be interpreted as universal rankings of AI models or semantic evaluations of broad capabilities. See the [included benchmark audit](./docs/INCLUDED_BENCHMARK_AUDIT.md) for scope and limitations.

## Project structure

```text
examples/
  openai-evaluate.js
  gemini-evaluate.js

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
    instruction-following.json
    resource-allocation.json

tests/
  evaluation-engine.test.js
  included-benchmarks.test.js
  scoring.test.js
  provider-adapters.test.js
  provider-contract.test.js
  scoring-methodology.test.js
  dimension-evaluation.test.js
  cross-task-generalization.test.js
  robustness-paraphrase.test.js
  reviewer-agreement-protocol.test.js

docs/
  SECURITY.md
  CONTRIBUTING.md
  DEMO.md
  RESULTS.md
  PROVIDER_WORKFLOWS.md
  BENCHMARK_REVIEW.md
  INCLUDED_BENCHMARK_AUDIT.md
  REPRODUCIBILITY.md
  SCORING_METHODOLOGY_EXPERIMENT.md
  CROSS_DIMENSION_EVALUATION_EXPERIMENT.md
  CROSS_TASK_GENERALIZATION_EXPERIMENT.md
  ROBUSTNESS_PARAPHRASE_EXPERIMENT.md
  RELIABILITY_REVIEWER_AGREEMENT.md
```

## Optional provider adapters

The project includes optional adapters for:

- OpenAI-compatible chat completion APIs.
- Google Gemini generateContent API.

Provider adapters are separate from the default offline benchmark execution. They make outbound requests only when explicitly instantiated and invoked.

### OpenAI-compatible example

```js
import { OpenAICompatibleProvider } from "./src/providers/openai-compatible.js";

const provider = new OpenAICompatibleProvider({
  apiKey: process.env.OPENAI_API_KEY,
  model: process.env.OPENAI_MODEL,
});

const result = await provider.generate("Explain reproducible AI evaluation.");
console.log(result.text);
```

### Gemini example

```js
import { GeminiProvider } from "./src/providers/gemini.js";

const provider = new GeminiProvider({
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL,
});

const result = await provider.generate("Explain reproducible AI evaluation.");
console.log(result.text);
```

Set the environment variables in your local shell before running your own integration script. The adapters accept credentials through their constructors; they do not automatically load environment variables.

Never hardcode API keys or commit credentials.

Provider requests transmit prompts to the selected external service. Review that provider's data handling terms before sending sensitive information.

## Adding a benchmark

A benchmark definition contains an identifier, title, domain, prompt, and weighted checks.

Keep benchmark inputs synthetic and criteria deterministic, documented, and independently understandable.

Before proposing a benchmark, use the [benchmark review guide](./docs/BENCHMARK_REVIEW.md) and inspect the [included-benchmark audit](./docs/INCLUDED_BENCHMARK_AUDIT.md).

Avoid personal, confidential, proprietary, or domain-restricted material.

## Recording evaluations

See [Reproducibility and Run Records](./docs/REPRODUCIBILITY.md) for recommended metadata to preserve when comparing runs. This is documentation guidance; the current engine does not yet emit the full archival record automatically.

## Roadmap and walkthrough

- [Project roadmap](./ROADMAP.md)
- [Evaluation walkthrough](./docs/DEMO.md)
- [Evaluation result format and scoring](./docs/RESULTS.md)
- [End-to-end provider workflows](./docs/PROVIDER_WORKFLOWS.md)
- [Benchmark review guide](./docs/BENCHMARK_REVIEW.md)
- [Included benchmark audit](./docs/INCLUDED_BENCHMARK_AUDIT.md)
- [Reproducibility and run records](./docs/REPRODUCIBILITY.md)
- [Weighted scoring methodology experiment](./docs/SCORING_METHODOLOGY_EXPERIMENT.md)
- [Cross-dimension evaluation experiment](./docs/CROSS_DIMENSION_EVALUATION_EXPERIMENT.md)
- [Cross-task generalization experiment](./docs/CROSS_TASK_GENERALIZATION_EXPERIMENT.md)
- [Robustness and controlled paraphrase experiment](./docs/ROBUSTNESS_PARAPHRASE_EXPERIMENT.md)
- [Benchmark reliability and reviewer agreement protocol](./docs/RELIABILITY_REVIEWER_AGREEMENT.md)
- [Community guide](./docs/COMMUNITY.md)
- [Project landing page](./docs/index.html)

## Runtime dependency and third-party notices

Declarative regular-expression matching uses [`@adguard/re2-wasm`](https://www.npmjs.com/package/@adguard/re2-wasm) 1.3.0. Its Apache-2.0 license is included in [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md) and [`licenses/`](./licenses/).

## Contributing

Contributions are welcome. Read [CONTRIBUTING.md](./docs/CONTRIBUTING.md) before opening a pull request.

## Security

Please read [SECURITY.md](./docs/SECURITY.md) for credential handling, data safety, and vulnerability reporting.

## Scope and limitations

- The default benchmark suite is offline and deterministic.
- Included benchmark examples are not a universal measure of model quality.
- Provider adapters are optional and require explicit configuration.
- No production data, private DPF OS materials, or credentials belong in this repository.
- The npm package is marked private to prevent accidental registry publication. This does not prevent public GitHub hosting.

## License

MIT License. See [LICENSE](./LICENSE).
