# Security Policy

## Supported scope

Security reports are welcome for the code and documentation maintained in this repository.

The default benchmark suite is designed to run offline. Optional provider adapters make outbound requests only when explicitly invoked.

## Credential handling

- Never commit API keys, passwords, access tokens, private keys, or production configuration.
- Do not hardcode credentials in source files or tests.
- Pass provider credentials explicitly at runtime.
- Keep local environment files out of version control.
- Review logs and error messages before sharing them publicly.

## Data handling

- Use synthetic benchmark data only.
- Do not place personal, customer, employee, club, confidential, or proprietary information in benchmark prompts or result artifacts.
- Provider adapters transmit prompts to the selected external provider when invoked. Do not send sensitive data unless you have appropriate authorization and have reviewed the provider's data handling terms.

## Reporting a vulnerability

Please do not disclose suspected vulnerabilities in a public issue before the maintainer has had an opportunity to review them.

If GitHub Private Vulnerability Reporting is enabled for this repository, use the repository's Security tab to submit a private report.

If private reporting is unavailable, contact the repository owner through the contact options on the GitHub profile associated with this project. Include:

- A concise description of the issue.
- The affected file or component.
- Reproduction steps, if available.
- Potential impact.
- Any suggested mitigation.

Do not include real credentials, personal information, or confidential datasets in a report.

## Response

Reports will be reviewed by the project owner. Please allow reasonable time for investigation and remediation before public disclosure.

## Benchmark definition safety

- JSON benchmark files are treated as data and are never evaluated as JavaScript.
- Declarative regex matchers are compiled and evaluated with
  `@adguard/re2-wasm`, not the native JavaScript `RegExp` engine.
- RE2 provides linear-time matching to mitigate catastrophic backtracking.
- Matcher patterns are limited to 500 characters.
- Matcher input is limited to 1 MiB (1,048,576 UTF-8 bytes), measured after encoding.
- A benchmark definition may contain at most 100 checks to bound per-evaluation work.
- RE2's match-memory limit is configured with an 8 MiB `maxMem` value. This is not a cap on the WebAssembly instance's fixed memory footprint.
- RE2 instances must be released with `delete()` after use.
- Provider request timeouts must be positive safe integers within the Node.js timer range (maximum 2,147,483,647 ms). Caller-provided abort signals are validated before the request starts.\n- Provider prompts are limited to 1 MiB (1,048,576 UTF-8 bytes), checked before outbound requests.\n- Provider response bodies are streamed and capped at 1 MiB (1,048,576 bytes) before JSON parsing; declared lengths and actual streamed bytes are both checked.\n- OpenAI-compatible custom base URLs must use HTTPS and cannot include embedded credentials, query parameters, or fragments. This is not a complete SSRF defense: custom endpoints are trusted configuration only. Server-side deployments accepting user-controlled destinations require controlled egress enforcement, including DNS resolution and redirect protections.
- RE2 does not support backreferences or lookahead/lookbehind assertions.
  Unsupported expressions are rejected; there is no JavaScript RegExp fallback.
- RE2 requires Unicode mode. The implementation adds the `u` flag when omitted.
- RE2 treats `.` as matching newline characters regardless of the `s` flag.
  Review patterns for this semantic difference from JavaScript RegExp.
- Custom JavaScript evaluators execute synchronously in the same Node.js process as the engine. They are disabled by default: callers must explicitly pass `allowTrustedEvaluators: true` to `evaluateBenchmark` to run them. Set that option only for evaluator functions supplied by trusted application code. Exception isolation does not sandbox them, prevent mutation, or stop infinite loops/resource exhaustion. Do not enable this option for user-submitted or community benchmark definitions. The engine does not claim CPU or memory isolation for custom evaluators.
- Review benchmark files before accepting contributions. Do not load benchmark
  definitions from untrusted sources into automated evaluation services.
