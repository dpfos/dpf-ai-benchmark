import test from "node:test";
import assert from "node:assert/strict";
import { requestProviderJson } from "../src/providers/provider-contract.js";

test("requestProviderJson rejects invalid timeout values before fetching", async () => {
  const invalidValues = [0, -1, NaN, Infinity, -Infinity];
  let fetchCalled = false;

  const fetchImpl = async () => {
    fetchCalled = true;
    throw new Error("Fetch must not be called");
  };

  for (const timeoutMs of invalidValues) {
    await assert.rejects(
      requestProviderJson(
        fetchImpl,
        "https://example.test",
        {},
        timeoutMs,
      ),
      /timeoutMs must be a positive safe integer/,
    );
  }

  assert.equal(fetchCalled, false);
});


test("requestProviderJson distinguishes external abort from timeout", async () => {
  const controller = new AbortController();

  const fetchImpl = (_url, options) =>
    new Promise((_, reject) => {
      options.signal.addEventListener("abort", () => {
        const error = new Error("Aborted");
        error.name = "AbortError";
        reject(error);
      });
    });

  const request = requestProviderJson(
    fetchImpl,
    "https://example.test",
    { signal: controller.signal },
    1000,
  );

  controller.abort();

  await assert.rejects(request, /Provider request was aborted/);
});


test("requestProviderJson rejects an already-aborted external signal", async () => {
  const controller = new AbortController();
  controller.abort();

  let fetchCalled = false;

  const fetchImpl = async () => {
    fetchCalled = true;
    throw new Error("Fetch must not be called");
  };

  await assert.rejects(
    requestProviderJson(
      fetchImpl,
      "https://example.test",
      { signal: controller.signal },
      1000,
    ),
    /Provider request was aborted/,
  );

  assert.equal(fetchCalled, false);
});


test("requestProviderJson rejects fractional and overflowing timeout values", async () => {
  for (const timeoutMs of [1.5, Number.MAX_SAFE_INTEGER + 1, 2_147_483_648, "100"]) {
    await assert.rejects(
      requestProviderJson(async () => new Response("{}", { status: 200 }), "https://example.test", {}, timeoutMs),
      /positive safe integer/,
    );
  }
});

test("requestProviderJson rejects malformed abort signals before fetching", async () => {
  let fetchCalled = false;
  const fetchImpl = async () => {
    fetchCalled = true;
    return new Response("{}", { status: 200 });
  };

  for (const signal of [null, {}, { aborted: false }]) {
    await assert.rejects(
      requestProviderJson(fetchImpl, "https://example.test", { signal }, 1000),
      /signal must be an AbortSignal/,
    );
  }

  assert.equal(fetchCalled, false);
});

test("requestProviderJson rejects a non-function fetch implementation", async () => {
  await assert.rejects(
    requestProviderJson(null, "https://example.test", {}, 1000),
    /fetchImpl must be a function/,
  );
});


test("requestProviderJson rejects a declared response larger than the byte limit", async () => {
  let bodyRead = false;
  const fetchImpl = async () => ({
    ok: true,
    headers: new Headers({ "content-length": "1048577" }),
    body: {
      getReader() {
        bodyRead = true;
        throw new Error("Body must not be read");
      },
    },
  });

  await assert.rejects(
    requestProviderJson(fetchImpl, "https://example.test", {}, 1000),
    /Provider response exceeds the maximum size of 1048576 bytes/,
  );
  assert.equal(bodyRead, false);
});

test("requestProviderJson enforces the response limit while streaming without content-length", async () => {
  let cancelled = false;
  const fetchImpl = async () => ({
    ok: true,
    headers: new Headers(),
    body: {
      getReader() {
        let sent = false;
        return {
          async read() {
            if (sent) return { done: true };
            sent = true;
            return { done: false, value: new Uint8Array(1_048_577) };
          },
          async cancel() { cancelled = true; },
          releaseLock() {},
        };
      },
    },
  });

  await assert.rejects(
    requestProviderJson(fetchImpl, "https://example.test", {}, 1000),
    /Provider response exceeds the maximum size of 1048576 bytes/,
  );
  assert.equal(cancelled, true);
});
