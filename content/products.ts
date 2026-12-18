import { refreshableMetric } from "@/lib/metrics";
import type { Product } from "./types";

/**
 * "Live" = has a public liveUrl — the exact field components/project-card.tsx
 * checks to render a card's "Live ↗" link, so this count can never again
 * exceed the number of cards that actually show that link (F13: it
 * previously also counted pypi-only entries, which get an install-command
 * box, not a "Live ↗" link, and the count silently drifted to "12 live"
 * against 9 real links once a second and third PyPI package shipped).
 * PyPI packages are real ships but a different claim ("installable", not
 * "has a live demo") — see content/provenance.md's
 * `derived:products-live-count` entry for the full definition.
 * Repo-only entries (e.g. ShelfSense) still get a card but don't count here.
 * Single source of truth so this stat can never silently drift from the
 * actual product list (see app/projects/page.tsx and
 * components/sections/work.tsx).
 */
export function liveProductCount(list: Product[]): number {
  return list.filter((p) => Boolean(p.liveUrl)).length;
}

/**
 * Wave 13 — the flagship/secondary tiering is retired; every project gets
 * the same card treatment and a full case study. Order = AI/ML depth,
 * scored on four axes (model & representation work · evaluation rigor ·
 * applied-AI system depth · novel technique), most applied-AI-heavy
 * first — the full scoring table lives in
 * reports/wave13-autonomy-density-2026-07-25.md. Metric values come from
 * content/metrics.json (the machine-refreshable store) via
 * refreshableMetric(); labels/values are never hand-typed here.
 */
export const products: Product[] = [
  {
    slug: "triageiq",
    name: "TriageIQ",
    tagline:
      "Reads a new GitHub issue and tells you which component it belongs to, which already-solved issues look like it, and roughly how long it will take to close.",
    liveUrl: "https://triage-iq-orcin.vercel.app/",
    repoUrl: "https://github.com/gaurav-gandhi-2411/triage-iq",
    categories: ["llm-agents", "retrieval", "forecasting", "evals-research"],
    techChips: ["TF-IDF", "BGE + FAISS", "LightGBM", "Groq"],
    // The kubernetes figure (85.99%, vs vscode's 85.82%: within noise, the
    // CIs overlap) — the card shows one number, and k8s is the harder corpus
    // on top-1 (54.84% vs 69.98%), which is the right default for a site
    // whose whole claim is that its numbers are the honest ones.
    metric: refreshableMetric("triageiq:classifier-top3-k8s"),
    figure: {
      kind: "bars",
      rows: [
        { name: "k8s", pct: 85.99 },
        { name: "vscode", pct: 85.82 },
      ],
    },
  },
  {
    slug: "warmer",
    name: "Warmer",
    tagline:
      "A word game you play once a day, where your main clue is how close each guess comes in meaning to the secret word.",
    liveUrl: "https://playwarmer.vercel.app/",
    // Repo (mindmeld) is private — no public repo link until that changes. See provenance.md.
    categories: ["retrieval", "evals-research"],
    techChips: ["Flutter", "sentence-transformers", "Firebase"],
    metric: refreshableMetric("warmer:hinglish-fix"),
    figure: { kind: "dumbbell", from: -0.003, to: 0.813, scaleNote: "0–1 scale" },
  },
  {
    slug: "multimodal-fashion-recommender",
    name: "Multimodal Fashion Recommender",
    tagline:
      "Recommends clothing from a shopper's purchase history, and finds more like any item, using both how it looks and what it is.",
    liveUrl: "https://huggingface.co/spaces/gauravgandhi2411/multimodal-fashion-recommender",
    repoUrl: "https://github.com/gaurav-gandhi-2411/multimodal-fashion-recommender",
    categories: ["vision", "retrieval"],
    techChips: ["CLIP", "SBERT", "InfoNCE", "PyTorch"],
    metric: refreshableMetric("mmfr:recall10"),
  },
  {
    slug: "style-maitri",
    name: "Style Maitri",
    tagline:
      "An AI shopping assistant for Indian weddings that searches 38 indexed store catalogues at once and will not invent a price or a size to make the sale.",
    // Backend (asa-stylist-api) runs min-instances=0 with no keep-warm traffic
    // and a measured cold start of 60s+ (see content/warmup.ts) — routed
    // through the warming bridge instead of straight to the frontend.
    liveUrl: "https://gaurav-gandhi.vercel.app/warmup/style-maitri",
    repoUrl: "https://github.com/gaurav-gandhi-2411/agentic-shopping-assistant",
    categories: ["llm-agents", "retrieval", "vision", "evals-research"],
    techChips: ["LangGraph", "FAISS + BM25", "CLIP", "Groq"],
    metric: refreshableMetric("style-maitri:intent-accuracy"),
    figure: { kind: "bar", pct: 93.8, valueText: "93.8% (n=211)" },
    secondaryMetric: refreshableMetric("style-maitri:catalogue-size"),
  },
  {
    slug: "shelfsense",
    name: "ShelfSense",
    tagline:
      "Forecasts retail demand 28 days out across all 30,490 Walmart product and store lines.",
    repoUrl: "https://github.com/gaurav-gandhi-2411/shelfsense-m5",
    categories: ["forecasting", "evals-research"],
    techChips: ["LightGBM", "Dagster", "M5 dataset"],
    metric: refreshableMetric("shelfsense:wrmsse"),
    figure: { kind: "dumbbell", from: 0.8956, to: 0.5693, scaleNote: "WRMSSE, lower is better" },
  },
  {
    slug: "aetherart",
    name: "AetherArt",
    tagline:
      "Turns a prompt or a photo into a Japanese woodblock print, on a LoRA I fine-tuned to hold that style.",
    // GPU-backed (L4), min-instances=0 — a bare min-instances=1 would run
    // ~$759/mo (see content/warmup.ts). Was routed through the warming bridge
    // instead of the raw Cloud Run URL; also dropped the GCP project number
    // that URL leaks.
    // STATUS 2026-12-17: owner decision to retire the public demo (it was
    // found down the same day: custom domain NXDOMAIN, GCP project billing
    // disabled, Cloud Run URL 5xx). liveUrl is removed and the card reads
    // "Archived" (code stays linked). The warming bridge was removed and
    // /warmup/aetherart now redirects to the case study (next.config.ts).
    // See provenance.md's aetherart:status-archived-2026-12-17.
    archived: {
      decidedAt: "2026-12-17",
      note: "owner decision to retire the public demo; the 2026-12-17 health check had found it down (custom domain NXDOMAIN, GCP billing disabled, Cloud Run 5xx)",
    },
    repoUrl: "https://github.com/gaurav-gandhi-2411/AetherArt",
    categories: ["vision", "evals-research"],
    techChips: ["SDXL LoRA", "ControlNet", "Cloud Run"],
    metric: refreshableMetric("aetherart:vram"),
  },
  {
    slug: "agentgauge",
    name: "AgentGauge",
    tagline:
      "Answers whether rewriting an AI agent's tool descriptions actually made it better at its job, with an A/B harness for MCP servers. The research behind my tool-description paper.",
    repoUrl: "https://github.com/gaurav-gandhi-2411/agentgauge",
    categories: ["evals-research", "llm-agents", "tooling"],
    techChips: ["MCP", "Causal measurement", "Python"],
    // Wave 13: the previous "8 scoring dimensions" claim went stale — the
    // repo's own predictive-validity study falsified the v1 8-axis score
    // and the project rebuilt around a statistical harness. Caught by this
    // wave's metrics-manifest verification pass (see provenance.md).
    // The qwen2.5 figure — the SMALLEST of the three per-family effects, not
    // the headline −28.9pp. The card shows one number, and the conservative
    // one is the right default: the claim is "this defect measurably causes
    // failure", and the weakest effect that still excludes zero is the
    // strongest form of that claim.
    metric: refreshableMetric("agentgauge:blocking-causal-qwen2.5"),
    // Wave 17: live on PyPI (v0.5.3 at agentgauge 7c9f2dd, 2026-10-30) — see
    // provenance.md.
    pypi: {
      packageName: "agentgauge-harness",
      installCommand: "pip install agentgauge-harness",
      badgeUrl: "https://img.shields.io/pypi/v/agentgauge-harness.svg",
    },
  },
  {
    slug: "reclaim",
    name: "Reclaim",
    tagline:
      "Cleans up disk space on Windows and shows you why each item is safe before it cleans; only a fixed list of rebuildable caches is cleaned without a review.",
    liveUrl: "https://github.com/gaurav-gandhi-2411/reclaim/releases/latest",
    repoUrl: "https://github.com/gaurav-gandhi-2411/reclaim",
    categories: ["tooling", "vision", "retrieval"],
    techChips: ["SafetyValidator", "OpenCLIP", "pHash + MinHash", "LightGBM"],
    metric: refreshableMetric("reclaim:honesty-arc"),
  },
  {
    slug: "reviewiq",
    name: "Samidha Reviews",
    tagline:
      "Turns a pile of customer reviews in English and Hinglish into what people actually keep saying.",
    // The product's web app (owner decision 2026-10-30). The API's Swagger UI stays linked
    // from the case study as "Live API docs".
    liveUrl: "https://app.samidhareviews.xyz/",
    repoUrl: "https://github.com/gaurav-gandhi-2411/review-iq",
    categories: ["llm-agents"],
    techChips: ["FastAPI", "Groq", "Tiered routing"],
    metric: refreshableMetric("reviewiq:extraction-eval"),
    figure: { kind: "bar", pct: 78.6, valueText: "78.6%" },
  },
  {
    slug: "gold-rate-tracker",
    name: "Gold Rate Tracker",
    tagline:
      "A PWA that tracks India's 22K gold rate and shows a model forecast of the next official rate. The pretrained forecaster (Chronos-Bolt) lost to a naive flat-hold in my backtest, and its price forecast is not shown.",
    liveUrl: "https://gaurav-gandhi-2411.github.io/gold-rate-tracker/",
    repoUrl: "https://github.com/gaurav-gandhi-2411/gold-rate-tracker",
    categories: ["forecasting", "evals-research"],
    techChips: ["Chronos-Bolt", "GitHub Actions", "PWA"],
    metric: refreshableMetric("gold-rate-tracker:headline"),
  },
  {
    slug: "dealhunter",
    name: "DealHunter",
    tagline:
      "Describe a trip in a sentence and get two itineraries, one picked for price and one for experience, put together by a team of agents.",
    // Backend (agentic-travel-booking-api-prod) runs min-instances=0 with no
    // keep-warm traffic; measured cold start 19.4s (content/warmup.ts).
    // Routed through the warming bridge instead of straight to the frontend.
    liveUrl: "https://gaurav-gandhi.vercel.app/warmup/dealhunter",
    repoUrl: "https://github.com/gaurav-gandhi-2411/agentic-travel-booking-system",
    categories: ["llm-agents"],
    techChips: ["Multi-agent", "Pareto ranking", "SSE"],
    // No metric badge: the only quantifiable claim this card ever carried
    // (a test count) has no admissible committed source as of 2026-08-08 —
    // see content/case-studies/dealhunter.ts's "Test suite" row.
  },
  {
    slug: "tracegauge",
    name: "tracegauge",
    tagline:
      "Scores a Claude Code session on how efficient it was, and shows you where the tokens went to waste.",
    repoUrl: "https://github.com/gaurav-gandhi-2411/tracegauge",
    categories: ["tooling", "evals-research", "llm-agents"],
    techChips: ["Python", "PyPI"],
    pypi: {
      packageName: "tracegauge",
      installCommand: "pip install tracegauge",
      badgeUrl: "https://img.shields.io/pypi/v/tracegauge.svg",
    },
  },
  {
    slug: "adk-tracegauge",
    name: "adk-tracegauge",
    tagline:
      "Fails your build when an agent starts costing more per run, and tells you, every run, the smallest rise it could actually have caught.",
    repoUrl: "https://github.com/gaurav-gandhi-2411/adk-tracegauge",
    categories: ["llm-agents", "evals-research", "tooling"],
    techChips: ["Google ADK", "Bootstrap CI", "PyPI"],
    pypi: {
      packageName: "adk-tracegauge",
      installCommand: "pip install adk-tracegauge",
      badgeUrl: "https://img.shields.io/pypi/v/adk-tracegauge.svg",
    },
  },
  {
    slug: "expense-tracker",
    name: "Expense Tracker",
    tagline:
      "Type what you spent the way you would say it out loud. It files the expense, categorizes it, and predicts where your spending is heading.",
    // Wave 19 (2026-07-31): liveUrl removed. Wave 16 verified this URL live
    // (2026-07-26); it now 404s with DEPLOYMENT_NOT_FOUND — a second,
    // distinct frontend outage since that check. A dead link on the live
    // site is worse than no link. See provenance.md's wave-19 addendum.
    // 2026-11-01: a health check found the backend down too (evidence kept
    // in provenance.md's 2026-11-01 entry). 2026-11-02: owner decision to
    // archive rather than restore, so the card reads "Archived" with the
    // code still linked. See provenance.md's 2026-11-02 status entry.
    archived: {
      decidedAt: "2026-11-02",
      note: "owner decision to stop running it; the 2026-11-01 health checks found backend and frontend down",
    },
    repoUrl: "https://github.com/gaurav-gandhi-2411/expense-tracker",
    // 2026-12-18 (GG decision D): llm-agents restored. Free-text entries are
    // parsed by an LLM (expense-tracker app/parser.py:35-36,59 calling the
    // Groq client at app/llm.py:8,55 @ 96fe738). Retrieval stays off, per
    // provenance.md's q27-d45 entry. See its expense-tracker:llm-category row.
    categories: ["forecasting", "llm-agents"],
    techChips: ["Groq", "Prophet", "IsolationForest"],
    metric: refreshableMetric("expense-tracker:tests"),
  },
  {
    // F12 (2026-09-23): appended at the end, not re-scored against the
    // wave-13 four-axis depth rubric (reports/wave13-autonomy-density-
    // 2026-07-25.md) — out of scope for this addition, see provenance.md.
    slug: "eval-defect-bench",
    name: "eval-defect-bench",
    tagline:
      "A held-out benchmark for a class of silent-verdict-degradation bugs, plus 3 detection baselines (AST, local LLM consensus, frontier judge) that all failed a pre-registered viability gate.",
    repoUrl: "https://github.com/gaurav-gandhi-2411/eval-defect-bench",
    categories: ["evals-research", "llm-agents", "tooling"],
    techChips: ["AST", "Ollama", "Frontier judge"],
    // No metric badge: the honest numbers (0/3 detectors passed the
    // pre-registered gate) have no `.portfolio/metrics.json` manifest in
    // that repo for the weekly refresh to read — same reasoning as
    // DealHunter's own "no metric badge" note above. Sourced instead in
    // the case study's results rows.
  },
];
