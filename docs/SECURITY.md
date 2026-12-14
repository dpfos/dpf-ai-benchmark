# Security policy

- Never commit API keys, passwords, access tokens, private keys, or production configuration.
- Store credentials in environment variables or a secret manager.
- Use synthetic benchmark data only.
- Do not place personal, customer, club, employee, or confidential information in benchmark prompts or result artifacts.
- Provider adapters make outbound requests only when explicitly invoked.
- The default CLI and test suite are offline and do not make network requests.
- Report suspected vulnerabilities privately to the project maintainers once a public contact is established.
