// Per-claim PUBLIC sources for case studies whose own repo is private (Warmer: mindmeld is private,
// CASE_STUDY_REPO.warmer is null). A claim whose number is also published in a public artifact is
// text-checked against that artifact instead of being listed as "UNCHECKED (private)". Claims whose
// ONLY source is the private repo carry `selfReported` in content and never reach this map.
// Key: "<case-study file>|<sourceRef>".

const PAYLOADS = "https://raw.githubusercontent.com/gaurav-gandhi-2411/mindmeld-payloads/HEAD/evals/warmer";
// Public Hugging Face model card + benchmark dataset card for the shipped fine-tune.
const CARD = "https://huggingface.co/gauravgandhi2411/hinglish-relatedness-sbert/raw/main/README.md";
const BENCH = "https://huggingface.co/datasets/gauravgandhi2411/hinglish-relatedness-benchmark/raw/main/README.md";

const final = { label: "mindmeld-payloads evals/warmer/baseline_report.md", url: `${PAYLOADS}/baseline_report.md` };
const preFix = { label: "mindmeld-payloads evals/warmer/baseline_report_pre-fix.md", url: `${PAYLOADS}/baseline_report_pre-fix.md` };
const separation = { label: "mindmeld-payloads evals/warmer/embedding_separation_report.md", url: `${PAYLOADS}/embedding_separation_report.md` };
const card = { label: "HF model card hinglish-relatedness-sbert README", url: CARD };
const bench = { label: "HF dataset card hinglish-relatedness-benchmark README", url: BENCH };

// adk-cost-correctness scorecards (GG decision B, 2026-12-18): shown on adk-tracegauge's case study,
// but sourced in a DIFFERENT public repo than CASE_STUDY_REPO["adk-tracegauge"], so the repo-path
// check would fetch the wrong repo. Pinned to the suite commit the site quotes (df21da3): the
// scorecards are dated, verbatim run outputs, so later runs must not silently re-target the claim.
const ACC = "https://raw.githubusercontent.com/gaurav-gandhi-2411/adk-cost-correctness/df21da3b8b98647f253523d12068fce6e2f02df3/scorecards";
const accTracegauge = {
  label: "adk-cost-correctness scorecards/2026-12-14_adk-tracegauge_0.11.1_adk-2.15.1_15cases.md @ df21da3",
  url: `${ACC}/2026-12-14_adk-tracegauge_0.11.1_adk-2.15.1_15cases.md`,
};
const accFinops = {
  label: "adk-cost-correctness scorecards/2026-12-14_adk-finops_1.1.0_adk-2.15.1_15cases_2.5-cases-updated.md @ df21da3",
  url: `${ACC}/2026-12-14_adk-finops_1.1.0_adk-2.15.1_15cases_2.5-cases-updated.md`,
};
export const PUBLIC_CLAIM_SOURCES = {
  "adk-tracegauge|adk-cost-correctness:adk-tracegauge-0.11.1": [accTracegauge],
  "adk-tracegauge|adk-cost-correctness:adk-finops-1.1.0": [accFinops],
  "warmer|warmer:hinglish-fix": [final, preFix, card],
  "warmer|warmer:hinglish-baseline": [preFix],
  "warmer|warmer:embedding-separation": [separation],
  "warmer|warmer:hinglish-public-benchmark": [card, bench],
  "warmer|warmer:lora-reframe": [card, preFix],
};

/**
 * Text-presence check of a claim's numeric `tokens` against its public `sources` (union: a token
 * counts if it appears in ANY source). Same verdict shape as the repo-path check in
 * check-metric-freshness.mjs. A fetch failure on every source is UNVERIFIABLE, never "no drift".
 *
 * @param {{tokens: {display: string}[], sources: {label: string, url: string}[], text: string,
 *   fetchText: (url: string) => Promise<string>, matches: (token: object, sourceText: string) => boolean}} p
 */
export async function checkAgainstPublicSources({ tokens, sources, text, fetchText, matches }) {
  const foundIn = new Set();
  const errors = [];
  for (const { label, url } of sources) {
    let body;
    try {
      body = await fetchText(url);
    } catch (err) {
      errors.push(`${label}: ${err.message}`);
      continue;
    }
    for (const t of tokens) if (matches(t, body)) foundIn.add(t.display);
  }
  const where = sources.map((s) => s.label).join("; ");
  if (errors.length === sources.length) {
    return { status: "UNVERIFIABLE", detail: `all ${sources.length} public source(s) failed to fetch: ${errors.join("; ")}` };
  }
  if (foundIn.size === tokens.length) {
    return { status: "CURRENT", detail: `${foundIn.size}/${tokens.length} token(s) confirmed in public source(s): ${where}` };
  }
  const missing = tokens.filter((t) => !foundIn.has(t.display)).map((t) => t.display).join(", ");
  return {
    status: foundIn.size === 0 ? "POSSIBLE_DRIFT" : "PARTIAL",
    detail: `missing [${missing}] in public source(s): ${where} (text: "${text.slice(0, 100)}")`,
  };
}
