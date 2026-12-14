import {
  TextGenerationProvider,
  requestProviderJson,
} from "./provider-contract.js";

export class OpenAICompatibleProvider extends TextGenerationProvider {
  #apiKey;
  constructor({
    apiKey,
    model,
    baseUrl = "https://api.openai.com/v1",
    fetchImpl = fetch,
    timeoutMs = 30000,
  }) {
    super("openai-compatible");

    if (!apiKey) throw new Error("An API key is required.");
    if (!model) throw new Error("A model identifier is required.");
    if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
      throw new TypeError("timeoutMs must be a positive number.");
    }

    this.#apiKey = apiKey;
    this.model = model;
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.fetchImpl = fetchImpl;
    this.timeoutMs = timeoutMs;
  }

  async generate(prompt, { signal } = {}) {
    if (typeof prompt !== "string" || !prompt.trim()) {
      throw new TypeError("prompt must be a non-empty string.");
    }

    const payload = await requestProviderJson(
      this.fetchImpl,
      `${this.baseUrl}/chat/completions`,
      {
        method: "POST",
        signal,
        headers: {
          "content-type": "application/json",
          authorization: `Bearer ${this.#apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages: [{ role: "user", content: prompt }],
          temperature: 0,
        }),
      },
      this.timeoutMs,
    );

    const text = payload?.choices?.[0]?.message?.content;

    if (typeof text !== "string" || !text) {
      throw new Error("Provider returned no text content.");
    }

    return {
      provider: this.providerName,
      model: this.model,
      text,
    };
  }
}
