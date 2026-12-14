# Contributing

Thank you for your interest in contributing to DPF AI Benchmark.

## Before contributing

1. Open an issue describing the proposed change when practical.
2. Keep benchmark cases domain-neutral unless the repository explicitly approves a separate domain pack.
3. Make benchmark criteria deterministic, documented, and independently understandable.
4. Use synthetic test inputs only.
5. Avoid personal, confidential, proprietary, copyrighted, or domain-restricted material.

## Development requirements

- Node.js 20 or newer
- npm

The project has no required runtime dependency installation step.

## Local validation

Run the following commands before submitting a change:

```bash
npm test
npm run benchmark
npm run check
git diff --check
```

All tests should pass. Benchmark output should be reviewed for unexpected changes.

## Pull requests

A useful pull request should:

- Explain the problem and proposed solution.
- Describe any benchmark scoring or schema changes.
- Include positive, negative, and boundary tests where applicable.
- Update documentation when behavior or usage changes.
- Avoid unrelated formatting or generated-file changes.

## Provider integrations

Provider adapters must remain optional.

Tests for provider adapters should use mocked network responses and must not require real API credentials or make external network requests.

Never include real credentials in tests, examples, logs, or commits.

## Scope protection

Do not submit private DPF OS source code, internal football-domain material, production data, private datasets, or content copied from restricted sources.

Contributions must preserve the independent clean-room scope of this repository.
