const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { validateClaimInput } = require("../src/validation/validateClaimInput");

function loadSampleClaim() {
  const filePath = path.resolve(__dirname, "../src/demo/sample-claim.json");
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

test("validateClaimInput accepts valid sample", () => {
  const input = loadSampleClaim();
  const result = validateClaimInput(input, 2026);
  assert.equal(result.valid, true);
  assert.equal(result.errors.length, 0);
});

test("validateClaimInput reports missing domain and papers", () => {
  const input = {
    claim: "1万歩は必須",
    supporting_papers: [],
    contradicting_papers: [],
  };
  const result = validateClaimInput(input, 2026);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((msg) => msg.includes("domain")));
  assert.ok(result.errors.some((msg) => msg.includes("supporting_papers")));
  assert.ok(result.errors.some((msg) => msg.includes("contradicting_papers")));
});

