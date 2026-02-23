const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_TIMEOUT_MS = 8000;

const metadataCache = new Map();

function buildCacheKey(type, id) {
  return `${type}:${String(id || "").toLowerCase()}`;
}

function getCached(type, id) {
  const key = buildCacheKey(type, id);
  const item = metadataCache.get(key);
  if (!item) return null;
  if (Date.now() - item.storedAt > ONE_DAY_MS) {
    metadataCache.delete(key);
    return null;
  }
  return item.value;
}

function setCached(type, id, value) {
  const key = buildCacheKey(type, id);
  metadataCache.set(key, {
    storedAt: Date.now(),
    value,
  });
}

function buildRequestError(message, status, url) {
  const error = new Error(message);
  if (status != null) error.status = status;
  if (url != null) error.url = url;
  return error;
}

async function fetchJson(url, options = {}) {
  const fetchImpl = options.fetchImpl || global.fetch;
  const timeoutMs = Number(options.timeoutMs || DEFAULT_TIMEOUT_MS);
  if (typeof fetchImpl !== "function") {
    throw buildRequestError("Fetch implementation is unavailable");
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw buildRequestError(`Request failed with status ${response.status}`, response.status, url);
    }

    return await response.json();
  } catch (error) {
    if (error && error.name === "AbortError") {
      throw buildRequestError("Request timed out", 408, url);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

function normalizeYear(value) {
  if (Array.isArray(value) && value.length) {
    const y = Number(value[0]);
    return Number.isInteger(y) ? y : null;
  }
  const text = String(value || "");
  const match = text.match(/\b(19|20)\d{2}\b/);
  return match ? Number(match[0]) : null;
}

function parseCrossrefMessage(message) {
  const title = Array.isArray(message.title) ? message.title[0] : message.title;
  const journal = Array.isArray(message["container-title"])
    ? message["container-title"][0]
    : message["container-title"];
  const year =
    normalizeYear(message?.["published-print"]?.["date-parts"]?.[0]) ||
    normalizeYear(message?.["published-online"]?.["date-parts"]?.[0]) ||
    normalizeYear(message?.created?.["date-parts"]?.[0]) ||
    null;

  const authors = Array.isArray(message.author)
    ? message.author
        .map((author) => {
          const family = String(author.family || "").trim();
          const given = String(author.given || "").trim();
          return `${given} ${family}`.trim() || null;
        })
        .filter(Boolean)
    : [];

  return {
    title: title || null,
    journal: journal || null,
    year,
    authors,
    doi: message.DOI || null,
    pmid: null,
    publisher: message.publisher || null,
    url: message.URL || null,
    source: "crossref",
    fetched_at_utc: new Date().toISOString(),
  };
}

function parsePubmedRecord(record, pmid) {
  const authors = Array.isArray(record.authors)
    ? record.authors.map((author) => author.name).filter(Boolean)
    : [];

  let doi = null;
  if (Array.isArray(record.articleids)) {
    for (const articleId of record.articleids) {
      if (String(articleId.idtype || "").toLowerCase() === "doi" && articleId.value) {
        doi = String(articleId.value).trim();
        break;
      }
    }
  }

  return {
    title: record.title || null,
    journal: record.fulljournalname || record.source || null,
    year: normalizeYear(record.pubdate),
    authors,
    doi,
    pmid: String(pmid),
    publisher: null,
    url: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
    source: "pubmed",
    fetched_at_utc: new Date().toISOString(),
  };
}

async function fetchCrossrefByDoi(doi, options = {}) {
  const normalizedDoi = String(doi || "").trim();
  if (!normalizedDoi) {
    throw buildRequestError("DOI is required");
  }

  const cached = getCached("doi", normalizedDoi);
  if (cached) return cached;

  const encodedDoi = encodeURIComponent(normalizedDoi);
  const url = `https://api.crossref.org/works/${encodedDoi}`;
  const payload = await fetchJson(url, options);
  const message = payload?.message;
  if (!message) {
    throw buildRequestError("Crossref payload is missing message", 502, url);
  }

  const metadata = parseCrossrefMessage(message);
  setCached("doi", normalizedDoi, metadata);
  return metadata;
}

async function fetchPubmedByPmid(pmid, options = {}) {
  const normalizedPmid = String(pmid || "").trim();
  if (!normalizedPmid) {
    throw buildRequestError("PMID is required");
  }

  const cached = getCached("pmid", normalizedPmid);
  if (cached) return cached;

  const encodedPmid = encodeURIComponent(normalizedPmid);
  const url = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${encodedPmid}&retmode=json`;
  const payload = await fetchJson(url, options);
  const record = payload?.result?.[normalizedPmid];
  if (!record) {
    throw buildRequestError("PubMed summary record was not found", 404, url);
  }

  const metadata = parsePubmedRecord(record, normalizedPmid);
  setCached("pmid", normalizedPmid, metadata);
  return metadata;
}

async function enrichCitations(input, options = {}) {
  const dois = Array.isArray(input.dois) ? input.dois : [];
  const pmids = Array.isArray(input.pmids) ? input.pmids : [];

  const jobs = [
    ...dois.map((doi) => ({ type: "doi", id: doi })),
    ...pmids.map((pmid) => ({ type: "pmid", id: pmid })),
  ];

  const results = await Promise.all(
    jobs.map(async (job) => {
      try {
        const metadata =
          job.type === "doi"
            ? await fetchCrossrefByDoi(job.id, options)
            : await fetchPubmedByPmid(job.id, options);

        return {
          type: job.type,
          id: String(job.id),
          ok: true,
          metadata,
        };
      } catch (error) {
        return {
          type: job.type,
          id: String(job.id),
          ok: false,
          error: {
            message: error.message || "Unknown error",
            status: error.status || null,
            url: error.url || null,
          },
        };
      }
    }),
  );

  return {
    total: results.length,
    ok: results.filter((r) => r.ok).length,
    failed: results.filter((r) => !r.ok).length,
    results,
  };
}

module.exports = {
  fetchCrossrefByDoi,
  fetchPubmedByPmid,
  enrichCitations,
  _internal: {
    normalizeYear,
    parseCrossrefMessage,
    parsePubmedRecord,
    buildRequestError,
  },
};

