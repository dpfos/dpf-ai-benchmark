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
- Declarative regular-expression matchers are limited in length and supported flags.
- Keep regular expressions simple. Avoid nested ambiguous quantifiers and other
  patterns that may cause excessive backtracking.
- Review benchmark files before accepting contributions. Do not load benchmark
  definitions from untrusted sources into automated evaluation services.
