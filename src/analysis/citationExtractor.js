function unique(items) {
  return Array.from(new Set(items));
}

function normalizeDoi(rawDoi) {
  return String(rawDoi || "")
    .trim()
    .replace(/^https?:\/\/(dx\.)?doi\.org\//i, "")
    .replace(/[)\],.;]+$/g, "");
}

function extractDois(text) {
  if (typeof text !== "string") return [];

  const doiMatches = text.match(/10\.\d{4,9}\/[-._;()/:A-Z0-9]+/gi) || [];
  const doiUrlMatches = text.match(/https?:\/\/(?:dx\.)?doi\.org\/\S+/gi) || [];

  const all = [...doiMatches, ...doiUrlMatches]
    .map((item) => normalizeDoi(item))
    .filter(Boolean);

  return unique(all);
}

function extractPmids(text) {
  if (typeof text !== "string") return [];
  const pmids = [];

  const labeled = text.matchAll(/pmid\s*[:#]?\s*(\d{6,10})/gi);
  for (const match of labeled) {
    pmids.push(match[1]);
  }

  const pubmedUrl = text.matchAll(/pubmed\.ncbi\.nlm\.nih\.gov\/(\d{6,10})/gi);
  for (const match of pubmedUrl) {
    pmids.push(match[1]);
  }

  return unique(pmids);
}

function extractCitations(text) {
  return {
    dois: extractDois(text),
    pmids: extractPmids(text),
  };
}

module.exports = {
  extractDois,
  extractPmids,
  extractCitations,
};

