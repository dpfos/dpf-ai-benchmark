import {
  TextGenerationProvider,
  requestProviderJson,
} from "./provider-contract.js";

export class GeminiProvider extends TextGenerationProvider {
  #apiKey;
  constructor({ apiKey, model, fetchImpl = fetch, timeoutMs = 30000 }) {
    super("google-gemini");

    if (!apiKey) throw new Error("An API key is required.");
    if (!model) throw new Error("A model identifier is required.");
    if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
      throw new TypeError("timeoutMs must be a positive number.");
    }

    this.#apiKey = apiKey;
    this.model = model;
    this.fetchImpl = fetchImpl;
    this.timeoutMs = timeoutMs;
  }

  async generate(prompt, { signal } = {}) {
    if (typeof prompt !== "string" || !prompt.trim()) {
      throw new TypeError("prompt must be a non-empty string.");
    }

    const endpoint =
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent`;

    const payload = await requestProviderJson(
      this.fetchImpl,
      endpoint,
      {
        method: "POST",
        signal,
        headers: {
          "content-type": "application/json",
          "x-goog-api-key": this.#apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      },
      this.timeoutMs,
    );

    const text = payload?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("");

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
