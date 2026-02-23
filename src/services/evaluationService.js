const { evaluateClaim } = require("../scoring/scoringEngine");
const { validateClaimInput } = require("../validation/validateClaimInput");
const {
  normalizeClaimText,
  extractClaimFromSnsText,
  inferDomainFromClaim,
} = require("../analysis/claimNormalizer");
const { buildMarkdownReport } = require("../report/buildMarkdownReport");

function cloneInput(rawInput) {
  return JSON.parse(JSON.stringify(rawInput || {}));
}

function prepareInput(rawInput) {
  const input = cloneInput(rawInput);

  if (!input.claim && typeof input.sns_text === "string") {
    input.claim = extractClaimFromSnsText(input.sns_text);
  }

  if (typeof input.claim === "string") {
    input.claim = normalizeClaimText(input.claim);
  }

  if (!input.domain && input.claim) {
    input.domain = inferDomainFromClaim(input.claim);
  }

  return input;
}

function evaluateWithValidation(rawInput, options = {}) {
  const referenceYear = Number(options.referenceYear || new Date().getFullYear());
  const preparedInput = prepareInput(rawInput);
  const validation = validateClaimInput(preparedInput, referenceYear);

  if (!validation.valid) {
    return {
      ok: false,
      errors: validation.errors,
      prepared_input: preparedInput,
    };
  }

  const result = evaluateClaim(preparedInput, referenceYear);
  const markdown = buildMarkdownReport(result);

  return {
    ok: true,
    result,
    markdown,
    prepared_input: preparedInput,
  };
}

module.exports = {
  prepareInput,
  evaluateWithValidation,
};

