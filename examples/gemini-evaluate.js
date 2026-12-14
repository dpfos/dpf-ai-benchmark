import { GeminiProvider } from "../src/providers/gemini.js";
import { evaluateBenchmark } from "../src/evaluation-engine.js";

const { GEMINI_API_KEY: apiKey, GEMINI_MODEL: model } = process.env;

if (!apiKey || !model) {
  throw new Error("Set GEMINI_API_KEY and GEMINI_MODEL before running this example.");
}

const provider = new GeminiProvider({ apiKey, model });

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

console.log(JSON.stringify({
  provider: generated.provider,
  model: generated.model,
  response: generated.text,
  evaluation: result,
}, null, 2));
