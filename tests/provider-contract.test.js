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
      /timeoutMs must be a positive number/,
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
