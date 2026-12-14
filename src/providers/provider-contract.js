export class TextGenerationProvider {
  constructor(providerName) {
    if (new.target === TextGenerationProvider) {
      throw new TypeError("TextGenerationProvider is an abstract contract.");
    }
    this.providerName = providerName;
  }

  async generate(_prompt) {
    throw new Error("Provider must implement generate(prompt).");
  }
}
