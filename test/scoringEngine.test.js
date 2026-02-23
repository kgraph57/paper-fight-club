const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const { evaluateClaim } = require("../src/scoring/scoringEngine");

function loadSampleClaim() {
  const filePath = path.resolve(__dirname, "../src/demo/sample-claim.json");
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

test("evaluateClaim returns expected top-level fields", () => {
  const input = loadSampleClaim();
  const result = evaluateClaim(input, 2026);

  assert.equal(result.domain, "運動");
  assert.ok(["Support", "Conditional Support", "Reject"].includes(result.verdict));
  assert.ok(["High", "Moderate", "Low"].includes(result.certainty));
  assert.ok(result.freshness);
  assert.ok(result.traceability);
  assert.ok(Array.isArray(result.limitation_summary));
  assert.ok(result.metadata.evaluated_at_utc);
});

test("evaluateClaim marks old evidence as outdated", () => {
  const input = loadSampleClaim();
  input.supporting_papers.forEach((paper) => {
    paper.year = 2010;
  });
  input.contradicting_papers.forEach((paper) => {
    paper.year = 2011;
  });

  const result = evaluateClaim(input, 2026);
  assert.equal(result.freshness.status, "outdated");
  assert.equal(result.freshness.newest_paper_year, 2011);
});

