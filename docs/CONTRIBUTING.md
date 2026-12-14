# Contributing

Thank you for your interest in contributing to DPF AI Benchmark.

## Before contributing

1. Open an issue describing the proposed change when practical.
2. Keep benchmark cases domain-neutral unless the repository explicitly approves a separate domain pack.
3. Make benchmark criteria deterministic, documented, and independently understandable.
4. Use synthetic test inputs only.
5. Avoid personal, confidential, proprietary, copyrighted, or domain-restricted material.

## Development requirements

- Node.js 22, 24, or 26 (supported LTS release lines)
- npm

Install dependencies with `npm ci` before running tests or benchmarks.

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

## Benchmark definition format

Add a JSON file under `benchmarks/`. The CLI discovers JSON benchmark files
recursively, so adding a benchmark does not require editing `src/cli.js`.

Each offline benchmark must include:

- A unique benchmark `id`.
- A clear `title`, `domain`, and `prompt`.
- A `sampleResponse` used only as a deterministic local fixture.
- A non-empty `checks` array with unique IDs and positive finite weights.
- Exactly one check strategy: a JavaScript evaluator for programmatic tests,
  or a declarative matcher for JSON definitions.

JSON definitions should use the declarative regex matcher:

```json
{
  "id": "EXAMPLE-001",
  "title": "Example",
  "domain": "general",
  "prompt": "Return the word PASS.",
  "sampleResponse": "PASS",
  "checks": [
    {
      "id": "CONTAINS_PASS",
      "title": "Contains PASS",
      "weight": 1,
      "matcher": {
        "type": "regex",
        "pattern": "PASS",
        "flags": "i"
      }
    }
  ]
}
```

The matcher is data, not executable JavaScript. Do not use `eval`,
dynamic imports, or code generation to interpret benchmark files.

Declarative regex matchers use `@adguard/re2-wasm` (RE2), not JavaScript
`RegExp`. RE2 provides linear-time matching. Patterns must be compatible
with RE2: backreferences and lookaround assertions are not supported.
Unicode mode is always enabled. The dot operator matches newline characters
regardless of the `s` flag. Review patterns for these semantic differences
and keep benchmark expressions understandable.
