# Reproducibility and Run Records

This guide describes the metadata to preserve when recording an evaluation. It is a documentation contract, not a promise that the current CLI automatically emits or stores this record.

## 1. Two different goals

**Repeatability** means rerunning the same deterministic evaluator against the same benchmark definition and response produces the same check outcomes and score.

**Reproducibility of a live model run** is harder. Provider outputs may change with model revisions, serving infrastructure, sampling, hidden system configuration, or provider-side updates. A record can make a run auditable without guaranteeing that the provider will generate the same response again.

Do not describe a live provider run as exactly reproducible unless the provider and run conditions support that claim.

## 2. Recommended run record

A run record should preserve enough metadata to identify the evaluated inputs and execution environment without requiring secrets or unnecessary personal data.

| Field | Required | Meaning |
|---|---|---|
| `recordVersion` | Yes | Version of this run-record format |
| `runId` | Yes | Unique identifier for this evaluation record |
| `createdAt` | Yes | UTC timestamp in ISO 8601 |
| `benchmark.id` | Yes | Benchmark identifier |
| `benchmark.version` | Recommended | Explicit benchmark version, if maintained |
| `benchmark.contentHash` | Recommended | SHA-256 of the exact benchmark definition bytes or a documented canonical representation |
| `evaluator.name` | Yes | Evaluator implementation name |
| `evaluator.version` | Yes | Evaluator/package version or source revision |
| `runtime.node` | Recommended | Node.js version |
| `runtime.platform` | Recommended | Runtime platform/architecture where relevant |
| `execution.mode` | Yes | For example `offline-fixture` or `provider-live` |
| `provider.name` | For live runs | Provider adapter identifier |
| `provider.model` | For live runs | Exact model identifier returned/configured |
| `provider.parameters` | When known | Non-secret generation parameters, such as temperature and output limit |
| `provider.seed` | When supported | Seed supplied to the provider; record unsupported/unknown rather than inventing one |
| `input.promptHash` | Recommended | SHA-256 of the exact prompt bytes sent for this run |
| `input.responseHash` | Recommended | SHA-256 of the exact response bytes evaluated |
| `result.score` | Yes | Numeric score returned by the evaluator |
| `result.status` | Yes | `PASS`, `PARTIAL`, `FAIL`, or `ERROR` |
| `result.checks` | Yes | Aggregate counts, including unmeasurable and critical failures |
| `result.measurementStatus` | Yes | `COMPLETE` or `ERROR`
| `result.details` | Yes | Per-check identifiers, weights, critical flags, outcomes, measurement-error flags, and reasons |
| `result.evaluatedAt` | Yes | Timestamp returned by the evaluation engine |

A suggested JSON shape:

```json
{
  "recordVersion": "1",
  "runId": "run-example-001",
  "createdAt": "2026-12-14T08:00:00.000Z",
  "benchmark": {
    "id": "GEN-ARITH-001",
    "version": "1.0.0",
    "contentHash": "sha256:..."
  },
  "evaluator": {
    "name": "dpf-ai-benchmark",
    "version": "0.2.0"
  },
  "runtime": {
    "node": "24.x",
    "platform": "linux-x64"
  },
  "execution": {
    "mode": "provider-live"
  },
  "provider": {
    "name": "openai-compatible",
    "model": "provider-returned-model-id",
    "parameters": {
      "temperature": 0,
      "maxOutputTokens": 512
    },
    "seed": null
  },
  "input": {
    "promptHash": "sha256:...",
    "responseHash": "sha256:..."
  },
  "result": {
    "score": 100,
    "status": "PASS",
    "measurementStatus": "COMPLETE",
    "checks": {
      "total": 1,
      "passed": 1,
      "failed": 0,
      "unmeasurable": 0,
      "criticalFailures": 0
    },
    "details": [
      {
        "id": "REQUIRED_RESULT",
        "weight": 1,
        "critical": false,
        "passed": true,
        "measurementError": false,
        "reason": "..."
      }
    ],
    "evaluatedAt": "2026-12-14T08:00:01.000Z"
  }
}
```

All identifiers and values above are illustrative. The example mirrors the current evaluation result's aggregate `checks` object and per-check `details` array.

## 3. Hashing and versioning

- Hash the exact bytes that were evaluated, or define and version a canonicalization algorithm before hashing structured JSON.
- Record the hash algorithm and encoding convention. The examples use SHA-256 and a `sha256:` prefix.
- Do not hash a re-serialized object and call it the original input hash unless canonicalization is explicitly defined.
- Preserve the benchmark definition or a retrievable immutable revision alongside its hash. A hash identifies content; it does not preserve content.
- Version benchmark definitions independently from the evaluator and run-record format.

## 4. Sensitive data and credentials

Never include API keys, authorization headers, access tokens, cookies, or provider secrets in a run record.

Prompts and responses may contain personal, confidential, or commercially sensitive information. A hash is not anonymization and may be vulnerable to guessing when the input is predictable.

Prefer storing hashes and non-sensitive metadata in broadly accessible records. Store raw prompts/responses only when there is a clear need, an appropriate legal basis, access controls, retention limits, and user consent where required. Do not upload private content to this public repository.

## 5. Offline fixture versus live provider records

For `offline-fixture` runs, record the exact benchmark fixture and evaluator version. The included JSON `sampleResponse` fixtures exercise local evaluation; they are not model-generated results.

For `provider-live` runs, also record the provider, exact model identifier, non-secret generation parameters, and any provider-returned request or response identifier that is safe to retain. Record unknown or unavailable metadata explicitly. Do not infer hidden provider settings.

## 6. Comparison rules

Before comparing two runs, confirm:

1. The benchmark content and version are identical.
2. The evaluator version and scoring semantics are compatible.
3. The provider/model identifiers and generation settings are recorded where applicable.
4. The prompt and response hashes refer to the exact evaluated bytes.
5. The execution mode is the same.
6. Any missing metadata or provider-side changes are disclosed.

If benchmark criteria, weights, evaluator behavior, or run mode differ, treat the scores as different experiments rather than a direct like-for-like comparison.

## 7. Current implementation boundary

The current evaluation result includes benchmark ID, title, score, maximum score, status, aggregate check counts, per-check details, and an evaluation timestamp. The current documentation does not claim that the engine emits the full archival record described here.

A future run-record feature should be proposed and tested as a separate API/CLI change. It should not silently change the existing evaluation result contract or store raw provider data by default.
