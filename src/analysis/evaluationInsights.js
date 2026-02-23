function normalizeLimitationText(text) {
  return String(text || "").trim().replace(/\s+/g, " ");
}

function buildFreshnessSummary(papers, referenceYear) {
  if (!papers.length) {
    return {
      status: "insufficient_data",
      newest_paper_year: null,
      oldest_paper_year: null,
      years_since_latest: null,
      note: "No papers available",
    };
  }

  const years = papers.map((paper) => Number(paper.year)).filter((year) => Number.isFinite(year));
  const newest = Math.max(...years);
  const oldest = Math.min(...years);
  const gap = referenceYear - newest;

  let status = "outdated";
  if (gap <= 2) status = "up_to_date";
  else if (gap <= 5) status = "watch";

  return {
    status,
    newest_paper_year: newest,
    oldest_paper_year: oldest,
    years_since_latest: gap,
    note:
      status === "up_to_date"
        ? "Major references are recent."
        : status === "watch"
          ? "Recent updates should be checked."
          : "Evidence may be outdated. Re-check latest systematic reviews.",
  };
}

function buildTraceabilitySummary(papers) {
  const total = papers.length;
  const withIdentifier = papers.filter((paper) => paper.doi || paper.pmid).length;
  const coverage = total > 0 ? (withIdentifier / total) * 100 : 0;

  let status = "low";
  if (coverage >= 90) status = "high";
  else if (coverage >= 70) status = "moderate";

  return {
    total_papers: total,
    papers_with_doi_or_pmid: withIdentifier,
    coverage_percent: Number(coverage.toFixed(1)),
    status,
  };
}

function pushLimitation(map, item, side) {
  const limitations = Array.isArray(item.limitations) ? item.limitations : [];
  for (const limitationRaw of limitations) {
    const limitation = normalizeLimitationText(limitationRaw);
    if (!limitation) continue;

    if (!map.has(limitation)) {
      map.set(limitation, {
        text: limitation,
        count: 0,
        support_count: 0,
        contradiction_count: 0,
        paper_ids: [],
      });
    }

    const entry = map.get(limitation);
    entry.count += 1;
    if (side === "support") entry.support_count += 1;
    if (side === "contradiction") entry.contradiction_count += 1;
    if (item.id) entry.paper_ids.push(item.id);
  }
}

function buildLimitationSummary(supportBreakdown, contradictionBreakdown, maxItems = 5) {
  const limitationMap = new Map();
  supportBreakdown.forEach((item) => pushLimitation(limitationMap, item, "support"));
  contradictionBreakdown.forEach((item) => pushLimitation(limitationMap, item, "contradiction"));

  return Array.from(limitationMap.values())
    .sort((a, b) => b.count - a.count || a.text.localeCompare(b.text))
    .slice(0, maxItems);
}

function buildReviewFlags({
  certainty,
  freshness,
  traceability,
  supportCount,
  contradictionCount,
}) {
  const reasons = [];

  if (certainty === "Low") reasons.push("Low certainty verdict");
  if (freshness.status === "outdated") reasons.push("Evidence appears outdated");
  if (traceability.status === "low") reasons.push("Poor DOI/PMID traceability");
  if (supportCount < 2 || contradictionCount < 2) reasons.push("Limited paper count");

  return {
    needs_human_review: reasons.length > 0,
    reasons,
  };
}

module.exports = {
  buildFreshnessSummary,
  buildTraceabilitySummary,
  buildLimitationSummary,
  buildReviewFlags,
};

