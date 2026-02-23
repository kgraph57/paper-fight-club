const { extractCitations } = require("../analysis/citationExtractor");
const { enrichCitations } = require("../integrations/citationProviders");

function unique(items) {
  return Array.from(new Set(items.map((item) => String(item || "").trim()).filter(Boolean)));
}

function collectCitationIds(input = {}) {
  const text = String(input.sns_text || input.text || "");
  const extracted = extractCitations(text);

  const explicitDois = Array.isArray(input.dois) ? input.dois : [];
  const explicitPmids = Array.isArray(input.pmids) ? input.pmids : [];

  const dois = unique([...extracted.dois, ...explicitDois]);
  const pmids = unique([...extracted.pmids, ...explicitPmids]);

  return {
    text,
    extracted,
    citations: {
      dois,
      pmids,
      total: dois.length + pmids.length,
    },
  };
}

function summarizeEnrichment(results) {
  const ok = results.filter((item) => item.ok).length;
  const failed = results.length - ok;

  const byType = results.reduce(
    (acc, item) => {
      if (item.type === "doi") acc.doi += 1;
      if (item.type === "pmid") acc.pmid += 1;
      return acc;
    },
    { doi: 0, pmid: 0 },
  );

  return {
    total: results.length,
    ok,
    failed,
    by_type: byType,
  };
}

function buildReviewChecklist(enrichmentSummary) {
  const checklist = [];
  checklist.push("Claim sentence is falsifiable and scoped to target population.");
  checklist.push("Supporting and contradicting studies are both represented.");
  checklist.push("At least one major limitation is documented per study.");

  if (enrichmentSummary.failed > 0) {
    checklist.push("Resolve failed citation metadata before final verdict.");
  }

  return checklist;
}

async function enrichCitationInput(input, options = {}) {
  const collected = collectCitationIds(input);
  if (collected.citations.total === 0) {
    return {
      citations: collected.citations,
      enrichment: {
        total: 0,
        ok: 0,
        failed: 0,
        results: [],
      },
      summary: {
        total: 0,
        ok: 0,
        failed: 0,
        by_type: { doi: 0, pmid: 0 },
      },
      checklist: buildReviewChecklist({ failed: 0 }),
    };
  }

  const enrichment = await enrichCitations(collected.citations, options);
  const summary = summarizeEnrichment(enrichment.results);

  return {
    citations: collected.citations,
    extracted_from_text: collected.extracted,
    enrichment,
    summary,
    checklist: buildReviewChecklist(summary),
  };
}

module.exports = {
  collectCitationIds,
  enrichCitationInput,
};

