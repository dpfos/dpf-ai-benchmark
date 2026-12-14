import test from "node:test";
import assert from "node:assert/strict";
import { OpenAICompatibleProvider } from "../src/providers/openai-compatible.js";
import { GeminiProvider } from "../src/providers/gemini.js";

function mockResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function createFetch(response) {
  let captured;

  const fetchImpl = async (url, options) => {
    captured = { url, options };
    return response;
  };

  return {
    fetchImpl,
    getCaptured: () => captured,
  };
}

test("OpenAI-compatible provider sends the expected request", async () => {
  const mock = createFetch(mockResponse({
    choices: [{ message: { content: "Hello" } }],
  }));

  const provider = new OpenAICompatibleProvider({
    apiKey: "test-key",
    model: "test-model",
    baseUrl: "https://example.test/v1/",
    fetchImpl: mock.fetchImpl,
  });

  const result = await provider.generate("Say hello");

  assert.equal(result.provider, "openai-compatible");
  assert.equal(result.model, "test-model");
  assert.equal(result.text, "Hello");

  const request = mock.getCaptured();
  assert.equal(request.url, "https://example.test/v1/chat/completions");
  assert.equal(request.options.method, "POST");
  assert.equal(request.options.headers.authorization, "Bearer test-key");

  const body = JSON.parse(request.options.body);
  assert.equal(body.model, "test-model");
  assert.deepEqual(body.messages, [
    { role: "user", content: "Say hello" },
  ]);
  assert.equal(body.temperature, 0);
});

test("OpenAI-compatible provider rejects missing credentials or model", () => {
  assert.throws(
    () => new OpenAICompatibleProvider({ model: "test" }),
    /API key is required/,
  );

  assert.throws(
    () => new OpenAICompatibleProvider({ apiKey: "key" }),
    /model identifier is required/,
  );
});

test("OpenAI-compatible provider rejects an empty prompt", async () => {
  const provider = new OpenAICompatibleProvider({
    apiKey: "test-key",
    model: "test-model",
    fetchImpl: async () => {
      throw new Error("Fetch should not be called");
    },
  });

  await assert.rejects(
    provider.generate("   "),
    /prompt must be a non-empty string/,
  );
});

test("OpenAI-compatible provider reports HTTP failures", async () => {
  const mock = createFetch(mockResponse({}, 429));

  const provider = new OpenAICompatibleProvider({
    apiKey: "test-key",
    model: "test-model",
    fetchImpl: mock.fetchImpl,
  });

  await assert.rejects(
    provider.generate("Hello"),
    /Provider request failed \(429\)/,
  );
});

test("OpenAI-compatible provider rejects missing response text", async () => {
  const mock = createFetch(mockResponse({ choices: [] }));

  const provider = new OpenAICompatibleProvider({
    apiKey: "test-key",
    model: "test-model",
    fetchImpl: mock.fetchImpl,
  });

  await assert.rejects(
    provider.generate("Hello"),
    /Provider returned no text content/,
  );
});

test("Gemini provider sends its API key in a header", async () => {
  const mock = createFetch(mockResponse({
    candidates: [{
      content: {
        parts: [{ text: "Hello " }, { text: "Gemini" }],
      },
    }],
  }));

  const provider = new GeminiProvider({
    apiKey: "test-gemini-key",
    model: "test model",
    fetchImpl: mock.fetchImpl,
  });

  const result = await provider.generate("Say hello");

  assert.equal(result.provider, "google-gemini");
  assert.equal(result.model, "test model");
  assert.equal(result.text, "Hello Gemini");

  const request = mock.getCaptured();
  assert.equal(
    request.url,
    "https://generativelanguage.googleapis.com/v1beta/models/test%20model:generateContent",
  );
  assert.equal(request.options.method, "POST");
  assert.equal(
    request.options.headers["x-goog-api-key"],
    "test-gemini-key",
  );
  assert.equal(request.url.includes("test-gemini-key"), false);
  assert.equal(request.url.includes("?key="), false);

  const body = JSON.parse(request.options.body);
  assert.deepEqual(body.contents, [
    { parts: [{ text: "Say hello" }] },
  ]);
});

test("Gemini provider rejects missing credentials or model", () => {
  assert.throws(
    () => new GeminiProvider({ model: "test" }),
    /API key is required/,
  );

  assert.throws(
    () => new GeminiProvider({ apiKey: "key" }),
    /model identifier is required/,
  );
});

test("Gemini provider rejects an empty prompt", async () => {
  const provider = new GeminiProvider({
    apiKey: "test-key",
    model: "test-model",
    fetchImpl: async () => {
      throw new Error("Fetch should not be called");
    },
  });

  await assert.rejects(
    provider.generate(""),
    /prompt must be a non-empty string/,
  );
});

test("Gemini provider reports HTTP failures", async () => {
  const mock = createFetch(mockResponse({}, 403));

  const provider = new GeminiProvider({
    apiKey: "test-key",
    model: "test-model",
    fetchImpl: mock.fetchImpl,
  });

  await assert.rejects(
    provider.generate("Hello"),
    /Provider request failed \(403\)/,
  );
});

test("Gemini provider rejects missing response text", async () => {
  const mock = createFetch(mockResponse({
    candidates: [{ content: { parts: [] } }],
  }));

  const provider = new GeminiProvider({
    apiKey: "test-key",
    model: "test-model",
    fetchImpl: mock.fetchImpl,
  });

  await assert.rejects(
    provider.generate("Hello"),
    /Provider returned no text content/,
  );
});

test("provider adapters propagate network failures", async () => {
  const networkFailure = async () => {
    throw new Error("Network unavailable");
  };

  const openAI = new OpenAICompatibleProvider({
    apiKey: "test-key",
    model: "test-model",
    fetchImpl: networkFailure,
  });

  const gemini = new GeminiProvider({
    apiKey: "test-key",
    model: "test-model",
    fetchImpl: networkFailure,
  });

  await assert.rejects(openAI.generate("Hello"), /Network unavailable/);
  await assert.rejects(gemini.generate("Hello"), /Network unavailable/);
});

test("both providers reject malformed JSON responses", async () => {
  const malformedFetch = async () => new Response("{invalid-json", {
    status: 200,
    headers: { "content-type": "application/json" },
  });

  const providers = [
    new OpenAICompatibleProvider({
      apiKey: "test-key",
      model: "test-model",
      fetchImpl: malformedFetch,
    }),
    new GeminiProvider({
      apiKey: "test-key",
      model: "test-model",
      fetchImpl: malformedFetch,
    }),
  ];

  for (const provider of providers) {
    await assert.rejects(
      provider.generate("Hello"),
      /Provider returned invalid JSON/,
    );
  }
});

test("both providers abort requests when timeout expires", async () => {
  const timeoutFetch = (_url, options) =>
    new Promise((_, reject) => {
      options.signal.addEventListener("abort", () => {
        const error = new Error("Aborted");
        error.name = "AbortError";
        reject(error);
      });
    });

  const providers = [
    new OpenAICompatibleProvider({
      apiKey: "test-key",
      model: "test-model",
      fetchImpl: timeoutFetch,
      timeoutMs: 10,
    }),
    new GeminiProvider({
      apiKey: "test-key",
      model: "test-model",
      fetchImpl: timeoutFetch,
      timeoutMs: 10,
    }),
  ];

  for (const provider of providers) {
    await assert.rejects(
      provider.generate("Hello"),
      /Provider request timed out after 10 ms/,
    );
  }
});

test("providers reject invalid timeout configuration", () => {
  assert.throws(
    () => new OpenAICompatibleProvider({
      apiKey: "test-key",
      model: "test-model",
      timeoutMs: 0,
    }),
    /timeoutMs must be a positive safe integer/,
  );

  assert.throws(
    () => new GeminiProvider({
      apiKey: "test-key",
      model: "test-model",
      timeoutMs: -1,
    }),
    /timeoutMs must be a positive safe integer/,
  );
});

test("both providers keep credentials out of HTTP error messages", async () => {
  const statuses = [401, 429, 500];

  for (const status of statuses) {
    const failingFetch = async () => ({
      ok: false,
      status,
      json: async () => ({
        error: {
          message: "Sensitive provider error",
        },
      }),
    });

    const providers = [
      new OpenAICompatibleProvider({
        apiKey: "OPENAI_SECRET_TEST_VALUE",
        model: "test-model",
        fetchImpl: failingFetch,
      }),
      new GeminiProvider({
        apiKey: "GEMINI_SECRET_TEST_VALUE",
        model: "test-model",
        fetchImpl: failingFetch,
      }),
    ];

    for (const provider of providers) {
      await assert.rejects(
        provider.generate("Hello"),
        (error) => {
          assert.match(
            error.message,
            new RegExp(`Provider request failed \\(${status}\\)`),
          );

          assert.equal(
            error.message.includes("OPENAI_SECRET_TEST_VALUE"),
            false,
          );

          assert.equal(
            error.message.includes("GEMINI_SECRET_TEST_VALUE"),
            false,
          );

          assert.equal(
            error.message.includes("Sensitive provider error"),
            false,
          );

          return true;
        },
      );
    }
  }
});


test("both providers support caller-triggered abort signals", async () => {
  const providers = [
    new OpenAICompatibleProvider({
      apiKey: "test-key",
      model: "test-model",
      fetchImpl: (_url, options) =>
        new Promise((_, reject) => {
          options.signal.addEventListener("abort", () => {
            const error = new Error("Aborted");
            error.name = "AbortError";
            reject(error);
          });
        }),
    }),
    new GeminiProvider({
      apiKey: "test-key",
      model: "test-model",
      fetchImpl: (_url, options) =>
        new Promise((_, reject) => {
          options.signal.addEventListener("abort", () => {
            const error = new Error("Aborted");
            error.name = "AbortError";
            reject(error);
          });
        }),
    }),
  ];

  for (const provider of providers) {
    const controller = new AbortController();
    const request = provider.generate("Hello", {
      signal: controller.signal,
    });

    controller.abort();

    await assert.rejects(request, /Provider request was aborted/);
  }
});


test("providers reject fractional and overflowing timeout configuration", () => {
  for (const timeoutMs of [1.5, Number.MAX_SAFE_INTEGER + 1, 2_147_483_648]) {
    assert.throws(
      () => new OpenAICompatibleProvider({ apiKey: "key", model: "model", timeoutMs }),
      /positive safe integer/,
    );
    assert.throws(
      () => new GeminiProvider({ apiKey: "key", model: "model", timeoutMs }),
      /positive safe integer/,
    );
  }
});


test("OpenAI-compatible provider rejects unsafe base URLs", () => {
  for (const baseUrl of [
    "http://example.test/v1",
    "https://user:pass@example.test/v1",
    "https://example.test/v1?token=secret",
    "https://example.test/v1#fragment",
    "not a URL",
  ]) {
    assert.throws(
      () => new OpenAICompatibleProvider({ apiKey: "key", model: "model", baseUrl }),
      /baseUrl must/,
    );
  }
});

test("both providers reject prompts above the UTF-8 byte limit before fetch", async () => {
  let fetchCalled = false;
  const fetchImpl = async () => {
    fetchCalled = true;
    throw new Error("Fetch must not be called");
  };
  const prompt = "é".repeat(524289);

  const providers = [
    new OpenAICompatibleProvider({ apiKey: "key", model: "model", fetchImpl }),
    new GeminiProvider({ apiKey: "key", model: "model", fetchImpl }),
  ];

  for (const provider of providers) {
    await assert.rejects(
      provider.generate(prompt),
      /prompt exceeds the maximum size of 1048576 UTF-8 bytes/,
    );
  }
  assert.equal(fetchCalled, false);
});
