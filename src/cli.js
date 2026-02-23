#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { evaluateWithValidation } = require("./services/evaluationService");

function printUsage() {
  process.stderr.write(
    [
      "Usage:",
      "  node src/cli.js --input <claim-input.json> [--format json|markdown|both] [--output <path>] [--year <YYYY>]",
      "  node src/cli.js <claim-input.json>",
      "",
    ].join("\n"),
  );
}

function parseArgs(argv) {
  const args = {
    inputPath: null,
    outputPath: null,
    format: "json",
    referenceYear: new Date().getFullYear(),
  };

  const tokens = [...argv];
  if (tokens.length === 1 && !tokens[0].startsWith("--")) {
    args.inputPath = tokens[0];
    return args;
  }

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (token === "--input") {
      args.inputPath = tokens[i + 1];
      i += 1;
    } else if (token === "--output") {
      args.outputPath = tokens[i + 1];
      i += 1;
    } else if (token === "--format") {
      args.format = tokens[i + 1];
      i += 1;
    } else if (token === "--year") {
      args.referenceYear = Number(tokens[i + 1]);
      i += 1;
    } else if (token === "--help" || token === "-h") {
      args.help = true;
    } else {
      throw new Error(`Unknown argument: ${token}`);
    }
  }

  return args;
}

function readJsonFile(inputPath) {
  const resolvedPath = path.resolve(process.cwd(), inputPath);
  const raw = fs.readFileSync(resolvedPath, "utf8");
  return JSON.parse(raw);
}

function outputResult({ format, result, markdown, outputPath }) {
  const jsonText = `${JSON.stringify(result, null, 2)}\n`;
  const markdownText = `${markdown}\n`;
  const finalText =
    format === "json"
      ? jsonText
      : format === "markdown"
        ? markdownText
        : `--- JSON ---\n${jsonText}\n--- MARKDOWN ---\n${markdownText}`;

  if (!outputPath) {
    process.stdout.write(finalText);
    return;
  }

  const resolvedOutputPath = path.resolve(process.cwd(), outputPath);
  fs.writeFileSync(resolvedOutputPath, finalText, "utf8");
  process.stdout.write(`Wrote output to ${resolvedOutputPath}\n`);
}

function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`${error.message}\n`);
    printUsage();
    process.exit(1);
  }

  if (args.help || !args.inputPath) {
    printUsage();
    process.exit(args.help ? 0 : 1);
  }

  if (!["json", "markdown", "both"].includes(args.format)) {
    process.stderr.write("format must be one of: json, markdown, both\n");
    process.exit(1);
  }

  const input = readJsonFile(args.inputPath);
  const evaluation = evaluateWithValidation(input, { referenceYear: args.referenceYear });
  if (!evaluation.ok) {
    process.stderr.write("Input validation failed:\n");
    evaluation.errors.forEach((error) => process.stderr.write(`- ${error}\n`));
    process.exit(1);
  }

  outputResult({
    format: args.format,
    result: evaluation.result,
    markdown: evaluation.markdown,
    outputPath: args.outputPath,
  });
}

main();
