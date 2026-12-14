export const MAX_PROVIDER_TIMEOUT_MS = 2_147_483_647;
export const MAX_PROVIDER_PROMPT_BYTES = 1_048_576;
export const MAX_PROVIDER_RESPONSE_BYTES = 1_048_576;

export function validateProviderTimeout(timeoutMs) {
  if (!Number.isSafeInteger(timeoutMs) || timeoutMs <= 0 || timeoutMs > MAX_PROVIDER_TIMEOUT_MS) {
    throw new TypeError(`timeoutMs must be a positive safe integer no greater than ${MAX_PROVIDER_TIMEOUT_MS}.`);
  }
}

export function validateProviderPrompt(prompt) {
  if (typeof prompt !== "string" || !prompt.trim()) {
    throw new TypeError("prompt must be a non-empty string.");
  }
  if (Buffer.byteLength(prompt, "utf8") > MAX_PROVIDER_PROMPT_BYTES) {
    throw new RangeError(`prompt exceeds the maximum size of ${MAX_PROVIDER_PROMPT_BYTES} UTF-8 bytes.`);
  }
}

export function validateOpenAICompatibleBaseUrl(baseUrl) {
  if (typeof baseUrl !== "string" || !baseUrl.trim()) {
    throw new TypeError("baseUrl must be a non-empty HTTPS URL.");
  }
  let parsed;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new TypeError("baseUrl must be a valid HTTPS URL.");
  }
  if (parsed.protocol !== "https:" || !parsed.hostname || parsed.username || parsed.password || parsed.search || parsed.hash) {
    throw new TypeError("baseUrl must use HTTPS and must not contain credentials, query parameters, or a fragment.");
  }
  return parsed.toString().replace(/\/$/, "");
}

export class TextGenerationProvider {
  constructor(providerName) {
    if (new.target === TextGenerationProvider) throw new TypeError("TextGenerationProvider is an abstract contract.");
    this.providerName = providerName;
  }
  async generate(_prompt) {
    throw new Error("Provider must implement generate(prompt).");
  }
}

async function readBoundedResponseJson(response, maxBytes) {
  const declaredLength = response.headers?.get?.("content-length");
  if (declaredLength !== null && declaredLength !== undefined) {
    const parsedLength = Number(declaredLength);
    if (Number.isFinite(parsedLength) && parsedLength > maxBytes) {
      throw new RangeError(`Provider response exceeds the maximum size of ${maxBytes} bytes.`);
    }
  }
  if (!response.body || typeof response.body.getReader !== "function") {
    throw new Error("Provider response body stream is unavailable.");
  }

  const reader = response.body.getReader();
  const chunks = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new RangeError(`Provider response exceeds the maximum size of ${maxBytes} bytes.`);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new Error("Provider returned invalid JSON.");
  }
}

export async function requestProviderJson(fetchImpl, url, options, timeoutMs = 30000) {
  validateProviderTimeout(timeoutMs);
  if (typeof fetchImpl !== "function") throw new TypeError("fetchImpl must be a function.");

  const externalSignal = options?.signal;
  if (externalSignal !== undefined && (
    externalSignal === null ||
    typeof externalSignal.aborted !== "boolean" ||
    typeof externalSignal.addEventListener !== "function" ||
    typeof externalSignal.removeEventListener !== "function"
  )) {
    throw new TypeError("signal must be an AbortSignal when provided.");
  }

  const controller = new AbortController();
  let timedOut = false;
  let externallyAborted = false;
  const abortFromExternalSignal = () => {
    externallyAborted = true;
    controller.abort();
  };

  if (externalSignal?.aborted) throw new Error("Provider request was aborted.");
  externalSignal?.addEventListener("abort", abortFromExternalSignal, { once: true });
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetchImpl(url, { ...options, signal: controller.signal });
    if (!response?.ok) throw new Error(`Provider request failed (${response?.status ?? "unknown"}).`);
    return await readBoundedResponseJson(response, MAX_PROVIDER_RESPONSE_BYTES);
  } catch (error) {
    if (timedOut) throw new Error(`Provider request timed out after ${timeoutMs} ms.`);
    if (externallyAborted) throw new Error("Provider request was aborted.");
    throw error;
  } finally {
    clearTimeout(timer);
    externalSignal?.removeEventListener("abort", abortFromExternalSignal);
  }
}
