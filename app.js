(function () {
  const sampleInput = {
    domain: "運動",
    claim: "予防医療で1日1万歩は必須である",
    supporting_papers: [
      {
        id: "S1",
        title: "High daily step counts and mortality outcomes",
        doi: "10.0000/example.s1",
        design: "prospective_cohort",
        bias_risk: "some_concerns",
        year: 2024,
        reproducibility: "moderate",
        applicability: "high",
        effect: { magnitude: 0.35, ci_width: 0.2, p_value: 0.01 },
        limitations: ["Residual confounding", "Healthy user bias"]
      }
    ],
    contradicting_papers: [
      {
        id: "C1",
        title: "Benefits observed below 10000 steps",
        pmid: "00000003",
        design: "meta_analysis_rct",
        bias_risk: "low",
        year: 2025,
        reproducibility: "high",
        applicability: "high",
        effect: { magnitude: 0.45, ci_width: 0.12, p_value: 0.001 },
        limitations: ["Endpoint definitions varied"]
      }
    ]
  };

  const DESIGN_SCORE_MAP = {
    meta_analysis_rct: 30,
    rct_large: 28,
    rct: 22,
    prospective_cohort: 15,
    retrospective_observational: 8,
    case_series_or_expert_opinion: 3
  };

  const BIAS_SCORE_MAP = {
    low: 20,
    some_concerns: 12,
    high: 5
  };

  const APPLICABILITY_SCORE_MAP = {
    high: 10,
    moderate: 5,
    low: 2
  };

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function average(values) {
    if (!values.length) return 0;
    return values.reduce((sum, value) => sum + value, 0) / values.length;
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

  function scorePaper(paper, referenceYear) {
    const design = DESIGN_SCORE_MAP[paper.design] || 3;
    const bias = BIAS_SCORE_MAP[paper.bias_risk] || 5;
    const effect = scoreEffectRobustness(paper.effect);
    const reproducibility = paper.reproducibility === "high" ? 10 : paper.reproducibility === "moderate" ? 5 : 0;
    const gap = referenceYear - Number(paper.year || referenceYear);
    const recency = gap <= 2 ? 15 : gap <= 5 ? 10 : gap <= 10 ? 5 : 2;
    const applicability = APPLICABILITY_SCORE_MAP[paper.applicability] || 2;
    const total = design + bias + effect + reproducibility + recency + applicability;
    return { design, bias, effect, reproducibility, recency, applicability, total };
  }

  function verdictFromScores(support, contradiction) {
    if (contradiction - support >= 8) return "Reject";
    if (support >= 80 && contradiction < 60) return "Support";
    return "Conditional Support";
  }

  function certaintyFromEvidence(supportCount, contradictionCount, supportScore, contradictionScore) {
    if (supportCount + contradictionCount < 4) return "Low";
    if (Math.abs(supportScore - contradictionScore) < 8) return "Moderate";
    if (supportCount >= 3 && supportScore >= 75 && contradictionScore < 60) return "High";
    return "Moderate";
  }

  function buildFreshness(allPapers, referenceYear) {
    if (!allPapers.length) {
      return { status: "insufficient_data", newest_paper_year: null, note: "No papers available" };
    }
    const years = allPapers.map((paper) => Number(paper.year)).filter((year) => Number.isFinite(year));
    const newest = Math.max.apply(null, years);
    const gap = referenceYear - newest;
    const status = gap <= 2 ? "up_to_date" : gap <= 5 ? "watch" : "outdated";
    return { status, newest_paper_year: newest, years_since_latest: gap };
  }

  function validateInput(input) {
    const errors = [];
    if (!input || typeof input !== "object") errors.push("input must be object");
    if (!["運動", "睡眠", "栄養"].includes(input.domain)) errors.push("domain must be 運動/睡眠/栄養");
    if (!input.claim || String(input.claim).trim().length < 3) errors.push("claim is required");
    if (!Array.isArray(input.supporting_papers) || input.supporting_papers.length === 0) {
      errors.push("supporting_papers must include at least one paper");
    }
    if (!Array.isArray(input.contradicting_papers) || input.contradicting_papers.length === 0) {
      errors.push("contradicting_papers must include at least one paper");
    }
    return errors;
  }

  function evaluate(input) {
    const referenceYear = new Date().getFullYear();
    const support = input.supporting_papers.map((paper) => ({
      id: paper.id,
      title: paper.title,
      score: scorePaper(paper, referenceYear),
      doi: paper.doi || null,
      pmid: paper.pmid || null,
      limitations: paper.limitations || []
    }));
    const contradiction = input.contradicting_papers.map((paper) => ({
      id: paper.id,
      title: paper.title,
      score: scorePaper(paper, referenceYear),
      doi: paper.doi || null,
      pmid: paper.pmid || null,
      limitations: paper.limitations || []
    }));

    const supportAverage = average(support.map((item) => item.score.total));
    const contradictionAverage = average(contradiction.map((item) => item.score.total));

    return {
      claim: input.claim,
      domain: input.domain,
      verdict: verdictFromScores(supportAverage, contradictionAverage),
      certainty: certaintyFromEvidence(
        support.length,
        contradiction.length,
        supportAverage,
        contradictionAverage
      ),
      scores: {
        support_average: Number(supportAverage.toFixed(1)),
        contradict_average: Number(contradictionAverage.toFixed(1)),
        delta: Number((supportAverage - contradictionAverage).toFixed(1))
      },
      freshness: buildFreshness(
        input.supporting_papers.concat(input.contradicting_papers),
        referenceYear
      ),
      support_breakdown: support,
      contradiction_breakdown: contradiction
    };
  }

  function renderResult(text) {
    const output = document.getElementById("resultJson");
    output.textContent = text;
  }

  function onLoadSample() {
    const input = document.getElementById("inputJson");
    input.value = JSON.stringify(sampleInput, null, 2);
  }

  function onEvaluate() {
    const input = document.getElementById("inputJson");
    let parsed;
    try {
      parsed = JSON.parse(input.value);
    } catch (error) {
      renderResult("JSON parse error: " + error.message);
      return;
    }

    const errors = validateInput(parsed);
    if (errors.length > 0) {
      renderResult(JSON.stringify({ ok: false, errors }, null, 2));
      return;
    }

    const result = evaluate(parsed);
    renderResult(JSON.stringify({ ok: true, result }, null, 2));
  }

  async function onCopyResult() {
    const output = document.getElementById("resultJson").textContent;
    try {
      await navigator.clipboard.writeText(output);
      renderResult(output + "\n\n[Copied to clipboard]");
    } catch (error) {
      renderResult(output + "\n\n[Copy failed: " + error.message + "]");
    }
  }

  document.getElementById("loadSampleBtn").addEventListener("click", onLoadSample);
  document.getElementById("evaluateBtn").addEventListener("click", onEvaluate);
  document.getElementById("copyResultBtn").addEventListener("click", onCopyResult);

  onLoadSample();
})();

