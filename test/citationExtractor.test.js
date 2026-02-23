const test = require("node:test");
const assert = require("node:assert/strict");
const { extractCitations } = require("../src/analysis/citationExtractor");

test("extractCitations extracts DOI and PMID from mixed text", () => {
  const text = [
    "この投稿の根拠: doi:10.1000/xyz123",
    "PubMed: https://pubmed.ncbi.nlm.nih.gov/34567890/",
    "別のDOI https://doi.org/10.1016/j.jacc.2024.01.012",
    "PMID: 31234567",
  ].join("\n");

  const result = extractCitations(text);
  assert.ok(result.dois.includes("10.1000/xyz123"));
  assert.ok(result.dois.includes("10.1016/j.jacc.2024.01.012"));
  assert.ok(result.pmids.includes("34567890"));
  assert.ok(result.pmids.includes("31234567"));
});

