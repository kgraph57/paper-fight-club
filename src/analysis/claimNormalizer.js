const DOMAIN_KEYWORDS = {
  運動: [
    "運動",
    "歩",
    "ウォーキング",
    "筋トレ",
    "有酸素",
    "exercise",
    "steps",
    "activity",
  ],
  睡眠: ["睡眠", "眠", "不眠", "sleep", "insomnia", "nap", "circadian"],
  栄養: ["栄養", "食事", "朝食", "糖質", "タンパク", "protein", "diet", "calorie"],
};

function normalizeWhitespace(text) {
  return text.replace(/\s+/g, " ").trim();
}

function stripUrls(text) {
  return text.replace(/https?:\/\/\S+/gi, " ");
}

function stripLeadPhrases(text) {
  return text
    .replace(/^論文(で|では|によると)[、,:：]?\s*/u, "")
    .replace(/^研究(で|では|によると)[、,:：]?\s*/u, "")
    .replace(/^study( shows| suggests| says)? that\s*/i, "")
    .trim();
}

function normalizeClaimText(text) {
  if (typeof text !== "string") return "";
  let out = stripUrls(text);
  out = normalizeWhitespace(out);
  out = stripLeadPhrases(out);
  out = out.replace(/^[\"'「『]+|[\"'」』]+$/g, "").trim();
  return out;
}

function extractClaimFromSnsText(text) {
  const normalized = normalizeClaimText(text);
  if (!normalized) return "";
  const candidates = normalized
    .split(/[。！？!?]\s*/u)
    .map((line) => line.trim())
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);
  return candidates[0] || normalized;
}

function inferDomainFromClaim(claimText) {
  const claim = normalizeClaimText(claimText).toLowerCase();
  if (!claim) return null;

  let bestDomain = null;
  let bestScore = 0;

  for (const [domain, keywords] of Object.entries(DOMAIN_KEYWORDS)) {
    const score = keywords.reduce((acc, keyword) => {
      return acc + (claim.includes(keyword.toLowerCase()) ? 1 : 0);
    }, 0);

    if (score > bestScore) {
      bestScore = score;
      bestDomain = domain;
    }
  }

  return bestScore > 0 ? bestDomain : null;
}

module.exports = {
  normalizeClaimText,
  extractClaimFromSnsText,
  inferDomainFromClaim,
};

