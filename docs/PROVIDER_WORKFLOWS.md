# Provider Workflows

Provider adapters are optional. The default `npm run benchmark` command remains offline and does not invoke these adapters.

The examples below are illustrative. They require a provider account, a valid model identifier, network access, and credentials supplied through the local environment. Never commit credentials.

## OpenAI-compatible adapter

Run the included example script:

```bash
node examples/openai-evaluate.js
```

The script in `examples/openai-evaluate.js` contains the complete implementation. Its core flow is:
```js
import { OpenAICompatibleProvider } from "../src/providers/openai-compatible.js";
import { evaluateBenchmark } from "../src/evaluation-engine.js";

const provider = new OpenAICompatibleProvider({
  apiKey: process.env.OPENAI_API_KEY,
  model: process.env.OPENAI_MODEL,
});

const benchmark = {
  id: "EXAMPLE-RESPONSE-001",
  title: "Concise response check",
  domain: "general",
  prompt: "Reply with the single word PASS.",
  checks: [
    {
      id: "EXACT_PASS",
      title: "Returns exactly PASS",
      weight: 1,
      matcher: {
        type: "regex",
        pattern: "^PASS$",
      },
    },
  ],
};

const generated = await provider.generate(benchmark.prompt);
const result = evaluateBenchmark(benchmark, generated.text);

console.log({
  provider: generated.provider,
  model: generated.model,
  evaluation: result,
});
```

## Gemini adapter

Run `node examples/gemini-evaluate.js`. The included script uses the same benchmark and evaluation flow with the Gemini adapter. Its provider setup is:

```js
import { GeminiProvider } from "../src/providers/gemini.js";

const provider = new GeminiProvider({
  apiKey: process.env.GEMINI_API_KEY,
  model: process.env.GEMINI_MODEL,
});
```

The benchmark definition and evaluation call remain the same. The provider adapter returns a normalized object containing `provider`, `model`, and `text`.

## Timeouts and caller cancellation

Both adapters accept an optional `timeoutMs` constructor setting (30 seconds by default). It must be a positive safe integer no greater than 2,147,483,647 milliseconds, matching the supported timer range. They also accept an optional `signal` in the second argument to `generate`:

```js
const controller = new AbortController();

const pending = provider.generate("Run this prompt", {
  signal: controller.signal,
});

// Call controller.abort() when the caller no longer needs the response.
const generated = await pending;
```

An already-aborted signal is rejected before the network request begins. A caller-triggered abort is reported separately from a timeout. Invalid signal-like objects are rejected before fetch is called.

## Credential setup

Set credentials in your local shell before running the script. For example, in PowerShell:

```powershell
$env:OPENAI_API_KEY = "your-local-key"
$env:OPENAI_MODEL = "your-model-id"
node examples/openai-evaluate.js
```

For Gemini, use `GEMINI_API_KEY` and `GEMINI_MODEL`.

Do not paste real credentials into issues, pull requests, benchmark definitions, logs, or screenshots. Provider calls send the prompt to the selected external service. Review its data-handling terms before sending sensitive material.

## What this workflow measures

This example measures only the explicit check in the local benchmark definition against the returned text. It does not validate the provider's overall quality, compare models fairly, or create a universal ranking. For meaningful comparisons, keep prompts, benchmark versions, model identifiers, provider settings, and evaluation criteria recorded consistently.


## Provider input and response limits

Both adapters reject prompts larger than 1,048,576 UTF-8 bytes before making a network request. Provider response bodies are read as a stream and capped at 1,048,576 bytes before JSON parsing. A declared `Content-Length` above the limit is rejected before reading; streamed responses without that header are still counted chunk by chunk and cancelled when the limit is crossed.

## Custom OpenAI-compatible endpoints and trust

A custom `baseUrl` must be a valid HTTPS URL and cannot contain embedded username/password credentials, query parameters, or fragments. The default endpoint remains the official OpenAI API URL.

This validation is syntax and transport validation, not a complete SSRF defense. Custom endpoints are trusted configuration only. Do not let untrusted users submit or control `baseUrl` values in a server-side deployment. If a product needs user-configurable provider endpoints, route requests through a controlled egress layer that enforces destination allowlists and blocks loopback, private, link-local, and metadata destinations after DNS resolution, with protections against DNS rebinding and redirects. The adapter alone does not provide those network-layer guarantees.
