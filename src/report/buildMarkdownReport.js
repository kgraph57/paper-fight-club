function formatPaperRow(item) {
  const id = item.id || "-";
  const title = item.title || "-";
  const total = item.score?.total ?? "-";
  const design = item.score?.design ?? "-";
  const bias = item.score?.bias ?? "-";
  const effect = item.score?.effect ?? "-";
  const recency = item.score?.recency ?? "-";
  const identifier = item.doi || item.pmid || "-";
  return `| ${id} | ${title} | ${total} | ${design} | ${bias} | ${effect} | ${recency} | ${identifier} |`;
}

function buildLimitationList(items) {
  if (!items.length) return "- 主要limitationは未抽出";
  return items
    .map(
      (item) =>
        `- ${item.text} (count=${item.count}, support=${item.support_count}, contradiction=${item.contradiction_count})`,
    )
    .join("\n");
}

function buildMarkdownReport(result) {
  const supportRows = result.support_breakdown.map(formatPaperRow).join("\n");
  const contradictionRows = result.contradiction_breakdown.map(formatPaperRow).join("\n");

  return [
    `# Paper Fight Club Report`,
    ``,
    `- Claim: ${result.claim}`,
    `- Domain: ${result.domain}`,
    `- Verdict: **${result.verdict}**`,
    `- Certainty: **${result.certainty}**`,
    `- Score (support / contradiction): ${result.scores.support_average} / ${result.scores.contradict_average}`,
    `- Freshness: ${result.freshness.status} (latest=${result.freshness.newest_paper_year})`,
    `- Traceability: ${result.traceability.coverage_percent}% DOI/PMID coverage`,
    `- Needs human review: ${result.review_flags.needs_human_review ? "Yes" : "No"}`,
    ``,
    `## Supporting Papers`,
    `| ID | Title | Total | Design | Bias | Effect | Recency | DOI/PMID |`,
    `|---|---|---:|---:|---:|---:|---:|---|`,
    supportRows || "| - | - | - | - | - | - | - | - |",
    ``,
    `## Contradicting Papers`,
    `| ID | Title | Total | Design | Bias | Effect | Recency | DOI/PMID |`,
    `|---|---|---:|---:|---:|---:|---:|---|`,
    contradictionRows || "| - | - | - | - | - | - | - | - |",
    ``,
    `## Top Limitations`,
    buildLimitationList(result.limitation_summary || []),
    ``,
    `## Review Flags`,
    ...(result.review_flags.reasons.length
      ? result.review_flags.reasons.map((reason) => `- ${reason}`)
      : ["- No major flags"]),
    ``,
    `## Metadata`,
    `- Evaluated at (UTC): ${result.metadata.evaluated_at_utc}`,
    `- Reference year: ${result.metadata.reference_year}`,
    ``,
  ].join("\n");
}

module.exports = {
  buildMarkdownReport,
};

