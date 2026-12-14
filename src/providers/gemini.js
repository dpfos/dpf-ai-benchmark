import { TextGenerationProvider } from "./provider-contract.js";

export class GeminiProvider extends TextGenerationProvider {
  constructor({ apiKey, model, fetchImpl = fetch }) {
    super("google-gemini");
    if (!apiKey) throw new Error("An API key is required.");
    if (!model) throw new Error("A model identifier is required.");
    this.apiKey = apiKey;
    this.model = model;
    this.fetchImpl = fetchImpl;
  }

  async generate(prompt) {
    if (typeof prompt !== "string" || !prompt.trim()) {
      throw new TypeError("prompt must be a non-empty string.");
    }
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent`;
    const response = await this.fetchImpl(`${endpoint}?key=${encodeURIComponent(this.apiKey)}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
    const payload = await response.json();
    if (!response.ok) throw new Error(`Provider request failed (${response.status}).`);
    const text = payload?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("");
    if (typeof text !== "string" || !text) throw new Error("Provider returned no text content.");
    return { provider: this.providerName, model: this.model, text };
  }
}
