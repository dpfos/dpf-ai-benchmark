export const MAX_PROVIDER_TIMEOUT_MS = 2_147_483_647;

export function validateProviderTimeout(timeoutMs) {
  if (
    !Number.isSafeInteger(timeoutMs) ||
    timeoutMs <= 0 ||
    timeoutMs > MAX_PROVIDER_TIMEOUT_MS
  ) {
    throw new TypeError(
      `timeoutMs must be a positive safe integer no greater than ${MAX_PROVIDER_TIMEOUT_MS}.`,
    );
  }
}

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
  validateProviderTimeout(timeoutMs);

  if (typeof fetchImpl !== "function") {
    throw new TypeError("fetchImpl must be a function.");
  }

  const externalSignal = options?.signal;

  if (
    externalSignal !== undefined &&
    (
      externalSignal === null ||
      typeof externalSignal.aborted !== "boolean" ||
      typeof externalSignal.addEventListener !== "function" ||
      typeof externalSignal.removeEventListener !== "function"
    )
  ) {
    throw new TypeError("signal must be an AbortSignal when provided.");
  }

  const controller = new AbortController();
  let timedOut = false;
  let externallyAborted = false;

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
