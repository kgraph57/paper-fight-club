const ALLOWED_DOMAINS = new Set(["運動", "睡眠", "栄養"]);
const ALLOWED_DESIGNS = new Set([
  "meta_analysis_rct",
  "rct_large",
  "rct",
  "prospective_cohort",
  "retrospective_observational",
  "case_series_or_expert_opinion",
]);
const ALLOWED_BIAS = new Set(["low", "some_concerns", "high"]);
const ALLOWED_REPRODUCIBILITY = new Set(["high", "moderate", "low"]);
const ALLOWED_APPLICABILITY = new Set(["high", "moderate", "low"]);

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function ensureArray(value) {
  return Array.isArray(value) ? value : [];
}

function validateEffect(effect, path, errors) {
  if (effect == null) return;
  if (typeof effect !== "object" || Array.isArray(effect)) {
    errors.push(`${path}.effect must be an object`);
    return;
  }

  const numberKeys = ["magnitude", "ci_width", "p_value"];
  for (const key of numberKeys) {
    if (effect[key] != null && Number.isNaN(Number(effect[key]))) {
      errors.push(`${path}.effect.${key} must be a number`);
    }
  }

  if (effect.p_value != null) {
    const pValue = Number(effect.p_value);
    if (pValue < 0 || pValue > 1) {
      errors.push(`${path}.effect.p_value must be between 0 and 1`);
    }
  }
}

function validatePaper(paper, path, errors, currentYear) {
  if (typeof paper !== "object" || paper == null || Array.isArray(paper)) {
    errors.push(`${path} must be an object`);
    return;
  }

  if (!isNonEmptyString(paper.id)) {
    errors.push(`${path}.id is required`);
  }
  if (!isNonEmptyString(paper.title)) {
    errors.push(`${path}.title is required`);
  }

  if (!ALLOWED_DESIGNS.has(paper.design)) {
    errors.push(`${path}.design is invalid`);
  }
  if (!ALLOWED_BIAS.has(paper.bias_risk)) {
    errors.push(`${path}.bias_risk is invalid`);
  }

  const year = Number(paper.year);
  if (!Number.isInteger(year) || year < 1900 || year > currentYear + 1) {
    errors.push(`${path}.year must be an integer between 1900 and ${currentYear + 1}`);
  }

  if (paper.reproducibility != null && !ALLOWED_REPRODUCIBILITY.has(paper.reproducibility)) {
    errors.push(`${path}.reproducibility is invalid`);
  }
  if (paper.applicability != null && !ALLOWED_APPLICABILITY.has(paper.applicability)) {
    errors.push(`${path}.applicability is invalid`);
  }

  if (paper.limitations != null) {
    if (!Array.isArray(paper.limitations)) {
      errors.push(`${path}.limitations must be an array`);
    } else {
      paper.limitations.forEach((value, index) => {
        if (!isNonEmptyString(value)) {
          errors.push(`${path}.limitations[${index}] must be a non-empty string`);
        }
      });
    }
  }

  validateEffect(paper.effect, path, errors);
}

function validateClaimInput(input, referenceYear = new Date().getFullYear()) {
  const errors = [];
  const currentYear = Number(referenceYear);

  if (typeof input !== "object" || input == null || Array.isArray(input)) {
    return {
      valid: false,
      errors: ["input must be an object"],
    };
  }

  if (!ALLOWED_DOMAINS.has(input.domain)) {
    errors.push("domain must be one of: 運動, 睡眠, 栄養");
  }

  if (!isNonEmptyString(input.claim) || input.claim.trim().length < 3) {
    errors.push("claim must be a string with at least 3 characters");
  }

  const supporting = ensureArray(input.supporting_papers);
  const contradicting = ensureArray(input.contradicting_papers);

  if (supporting.length === 0) {
    errors.push("supporting_papers must contain at least one paper");
  }
  if (contradicting.length === 0) {
    errors.push("contradicting_papers must contain at least one paper");
  }

  supporting.forEach((paper, index) =>
    validatePaper(paper, `supporting_papers[${index}]`, errors, currentYear),
  );
  contradicting.forEach((paper, index) =>
    validatePaper(paper, `contradicting_papers[${index}]`, errors, currentYear),
  );

  return {
    valid: errors.length === 0,
    errors,
  };
}

module.exports = {
  validateClaimInput,
};

