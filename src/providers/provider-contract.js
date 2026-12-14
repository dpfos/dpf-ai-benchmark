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

export async function requestProviderJson(
  fetchImpl,
  url,
  options,
  timeoutMs = 30000,
) {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new TypeError("timeoutMs must be a positive number.");
  }

  const controller = new AbortController();
  let timedOut = false;
  let externallyAborted = false;

  const externalSignal = options?.signal;
  const abortFromExternalSignal = () => {
    externallyAborted = true;
    controller.abort();
  };

  if (externalSignal?.aborted) {
    throw new Error("Provider request was aborted.");
  }

  externalSignal?.addEventListener("abort", abortFromExternalSignal, { once: true });

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetchImpl(url, {
      ...options,
      signal: controller.signal,
    });

    if (!response?.ok) {
      throw new Error(
        `Provider request failed (${response?.status ?? "unknown"}).`,
      );
    }

    try {
      return await response.json();
    } catch {
      throw new Error("Provider returned invalid JSON.");
    }
  } catch (error) {
    if (timedOut) {
      throw new Error(`Provider request timed out after ${timeoutMs} ms.`);
    }
    if (externallyAborted) {
      throw new Error("Provider request was aborted.");
    }
    throw error;
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener("abort", abortFromExternalSignal);
  }
}
