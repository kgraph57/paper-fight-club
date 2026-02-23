#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { evaluateClaim } = require("./scoring/scoringEngine");

function main() {
  const inputPath = process.argv[2];
  if (!inputPath) {
    console.error("Usage: node src/cli.js <claim-input.json>");
    process.exit(1);
  }

  const resolvedPath = path.resolve(process.cwd(), inputPath);
  const raw = fs.readFileSync(resolvedPath, "utf8");
  const input = JSON.parse(raw);
  const result = evaluateClaim(input);
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
}

main();

