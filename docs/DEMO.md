# Evaluation Walkthrough

This walkthrough uses the repository's included offline fixtures. It does not call an AI provider.

## 1. Install and validate

```bash
npm ci
npm run check
```

## 2. Run the included benchmarks

```bash
npm run benchmark
```

The CLI discovers JSON files under `benchmarks/`, evaluates each definition against its `sampleResponse`, and prints a score and status.

The current examples are:

| Benchmark | What it exercises |
|---|---|
| `GEN-ARITH-001` | Checks explicit arithmetic outputs. |
| `GEN-EVIDENCE-001` | Checks whether an interpretation distinguishes observation from unsupported causation. |
| `GEN-RESOURCE-001` | Checks a small constrained allocation and its total. |
| `GEN-INSTRUCTION-001` | Checks exact output constraints, record count, ordering, and absence of extra lines. |

The sample fixtures currently pass their configured checks. These results validate the benchmark definitions and local evaluation path; they are not measurements of a live model and are not a model leaderboard.

## 3. Understand a benchmark definition

A JSON definition includes an identifier, title, domain, prompt, deterministic `sampleResponse`, and weighted checks. Declarative matchers use RE2-compatible regular expressions. See the examples in `benchmarks/general/` and the format guidance in [CONTRIBUTING.md](./CONTRIBUTING.md).

## 4. Interpret results carefully

Scores summarize only the checks defined by that benchmark. They do not establish broad model quality, factual reliability across domains, or performance on prompts that were not tested.

## 5. Optional provider integrations

The repository also includes OpenAI-compatible and Gemini adapters. They are separate from the default offline CLI. Invoking an adapter sends its prompt to the selected external provider and requires explicit credentials and configuration. Never use sensitive or confidential prompts in experiments unless you have appropriate authorization.
