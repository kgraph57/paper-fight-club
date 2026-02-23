const test = require("node:test");
const assert = require("node:assert/strict");
const { collectCitationIds, enrichCitationInput } = require("../src/services/citationEnrichmentService");

function createFetchMock(routes) {
  return async (url) => {
    const route = routes.find((item) => url.includes(item.contains));
    if (!route) {
      return { ok: false, status: 404, json: async () => ({}) };
    }
    return {
      ok: route.ok !== false,
      status: route.status || 200,
      json: async () => route.body,
    };
  };
}

test("collectCitationIds merges extracted and explicit citation ids", () => {
  const collected = collectCitationIds({
    sns_text: "DOI:10.1000/abc PMID:31234567",
    dois: ["10.2000/xyz"],
    pmids: ["39876543"],
  });

  assert.ok(collected.citations.dois.includes("10.1000/abc"));
  assert.ok(collected.citations.dois.includes("10.2000/xyz"));
  assert.ok(collected.citations.pmids.includes("31234567"));
  assert.ok(collected.citations.pmids.includes("39876543"));
});

test("enrichCitationInput returns empty result when no citations exist", async () => {
  const output = await enrichCitationInput({ sns_text: "主張のみ" });
  assert.equal(output.citations.total, 0);
  assert.equal(output.enrichment.total, 0);
});

test("enrichCitationInput returns enriched summary", async () => {
  const fetchImpl = createFetchMock([
    {
      contains: "api.crossref.org/works",
      body: {
        message: {
          title: ["Exercise trial"],
          DOI: "10.1000/t1",
          "container-title": ["Trial Journal"],
          created: { "date-parts": [[2022, 1, 1]] },
        },
      },
    },
  ]);

  const output = await enrichCitationInput({ dois: ["10.1000/t1"] }, { fetchImpl });
  assert.equal(output.summary.total, 1);
  assert.equal(output.summary.ok, 1);
  assert.equal(output.summary.failed, 0);
  assert.ok(output.checklist.length > 0);
});

