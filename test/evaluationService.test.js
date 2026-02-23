const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const {
  prepareInput,
  evaluateWithValidation,
} = require("../src/services/evaluationService");

function loadSampleClaim() {
  const filePath = path.resolve(__dirname, "../src/demo/sample-claim.json");
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

test("prepareInput normalizes claim and infers domain from sns_text", () => {
  const raw = {
    sns_text: "論文によると 1日1万歩が最強です。https://example.com",
  };
  const prepared = prepareInput(raw);
  assert.ok(prepared.claim.includes("1日1万歩"));
  assert.equal(prepared.domain, "運動");
});

test("evaluateWithValidation returns markdown report on valid input", () => {
  const input = loadSampleClaim();
  const output = evaluateWithValidation(input, { referenceYear: 2026 });
  assert.equal(output.ok, true);
  assert.ok(output.markdown.includes("# Paper Fight Club Report"));
});

test("evaluateWithValidation returns errors on invalid input", () => {
  const output = evaluateWithValidation({ domain: "運動", claim: "短" }, { referenceYear: 2026 });
  assert.equal(output.ok, false);
  assert.ok(output.errors.length > 0);
});

