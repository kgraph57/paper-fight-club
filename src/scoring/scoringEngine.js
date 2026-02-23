const {
  buildFreshnessSummary,
  buildTraceabilitySummary,
  buildLimitationSummary,
  buildReviewFlags,
} = require("../analysis/evaluationInsights");

const DESIGN_SCORE_MAP = {
  meta_analysis_rct: 30,
  rct_large: 28,
  rct: 22,
  prospective_cohort: 15,
  retrospective_observational: 8,
  case_series_or_expert_opinion: 3,
};

const BIAS_SCORE_MAP = {
  low: 20,
  some_concerns: 12,
  high: 5,
};

const APPLICABILITY_SCORE_MAP = {
  high: 10,
  moderate: 5,
  low: 2,
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function scoreEffectRobustness(effect) {
  if (!effect) return 3;
  const magnitude = Number(effect.magnitude || 0);
  const ciWidth = Number(effect.ci_width || 0);
  const pValue = Number(effect.p_value || 1);

  let score = 3;
  if (magnitude >= 0.3) score += 6;
  if (magnitude >= 0.5) score += 3;
  if (ciWidth > 0 && ciWidth <= 0.2) score += 3;
  if (pValue < 0.05) score += 2;

  return clamp(score, 0, 15);
}

function scoreRecency(publicationYear, referenceYear) {
  if (!publicationYear) return 2;
  const gap = referenceYear - Number(publicationYear);
  if (gap <= 2) return 15;
  if (gap <= 5) return 10;
  if (gap <= 10) return 5;
  return 2;
}

function scoreReproducibility(reproducibility) {
  if (reproducibility === "high") return 10;
  if (reproducibility === "moderate") return 5;
  return 0;
}

function scorePaper(paper, referenceYear) {
  const design = DESIGN_SCORE_MAP[paper.design] ?? 3;
  const bias = BIAS_SCORE_MAP[paper.bias_risk] ?? 5;
  const effect = scoreEffectRobustness(paper.effect);
  const reproducibility = scoreReproducibility(paper.reproducibility);
  const recency = scoreRecency(paper.year, referenceYear);
  const applicability = APPLICABILITY_SCORE_MAP[paper.applicability] ?? 2;

  const total = design + bias + effect + reproducibility + recency + applicability;

  return {
    design,
    bias,
    effect,
    reproducibility,
    recency,
    applicability,
    total,
  };
}

function average(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function certaintyFromEvidence({
  supportCount,
  contradictCount,
  supportScore,
  contradictScore,
}) {
  if (supportCount + contradictCount < 4) return "Low";
  if (Math.abs(supportScore - contradictScore) < 8) return "Moderate";
  if (supportCount >= 3 && supportScore >= 75 && contradictScore < 60) return "High";
  return "Moderate";
}

function verdictFromScores({ supportScore, contradictScore }) {
  if (contradictScore - supportScore >= 8) return "Reject";
  if (supportScore >= 80 && contradictScore < 60) return "Support";
  return "Conditional Support";
}

function evaluateClaim(input, referenceYear = new Date().getFullYear()) {
  const support = input.supporting_papers || [];
  const contradict = input.contradicting_papers || [];

  const supportBreakdown = support.map((paper) => ({
    id: paper.id,
    title: paper.title,
    score: scorePaper(paper, referenceYear),
    doi: paper.doi || null,
    pmid: paper.pmid || null,
    limitations: paper.limitations || [],
  }));

  const contradictBreakdown = contradict.map((paper) => ({
    id: paper.id,
    title: paper.title,
    score: scorePaper(paper, referenceYear),
    doi: paper.doi || null,
    pmid: paper.pmid || null,
    limitations: paper.limitations || [],
  }));

  const supportScore = average(supportBreakdown.map((p) => p.score.total));
  const contradictScore = average(contradictBreakdown.map((p) => p.score.total));

  const verdict = verdictFromScores({ supportScore, contradictScore });
  const certainty = certaintyFromEvidence({
    supportCount: support.length,
    contradictCount: contradict.length,
    supportScore,
    contradictScore,
  });

  const allPapers = [...support, ...contradict];
  const freshness = buildFreshnessSummary(allPapers, referenceYear);
  const traceability = buildTraceabilitySummary(allPapers);
  const limitationSummary = buildLimitationSummary(supportBreakdown, contradictBreakdown);
  const reviewFlags = buildReviewFlags({
    certainty,
    freshness,
    traceability,
    supportCount: support.length,
    contradictionCount: contradict.length,
  });

  return {
    claim: input.claim,
    domain: input.domain,
    verdict,
    certainty,
    scores: {
      support_average: Number(supportScore.toFixed(1)),
      contradict_average: Number(contradictScore.toFixed(1)),
      delta: Number((supportScore - contradictScore).toFixed(1)),
    },
    evidence_overview: {
      supporting_paper_count: support.length,
      contradicting_paper_count: contradict.length,
    },
    freshness,
    traceability,
    limitation_summary: limitationSummary,
    review_flags: reviewFlags,
    metadata: {
      evaluated_at_utc: new Date().toISOString(),
      reference_year: referenceYear,
    },
    support_breakdown: supportBreakdown,
    contradiction_breakdown: contradictBreakdown,
  };
}

module.exports = {
  evaluateClaim,
  scorePaper,
};
