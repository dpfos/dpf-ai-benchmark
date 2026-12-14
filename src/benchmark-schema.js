const isRecord = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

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

  if (!Array.isArray(definition.checks) || definition.checks.length === 0) {
    errors.push("checks must be a non-empty array.");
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
      if (typeof check.weight !== "number" || !Number.isFinite(check.weight) || check.weight <= 0) {
        errors.push(`checks[${index}].weight must be a positive finite number.`);
      }
      if (typeof check.evaluate !== "function") {
        errors.push(`checks[${index}].evaluate must be a function.`);
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
