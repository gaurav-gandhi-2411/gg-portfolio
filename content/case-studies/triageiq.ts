import type { CaseStudy } from "../types";

// Sources: triage-iq repo (README.md, reports/03_classifier_comparison.md,
// docs/architecture/adr/0009-resolution-predictor-diagnosis.md,
// docs/architecture/adr/0010-conformal-quantile-regression.md,
// docs/architecture/adr/0018-gold-set-train-contamination.md,
// docs/architecture/adr/0028-per-model-eval-audit.md) — see provenance.md's TriageIQ section.
// Numbers refreshed wave 19 (2026-07-31), re-verified 2026-08-05 (site-vs-repo
// reconciliation, see provenance.md's wave-18/19 sections) against README.md's
// current eval table: classifier retrained (ADR-0036, multi-label supervision
// fix, 2026-07-24; was pre-ADR-0036 82.5%/90.4%); CQR coverage (76.2%/74.6% vs.
// 80% target) surfaced for the first time; retrieval Recall@5 corrected twice —
// first by ADR-0032/0033's clean-pool rebuild (the original gold pairs were
// ~80% noise, dominated by a title_sim channel at ~20% precision on vscode),
// then by ADR-0035's harness-bug fix (eval queried title-only against a
// title+body production index) — vscode is no longer "retired". LLM synthesis
// corrected 3-shot -> 4-shot (ADR-0037, 2026-07-30).
// Classifier top-3 and CQR coverage rows corrected 2026-10-23 to triage-iq's
// docs/EVALUATION.md @ 3bcd086: 87.1%/89.8% -> 85.99% (k8s) / 85.82% (vscode)
// (47-class retrain, ADR-0057); 76.2%/74.6% -> 79.71% / 82.7% (post-D7 served
// state, ADR-0064).
// Corrected 2026-10-30 to triage-iq @ 4da3a3c: Stage 4 model llama-3.1-8b-instant ->
// openai/gpt-oss-120b (README.md:192; 4 few-shot examples still built in
// src/triage_iq/prompts/triage_prompt.py:540); resolution row rewritten (served point
// estimate is the training-window median since ADR-0064, README.md:42-43,134); LLM
// synthesis quality row added (README.md:45-46,52).
// Corrected 2026-10-31 to triage-iq @ 81bf315 (claim audit): problem latency/training-set
// wording (README.md:3,115; docs/EVALUATION.md:71,75); stage latencies and class count
// (EVALUATION.md:16,23,31, README.md:38); stage 3 served point = training-window median
// (ADR-0064, README.md:79-82); coverage described as measured, not guaranteed (ADR-0010:33-35,
// 111-112); LLM/grounding scope (EVALUATION.md:42,53, triage.py:290, grounding.py:1-2);
// bake-off LLM tier never evaluated (reports/03_classifier_comparison.md:349); "almost
// entirely" (ADR-0009:91); top-3 vs top-1 gap 16-31pp (EVALUATION.md:7-10); fabrication
// baseline provenance d00b0f5 / cassette e9f8861f (reports/eval_baseline.json, EVALUATION.md:36).
export const triageiq: CaseStudy = {
  slug: "triageiq",
  verifiedAt: "2026-10-10", // fabrication-gate wording re-verified against triage-iq code (provenance.md); other rows last checked wave 19
  title: "TriageIQ",
  dek: "An ML issue-triage assistant for busy open-source maintainers, caught a train/test split bug that had inflated its own error estimate 8×, then found two other leaks nobody was looking for.",
  depth: "full",
  problem: [
    "On a busy open-source repository, a maintainer has to work out, for every new issue that lands: which subsystem does this touch, has someone already reported this, how long will this realistically take to fix, and what should happen next. Doing that by hand doesn't scale past a small team.",
    "TriageIQ automates the first pass. Give it an issue's title and body and it returns a structured triage decision, predicted component, similar past issues, an expected resolution-time range, a priority, and next steps, in about 4.8 seconds at the median when the LLM provider has token headroom (production p50, n=5). Its supervised models see about 11,000 labelled issues from two very different repos, microsoft/vscode and kubernetes/kubernetes, and its similar-issue index holds about 43,000, so its numbers reflect what real, messy open-source data looks like rather than a clean lab set.",
  ],
  approach: [
    "Rather than asking one big model to do everything, TriageIQ runs four independent ML and AI systems in sequence, each doing one job well: (1) a TF-IDF + logistic regression classifier picks the likely component in about 7ms, TF-IDF turns text into weighted word-frequency vectors, a cheap and fast representation; (2) BGE sentence embeddings plus a FAISS index retrieve similar past issues in about 1.6 seconds, most of it CPU query embedding; (3) a resolution-time stage serves the training-window median as its point estimate, with a range built by conformal calibration (a statistical technique that targets a stated coverage rate; on this time-ordered data the rate is measured, not guaranteed) around LightGBM quantile-regression outputs on kubernetes and re-centred on the median for vscode, in about 50–95ms; (4) a Groq-hosted LLM takes all of that structured output and writes it up as a readable plan, in about 3 seconds.",
    "The LLM's job is deliberately narrow: it picks the component (normally from the classifier's top three, with an explicit, declared override option), cites similar issues from the retrieved set, and writes the plan around the served time estimate. A grounding checker then confirms that the plan's component is in the classifier's top three and that every issue it cites was actually retrieved. That is a consistency check, not a correctness check: 20 of the 64 gold-set plans name the wrong component and all 20 pass it.",
  ],
  architecture: {
    intro:
      "Four stages in a fixed pipeline (a TF-IDF and logistic-regression classifier, an off-the-shelf BGE retriever, a resolution-time estimator that serves a training-window median, and an LLM), followed by a verifier that checks the one component (the LLM) capable of making things up.",
    stages: [
      {
        label: "New issue",
        kind: "input",
        detail: "POST /triage { repo, title, body }",
      },
      {
        label: "Stage 1, Component classifier",
        detail: "TF-IDF (1–2gram) + per-repo logistic regression, 47 classes, ~7ms",
      },
      {
        label: "Stage 2, Similar-issue retrieval",
        detail: "BGE-base-en-v1.5 embeddings + FAISS cosine search, top-5, ~1.6s (CPU query embedding)",
      },
      {
        label: "Stage 3, Resolution-time estimate",
        detail:
          "Training-window median point + 80% CQR v2 interval (k8s: around LightGBM Q10/Q90, 79 features; vscode: re-centred on the median), ~50–95ms",
      },
      {
        label: "Stage 4, LLM synthesis",
        detail: "Groq openai/gpt-oss-120b, 4-shot, JSON-schema retry + fallback, ~3s",
      },
      {
        label: "Grounding verifier",
        detail: "checks the plan's component against stage 1's top 3 and its cited issues against stage 2's results",
      },
      {
        label: "TriagePlan",
        kind: "output",
        detail: "component + similar issues + resolution-time interval + priority + next steps",
      },
    ],
    note: "FastAPI on Cloud Run, Prometheus metrics, CI/CD via Workload Identity Federation, models stored in GCS.",
  },
  decisions: [
    {
      title: "TF-IDF + logistic regression over a transformer, for the classifier",
      body: "A bake-off tested TF-IDF against DistilBERT (an LLM few-shot tier was built but never evaluated), before the later multi-label supervision fix (ADR-0036) that raised the shipped model's own headline accuracy. DistilBERT beat TF-IDF on vscode by only 1.2 percentage points of macro-F1, nowhere near the 11-point margin needed to justify 20x the latency, and actually lost on kubernetes by 5.1 points at 35x the latency. At the ~1,500–2,300 training examples per repo it had at the time of the bake-off (the current 47-class model trains on 3,380 / 5,368), TF-IDF's simpler inductive bias (its built-in assumptions about how text maps to labels) generalizes better than a transformer does with that little data.",
      sourceRef: "triageiq:classifier-bakeoff",
    },
    {
      title: "Conformal Quantile Regression, not the model's raw quantile outputs",
      body: "LightGBM can output a Q10–Q90 prediction interval directly, but its raw coverage (how often the true answer actually fell inside the stated range) was unreliable, 74.4% on kubernetes and just 38.2% on vscode, against a nominal 80% target. Conformal Quantile Regression is a distribution-free, post-hoc calibration step that recalibrates those raw quantiles and targets a stated marginal coverage rate, which the raw model output simply didn't have. That guarantee holds only if calibration and live data are exchangeable, which time-ordered issue data is not, so coverage is reported as measured, not guaranteed.",
      sourceRef: "triageiq:cqr",
    },
    {
      title: "Split the data by created_at, not closed_at",
      body: "The original train/test split used each issue's closed_at date, which quietly guaranteed that every issue still open at the cutoff date landed in the test set, meaning test was structurally full of slow, unresolved issues while train was full of fast, already-closed ones. Re-splitting by created_at (when the issue was filed, not when it was closed) dropped mean absolute error from 693 days to 87 days, an 8x improvement that came almost entirely from fixing a methodology bug, not from improving the model.",
      sourceRef: "triageiq:split-fix",
    },
    {
      title: "Report top-3 accuracy as the headline classifier metric",
      body: "The classifier ranks candidate components and the LLM normally picks from its top three, so top-1 accuracy alone understates how useful the classifier is in this pipeline. Reporting top-3 instead of top-1 is a 16–31 percentage-point difference, using the metric that matches how the pipeline consumes the classifier is more honest than picking whichever number looks best.",
      // Points at the kubernetes figure deliberately: it is the lower of the
      // two top-3 numbers, so it is the more conservative evidence for a
      // decision that argues top-3 should be the headline metric.
      sourceRef: "triageiq:classifier-top3-k8s",
    },
    {
      title: "Gate fabrication on Kubernetes, report it on vscode",
      body: "Fabrication, a synthesized plan citing a component or similar issue the retriever and classifier never supplied, is a hard, blocking CI gate on the Kubernetes eval set: the fabrication rate may not exceed the committed baseline, currently 0 of 53 plans, and a separate grounding ratchet tolerates at most 1 of 53 ungrounded plans. The check replays a recorded cassette, so an unrelated change cannot trip it. The vscode set (11 issues) is deliberately report-only, because one plan moves its rate by about nine points, too noisy to block merges without false alarms. Gating only where the sample can support it keeps the gate trustworthy.",
      sourceRef: "triageiq:contamination-adr0018",
    },
  ],
  results: [
    // Split into one row per eval repo on 2026-08-13. This was a single row
    // displaying four numbers behind one sourceRef, which meant no reader
    // following that reference could land on the line backing the number they
    // were actually looking at. sourceRef is a single string by design (see
    // content/types.ts) — one displayed claim, one citation.
    {
      label: "Component classifier top-3 accuracy (vscode), p50 7.0ms",
      headline: true,
      value: "85.82%",
      detail: "top-1 69.98%, 47-class retrain, ADR-0057, fresh test rows (n=423), as of triage-iq's 2026-10-17 evaluation table",
      sourceRef: "triageiq:classifier-top3-vscode",
    },
    {
      label: "Component classifier top-3 accuracy (kubernetes)",
      headline: true,
      value: "85.99%",
      detail: "top-1 54.84%, same shipped model, fresh test rows (n=671), the harder of the two eval corpora on top-1",
      sourceRef: "triageiq:classifier-top3-k8s",
    },
    {
      label: "Resolution-time CQR interval coverage (kubernetes)",
      headline: true,
      value: "79.71%",
      detail: "vs. an 80% nominal target, CQR v2 post-calibration, the served interval (triage-iq ADR-0064); the CQR design decision below gives the earlier raw-model coverage figures",
      sourceRef: "triageiq:cqr-coverage-k8s",
    },
    {
      label: "Resolution-time CQR interval coverage (vscode)",
      value: "82.7%",
      detail: "against the same 80% nominal target; the served vscode interval is centred on the train median and widened by the stored CQR adjustment (ADR-0064), measured on one reconstructed 7-day window",
      sourceRef: "triageiq:cqr-coverage-vscode",
    },
    {
      // Split per eval repo on 2026-08-13. This row previously showed both
      // numbers behind sourceRef "triageiq:retrieval" — a provenance-only ID
      // with no metrics.json entry — which left the two metric entries backing
      // these figures cited by nothing at all, and so silently uncovered by
      // check-card-consistency's Check A.
      label: "Similar-issue retrieval, Recall@5 (kubernetes, related task, clean eval subset)",
      value: "39.39%",
      detail:
        "the ADR-0035 harness fix (title-only queries against a title+body production index) produced 18.0%, later superseded by ADR-0040's truncation/query-instruction fixes at 24.67% measured over the full 150-pair eval population, but a 2026-08-11 audit found ~56% of that population is structurally invalid as a content-similarity test (umbrella issues, causal-only references). 39.39% [27.3, 51.5] (n=66) is the hand-verified, outcome-blind clean subset and is now the project's own headline number for this metric. Three zero-training retrieval-improvement techniques (BM25 fusion, cross-encoder reranking, a stronger embedder) still failed to clear the bar earlier in this chain; reranking made it worse at 190–330x the latency",
      sourceRef: "triageiq:retrieval-recall5-k8s",
    },
    {
      label: "Similar-issue retrieval, Recall@5 (vscode, duplicate task)",
      value: "53.50%",
      detail:
        "vscode's original number was retired after ADR-0032 found the gold pairs were ~80% noise (dominated by a title_sim channel measured at only ~20% precision); ADR-0035's harness fix then corrected it to 50.5%, and ADR-0040's corpus-truncation fix (Lever 1, shipped for both repos) raised it again to 53.50% [46.5, 60.5]",
      sourceRef: "triageiq:retrieval-recall5-vscode",
    },
    {
      label: "Resolution-time point estimate: served median vs. learned model",
      value: "median served: k8s 3.04d · vscode 3.84d",
      detail: "The served point estimate is the training-window median (ADR-0064). The learned model is not served: on k8s it is marginally better on mean error (102.09d vs. 104.23d, +2.06%) but worse on median error (7.28d vs. 3.52d); on vscode it is worse (5.45d vs. 3.53d mean error). The vscode median dates from 2015-16, while current issues resolve in hours. The k8s bucket classifier reached 32.95% [31.29, 34.66] vs. 26.0% for always-majority (+6.95 pp, 95% CI +5.55 to +8.36)",
      sourceRef: "triageiq:resolution",
    },
    {
      label: "LLM fabrication rate (grounding-verified)",
      value: "0.0% (0/53) k8s / 0.0% (0/11) vscode",
      detail: "Committed baseline reports/eval_baseline.json (triage-iq d00b0f5, 2026-10-11, re-recorded cassette). k8s was 1.9% (1/53) on the 2026-09-23 recording; 9.1% vscode was an older audit. This is a consistency check against the pipeline's own inputs, not an error rate.",
      sourceRef: "triageiq:contamination-adr0018",
    },
    {
      label: "LLM synthesis quality (64-issue gold set, one local judge)",
      value: "68.8% (44/64) exact component match · judge 12.09/15",
      detail: "Exact match Wilson 95% [56.6, 78.8]; judge mean 12.09/15 (80.6%), bootstrap 95% CI [11.64, 12.52] over issues. One local judge (qwen3:8b) replaying a recorded cassette, so it does not detect live-provider drift. The judge's component_match is lenient on neighbouring labels, so exact match is the number to quote",
      sourceRef: "triageiq:llm-synthesis-quality",
    },
  ],
  story: {
    title: "Caught a train/test split bug that inflated error 8×, then found two other leaks nobody was looking for",
    body: [
      "An early version of the resolution-time predictor reported a mean absolute error of roughly 682 days, flagged immediately as suspicious rather than accepted at face value. The investigation found the root cause was the train/test split itself: it divided issues by closed_at, the date an issue was closed. That guarantees, by construction, that any issue still open at the cutoff date lands in the test set and every already-resolved issue lands in train. The train set's median resolution time came out to 1.0 day; the test set's came out to 677 days. The model wasn't failing to learn, it had never seen anything like its test set during training.",
      "Re-splitting by created_at (when an issue was filed, which doesn't leak information about how long it took to close) collapsed the MAE from 693 days down to 87 days. That 8x jump was almost entirely a bug fix, not a modeling improvement, and it was documented as exactly that rather than presented as a win.",
      "The same investigation surfaced a separate, subtler problem, a leaky feature: the model's top feature by importance, has_priority (correlation 0.595), turned out to be a label that gets applied during the triage process itself, meaning it wasn't actually available at the moment a real prediction would need to be made. Separately, a routine disjointness-guard build (checking that train and eval data never overlap) turned up a third finding: the judge-eval gold set had been silently contaminated with training data for about three months, affecting 54 of 60 evaluation cases. The contamination was disclosed at the membership level, honestly, rather than trying to compute and publish a \"corrected\" score for numbers that could no longer be fully trusted.",
    ],
    sourceRef: "triageiq:split-fix",
  },
  closing: [
    "If your model's metrics look implausibly bad, or implausibly good, this is the instinct that catches it before it ships: treat a suspicious number as a bug report on your own pipeline first, not a verdict on the model, and keep auditing once you find the first leak.",
  ],
  links: [
    { label: "Try TriageIQ", href: "https://triage-iq-orcin.vercel.app/" },
    { label: "Source on GitHub", href: "https://github.com/gaurav-gandhi-2411/triage-iq" },
  ],
};
