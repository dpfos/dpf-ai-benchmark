import { RE2 } from "@adguard/re2-wasm";

export const MAX_REGEX_MEMORY_BYTES = 8 * 1024 * 1024;
export const MAX_RESPONSE_BYTES = 1024 * 1024;
export const MAX_CHECKS = 100;

const isRecord = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

function normalizeMatcherFlags(flags = "") {
  return flags.includes("u") ? flags : `${flags}u`;
}

function validateMatcher(matcher, index, errors) {
  if (!isRecord(matcher)) {
    errors.push(`checks[${index}].matcher must be an object.`);
    return;
  }

  if (matcher.type !== "regex") {
    errors.push(`checks[${index}].matcher.type must be "regex".`);
    return;
  }

  if (
    typeof matcher.pattern !== "string" ||
    !matcher.pattern ||
    matcher.pattern.length > 500
  ) {
    errors.push(`checks[${index}].matcher.pattern must be a non-empty string up to 500 characters.`);
    return;
  }

  const flags = matcher.flags ?? "";

  if (
    typeof flags !== "string" ||
    !/^[imsu]*$/.test(flags) ||
    new Set(flags).size !== flags.length
  ) {
    errors.push(`checks[${index}].matcher.flags must contain unique flags from i, m, s, or u.`);
    return;
  }

  let expression;

  try {
    expression = new RE2(
      matcher.pattern,
      normalizeMatcherFlags(flags),
      MAX_REGEX_MEMORY_BYTES,
    );
  } catch {
    errors.push(`checks[${index}].matcher must contain a valid regular expression supported by RE2.`);
    return;
  } finally {
    expression?.delete();
  }
}

export function validateBenchmark(definition) {
  const errors = [];

  if (!isRecord(definition)) {
    return { valid: false, errors: ["Benchmark must be an object."] };
  }

  for (const field of ["id", "title", "domain", "prompt"]) {
    if (typeof definition[field] !== "string" || !definition[field].trim()) {
      errors.push(`${field} must be a non-empty string.`);
    }
  }

  if (
    definition.sampleResponse !== undefined &&
    typeof definition.sampleResponse !== "string"
  ) {
    errors.push("sampleResponse must be a string when provided.");
  }

  if (!Array.isArray(definition.checks) || definition.checks.length === 0) {
    errors.push("checks must be a non-empty array.");
  } else if (definition.checks.length > MAX_CHECKS) {
    errors.push(`checks must contain no more than ${MAX_CHECKS} items.`);
  } else {
    const ids = new Set();

    for (const [index, check] of definition.checks.entries()) {
      if (!isRecord(check)) {
        errors.push(`checks[${index}] must be an object.`);
        continue;
      }

      if (typeof check.id !== "string" || !check.id.trim()) {
        errors.push(`checks[${index}].id must be a non-empty string.`);
      } else if (ids.has(check.id)) {
        errors.push(`Duplicate check id: ${check.id}.`);
      } else {
        ids.add(check.id);
      }

      if (
        typeof check.weight !== "number" ||
        !Number.isFinite(check.weight) ||
        check.weight <= 0
      ) {
        errors.push(`checks[${index}].weight must be a positive finite number.`);
      }

      if (check.critical !== undefined && typeof check.critical !== "boolean") {
        errors.push(`checks[${index}].critical must be a boolean when provided.`);
      }

      const hasEvaluator = typeof check.evaluate === "function";
      const hasMatcher = check.matcher !== undefined;

      if (hasEvaluator === hasMatcher) {
        errors.push(`checks[${index}] must define exactly one of evaluate or matcher.`);
      } else if (hasMatcher) {
        validateMatcher(check.matcher, index, errors);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
