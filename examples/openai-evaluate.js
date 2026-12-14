import { OpenAICompatibleProvider } from "../src/providers/openai-compatible.js";
import { evaluateBenchmark } from "../src/evaluation-engine.js";

const { OPENAI_API_KEY: apiKey, OPENAI_MODEL: model } = process.env;

if (!apiKey || !model) {
  throw new Error("Set OPENAI_API_KEY and OPENAI_MODEL before running this example.");
}

const provider = new OpenAICompatibleProvider({ apiKey, model });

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
