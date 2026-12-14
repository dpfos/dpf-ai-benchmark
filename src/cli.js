import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { evaluateBenchmark } from "./evaluation-engine.js";

const benchmarkRoot = fileURLToPath(
  new URL("../benchmarks", import.meta.url),
);

async function findBenchmarkFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  const nested = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => findBenchmarkFiles(join(directory, entry.name))),
  );

  const files = entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => join(directory, entry.name));

  return [...files, ...nested.flat()].sort();
}

const files = await findBenchmarkFiles(benchmarkRoot);

if (files.length === 0) {
  throw new Error("No benchmark JSON files were found.");
}

let failed = 0;

for (const file of files) {
  const relativePath = relative(benchmarkRoot, file);
  let definition;

  try {
    definition = JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    throw new Error(
      `Could not parse benchmark ${relativePath}: ${error.message}`,
    );
  }

  if (typeof definition.sampleResponse !== "string") {
    throw new Error(
      `Benchmark ${relativePath} must define sampleResponse for offline execution.`,
    );
  }

  const result = evaluateBenchmark(definition, definition.sampleResponse);

  console.log(
    `${result.benchmarkId}: ${result.score}/100 ${result.status}`,
  );

  if (result.status !== "PASS") {
    failed += 1;
  }
}

if (failed > 0) {
  process.exitCode = 1;
}
