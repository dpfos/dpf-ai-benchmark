import { TextGenerationProvider } from "./provider-contract.js";

export class OpenAICompatibleProvider extends TextGenerationProvider {
  constructor({ apiKey, model, baseUrl = "https://api.openai.com/v1", fetchImpl = fetch }) {
    super("openai-compatible");
    if (!apiKey) throw new Error("An API key is required.");
    if (!model) throw new Error("A model identifier is required.");
    this.apiKey = apiKey;
    this.model = model;
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.fetchImpl = fetchImpl;
  }

  async generate(prompt) {
    if (typeof prompt !== "string" || !prompt.trim()) {
      throw new TypeError("prompt must be a non-empty string.");
    }
    const response = await this.fetchImpl(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages: [{ role: "user", content: prompt }],
        temperature: 0,
      }),
    });
    const payload = await response.json();
    if (!response.ok) {
      throw new Error(`Provider request failed (${response.status}).`);
    }
    const text = payload?.choices?.[0]?.message?.content;
    if (typeof text !== "string") throw new Error("Provider returned no text content.");
    return { provider: this.providerName, model: this.model, text };
  }
}
