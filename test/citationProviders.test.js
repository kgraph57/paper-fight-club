const test = require("node:test");
const assert = require("node:assert/strict");
const {
  fetchCrossrefByDoi,
  fetchPubmedByPmid,
  enrichCitations,
} = require("../src/integrations/citationProviders");

function createFetchMock(routes) {
  return async (url) => {
    const route = routes.find((item) => url.includes(item.contains));
    if (!route) {
      return {
        ok: false,
        status: 404,
        json: async () => ({}),
      };
    }

    if (route.throwError) throw route.throwError;

    return {
      ok: route.ok !== false,
      status: route.status || 200,
      json: async () => route.body,
    };
  };
}

test("fetchCrossrefByDoi parses core metadata", async () => {
  const fetchImpl = createFetchMock([
    {
      contains: "api.crossref.org/works",
      body: {
        message: {
          title: ["Exercise and mortality"],
          "container-title": ["Journal of Test"],
          DOI: "10.1000/test.doi",
          publisher: "Test Publisher",
          URL: "https://doi.org/10.1000/test.doi",
          "published-online": { "date-parts": [[2025, 1, 1]] },
          author: [{ given: "A", family: "Smith" }],
        },
      },
    },
  ]);

  const metadata = await fetchCrossrefByDoi("10.1000/test.doi", { fetchImpl });
  assert.equal(metadata.title, "Exercise and mortality");
  assert.equal(metadata.journal, "Journal of Test");
  assert.equal(metadata.year, 2025);
  assert.equal(metadata.doi, "10.1000/test.doi");
});

test("fetchPubmedByPmid parses core metadata", async () => {
  const fetchImpl = createFetchMock([
    {
      contains: "esummary.fcgi",
      body: {
        result: {
          "12345678": {
            title: "Sleep and blood pressure",
            fulljournalname: "Test Med Journal",
            pubdate: "2024 Jan",
            authors: [{ name: "Doe J" }],
            articleids: [{ idtype: "doi", value: "10.2000/test.pubmed" }],
          },
        },
      },
    },
  ]);

  const metadata = await fetchPubmedByPmid("12345678", { fetchImpl });
  assert.equal(metadata.title, "Sleep and blood pressure");
  assert.equal(metadata.year, 2024);
  assert.equal(metadata.pmid, "12345678");
  assert.equal(metadata.doi, "10.2000/test.pubmed");
});

test("enrichCitations returns success and failure entries", async () => {
  const fetchImpl = createFetchMock([
    {
      contains: "api.crossref.org/works",
      body: {
        message: {
          title: ["Nutritional intervention"],
          DOI: "10.3000/test",
          "container-title": ["Nutrition Test"],
          created: { "date-parts": [[2023, 1, 1]] },
        },
      },
    },
    {
      contains: "esummary.fcgi",
      ok: false,
      status: 500,
      body: {},
    },
  ]);

  const enriched = await enrichCitations(
    { dois: ["10.3000/test"], pmids: ["99999999"] },
    { fetchImpl },
  );

  assert.equal(enriched.total, 2);
  assert.equal(enriched.ok, 1);
  assert.equal(enriched.failed, 1);
  assert.ok(enriched.results.find((item) => item.ok === false));
});

