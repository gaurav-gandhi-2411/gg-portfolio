# Content Provenance Manifest

Every number, metric, or factual claim rendered on the site carries a `sourceRef` in
`content/*.ts` that matches an ID (`#`) in this file. No source, no ship — claims without a
verifiable citation were omitted, not softened (rule 65b). Built by reading the actual repos on
**2026-07-12**, not from memory and not by trusting the June-12 project inventory without a
spot-check — several numbers had already drifted by a month; corrections are logged below.

**Pinned refs (issue #45):** a Source cell's backtick-quoted path may carry a trailing
`@<sha>` (e.g. `` `data/backtest.json@d41372a` ``), checked by
`scripts/check-metric-freshness.mjs`. Use it ONLY for a file a source repo's own automation
rewrites on a schedule (a bot-refreshed data file, not a human-committed README/report) —
fetching such a file at `HEAD` checks "does the bot's current output still say this," a
moving target that reflags as drift every time the bot runs, instead of "did the site
correctly report what its cited source said." A human-committed file stays unpinned and
fetched at `HEAD` on purpose, so a real future edit still gets caught. See the Gold Rate
Tracker section below for the one citation this currently applies to.

**A file's git-commit date is not evidence its claims were re-verified (wave 19 rule).** Every
`CaseStudy` carries a `verifiedAt` field (`content/types.ts`) separate from git mtime, bumped
ONLY when a human or an explicit audit pass has gone back to the cited source repo(s) and
confirmed the numbers still hold — never by an edit for copy, framing, typos, or anything else
that leaves the numbers untouched. This exists because wave 15's commit `24a258d` touched every
case study's dek/title in a site-wide framing pass ("every number [is] unchanged," per that
commit's own message) two days after triageiq's cited source had already superseded the numbers
the page still showed — the file looked fresh by git-mtime; it wasn't. `scripts/check-metric-
freshness.mjs`'s weekly `metric-freshness` job flags any case study whose `verifiedAt` exceeds 30
days, independent of whether it also finds numeric drift — see that field's doc comment for the
full incident.

**Reconciliation note:** an earlier version of this file (and a `content/provenance-audit.md`)
was produced by a separate session working on this repo concurrently, now closed. Its research
was audited against this pass: most claims matched independently (Warmer, ShelfSense,
Multimodal Fashion Recommender, tracegauge, AgentGauge, TriageIQ's fabrication-rate correction).
Two of its claims were superseded here with fresher/more-precise sourcing — see the ReviewIQ and
DealHunter entries below for what changed and why. `provenance-audit.md` was deleted as
redundant once reconciled into this single file.

Canonical resume: `.assets/resume-sources/canonical-resume.pdf` (gitignored raw copy; the
git-tracked public copy is `public/resume.pdf`), MD5 `6aec7861c1e5cf8c1ba4bece5e3beed8`,
file-dated 2026-06-12. Confirmed identical to the file GG most recently placed in
`C:\Users\gaura\Downloads\Gaurav_Gandhi_Resume.pdf` by MD5 hash.

**Wave 10 resume rework (2026-07-17):** `public/resume.pdf` now serves the reworked two-page
resume (MD5 `f37fc9454ac3360dddfb34036221bd6b`, built from
`.assets/resume-sources/Gaurav_Gandhi_Resume_2026.docx`, gitignored master). The canonical
2026-06-12 PDF above is **unchanged** and remains the sole source of career facts (roles,
dates, titles, education, contact) — the rework changed presentation and project content
only; project metrics come from this file's own sourced entries. Full change log + metric
sources: `reports/resume-rework-2026-07-17.md`.

## Contact / identity

| ID | Claim | Source |
|---|---|---|
| `resume:contact-email` | `gauravgandhi429@gmail.com` | Resume PDF p.1 header; GG's explicit choice over the secondary address (2026-07-12 conversation) |
| `resume:contact-linkedin` | `https://www.linkedin.com/in/gauravgandhi03/` | Resume PDF p.1 header hyperlink annotation, extracted via PDF `/Annots` `/URI` (anchor text alone was not machine-readable as plain text) |
| `resume:contact-github` | `https://github.com/gaurav-gandhi-2411` | Resume PDF p.1 header hyperlink annotation, same extraction method |

## Hero stats

| ID | Claim | Source |
|---|---|---|
| `resume:indium-ds-docunderstanding` | "50M+ documents", "144 A100 GPUs", "$10M+ in annual cost savings", "95%+ field accuracy" | Resume PDF p.1, Indium Software → Data Scientist (Jun 2024–May 2025), bullet "Document-Understanding Transformer at Production Scale" |
| `resume:indium-senior-vit` | "~70%" | Resume PDF p.1, Indium Software → Senior Data Scientist (Uber AI via Indium), ViT dual-threshold verification bullet: "Automated roughly 70% of earner document verification". |
| `derived:products-live-count` | "N projects · N live" (currently 14 projects · 9 live) | Mechanically derived as of 2026-07-16 — was previously a hand-typed `"9"` string in `content/site.ts` that could silently drift from the actual product list (a wave-4 review found a design exploration computing "10" from a naive `products.length`, which is what surfaced this). Computed at build time via `liveProductCount()` in `content/products.ts`: entries with a set `liveUrl` field only — the exact field `components/project-card.tsx` checks to render a card's "Live ↗" link, so the count and the visible links can never disagree. ShelfSense and pypi-only entries (AgentGauge, tracegauge, adk-tracegauge) are repo/install-only and excluded, though still shown as a card. **F13 (2026-09-23):** the definition previously also counted a set `pypi` field ("liveUrl OR pypi"), which was correct when only one product (AgentGauge) had a pypi field (8 web demos + 1 package = 9, matching 9 real "Live ↗" links at the time) but silently drifted to "12 live" against 9 cards once tracegauge and adk-tracegauge shipped as pypi-only packages with no liveUrl — pypi packages get an install-command box on the card, never a "Live ↗" link. Fixed to count `liveUrl` alone, the single field both the stat and the card's link read. One function is the single source of truth — the number can never drift from the array again. **Retired from the hero at GG's launch review** — the hero's own stat row duplicated `/projects`' "N projects · N live today" line and, worse, sat alongside `HeadlineStats`' $10M+/~70%/50M+ row with no explanation of why two stat rows disagreed. `liveProductCount()` stays; it is still what `/projects`, `app/projects/page.tsx`, and `components/sections/work.tsx` read. |
| `derived:warmer-puzzle-count` | "N+ daily Warmer puzzles shipped" (wave 5, replaces the retired 50M+/$10M+ employer-derived hero stats) | Live server fetch, not a hand-typed number: `getWarmerPuzzleNumber()` (`lib/live-data.ts`) reads the public `mindmeld-payloads` manifest (`raw.githubusercontent.com/gaurav-gandhi-2411/mindmeld-payloads/main/manifest.json`), same source and function already used and verified in wave 3 (`reports/wave3-live-stats-budget-2026-07-12.md` — confirmed Puzzle #31 on 2026-07-12). ISR-revalidated every 6h, fails soft to `"—"` in `components/sections/hero.tsx` if the manifest is unreachable — never a stale or fabricated number. |
| `derived:research-paper-count` | "1 research paper in progress" | `researchPaperCount(researchPapers)` in `content/research.ts` — `researchPapers.length` against the single array already sourced in this file (the AgentGauge paper, `agentgauge:paper-md`, status `working-paper`). Mirrors `liveProductCount`'s pattern: one function, one array, can't drift. **Retired from the hero in wave 10** (GG's feedback on the stat set) — the count function remains for potential reuse. |
| `derived:career-years` | "N years in data science & ML" (currently 5) | Computed at build/ISR time in `components/sections/hero.tsx` `careerYears()`: whole years elapsed since Jul 2021, the start of the first data-science role on the resume (TCS Data Engineer, "Jul 2021 – Jul 2022" — `content/experience.ts` dateRange, itself resume-sourced via `resume:tcs-pipelines`). Same drift-proofing rationale as `derived:products-live-count`: a computed floor, never a hand-typed number that ages. **Retired from the hero at GG's launch review**, same PR as `derived:products-live-count` above — explicitly named in his feedback as a number that was agreed to be dropped and came back. `careerYears()` is deleted with its only caller rather than kept for reuse; nothing else on the site states career length as a number. |

## About / skills

| ID | Claim | Source |
|---|---|---|
| `resume:skills` | Skill chip list (LoRA/QLoRA, RAG, LangGraph, Transformers, Diffusion, Two-Tower/Contrastive, Ray/DeepSpeed, LLM-as-Judge, NL2SQL, FastAPI/GCP) | Resume PDF p.2, "Key Technical Skills" section — curated down to 10 chips from ~30 listed skills |
| `about:q27-d8-real-people` | About paragraph 2 drops "and used by real people": now "something deployed and evaluated". History: no usage figure or user count for any product is sourced anywhere in the audit or the repos; the Warmer and Expense Tracker pages say the products are paused or offline (#368). No other about-page or work-lede line repeats the claim (`git grep -i "real people\|used by"` over app, content, lib, components found only content/about.ts:17) | gg-portfolio `content/about.ts:17` @ `d8fb89e`; absence only (a sweep of those terms in app, content, lib, components). Changed 2026-12-17 (Q27 D8, states-less). |
| `about:q27-d9-baseline-beat-model` | About paragraph 3 and the work lede now say the simple baseline beat "a pretrained forecasting model" (was "my forecasting model" and "my model"). Narrower than the table's "my first model": the model that lost to the naive baseline was Chronos-Bolt-Tiny, loaded zero-shot from a pretrained checkpoint with no training step, so "my" was wrong, and no source states it was the first model tried. The page no longer implies the latest forecast failed to beat the baseline | gold-rate-tracker `docs/ARCHITECTURE.md:67` ("loaded zero-shot via from_pretrained, there is no training step for the price forecast"), `docs/adr/012-naive-headline-chronos-companion.md:24` (Chronos-Bolt-Tiny does not outperform naive hold), `docs/adr/064-next-fix-model-and-direction-signal.md:11` (Chronos-Bolt 17% worse than flat-hold) @ `1076356e5ddcb8ec3e9eaece415c509bc791b860`; gg-portfolio `content/about.ts:18,25` @ `d8fb89e`. Changed 2026-12-17 (Q27 D9, states-less). |

## Experience bullets

All Experience bullets are verbatim/near-verbatim from the resume, cited individually in
`content/experience.ts` via `sourceRef`. Single source for all: Resume PDF p.1, "Professional
Experience" section.

| ID | Company / role |
|---|---|
| `resume:indium-senior-lead` | Uber AI via Indium, Lead Data Scientist, team and hiring bullet. Team size (5-person, also in the home meta description and the About paragraph): owner-stated, 2026-10-31 |
| `resume:uber-lead-platform` | Uber AI via Indium, Lead Data Scientist, document-verification platform bullet |
| `resume:indium-senior-finetune` | Uber AI via Indium, Senior Data Scientist, Qwen LoRA/QLoRA fine-tuning bullet |
| `resume:indium-senior-vit` | Uber AI via Indium, Senior Data Scientist, ViT dual-threshold verification bullet |
| `resume:indium-senior-copilot` | Uber AI via Indium, Data Scientist, multi-agent RAG and NL2SQL copilot bullet |
| `resume:indium-ds-docunderstanding` | Uber AI via Indium, Senior Data Scientist, document-understanding transformer bullet |
| `resume:indium-ds-recommender` | Indium — Data Scientist, session-aware recommender bullet |
| `resume:fedex-anomaly` | FedEx — Decision Scientist, anomaly-detection bullet |
| `resume:fedex-forecasting` | FedEx — Decision Scientist, SARIMA forecasting bullet |
| `resume:tcs-pipelines` | TCS — Data Engineer, GCP ETL pipelines bullet |

## Research

| ID | Claim | Source |
|---|---|---|
| `agentgauge:paper-md` | Paper title + abstract, "Tool-Description Quality Is Not One Axis" | `agentgauge/docs/paper/paper.md` lines 1, 7–13 (full draft + compiled LaTeX/PDF exist; arXiv ID is an explicit `TO FILL after upload` placeholder in `README.md:172` @ `7c9f2dd`, and neither paper has been submitted anywhere — ships as `working-paper`; no Tier-2 paper found anywhere in the repo) |

## Products

### Warmer

| ID | Claim | Source |
|---|---|---|
| `warmer:hinglish-fix` | Hinglish Spearman correlation -0.003 → 0.813 | Both endpoints pinned in `content/metrics.json` against the same file/line at two commits: pre-fix `mindmeld/generator/evals/reports/baseline_report.md:24` @ `675994d` (2026-07-10, first commit of this eval harness — no earlier history exists), post-fix same file/line @ `16f35d1` (2026-07-18, after the script-mismatch fix, a later LoRA fine-tune, and the far-tier RNG fix that regenerated the eval items, 0.800 → 0.813). Root cause narrative in `mindmeld/spec-hinglish-fix.md:4,6-7`. Corrected 2026-08-12: this row previously cited an intermediate 0.639 (the value right after the script-mismatch fix alone, before the LoRA fine-tune pushed it to 0.813 — see case-studies/warmer.ts's result detail) via a stale `PLAN.md:265-273` reference that no longer resolves at HEAD; 0.813 is the number displayed everywhere on the site (metrics.json, products.ts, the case study, resume content, the gh-profile banner) and is what this row now matches. |

Live URL `https://playwarmer.vercel.app/` — `mindmeld/README.md:78-79`. Repo confirmed via
`git remote -v` → `github.com/gaurav-gandhi-2411/mindmeld`. Product renamed from "Mindmeld" to
"Warmer"; repo folder/Firebase project ID keep the legacy name deliberately
(`mindmeld/README.md:1,7-8`).

**Wave 2 link-check finding (2026-07-12):** the `mindmeld` GitHub repo is **private**
(`gh repo view` succeeds authenticated; unauthenticated `curl` gets 404 — confirmed via
`gh repo view gaurav-gandhi-2411/mindmeld --json visibility` → `PRIVATE`, the only private repo
among all products referenced on this site). The repo link was removed from Warmer's card —
shipping a link that 404s for every visitor is worse than no link. Flagged to GG as an open
decision (make it public, or leave it link-less) rather than assumed.

`warmer:hinglish-fix` also backs the flagship-card story line: the root cause was a
script-mismatch (the swapped-out model was trained on Devanagari Hindi, not romanized/Latin-script
Hinglish) — `mindmeld/spec-hinglish-fix.md:6-7`.

### Style Maitri

| ID | Claim | Source |
|---|---|---|
| `style-maitri:intent-accuracy` | **SUPERSEDED, reverted 2026-08-05 — see Wave 19's evidentiary-audit section below.** 93.8% intent-parsing accuracy (n=211), not 94.4%/n=378. | `agentic-shopping-assistant/reports/final_scorecard_2026-07-12.txt:109` @ `db4a6ed`: `intent all-exact    93.8%  (min 88.0%, n=211) PASS`. **Corrected 2026-11-01:** this cell previously cited commit `57e7e60` (a pre-squash branch commit that is not on master; `db4a6ed` is the merge commit that landed the file, which is byte-identical there) and carried an `UNVERIFIABLE` label that belonged to the superseded 94.4%/n=378 figure, not to 93.8%, which is committed and checkable. **History (superseded, not current):** a wave 19 pass (2026-07-31) briefly published ~~94.4% / n=378~~ from `reports/model_eval_20260731T060759Z.md:7`, a gitignored, never-committed report. A wave 20 search (2026-07-31) of every git-tracked file in `agentic-shopping-assistant` for "94.4" or "378" in an eval-accuracy context found no committed artifact containing that figure, and the site was reverted to 93.8%/n=211 on 2026-08-05. |
| `style-maitri:catalogue-size` | 88,947 items across 38 indexed stores (as of 2026-12-05). **Corrected 2026-12-17 (owner decision, GG):** this replaces 52,494 items across 8 stores, a 2026-07-12 snapshot. "Indexed stores" is the source's own wording: the per-store eligible counts were not measured, so 38 is the indexed-store count, not a count of stores each known to contribute a searchable item. The earlier ~112K/42-store figure stays rejected (gitignored, never-committed source); this one is committed on master. | `agentic-shopping-assistant/README.md:46` @ `3052a8e` (master): `The live product searches 88,947 items from 38 indexed stores (89,407 indexed, 460 excluded as` (wraps to `non-fashion; as of 2026-12-05)`). Primary measurement: `agentic-shopping-assistant/reports/served_index_2026-12-05.md:8-9` @ `0941e6c` (the #146 squash commit on master; not the pre-squash branch commit `b9c3dc9`, which is not an ancestor of master): `:8` `Indexed rows: 89,407 ... Excluded by the fashion allowlist at query time: 460 (0.51 %). Searchable (eligible): 89,407 - 460 = 88,947.`; `:9` `Stores: 38 indexed stores ... The per-store eligible counts were NOT measured ... so "38 stores" means indexed stores`. The README line is the cited one because it carries both numbers on one line, which the single-line freshness check needs. **History (superseded, kept for the record):** Held 2026-08-05 to 2026-12-17 (the 2026-08-05 revert, see Wave 19's evidentiary-audit section below): 52,494 items across 8 stores, not 112,425/42. Previous source cell: `agentic-shopping-assistant/reports/soldout_filter_fix_2026-07-12.txt:28-29` @ `db4a6ed`: `Catalogue size: 61,883 -> 52,494 items (-9,389 net; the gross Shopify drop of 10,194 is partly offset by normal Phase-A cleaning variance across all 8 stores, not just the 4 re-synced ones).` This is a 2026-07-12 snapshot; note that "all 8 stores" on line 29 qualifies the cleaning variance, and the item total is on line 28. The unified roster has since grown to 42 stores (`tests/test_unified_index.py:184-196` @ `e1bc192`, the `_VALID_STORES` set; `test_unified_catalogue_spans_all_live_stores` at `:77-104` asserts the on-disk index matches it), and no committed file states an item count for the 42-store index. **Corrected 2026-11-01:** this cell previously attributed 52,494 to `reports/final_scorecard_2026-07-12.txt` (that file does not contain it) at commit `57e7e60` (a pre-squash branch commit not on master), and named a test, `test_store_roster_matches_expected`, that no longer exists; the roster test is `test_unified_catalogue_spans_all_live_stores`. **History (superseded, not current):** a wave 19 pass (2026-07-31) briefly published ~~112,425 items / 42 stores~~ from `data/processed/unified/catalogue.parquet` (gitignored; pandas read: 112,425 rows, 42 unique stores). The 112,425 count has no committed source (a wave 20 `git ls-files \| xargs grep` for "112,425"/"112425" found no hits), so the site was reverted to 52,494 / 8 stores on 2026-08-05; the store *list* stayed corrected to the 8-store roster below. **Open tension not resolved here:** the 42-store count has a committed regression test behind it (unlike the item count), so it sits in a different evidentiary tier; GG's 2026-08-05 revert treated both as one claim. |

**Correction vs. spec.md:** the spec's brand name "StyleMaitri" and figure "52–68K items" don't
match the repo. Live branding (frontend metadata, live domain) is **"Style Maitri"** (two
words) — `frontend/app/layout.tsx:25-36`, `brands/unified.yaml:1,9`. No "68K" figure exists
anywhere in the repo; the historical high was 61,883 (now superseded). The spec's eval numbers
(96.9%/87.5%) are from a 2026-05-15 harness, superseded by the 2026-07-12 numbers above.

**Superseded from the earlier concurrent-session pass:** that pass used `BRANDS.md`'s "~51K
items" figure — `BRANDS.md` is itself flagged stale in my research (last touched 2026-06-07,
pre-dates the 2026-07-12 sold-out-filter rebuild). Used the fresher, dated
`soldout_filter_fix_2026-07-12.txt` figure (52,494) instead, plus the intent-accuracy metric
(93.8%) which the earlier pass didn't surface at all. Live URL `https://stylemaitri.vercel.app`
confirmed 200 in `reports/prelaunch_hardening_2026-07-12.md:63`.

| ID | Claim | Source |
|---|---|---|
| `style-maitri:garment-normalizer` | Deterministic, rule-based garment-type normalizer resolving inconsistent product titles across store catalogues into one canonical taxonomy (garment type + category + confidence score), no LLM | `agentic-shopping-assistant/src/catalogue/normalizer.py` @ `e1bc192` — module docstring lines 1–25 labels it "GarmentNormalizer" (`:2`); actual callable is the function `normalize_garment_type()` at line 274 (there is no `class GarmentNormalizer` — verified via grep, zero hits — "GarmentNormalizer" is the module's informal/doc name, not a literal identifier, so the card copy describes what it does rather than naming a class that doesn't exist). The case study's example, "TraqEase Sweatpants Black" → joggers, is docstring `:23` and the merge rule `:116` (`\bjoggers?\b\|\bsweatpants?\b`). **Corrected 2026-11-01:** the function was cited at line 155 and the docstring at lines 1–19; the case study's earlier "kurta / kurti / tunic" example was wrong, because the normalizer keeps those as three separate types (`:123-124,161`). |

### TriageIQ

| ID | Claim | Source |
|---|---|---|
| `triageiq:classifier-top3-k8s` / `triageiq:classifier-top3-vscode` | Component classifier top-3 accuracy: k8s 85.99% (docs/EVALUATION.md:9), vscode 85.82% (docs/EVALUATION.md:7); top-1 secondaries 54.84% / 69.98% sit one line below each. **Split 2026-08-13** from the single `triageiq:classifier-top3` entry, which anchored a four-number claim to one line and so could not be correct for more than one of them. | **Correction 2026-10-23:** 87.1% (k8s) / 89.8% (vscode) → 85.99% [83.16, 88.41] (n=671) / 85.82% [82.17, 88.82] (n=423), `triage-iq/docs/EVALUATION.md:9,7` @ `3bcd086` (47-class retrain, ADR-0057; the superseded 87.1%/89.8% table was README.md:78-82 @ `4614dd1`; triage-iq 91282bb, 2026-10-17, moved the detail to docs/); top-1 60.5% / 76.5% → 54.84% / 69.98% (`EVALUATION.md:10,8`). See "Correction 2026-10-23" at the end of this file. **Corrected 2026-10-31:** line refs re-read at `81bf315`, unchanged (`docs/EVALUATION.md:7-10`: 85.82% / 69.98% / 85.99% / 54.84%); `content/metrics.json` `commit_sha` bumped `3bcd086` → `81bf315`. **Wave 19 correction (2026-07-31):** retrained via a one-vs-rest multi-label supervision fix, landed 2026-07-24 — `triage-iq/README.md:78-82`, `docs/architecture/adr/0036-classifier-multilabel-supervision-fix.md`. Prior value (82.5%/90.4% top-3) is superseded, was current at the case study's 2026-07-26 writing but the fix had already shipped by then — see the wave-19 provenance-failure note below. |
| `triageiq:cqr-coverage-k8s` / `-vscode` (split 2026-08-13) | Resolution-time interval coverage after Conformal Quantile Regression: 79.71% (k8s) / 82.7% (vscode) vs. an 80% nominal target | **Correction 2026-10-23:** 76.2% / 74.6% → 79.71% [77.94, 81.38] (held-out n=2,095) / 82.7% [78.5, 86.2] (n=370), `triage-iq/docs/EVALUATION.md:30,35` @ `3bcd086`; the old figures were measured on the pre-D7 served state (EVALUATION.md:57). The vscode figure is one reconstructed 7-day window, not a guarantee. **Corrected 2026-10-31:** line refs re-read at `81bf315`, unchanged (`docs/EVALUATION.md:30,35`); `content/metrics.json` `commit_sha` bumped `3bcd086` → `81bf315`. The pre-D7 76.2% / 74.6% are committed at `triage-iq/reports/cqr_conformal_adjustments.snapshot.json:11,40` @ `81bf315` (0.7617 / 0.7459); the earlier `data/models/cqr_conformal_adjustments.json` citation and `README.md:94,98` no longer resolve at that SHA. Issue #45 fix: this results row previously shared `sourceRef: "triageiq:cqr"` with the CQR *design-decision* text below, which cites the ADR's earlier exploratory numbers (76.6%/74.1% for a different calibration split), not this shipped, README-matching figure — a wrong-sourceRef bug of the same shape already fixed once for `gold-rate-tracker:headline` (see the wave-20 correction note under "The metrics.json layer" below). This row already existed as a `content/metrics.json` entry with this exact source; it just never had a matching parseable provenance.md row for the case-study claim checker to resolve against. |

**Correction vs. spec.md:** spec claimed "fabrication-gated CI (3.1% measured, hard gate)" — wrong
on every count. Grounding-verified fabrication rates as of that 2026-07-12 audit were **1.9% (k8s) / 9.1% (vscode)**
(stale; current values are in the gate-status paragraph below; not a blended 3.1%), per `triage-iq/README.md:103-104`; per
`triage-iq/docs/architecture/adr/0028-per-model-eval-audit.md:156-160` it is explicitly
"informational-only... pending an observation window before any promotion to a hard gate" —
true on 2026-07-12, **superseded since** (see the gate-status paragraph below). (This matches the earlier concurrent-session pass's independent
finding — cross-confirmed by two separate reads.) Also corrected in the same 2026-07-11/12 audit:
the previously-quoted retriever Recall@5 (36.7% vscode) was inflated by a proxy-task measurement
bug; the honest product-task number is 22.4% (vscode) / 23.5% (k8s) — see
`triage-iq/docs/architecture/adr/0030-phaseC-product-task-feasibility.md`. Used the classifier
metric instead as a clean, current, positive, fully-corrected number.

**Fabrication gate status (re-verified 2026-10-10 against triage-iq code, `main` @ `877af11`,
not just README/ADR text; line numbers and baseline provenance re-read 2026-10-31 at `81bf315`, see the bracketed corrections):** the "informational" wording above is superseded. Scope is
**Kubernetes only**, with two separate bounds. (1a) Quality gate:
`eval/test_quality_regression.py:155-172` [was 151-169] `test_k8s_no_fabrication` asserts
`rate <= baseline["per_repo"]["kubernetes/kubernetes"]["fabrication_rate"]`; the bound is the
committed `reports/eval_baseline.json` rate and moves with that file. It is **0.0 (0/53) at
`877af11`** (set by `cd2934f`, 2026-10-08; it was 0.0189 = 1/53 at `bcb1fca`, 2026-09-23) [at `81bf315` the baseline was rewritten by `d00b0f5`, 2026-10-11, for the re-recorded cassette `e9f8861f`; value still 0.0, `reports/eval_baseline.json:23,39`], so it
currently fails on any fabrication. (1b) Grounding ratchet: `eval/test_invariants.py:868-880` [was 854-866; shared helper at 851-865]
`test_grounding_ratchet_k8s` asserts `ungrounded_count <= baseline_count`, with
`_GROUNDING_BASELINE` k8s `ungrounded_count` **1** of 53 (ADR-0061), a looser bound. (2) Both
run in `.github/workflows/eval-gate.yml` jobs with no `continue-on-error` (only a comment mentions
it, line 20; blocking since PR #57, ADR-0044), and branch protection on `main` requires both
contexts ("Structural invariants (no LLM)", "Quality regression (cassette-replayed judge)"); the
latest `main` run (`877af11`) concluded success [at `81bf315`: eval-gate run 41116427538, success]. (3) **microsoft/vscode is report-only**:
`test_vscode_no_fabrication` (`test_quality_regression.py:125-152` [was 121-148]) and
`test_grounding_ratchet_vscode` (`test_invariants.py:883` [was 869]) assert nothing at n=11 (ADR-0058). So
triage-iq's README figures (`README.md:128-129` [no longer resolves; now `docs/EVALUATION.md:41`], 0.0% (0/53) k8s, 0.0% (0/11) vscode) match the
current baseline, but its "hard zero-tolerance gate" label is loose: vscode is not gated and the
k8s grounding ratchet tolerates 1/53; the site states the code-accurate scope. No test plants a fabricated
claim to prove the gate fails (the failure path is the `assert`s above, and ADR-0061 records the
ratchet firing 1 > 0 on the 2026-09-23 recording); the gate tests were not run locally (they need
GCS-hosted models behind CI's workload identity).

| ID | Claim | Source |
|---|---|---|
| `triageiq:contamination-adr0018` | Disjointness guard caught 3 months of silent train/eval contamination in the gold judge set (54/60 cases affected, two independent root causes), fixed the split-loading logic, declined to fabricate an inflation-magnitude estimate | `triage-iq/docs/architecture/adr/0018-gold-set-train-contamination.md` — root causes lines 22–55, blast radius lines 61–69, fix lines 98–108 |

This is a genuine continuous "eval-integrity arc," not three unrelated fixes strung together:
ADR-0028 (the fabrication-rate audit) opens by naming ADR-0018 as the pattern that motivated a
systematic audit (`0028-per-model-eval-audit.md:9-23`) and says it found "2 new contamination
leaks... that ADR-0018 doesn't cover" (line 19); ADR-0030 explicitly corrects/completes an
ADR-0028 finding (retrieval-recall measurement). Full chain verified by an independent research
pass before use in card copy.

### DealHunter (agentic-travel-booking-system)

| ID | Claim | Source |
|---|---|---|
| `dealhunter:ci-gates` | Deterministic replay suite, per-run cost accounting — no specific test count asserted, since no committed artifact exists for one as of 2026-08-08 (checked: cited sources, 4 root docs, 5 docs/ files, CONTRIBUTING.md, WORKFLOW.md, GitHub commit/PR search — see wave-21 note below). Retires `dealhunter:test-coverage` (below and in this file's wave-18/19/20 history): its last live-measured count (727) was never committed anywhere, and the site had been citing it via a since-fixed false-positive substring match | `agentic-travel-booking-system/README.md:115-120` (lint/typecheck/test commands + "Eval harness (planner golden set, VCR replay)"); per-run cost accounting: `apps/api/evals/optimizer/runner.py:262` (`"cost_usd_estimate": cost_est`), `apps/api/src/travel_agent/observability/pricing.py:47` (`def compute_cost(`) @ `c1b6d86` |

**Correction, two rounds:** spec/inventory's original "demo-haiku: 24/24 completion, coherence
4.625" describes an LLM profile removed from the live product on 2026-06-19 (commit `464e004`,
"remove Haiku [DEMO]") and was itself superseded same-day even before removal — see
`docs/evals/baselines/README.md:10-22`. My first replacement candidate ("Wave 2 canonical
baseline: 100% (31/31)") was accurate but n=31 is small enough that a bare 100% risks reading as
cherry-picked (rule 93: n<50 needs care). The earlier concurrent-session pass flagged this exact
risk and proposed swapping to a test-coverage metric instead — but sourced it to
`README.md:118`'s **"249 tests, ~90% coverage,"` which is itself a stale line (confirmed stale
independently in my June-12 inventory read, and reconfirmed here directly against
`CURRENT_STATE.md` and a live pytest collection). Kept their metric-type instinct (avoid a
small-n percentage), swapped in the actually-current number. **Superseded by Wave 21 (below):**
no test count is shown on the page; this paragraph is retained as history only.

### ShelfSense

| ID | Claim | Source |
|---|---|---|
| `shelfsense:wrmsse` + `shelfsense:wrmsse-baseline` (split 2026-08-13) | WRMSSE 0.8956 → 0.5693, 36% reduction | `shelfsense-m5/README.md:7`, `reports/leaderboard.md:233`. No content changes since 2026-05-17 (later commits touch CI and the metrics manifest only), re-confirmed 2026-11-01 @ `8454e4f` |

No live deployment exists for this project (batch/local pipeline only per
`shelfsense-m5/README.md:315-358`, "Reproduce": local CLI and Docker Compose only) — card shows repo link only, no live-link
claim made.

### ReviewIQ

**Copy consistency pass (2026-10-05, fix/reviewiq-site-copy-hindi-models):** site copy aligned to review-iq's current source of truth. Re-verified against `review-iq/eval/results.json` (blob `c3f3e43dbcd65d1a28a28441ac462ead9ea552bf`, `generated_at 2026-09-19T21:59:11Z`, main at `c686211a8bf69eead5d6bff468d82e0fb4f633c0`, re-verified 2026-10-10): `groq_model_small openai/gpt-oss-20b`, `groq_model_large openai/gpt-oss-120b`, `per_language` has only `en` (n=27) and `hi-en` (n=16), `overall_ci_95` n=43 [0.7324, 0.8294]. `README.md` (blob `fe1e3242a819c0f520542243a6157b1562bf03c7`) line 13 and lines 452-467: English and Hinglish supported, Devanagari Hindi NOT supported (retired scope, ADR 0022 `docs/architecture/adr/0022-hindi-retirement.md`, blob `c5d7dffa1ec94b89bc4ca569590ba58eb0529686`); line 314: primary LLM `openai/gpt-oss-20b` / `openai/gpt-oss-120b`; lines 135-137, 254: llama models retired (the remaining llama mentions, lines 84 and 412, are stale in review-iq's own README and not used as a source). **Corrected 2026-11-01:** those README line numbers had drifted at review-iq `1950d81e2e1a10f9a397b6ffd96ae7ac67075386`: the models are at `README.md:319` (314 is the "## Tech stack" heading), the language-scope block is at `README.md:443-472` (not 452-467), the llama row is at `README.md:259` (254 is blank), and the "lines 84 and 412 are stale" statement no longer holds (84 now reads `openai/gpt-oss-20b`, 412 is test coverage, and `README.md:417` says the llama models were "retired 2026-08-16"). Line 13 still resolves. Removed "Hindi" as a supported language and the llama model names from `content/products.ts` and `content/case-studies/reviewiq.ts`; the caveat row is now framed as retired scope, and `content/metrics.json`'s `value` dropped "(threshold 76%)" (it renders on the OG image and non-figure cards; the gate now appears only beside the CI). Guarded by `lib/reviewiq-copy.test.ts`. Résumé files untouched (still carry the old 83.8%/Hindi wording; GG owns them).

| ID | Claim | Source |
|---|---|---|
| `reviewiq:extraction-eval` | 78.6% overall extraction accuracy, n=43 (27 en, 16 hi-en), displayed as "78.6% (95% CI 73–83%, n=43, eval 2026-09-19)"; the gate (76% in `eval/report.md:5`) is not rendered as a number on the site, the drawer detail says only "PASS on review-iq's own CI regression gate" (GG rule: a bare gate number may only render alongside its CI) | `review-iq/eval/report.md:5,11-12`, `review-iq/eval/results.json`, generated 2026-09-19, commit `e7186c9` |

**Correction, including a disagreement with the earlier concurrent-session pass:** that pass
kept 85.8% as "verified as originally drafted, no correction needed," sourced to
`README.md:135-147`'s versioned results table. That table's 85.8% row is labeled `v0.4.0` —
a **historical, superseded row in the same table** (the newest row, `v0.5.0`, shows 84.4%). The
live, dated eval artifact (`eval/report.md`, generated 2026-07-06) shows the current number is
83.8%, against a gate threshold **deliberately lowered from 85% to 83%** in commit `13a4422`
(2026-07-06) — documented rationale in `review-iq/eval/runner.py:23-28` ("free-tier reality...
every per-language gate still holds ≥80%"). Used the current, live-eval-sourced 83.8% figure,
not the superseded table row.

**Correction 2026-09-23 (issue #123, genuine drift confirmed by the weekly metric-freshness
check):** `eval/report.md` was regenerated 2026-09-19 (commit `e7186c9`) and its current content
no longer matches the 83.8%/86.2%/80.7%/80.9% figures above at all — the report now reads
"## Overall: 78.6% PASS (threshold 76%)" (line 5) and a two-row per-language table, "en 78.2%"
/ "hi-en 79.3%" (lines 11-12); the `hi` row (previously 80.7%) has been removed from the report
entirely. This is a genuine re-measurement on review-iq's side, not a citation error on this
repo's part — the 2026-07-06 figures were correct as of that date. `content/metrics.json`,
`content/case-studies/reviewiq.ts` (results row + `verifiedAt`), and `content/products.ts`'s
homepage card figure were all updated to the current numbers; the per-language label narrowed
from "en/hi/hi-en" to "en/hi-en" to match the report's own current shape.

**Step 1 (2026-09-24, single source of truth):** cross-checked `eval/report.md` against
`review-iq/eval/results.json` (`generated_at: 2026-09-19T21:59:11Z`, `git_sha 5c5c8e0`) --
both agree: `overall_score: 0.7859851844649027` (78.6%), `threshold: 0.76`, `passed: true`,
`overall_ci_95.n: 43` (`per_language.en.n: 27`, `per_language.hi-en.n: 16`). The retired
83.8% figure referenced above is review-iq's own v2.3/llama-era measurement from
2026-07-06 (n=49, superseded by the 2026-09-19 gpt-oss re-record) -- not a citation error,
a genuine re-measurement, and not to be conflated with the current 78.6%/n=43 headline. The
n=43 count and the 2026-09-19 eval date are now stated directly in the rendered card
(`content/products.ts` figure caption via `content/metrics.json`'s label) and case-study
result row (`content/case-studies/reviewiq.ts`'s `detail` field), not just in this citation.

**Step 2 (2026-09-24, GG's explicit display-wording decision):** the public display for this
metric is standardized site-wide to "78.6% (95% CI 73-83%, n=43, eval 2026-09-19)", with
"gate 76%" permitted only when it renders alongside that CI, never alone. Re-verified against
`review-iq/eval/results.json` directly (`overall_ci_95.lower: 0.7323872930973655`,
`.upper: 0.8293967579473885`, rounded to 73%/83%) -- unchanged from Step 1's source, this is a
wording/format correction, not a re-measurement. Three changes: (1)
`content/case-studies/reviewiq.ts`'s results row now reads the exact string above, and its
per-language accuracy breakdown ("en 78.2% / hi-en 79.3%") is removed from public copy
entirely -- per-language accuracy numbers no longer appear on any public page; (2)
`content/metrics.json`'s `label` for `reviewiq:extraction-eval` was rewritten from
"en/hi-en, n=43, 2026-09-19" to "95% CI 73-83%, n=43, 2026-09-19" (the "en/hi-en" per-language
marker dropped, the CI added) -- `value` itself is untouched, still anchored to
`eval/report.md:5`'s exact tokens for the cited-line freshness check; (3)
`content/products.ts`'s homepage bar-figure `valueText` was narrowed from
"78.6% (threshold 76%)" to "78.6%" -- that figure is a fixed-width SVG label with no room for
the CI text, and `scripts/check-card-consistency.mjs`'s Check B requires its numbers to stay a
subset of `metrics.json`'s own `value`, so the gate reference was dropped there rather than
risk it rendering alone; the full CI/gate context is still one tap away via the row's own
provenance disclosure and stated in full on the case-study page.

**Step 3 (PR #242, 2026-09-24, GG's explicit call):** Step 2's `content/metrics.json` `label`
edit dropped the word "eval" before the date -- it shipped as "95% CI 73-83%, n=43,
2026-09-19" while `content/case-studies/reviewiq.ts`'s own results row (also written in Step
2, same day) reads "78.6% (95% CI 73-83%, n=43, eval 2026-09-19)". That is a same-project
wording mismatch between the projects/home card's figcaption (sourced from `label`) and the
case-study page, invisible to `check-card-consistency.mjs` (numeric-token comparison only,
does not compare prose) and to `check-metric-freshness.mjs` (`label` is not cited-line-checked).
`label` corrected to "95% CI 73-83%, n=43, eval 2026-09-19" to match the case study exactly, so
the two surfaces read identically. No number changed. Also confirmed by direct inspection of
the built HTML that the fix in question was cosmetic, not a missing-information gap: the bar
figure's `<svg role="img">` already carries `aria-label="{label}: {valueText}."`, so the full
CI text was always in the accessible name even while the visible `<figcaption>` sat one word
short of it (`aria-hidden="true"` on the figcaption is intentional and unrelated to this fix,
see `components/eval-figure.tsx`'s own comment).

Verified via the repo's Docker Playwright visual-regression procedure (never assumed from char
count): the corrected 36-char label DID wrap to two lines on Linux CI on `/projects` (both
widths) and `/projects/llm-agents` at 390px -- `home` stayed under the suite's 1%
`maxDiffPixelRatio` tolerance. The wrap itself is accepted (GG's exact wording is mandatory,
and a two-line caption is a normal working layout in this fixed-13rem figure box); what was
fixed is that the raw wrap split inside the date ("2026-09-\n19"). The three hyphens in
"2026-09-19" were changed to U+2011 NON-BREAKING HYPHEN (renders and is announced identically
to "-", invisible to `check-no-em-dash.mjs` and to `check-card-consistency.mjs`'s digit-only
token extraction) so the wrap now falls on the word boundary before "eval" instead. All three
affected Linux baselines (`projects-390`, `projects-1440`, `projects-llm-agents-390`) were
regenerated in this PR via the same Docker mechanism; the full 54-test visual-regression suite
was re-run afterward and passed clean.

**Step 4 (PR #242, 2026-09-24, coordinator correction):** the U+2011 non-breaking hyphen
substitution in Step 3 was reverted. `content/metrics.json` is a data source, not a rendering
detail -- its `label` field feeds the chatbot index, is copy-pastable by anyone reading the
JSON directly, and is the intended target of an exact-string gate for the canonical
"78.6% (95% CI 73-83%, n=43, eval 2026-09-19)" string; a non-ASCII hyphen there makes those
surfaces byte-for-byte different from the plain-ASCII case-study string even though the two
render and sound identical. This is the same failure class that hit gg-portfolio PR #225,
where a PDF text-extraction step (poppler) silently dropped a U+2011 from the word
"sentence-transformers". `label` is back to plain ASCII hyphens throughout. The mid-date wrap
is now prevented at the rendering layer instead: `components/eval-figure.tsx`'s caption
renderer wraps any ISO-date token (`/\d{4}-\d{2}-\d{2}/`) in a `<span
className="whitespace-nowrap">`, generically, for every card's caption text -- no
per-metric special-casing, and the sibling `<svg role="img">`'s `aria-label` content is
unaffected (still the plain, unwrapped string).

**Step 5 (PR #242, 2026-09-24):** Step 4's own claim that "Linux baselines regenerated again
to match" was premature -- local Docker-based regeneration was attempted but blocked by a
severe, pre-existing host disk-space condition (the local machine's `C:` drive at 100%
capacity, ~5-9GB free of 952GB throughout this session), which caused `npm ci` inside a
throwaway Docker copy to either silently truncate or run for 19+ minutes without completing
(vs. ~6 minutes measured earlier in the same session before the disk filled). Rather than
guess the baselines were still correct, this PR was pushed as-is and its own `e2e` CI check
(GitHub Actions, disk-unconstrained) was used as the real verification -- it failed on exactly
three routes: `projects @ 390px`, `projects-llm-agents @ 390px`, `work-reviewiq @ 390px`. That
failure also surfaced a SECOND, independent bug: this branch's merge of `origin/main` (bringing
in PR #241/#243) had resolved a binary conflict on `work-reviewiq-390-desktop-linux.png` by
taking `origin/main`'s side -- but `main` has never had this branch's `reviewiq.ts` content
fix at all, so its baseline still showed the pre-Step-1 wording ("78.6% vs. a 76% CI gate,
PASS" with the full en/hi-en per-language breakdown), not this PR's canonical string. Fixed by
downloading the failed CI run's own `playwright-report` artifact (`gh run download`), decoding
its embedded base64 zip (`<template id="playwrightReportBase64">`) to get `report.json`'s
attachment map, and using the run's own "-actual.png" images (the real, correct, Linux-rendered
current code) directly as the new committed baselines for all three routes -- verified visually
before committing (the case-study page's actual image now reads the exact canonical string;
`/projects` and `/projects/llm-agents`'s actual heights, 6074px and 3436px, match a completely
independent verification earlier in this same session using the U+2011-era rendering, which is
the expected cross-check since both approaches force an identical line-break point).

**Wave 2 link-check finding:** the card's live URL previously pointed at the bare API root
(`https://review-iq-ajjrytb3na-el.a.run.app`), which 404s — the FastAPI service has no root
route handler. `/docs` (interactive Swagger UI) returns 200 and is genuinely browsable/
demonstrable, so the card now links there instead. Same service, better landing page — not a
claims change.

### Multimodal Fashion Recommender

| ID | Claim | Source |
|---|---|---|
| `mmfr:recall10` + `mmfr:recall10-baseline` (split 2026-08-13) | Recall@10 lift 3.06× vs. popularity baseline (0.0328 vs. 0.0107) | `multimodal-fashion-recommender/README.md:113,119-126`; locked-gate cross-check `PROJECT_MEMORY.md:370-386` (benchmark table) and `:393-399` ("Δ = 0.000000 vs baseline, identical"), both at multimodal-fashion-recommender@9f4cd7e1700903daf2878a9e4ae59bc783bf722c. Re-confirmed unchanged 2026-07-12 (matches the earlier concurrent-session pass exactly) |

Live entry point is the Hugging Face Space (H&M-only demo). The Cloud Run API has been live since
2026-06-14 (`PROJECT_MEMORY.md:553`; `README.md:11-16` links it, multimodal-fashion-recommender@9f4cd7e1700903daf2878a9e4ae59bc783bf722c), but the HF Space stays the card's live link as the interactive demo.

### Gold Rate Tracker

| ID | Claim | Source |
|---|---|---|
| `gold-rate-tracker:headline` | Naive flat-hold beats the ML model (Chronos-Bolt-Tiny) — MAE (₹/g) 249.24 vs. 292.14 (naive wins by ~17%), Wilcoxon p≈0 (rendered `p < 0.001`), direction accuracy 51.2%, 209-fold backtest | `gold-rate-tracker/data/backtest.json@ad42160` — pinned per this file's "Pinned refs" note above: `data/backtest.json` is bot-refreshed continuously (`weekly-backtest.yml`, 243 folds as of 2026-09-23) so an unpinned number goes stale within days. Repinned wave refresh-2026-09 (F3/F4, 2026-09-23) to `ad4216086d10a63bb93ed3107c9ccee429cb5fa0` — the exact commit the product repo's own README now cites as its frozen headline citation, so every surface (this row, `content/metrics.json`, the case study) agrees with the same artifact instead of three different snapshots. Commit `ad42160` (`backtest_run_at` 2026-08-02T05:18:28Z): `mae_5d_avg_naive: 249.24` vs `mae_5d_avg_chronos: 292.14`, `wilcoxon_signed_rank_p: 0.0`, `dir_acc_5d_chronos: 0.512` |
| `gold-rate-tracker:original-decision` | The original 165-fold walk-forward backtest (2026-05-19) that triggered shipping naive as the headline: Chronos-Bolt-Tiny 10.4% worse than naive on MAE, Wilcoxon p=0.0089 — a distinct, deliberately historical measurement from `gold-rate-tracker:headline`'s current 209-fold snapshot, not a citation gap. Already traced in this file's wave-19 investigation note below; this row just gives it its own citable ID instead of sharing `gold-rate-tracker:headline`'s pin, which the freshness checker was (correctly) never going to find a 2026-05-19 p-value inside | `gold-rate-tracker/docs/adr/012-naive-headline-chronos-companion.md@3ec3660d` (committed, main tree, 2026-05-19): `Wilcoxon signed-rank p` = 0.0089 |

This project's own design principle is to ship the honest baseline over a model that loses to
it (direction signal is still flagged "DARK" at both horizons in
`data/direction_baseline.json` — not statistically significant) — the headline metric reflects
that honestly. More precise than the earlier concurrent-session pass's fallback phrasing ("none
have beaten it yet") — used the live-data-file numbers instead of the static README prose, which
is itself stale relative to the live JSON ("~14% worse, p≈0.003" in the hand-edited README vs.
the current "~15.1% worse, p=0.0003" in the bot-refreshed data file).

### AetherArt

| ID | Claim | Source |
|---|---|---|
| `aetherart:vram` | 6.2GB peak VRAM for the full SDXL + Ukiyo-e LoRA production pipeline (8GB consumer-GPU budget); NF4 4-bit quantization gets a single pipeline to 2.6GB. **Corrected 2026-10-31:** (a) the unsourced "SDXL normally needs a 16GB+ GPU" was replaced by "the SDXL base model alone is 6.6GB of weights, before adding a VAE or ControlNet" (`README.md:42` @ `10eb31c`: "SDXL's base model is 6.6 GB — before adding a VAE, ControlNet, or anything else"); (b) the 6.2GB is now stated as measured on a GCP L4 24GB at 1024×1024, 30 steps (`docs/lab_notebook.md:252,256,266` @ `10eb31c`: "NVIDIA L4 24 GB", "@ 1024×1024, seed 42, DPM/30 steps", "VRAM: 6.22 GB/image"); (c) "for a single pipeline" dropped: the 2.6GB comes from `reports/experiments/exp1_sdxl/results.json` @ `10eb31c` (base SDXL, no LoRA, `"size": 1024`, `"steps": 30`, every nf4 row `peak_vram_mb` 2610.6; the file records no offload setting). **Open, left unchanged:** README.md:287-288 @ `10eb31c` ("SDXL FP16: ~10 GB VRAM minimum; 24 GB (L4/A10G) for comfortable use", "SDXL NF4 quantized: ~6 GB VRAM") and :291 ("VRAM measured on GCP L4 with `enable_model_cpu_offload()`") do not reconcile with 6.2/2.6GB (README.md:45,86-87), and the sources do not say whether the 6.2/2.6GB runs used CPU offload. Also: the demo runs on Cloud Run with an L4 GPU (`cloudrun_app.py:1` "AetherArt Cloud Run demo — L4 GPU", `README.md:5,13,131`, `Dockerfile:52-54` @ `10eb31c`; no service/region config exists in the repo beyond the `us-central1.run.app` demo URL) | `AetherArt/README.md:40-46,87`, GCP L4 eval run 2026-06-01 per `docs/lab_notebook.md` line 266 |

The CLIP-score number (0.3177, SD 2.1 only) is unchanged but the repo's own README deliberately
de-emphasizes it as "comparison-only" (`README.md:71`) since a 2026-06-07 rewrite replaced the
CLIP-led hero with a VRAM/CLIP-blindness framing. Used the VRAM framing — specifically the
full-pipeline 6.2GB figure (what's actually served in production), which is more complete than
the earlier concurrent-session pass's citation of only the 2.6GB single-component number.

### AgentGauge (added wave 10)

| ID | Claim | Source |
|---|---|---|
| `agentgauge:scoring-dimensions` | 8 scoring dimensions (all marked **Implemented**), 10-server pilot sample | `agentgauge/README.md` "Scoring dimensions" table (8 rows, weights sum to 100%); "10-server pilot sample" in the scope note near line 62, which also says "pilot-scale research artifact… not a validated product claim" — the card's metric is therefore descriptive (dimension count + pilot size), not a performance number. Verified directly against the README 2026-07-17, not from the inventory-agent relay. Repo public via `git remote -v` → `github.com/gaurav-gandhi-2411/agentgauge`. No liveUrl and no PyPI package → correctly excluded from `liveProductCount`. |

### tracegauge

| Claim | Source |
|---|---|
| PyPI package `tracegauge`, `pip install tracegauge` | `tracegauge/pyproject.toml` (`name = "tracegauge"`), badges in `README.md:6-7`. **The version was removed from this row on 2026-08-18**: it read 0.10.0, confirmed via `pip index versions tracegauge` on 2026-07-12, and the registry had since moved to 0.12.0. Version and release count are now fetched live per package by `lib/live-data.ts`'s `getPypiStats` rather than written down anywhere |

Note: the PyPI package name (`tracegauge`) differs from the GitHub repo name
(`token-efficiency-scorer`) — the card's repo link points to the actual repo; package
name/install command reference the PyPI name.

## Wave 2 link-check summary (2026-07-12)

Every external link referenced in `content/*.ts` was curl-checked against the deployed site's
link set. Two real breaks found and fixed (Warmer's repo link removed — private repo; ReviewIQ's
live link repointed to `/docs`, see product sections above for both). Two apparent failures were
false positives, left as-is:
- **AetherArt** (`aetherart-demo-...run.app`) timed out at 15s but returned 200 on a 90s retry —
  known Cloud Run cold-start behavior (~5–7 min after idle, documented in the project's own
  README). The lychee CI job below is configured with a generous timeout/retry to avoid flagging
  this as broken on every run.
- **LinkedIn** (`linkedin.com/in/gauravgandhi03`) returns HTTP 999 to unauthenticated/non-browser
  requests — LinkedIn's known anti-scraping response, not a real break (the profile loads fine in
  a browser). Excluded from the strict-200 CI check via an accept-list.

## Wave 3 Tier 1: live-data provenance pattern

Every number in this section is **fetched at build/ISR time from the real source, not
claimed** — this is a structurally different provenance mechanism than the rest of this file
(which cites a specific file+line snapshot). Live stats instead cite *the endpoint*, because
the endpoint IS the source of truth and re-verifies itself every revalidation cycle. All
fetches live in `lib/live-data.ts`, revalidate every 6h (`next.revalidate`), and fail soft
(return `null`/`[]`, never throw) — a flaky third-party API degrades to "no live badge shown"
for that one stat, never a broken build or a stale number presented as current.

| Live stat | Source | Verified behavior |
|---|---|---|
| Warmer "Puzzle #N live today" | `raw.githubusercontent.com/gaurav-gandhi-2411/mindmeld-payloads/main/manifest.json` — 1-indexed position of today's UTC date in the `en.days` array | Confirmed 2026-07-12: manifest shows 60 precomputed days from 2026-06-12; today's index computes to **Puzzle #31**, matching the launch-date math (30 days elapsed + 1). **Corrected 2026-11-01:** when today's date was missing, the function fell back to the most recent earlier day, so after the manifest stopped at 2026-08-18 the site kept rendering "puzzle #68 live today" while the game showed "Failed to load puzzle" (health check 2026-11-01: the manifest has one track, `hi-en` (the `en` key named above is gone; the code falls back to the first track with days), 68 days, last 2026-08-18; `mindmeld-payloads/main/hi-en/2026-11-01.json.gz` 404 while `hi-en/2026-08-18.json.gz` 200; the game itself reports "Unable to load asset: assets/payloads/en/2026-11-01.json.gz"; `playwarmer.vercel.app` 200 and its tutorial still plays). Now "live" only when the manifest holds today's UTC date; otherwise the card and the Warmer page say "daily puzzle currently paused" (`lib/warmer-puzzle.ts`, unit-tested). The Live link stays because the app itself still loads and plays its tutorial |
| Per-package "vX.Y.Z · N releases · ≈N downloads/week (pypistats, excl. mirrors)" on any card with a `pypi` entry | `pypi.org/pypi/{package}/json` (`info.version`, `Object.keys(releases).length`) and `pypistats.org/api/packages/{package}/overall?mirrors=false` (trailing 7 complete UTC days of the `without_mirrors` series, summed by `lib/live-data.ts`'s `sumTrailingCompleteDays`), keyed by that product's own `pypi.packageName` | Confirmed 2026-07-12 for tracegauge: `last_week: 32`, matching the rendered build. **Re-confirmed 2026-08-18 with two packages present, which is the case the first version got wrong:** `getTracegaugeDownloads()` fetched one hard-coded package and the call site rendered it for any product with a `pypi` field, so adk-tracegauge's card would have shown tracegauge's download count. Rendered output after the per-package fix: tracegauge `v0.12.0 · 14 releases · 457 downloads`, adk-tracegauge `v0.5.0 · 9 releases · 824 downloads`, each matching its own endpoint. **F14 (2026-09-23): the figure was unlabelled raw traffic from `/recent`.** `/recent` has no `mirrors` query argument (confirmed against pypistats' own API docs) and its default is undocumented, so the card now sums pypistats' own documented `without_mirrors` series from `/overall?mirrors=false` instead, and labels the card with which figure it got. If that series is ever empty for a package, the card falls back to `/recent`'s `last_week` and labels it "may include CI" rather than rendering an unlabelled number. Verified live 2026-09-23 (window 2026-09-16 to 2026-09-22 UTC): tracegauge 16, adk-tracegauge 589, agentgauge-harness 36, each summed from `/overall?mirrors=false`'s `without_mirrors` rows |
| Per-product "shipped Nd/mo/y ago" freshness badge | `api.github.com/repos/{owner}/{repo}/commits?per_page=1` — latest commit's `commit.committer.date`, per public repo referenced in `content/products.ts` | Only computed for products with a public `repoUrl` (Warmer excluded — private repo, uses its puzzle number as the live signal instead) |
| Shipping log (merged PRs across public repos) | `api.github.com/users/gaurav-gandhi-2411/events/public` — `PullRequestEvent` entries with `payload.action === "merged"` | **Correction during build-testing:** the events API's `PushEvent` payload has no commit-message array in this response shape (just refs/SHAs), and a merged PR's signal is `payload.action === "merged"`, not a `pull_request.merged` boolean as the docs might suggest — verified against the actual live payload, not assumed. Restricted to merged-PR entries only, matching "notable merges" rather than raw pushes |

**Why unauthenticated GitHub API calls, not a token:** ISR revalidation means these fetches run
in the background roughly every 6h, not per-visitor — call volume is a handful of requests per
revalidation cycle, comfortably inside the unauthenticated 60/hr rate limit. Avoids provisioning
and rotating a PAT/secret for a read-only public-data need (rule 96, least privilege).

## Wave 12 — case-study provenance (2026-07-18)

The multi-page rebuild adds a `/work/[slug]` case study per project
(`content/case-studies/*.ts`). Every new claim below was sourced by reading the actual repos
on 2026-07-18 (4 parallel research passes, file+line cites). Existing IDs above are reused
unchanged where they already covered a claim. Paths are relative to
`C:\Users\gaura\ml-projects\<repo>`.

### Warmer (mindmeld)

| ID | Claim | Source |
|---|---|---|
| `warmer:precompute-design` | Puzzles fully precomputed offline; runtime is a rank-table lookup, ~$0 marginal serving cost | `mindmeld/README.md:3-5,31-37`, `mindmeld/spec-hinglish-fix.md:10`; curated secret schedule `mindmeld/generator/schedule.py:5-6` @ `ff8a537` |
| `warmer:wasm-decision` | `--wasm` adopted on measurement: TBT 221ms→13.5ms, −417KB page weight | `mindmeld/reports/renderer-decision-2026-07-12.md:43-53` |
| `warmer:finetune-failures` | Two Hinglish fine-tune attempts both regressed held-out Spearman (0.435 → 0.376 → 0.324); shipped the off-the-shelf model | `mindmeld/docs/known-limitations.md:38-81` |
| `warmer:lora-reframe` | Full-parameter fine-tunes v1/v2 both regressed (v2 worse after adding more training data: 543 pairs, then 756/1028 pairs); a 13-config capacity sweep holding data fixed: every LoRA config beat baseline, 3 CI-significantly, and every full/frozen config stayed within noise; shipped `gauravgandhi2411/hinglish-relatedness-sbert`, leading 7 comparators; held-out honest number 0.4350 → 0.7044 alongside the full-set 0.813 | `mindmeld/PLAN.md:590-600,560-572,1634-1667,706-710`; the data-volume wording (543 pairs, then 756/1028 pairs) is from the public model card, gauravgandhi2411/hinglish-relatedness-sbert README.md:38-40 at model-repo sha 4b06ad914005cf93ad6a99878566c00a5a0af47b (read 2026-10-18). **Correction 2026-10-18:** the earlier "43% more data" appeared in no public source (the card gives pair counts, no percentage), so it was removed rather than re-derived — **wave-20 note:** this claim previously existed only as narrative prose (wave-13 section below), never a formal table row, so it never resolved for any automated check; converted to a row here for that reason, no change to the claim itself |
| `warmer:tests` | 781 passed generator (2026-07-30) + 530 passed app (2026-07-30) + 2/2 integration tests (the 2/2 is the README figure, undated; they run on Flutter web, not an emulator, per `PLAN.md:1079-1082`) | `mindmeld/PLAN.md:2314,2444` @ `ff8a537` (generator 781 passed / 2 skipped; `flutter test` 530 passed); `mindmeld/README.md:208-209` @ `ff8a537` (older 160/160 · 94/94 · 2/2, stale for the first two) |
| `warmer:perf-budget` | FCP 992ms (≤1800ms), TBT 26ms (≤200ms), CLS 0 (≤0.1) — all passing; LCP deliberately unbudgeted (zero LCP entries ever fire on this CanvasKit-rendered page — confirmed via live `PerformanceObserver`, not a measurement gap) | **Wave 19 correction (2026-07-31):** `mindmeld/README.md:178-190` @ `ff8a537` (the same table sits at `:168-182` at commit `e8d03c7`, 2026-07-30, "fix(docs): re-measure and correct stale performance budgets in README"). Superseded the "LCP 3,082ms, fails its own 3,000ms ceiling by 82ms" framing, which was accurate when originally sourced but replaced 5 days later. **Known cross-repo inconsistency, not fixed here (out of scope — a different repo):** `mindmeld/docs/known-limitations.md:383-402` still asserts the old LCP-ceiling framing as of its own last edit (commit `62b3ce9`, 2026-07-30 19:41 — *after* `e8d03c7`, but that commit touched an unrelated section of the file and never reconciled this one). `README.md` is treated as the more authoritative source here since it was the explicit, deliberate subject of the fix commit; `known-limitations.md` needs a matching correction in the `mindmeld` repo itself. |

### Style Maitri (agentic-shopping-assistant)

| ID | Claim | Source |
|---|---|---|
| `style-maitri:hybrid-retrieval` | Hybrid FAISS+BM25 via RRF handles both vibe and exact-keyword queries | `README.md:17,172-174` @ `e1bc192` (hybrid FAISS + BM25 fused via RRF at `:17`; fusion method and k=60 in the tech-stack table at `:174`). **Corrected 2026-11-01:** was `README.md:15,167-172`, which was off by about 2 lines (line 15 is a heading). No cited line supports the "handles both vibe and exact-keyword queries" half of the claim; it is design intent, with no dense-only vs hybrid ablation in the repo. |
| `style-maitri:router-decision` | Router experiment: LLM 100% pass/~2100ms/~$0.10 per 1k vs DistilBERT 75%/31ms/~$0.05 per 1k (the reranker downstream still makes one LLM call, so it's not actually free) vs cascade 94%; kept LLM router + deterministic code guard | `reports/router_comparison.md:6-20`, `src/agents/graph.py:4009-4011` @ `e1bc192` (`route_decision()`, "Hard cap: always respond if we've hit the iteration limit."). **Corrected 2026-11-01:** the guard was cited at `graph.py:3345`, which is now inside `outfit_node`. The comparison figures were measured 2026-04-28, on the router model of that time. |
| `style-maitri:flywheel-ranking` | Transparent outfit-ranking boost: final_score = coherence × (1 + 0.25 × positive_rate), ≥10-signal cold-start gate | `docs/architecture/adr/0005-flywheel-ranking-blend.md:6-14,32-34` |
| `style-maitri:retrieval-eval` | Retrieval precision@5: 88.9% overall (n=92); by category in the 2026-07-11 run, occasion 99% (n=27), search 93% (n=42), adversarial 70% (n=23). **Corrected 2026-11-01:** the site previously showed "96–99% occasion/search, 67% adversarial (n=92)"; no committed file contains those figures, and n=92 is the all-category total, not the adversarial count. | `agentic-shopping-assistant/reports/final_scorecard_2026-07-12.txt:107` @ `db4a6ed` (`r1 precision@5      0.889  (min 0.80, n=92)   PASS`); per-category `reports/model_eval_20260711T162145Z.md:23-25` @ `e1bc192` (`adversarial \| 23 \| 70%`, `occasion \| 27 \| 99%`, `search \| 42 \| 93%`). The two files are different runs (the 2026-07-11 run is the 92.4% intent run, the scorecard is 2026-07-12), so treat them as separate citations; weighted by n, the category figures give about 89.0%, consistent with the 88.9% overall. **History (superseded, not current):** a wave 19 pass (2026-07-31) briefly published ~~a 96/88/68 split~~ from `reports/model_eval_20260731T060759Z.md:21-25`; that report and `model_eval_20260712T091248Z.md` are both gitignored and never committed, so the 2026-08-05 revert kept the earlier "96–99% / 67%" text, which was also unverifiable. |
| `style-maitri:live-audit` | Adversarial live audit: 15/32 skeptical-shopper queries disappointing; 7 findings filed under "Blockers — trust-destroying, fix first", 2 of them flagged as trust/safety territory; outfit-board honest vs plain-search confabulating on identical missing inventory. **Corrected 2026-11-01:** was "2 trust-destroying bugs"; the source's blocker section lists 7 items (DD:22-104) and its summary names two as trust/safety territory (DD:289-291). Only 3 of the 6 agents judged the 32 queries; the other 3 did a visual/UX sweep. | `reports/deep_diagnosis_2026-07-12.md:3-9,22-104,125-138,276-291` @ `e1bc192` |
| `style-maitri:q27-d15-d21-audit-framing` | Dek and story title no longer say the product "shipped only after" the audit's bugs were "found and fixed", nor that a 93.8% eval set "never could" find them. Dek now ends "an audit that flagged two trust and safety problems"; title ends "had not". History: the audit ran on the already-public live site and its report says "No code was changed" during the run; the repo records fixes for both on 2026-07-12 (squash commit ddb548b2 body: kids-item leak "closed as a P0 trust bug"; pose-confidence floor "raised to reject non-person photos"), after the audit of the already-live site, and kids-item leaks were fixed again in #23 (2026-08-10) and #163 (2026-12-06); so "shipped only after" was false and "fixed" is not claimed. Table text "then fixed the two trust-breaking bugs they found" was narrowed for that reason. "Never could" is unsourced; the matching "No offline metric was ever going to surface that" in the story body became "had surfaced" | agentic-shopping-assistant `reports/deep_diagnosis_2026-07-12.md:1-12` (6 agents on the live site, no code changed), `:289-291` (two findings rise into trust/safety territory) @ `3052a8ee51e975ef1018965709dce931e6da3c94` (master); agentic-shopping-assistant squash commit `ddb548b23b555d88130089fcdd74c6b461f3825d` body, "2026-07-12 (17 commits)" section; PR #23 merge `982f1576434422aba8e34f0657329ad4c0d201d4` (2026-08-10); PR #163 merge `d3ae99e3c4c7b69d70bb2d8f09614f8d64772aaf` (2026-12-06); gg-portfolio `content/case-studies/style-maitri.ts:29,137,145` @ `d8fb89e`. Changed 2026-12-17 (Q27 D15, D21, states-less). |
| `style-maitri:q27-d31-intent-detail` | Intent-accuracy result detail drops "100% on well-formed queries, 61% on the adversarial subset"; now "2026-07-12 scorecard". History: neither the 61% nor the 100% appears in any committed file at master (the scorecard gives only the overall 93.8%, n=211, floor 88.0%); the table said to drop only the 61%, but the 100% is equally unsourced so both went | agentic-shopping-assistant `reports/final_scorecard_2026-07-12.txt:109` (`intent all-exact    93.8%  (min 88.0%, n=211) PASS`) @ `3052a8ee51e975ef1018965709dce931e6da3c94` (master); absence of the dropped figures (a sweep of `README.md`, `reports/final_scorecard_2026-07-12.txt`, `reports/deep_diagnosis_2026-07-12.md`, `reports/router_comparison.md` for 61% and well-formed). Changed 2026-12-17 (Q27 D31, states-less). |
| `style-maitri:q27-d32-router-dating` | Router-comparison decision now says it was "measured 2026-04-27 and 2026-04-28 on the earlier llama router". The comparison report is dated 2026-04-28 and states a clean LLM-only baseline run on 2026-04-27 and DistilBERT and cascade runs on 2026-04-28, so both dates are given. "Llama" comes from the router config of that date (`groq_model: llama-3.1-8b-instant`), not from the comparison report, which never names a model; current master configures `openai/gpt-oss-20b` (config.yaml, replaced after Groq's 2026-08-16 deprecation) | agentic-shopping-assistant `reports/router_comparison.md:3,18,63,135-137` @ `3052a8ee51e975ef1018965709dce931e6da3c94` (master); `config.yaml:23` @ `e07f1ca8b43cc9a181c0e482ed27927c0954ae80` (2026-04-28, llama-3.1-8b-instant) and `98b35cd2f407b26e1a5615a21a459948ae7d41d4` (2026-04-27, same). Changed 2026-12-17 (Q27 D32, states-less). |

### TriageIQ (triage-iq)

| ID | Claim | Source |
|---|---|---|
| `triageiq:classifier-bakeoff` | DistilBERT +1.2pp on vscode (needed +11pp for 20x latency), −5.1pp on kubernetes; TF-IDF wins at this data scale | `reports/03_classifier_comparison.md:250-258,395-412` [was 257-260] @ `81bf315`. **Corrected 2026-10-31:** the report's LLM few-shot tier was built but never evaluated (`reports/03_classifier_comparison.md:349`: "Evaluation pending — awaiting Groq quota allocation."); the "~1,500–2,300 training examples" is the bake-off-time size (`:337`: 1,488–2,284); the current 47-class classifier trains on 3,380 (vscode) / 5,368 (k8s), `docs/EVALUATION.md:71`. |
| `triageiq:cqr` | Raw quantile coverage unreliable (74.4%/38.2%); CQR targets 80% marginal coverage, a guarantee that holds only under calibration/test exchangeability, which this time-ordered data lacks; coverage is reported as measured, not guaranteed | `docs/architecture/adr/0010-conformal-quantile-regression.md:14-38,74,111-112` @ `81bf315`. **Corrected 2026-10-31:** this row read "distribution-free guaranteed coverage"; ADR-0010:33-35 states the guarantee is conditional on exchangeability, :74 "Coverage everywhere reported as empirical (not \"guaranteed\")", :111-112 "a condition this data cannot satisfy". |
| `triageiq:split-fix` | closed_at split leaked (train median 1.0d vs test 677d); created_at re-split dropped MAE 693→87 days; has_priority feature leak (corr 0.595, applied during triage) | `docs/architecture/adr/0009-resolution-predictor-diagnosis.md:60-93,128-133,184,186` @ `81bf315` [128-133,186 added: the `has_priority` / 0.595 finding sits outside 60-93]. **Corrected 2026-10-31:** the 693→87 day improvement is "almost entirely explained by fixing the split, not by the model" (ADR-0009:91), not "entirely". |
| `triageiq:retrieval` | **Superseded twice more since Wave 19 — see Wave 22 correction below.** k8s Recall@5 39.39% (related task, clean eval subset, n=66); vscode Recall@5 53.50% (duplicate task) — both corrected upward again from the 18.0%/50.5% Wave 19 figures; 3 zero-training fixes (BM25 fusion, cross-encoder reranking, a stronger embedder) still failed to clear the bar earlier in this chain | **Corrected 2026-10-31:** at `81bf315` the headline values are at `triage-iq/README.md:40-41` and `docs/EVALUATION.md:17-20`; the lines below are historical and no longer resolve. **Wave 22 correction (2026-08-15):** `triage-iq/README.md:100,103` @ `77bebccb` — full correction chain, now five deep: 23.5% (uncorrected, contaminated gold set) → 9.3%/vscode-retired (ADR-0033, clean eval) → 18.0%/50.5% (ADR-0035, 2026-07-24, harness-bug fix: eval was querying title-only against a title+body production index) → 24.67%/53.50% (ADR-0040, 2026-08-10, truncation + query-instruction fixes; vscode's 53.50% has held unchanged since) → **39.39%** (k8s only; 2026-08-11 eval-population audit, PR #81: ~56% of the 150-pair eval population is structurally invalid as a content-similarity test — umbrella issues and causal-only references — so a hand-verified, outcome-blind 66-pair clean subset is now the project's own bolded/primary headline number, not the 24.67% unfiltered figure). ~~Wave 19 correction (2026-07-31): `triage-iq/README.md:107-136` headline-finding blockquote.~~ |
| `triageiq:wave19-provenance-note` | The classifier retrain (ADR-0036) and retrieval harness fix (ADR-0035) both landed in `triage-iq` on **2026-07-24** — two days *before* this case study's own last edit (2026-07-26, commit `24a258d`). The page shipped already behind its own cited source, not merely overtaken by later work. Root cause: the wave-12/13 provenance pass read the repo once and cited specific README line ranges; nothing in this site's process re-reads a source repo at case-study-edit time, so a source that changed between "provenance last verified" and "case study last touched" isn't caught by construction. See PR4 (`.portfolio/metrics.json` pipeline / scheduled drift-check) for the systemic fix under discussion. | investigation this wave — `git log` timestamps on both repos, no code changed by this note |
| `triageiq:resolution` | Resolution-time point estimate: the served value is the training-window median (k8s 3.04d, vscode 3.84d; ADR-0064); the learned model is not served. k8s learned model 102.09d vs 104.23d naive mean error (+2.06%) but median error 7.28d vs 3.52d; vscode learned model 5.45d vs 3.53d naive mean error (worse). k8s bucket classifier 32.95% [31.29, 34.66] vs 26.0% always-majority, +6.95 pp [+5.55, +8.36] | `README.md:42-43,134` and `docs/EVALUATION.md` resolution rows @ `4da3a3c` (reports/eval_summary.json for the bucket CI). **Corrected 2026-10-30:** this row read "Resolution MAE: k8s 104.05d vs 106.29d naive (+2.1%); vscode 6.02d vs 3.53d naive (70.5% worse, served with transparency badge)" with source `README.md:91-98`; that is the pre-ADR-0064 state, in which the learned model was served. Since ADR-0064 (D7, 2026-10-11) the served point estimate is the training-window median, so "served as-is with a transparency badge" is no longer true. |
| `triageiq:llm-synthesis-quality` | LLM synthesis (64-issue gold set: vscode n=11, k8s n=53), exact component match 68.8% (44/64), Wilson 95% [56.6, 78.8]; judge mean 12.09/15 (80.6%), bootstrap 95% CI [11.64, 12.52] over issues. One local judge (qwen3:8b), replayed from a recorded cassette; the judge's component_match is lenient on neighbouring labels, so exact match is the number to quote | `README.md:45-46,52` @ `4da3a3c`; `reports/judge_mean_ci.json`, `reports/component_match_agreement_2026-10-16.json` @ `4da3a3c`. Added 2026-10-30. |
| `triageiq:q27-d14-split-bug` | Dek and story title say "train/test split bug" (the 8x error drop came from re-splitting by created_at), and "two leaks" (has_priority feature leak; train/eval contamination). History: said "target-leakage bug" and "two more leaks"; the split was a train/test distribution-shift failure, and ADR-0009 files "Feature leakage" as its own finding | triage-iq `docs/architecture/adr/0009-resolution-predictor-diagnosis.md:62,184,186` @ `2899887`. Changed 2026-12-17 (Q27 D14, states-less). |
| `triageiq:q27-d24-stages` | Architecture intro: four stages (TF-IDF + logistic-regression classifier, off-the-shelf BGE retriever, resolution-time estimator serving a training-window median, LLM). History: "Four purpose-built models". The BGE fine-tune was rejected, the served model is the off-the-shelf BAAI/bge-base-en-v1.5 | triage-iq `README.md:3,57,73,81,197` and `docs/architecture/adr/0034-d2-retrieval-finetune-honest-negative.md:78` @ `2899887`. Changed 2026-12-17 (Q27 D24, states-less). |
| `triageiq:q27-d25-top3` | Decision text: the classifier ranks candidates and the LLM normally picks from its top three. History: "The product surfaces three candidate components to the maintainer, not one"; the API returns one `predicted_component` and the web UI was not checked | triage-iq `README.md:77,168` and `docs/EVALUATION.md:74` @ `2899887`. Changed 2026-12-17 (Q27 D25, states-less). |
| `triageiq:q27-d26-fabrication-caveat` | Fabrication row detail adds "a consistency check against the pipeline's own inputs, not an error rate". History: no caveat on the 0/53 and 0/11 figures | triage-iq `docs/EVALUATION.md:62,74` @ `2899887`. Changed 2026-12-17 (Q27 D26, states-less). |
| `triageiq:q27-d44-recall-scope` | Retrieval-space note on `/work/triageiq`: the recall figures above are measured separately, the kubernetes figure on a 66-pair clean subset, the vscode figure on the legacy 2014-16 duplicate-task set. History: "the recall figures above are the ones measured over everything"; neither figure is a full-eval-set measurement | triage-iq `README.md:44,45` @ `2899887`; `content/metrics.json:88` (label "clean eval subset (kubernetes)") and `:95` (note, n=66). Changed 2026-12-17 (Q27 D44, states-less). |

### DealHunter (agentic-travel-booking-system)

| ID | Claim | Source |
|---|---|---|
| `dealhunter:window-searcher` | Deterministic, rule-based window generation (not an LLM agent) for testability + hard provider-call budget. Corrected 2026-11-01: no `WindowSearcher` class exists at the pinned SHA; the decision is real and enforced by `generate_windows` + `CallBudget.can_call_flight()` | `docs/architecture/adr/0005-hierarchical-window-search.md:52-71,211-231`; `apps/api/src/travel_agent/coordinator/streaming.py:137,162,191`; `coordinator/windows.py:14` @ `c1b6d86` |
| `dealhunter:pareto-archetypes` | Exactly 2 Pareto archetypes, not a ranked list. Corrected 2026-11-01: the "guaranteed-distinct" wording is removed; the code takes the max on each axis and handles the case where both slots hold the same flight. The frontier is computed in plain code and the LLM writes only the explanations | `docs/architecture/adr/0006-pareto-frontier-archetypes.md:39-77,175-190`; `apps/api/src/travel_agent/agents/optimizer.py:67-90,77-78,204` @ `c1b6d86` |
| `dealhunter:llm-judge` | LLM-judge eval: single judge, median-of-3. Cross-family only for the 2026-05-17 baselines (Qwen3-32B judging Haiku and Llama); corrected 2026-11-01: since Groq's 2026-08-16 deprecations the default judge and the production model are both `openai/gpt-oss-120b`, flagged upstream as unresolved | `docs/architecture/adr/0016-llm-judge-design.md:29-66`; `apps/api/config/llm_routing.yaml:79-85,204-214` @ `c1b6d86` |
| `dealhunter:multi-provider` | Multi-provider fallback chain built after free-tier Groq daily quota repeatedly blocked eval runs and demo prep (and would hard-fail live searches with a 429). Corrected 2026-11-01: the Groq model is `openai/gpt-oss-120b`, switched in the upstream config on 2026-08-22 (`llama-3.3-70b-versatile` deprecated by Groq 2026-08-16); six adapters (adds vLLM); Anthropic and NIM are eval-only | `spec.md:1-9,30-36`; `docs/architecture/adr/0027-llm-fallback-chain.md:11-14`; `apps/api/config/llm_routing.yaml:76-85`; `apps/api/src/travel_agent/llm/vllm.py:1-2`; `apps/web/components/demo/ProfileToggle.tsx:6-8` @ `c1b6d86` |
| `dealhunter:planner-baseline` | Archetype selection 31/31 (deterministic, model-independent, no LLM; relabelled 2026-11-01 from "Planner baseline") | `CURRENT_STATE.md:374,381,385` @ `c1b6d86` |
| `dealhunter:optimizer-baseline` | Optimizer baseline: demo-haiku 24/24, coherence 5.0/5; demo-llama 21/24 (quota-constrained), 4.881 | `apps/api/docs/evals/baselines/README.md:19-27` |
| `dealhunter:silent-outage` | Two-week silent outage: stale Cloud Run tag + empty-string env vars bypassing `??`; fixed with canary/soak gates + staleness cron | `docs/architecture/adr/0023`, `0024-production-frontend-alignment.md:1-153`; the blank-base-URL mechanism (`fetch("" + "/search")` throwing a URL parse error) is `0024-production-frontend-alignment.md:36-40` @ `c1b6d86` |
| `dealhunter:q27-d4-tagline` | Card tagline: two itineraries, one picked for price and one for experience, put together by a team of agents. History: "two genuinely different itineraries ... instead of a page of near-identical flights", then "two itineraries that trade off price against experience"; verifier objected to the second because the optimizer takes the max on each axis and the same flight can fill both slots, so no trade-off is promised (ADR-0006 names that case, "nearly identical"); the comparison with other sites has no source and was dropped | agentic-travel-booking-system `apps/api/src/travel_agent/agents/optimizer.py:76-78,204`; `apps/api/src/travel_agent/utility/value.py:1-8`; `docs/architecture/adr/0006-pareto-frontier-archetypes.md:148-151` @ `c1b6d86`. Changed 2026-12-17 (Q27 D4, states-less; verifier wording fix). |
| `dealhunter:q27-d46-baseline-dating` | Results row dated "pinned run, 2026-05-17", with the note that the demo-llama profile has since moved to openai/gpt-oss models after Groq's 2026-08-16 deprecations, so its figures describe the earlier Llama model. No claim about which profile the live Cloud Run service runs today (not verified). Only the Llama run is called earlier: the demo-haiku profile still names claude-haiku-4-5-20251001 | agentic-travel-booking-system `apps/api/docs/evals/baselines/README.md:3-4,10-27` (canonical baseline 2026-05-17); `apps/api/config/llm_routing.yaml:61-68,76-86` @ `c1b6d86`. Changed 2026-12-17 (Q27 D46, states-less). |
| `dealhunter:q27-d47-staleness` | Story: the staleness cron "last ran on schedule on 2026-10-24; GitHub has since disabled that workflow for repository inactivity". History: no dating; the table said 2026-10-23, the measured last successful run is 2026-10-24T08:45:06Z (schedule event, run 40079256784, head c1b6d86), and the workflow state is disabled_inactivity as of 2026-12-17 | `gh run list -R gaurav-gandhi-2411/agentic-travel-booking-system --workflow production-staleness-check.yml --status success --limit 1` and `gh workflow list --all` on 2026-12-17; `.github/workflows/production-staleness-check.yml:1-20` @ `c1b6d86`. Changed 2026-12-17 (Q27 D47 option b). |

### ShelfSense (shelfsense-m5)

| ID | Claim | Source |
|---|---|---|
| `shelfsense:tweedie` | Tweedie loss over RMSE for 68% zero-inflated demand; +0.02 WRMSSE | `README.md:266,31-43`; RMSE-vs-Tweedie rationale `README.md:153,170` @ `8454e4f` |
| `shelfsense:direct-horizon` | 28 direct per-horizon models; private LB, global LightGBM approach: recursive 0.8138 vs 28-model direct 0.6095 | `README.md:186-203,271`; `reports/leaderboard.md:56,226,228` |
| `shelfsense:global-model` | Global cross-series LightGBM; per-series ETS scored 3.27 WRMSSE on the 333 lowest-selling HOBBIES series in the sample; EDA found 55% lumpy/erratic series (predicted before any model was trained); classical methods run on a stratified 1,000-series sample (334 FOODS / 333 HOUSEHOLD / 333 HOBBIES; about 6.8 hours for ETS and 33 for ARIMA on all 30,490), best ETS WRMSSE 0.6541 on the sample, and its Kaggle submission scored the same public 0.8377 as the SN28 baseline because 1,000 of 30,490 series carry too little revenue weight. 0.6541 is a sample figure and 0.8377 equals the baseline, neither is a headline result | `README.md:43,109,148,166-172` @ `6b423cc`; `reports/01_eda_findings.md`; `reports/02_classical_methods.md:13-17,22-24` |
| `shelfsense:pandera` | Pandera schema enforcement at persistence boundaries caught a real NaN bug | `README.md:276` |
| `shelfsense:hobbies` | HOBBIES 3.2663 (ETS, 333 lowest-selling HOBBIES series in the 1k sample) vs 0.6112 (LightGBM, all HOBBIES, full catalogue); different series sets and re-normalised weights, not like-for-like; seasonal naive 1.5949 on the same sample | `README.md:158-164`; `reports/leaderboard.md:7,145,172`; `reports/02_classical_methods.md:24` |
| `shelfsense:val-divergence` | 4 variants improved on validation but lost on private LB (harness failure, documented); winner 0.520 vs realistic ceiling 0.53–0.55; SARIMA parallel workers killed at 442/1000 after about 3 hours, most likely out of memory; 111 tests. **Corrected 2026-10-30:** was "SARIMA OOM"; the sources agree the joblib workers were killed, OOM is the report's stated likely cause | `README.md:234-256,389-393,15,405,375`; `README.md:111,269`; `reports/02_classical_methods.md:87-89` |
| `shelfsense:q27-d17-dek` | Dek: 36% lower private-leaderboard WRMSSE than seasonal-naive (unchanged), and, separately, a harness whose validation scores flipped the verdict on four later submissions (three new variants and one ensemble). History: "reached partly by catching an evaluation harness that had been silently flipping which models actually won"; the best private score (0.5693, tvp=1.3) was reached before the four reversals, so the result is not attributable to catching them. The proposed "best of 16 submissions" was dropped: not counted | shelfsense-m5 `reports/leaderboard.md:233-237` (0.5693, then V3, V4, V4b, V5 reversals; V4b is the ensemble) and `README.md:238` @ `8454e4f`. Changed 2026-12-17 (Q27 D17, states-less). |
| `shelfsense:q27-story-consistency` | Story title and first body paragraph now say "four submissions (three new model variants and one ensemble)", matching the dek. History: title "four models that looked better on validation had actually gotten worse"; body "Four new model variants were added late in the project", which contradicted the dek because V4b is an ensemble, not a model variant. Title also now says "scored worse" (private leaderboard score), not "gotten worse" | shelfsense-m5 `reports/leaderboard.md:234-237` (V3, V4, V4b, V5 reversals; V4b is the ensemble) @ `8454e4fae69d8eb16038f82d3660dd13386b4f4f`. Changed 2026-12-17 (Q27 verifier wording). |
| `shelfsense:q27-d36-tests` | Results-row detail: "over 100 unit tests, 60%+ coverage". History: "111 unit tests". Static count of `def test_` in `tests/unit/*.py` is 114 (10+18+24+6+24+9+9+14); README states "111 tests" for the suite; pytest was not run | shelfsense-m5 `tests/unit/test_assets.py`, `test_chart_canvas.py`, `test_cli.py`, `test_configs.py`, `test_model_trainers.py`, `test_schemas.py`, `test_tracking.py`, `test_wrmsse.py`, and `README.md:92,375,451` @ `8454e4f`. Changed 2026-12-17 (Q27 D36, states-less). |
| `shelfsense:q27-d37-closing` | Closing line: "...confirm the validation window and the real evaluation window are actually statistically exchangeable before you trust it. Here, validation scores flipped the verdict on four later submissions." History: "because a harness that silently disagrees with itself is worse than no harness at all"; no source for the comparison with having no harness | shelfsense-m5 `reports/leaderboard.md:234-237` and `README.md:234-238` (validation-to-private reversals) @ `8454e4f`. Changed 2026-12-17 (Q27 D37, states-less). |
| `shelfsense:q27-d7-tagline` | Card tagline drops "so a buyer knows what to order". History: implied an ordering use; the repo has no buyer, replenishment or ordering workflow (README.md searched for buyer, replenish, inventory, stock, ordering, purchas: no hit) | shelfsense-m5 `README.md` @ `8454e4f` (absence, a sweep of those terms only). Changed 2026-12-17 (Q27 D7, states-less). |

### ReviewIQ (review-iq)

| ID | Claim | Source |
|---|---|---|
| `reviewiq:privacy-routing` | Production extraction runs on Groq (optional second Groq failover; an OpenRouter ZDR-only kind is supported in code but not used in production); `assert_privacy_safe()` rejects any provider with `trains_on_input` before every org-key extraction; the Gemini fallback (whose free tier trains on inputs) was retired, ADR 0035. **Corrected 2026-11-01:** the earlier row ("Groq-only client-data path; Gemini dev-only") was stale: `README.md:304-305` now points at the v1 endpoint table, and `review-iq-closeout-roadmap.md:27`'s "Gemini stays behind a `DEV_ONLY` flag" is superseded by ADR 0035. The check is a `trains_on_input` rejection, not a Groq-only allowlist | review-iq `README.md:319-320` (LLM primary/failover rows) and `README.md:415-416` (provider abstraction, SecondaryProvider failover), `app/core/providers/base.py:27-37` (`assert_privacy_safe`: "Raise RuntimeError if the provider trains on user input"), `docs/architecture/adr/0035-retire-the-gemini-fallback.md:3,9,19` (status accepted; "the Gemini free tier trains on inputs"; "Remove the Gemini path"), at review-iq main sha 1950d81e2e1a10f9a397b6ffd96ae7ac67075386 (read 2026-11-01) |
| `reviewiq:q27-d27-hinglish-tools` | Problem text drops "Most review-analysis tools don't natively handle Hinglish at all." History: no source in the review-iq README or ARCHITECTURE.md compares it with other review-analysis tools. Per the Q27 decision table, the owner's own competitor scan (not re-read here) names vendors that claim Hinglish and says not to use the line. The dek and problem text still say the product handles English and Hinglish reviews, which README.md:445 states are the supported, measured languages | review-iq `README.md:445` (supported languages), `README.md` and `ARCHITECTURE.md` (absence of any competitor comparison; a sweep of those two files only, not the whole repo) @ `90f76d705c1831f97039184460ec4234349bffb8`; gg-portfolio `content/case-studies/reviewiq.ts:13` @ `a9e8b3c`. Changed 2026-12-17 (Q27 D27, states-less). |
| `reviewiq:q27-d28-sanitizer` | Approach text, architecture intro and Sanitizer stage now describe the exact mechanism: language detection runs first on the controlled input text, then `sanitize()` runs regex redaction of email addresses, phone numbers, 16-digit card-style numbers and name intros ("my name is", "I am", "I'm", "call me" plus a capitalised name), and the redacted text is what goes to the prompt. The page previously said the sanitizer "strips personally identifiable information" and ran "first", "before anything else touches the text". History: the order on the page was reversed (detection precedes sanitising: `detect_language(ctl.text)` at line 95, `sanitize(ctl.text)` at line 97), so the stages and the intro were reordered; names that do not follow an intro phrase, addresses and other identifiers match no pattern, so no claim of removing all PII is made. Truncation to 5,000 characters and injection-phrase neutralisation, also done by `sanitize()`, are not mentioned (states less) | review-iq `app/core/sanitize.py:15-36` (patterns), `:59-95` (`redact_pii`), `:121-143` (`sanitize` order); `app/api/v2/extract.py:90-97` (detection before sanitising, redacted text wrapped for the LLM) @ `90f76d705c1831f97039184460ec4234349bffb8`; gg-portfolio `content/case-studies/reviewiq.ts:17,23,27-28` @ `a9e8b3c`. Changed 2026-12-17 (Q27 D28, states-less). |
| `reviewiq:q27-d29-isolation` | Approach text now says retained mode stores "the review text as submitted (not the redacted text) and the results" in the shared multi-tenant database, "isolated per org by Postgres row-level security plus an org filter in the app's queries". History: "row-level security enforcing that one seller's data is never visible to another" was an absolute claim; the source describes two layers (an explicit org filter in every `storage_pg.py` query, and RLS keyed on `app.current_org_id`) and does not claim it has been shown that no cross-tenant read can occur. The submitted-text point comes from `save_extraction_pg` being passed `request.text` (not `clean_text`) and writing it to `extractions.review_text` | review-iq `ARCHITECTURE.md:40-50` (tenant isolation, two layers); `app/api/v2/extract.py:174-196` (retained-mode save with `request.text`); `app/core/storage_pg.py:192-241` (`review_text` insert) @ `90f76d705c1831f97039184460ec4234349bffb8`; gg-portfolio `content/case-studies/reviewiq.ts:19` @ `a9e8b3c`. Changed 2026-12-17 (Q27 D29, states-less). |
| `reviewiq:tiered-routing` | Tiered routing cut token cost 27.9% in v0.5.0 (published); the same historical table lists routed v0.5.0 at 84.4% and direct v0.4.0 at 85.8% overall, 46 fixtures each, so the 1.4-point gap is DERIVED by subtraction (85.8 - 84.4), not a published figure. **Correction 2026-10-18:** the earlier "published 1.4pp" wording and the `README.md:139-147` citation were stale (that range no longer holds this content) | review-iq README.md:260 (v0.5.0 routed row: 84.4%, "27.9% token reduction vs all-large") and README.md:261 (v0.4.0 direct row: 85.8%, "46 (prompt v2.1)"), at review-iq main sha 48b00a6e122bcaf1adef45002c2bc34625f25b5a (read 2026-10-18); prompt v2.1 for the routed release is stated at README.md:418. Caveat carried from README.md:251-253 and 267-268: historical rows are frozen and not like-for-like with current numbers; the routed row carries an unexplained warning mark |
| `reviewiq:cassette-ci` | Cassette-replay CI keyed on sha256(model+prompts); zero live LLM calls | `eval/README.md:5-16,138`. **Corrected 2026-11-01:** `eval/README.md:52-57` no longer holds the cassette keying (it now holds aspirational-target and calibration text); the `sha256(model + system_prompt + user_prompt)` keying is at `eval/README.md:138`. The "diagnosed without a new API call" claim is narrower than "fixed without one": the diagnosis replayed an existing cassette (`PROMPTS.md:89,95-96`), but the fix needed a live paced re-record of the cassettes (`PROMPTS.md:127-134`). At review-iq main sha 1950d81e2e1a10f9a397b6ffd96ae7ac67075386 (read 2026-11-01) |
| `reviewiq:urgency-rubric` | Urgency rewritten tone→signal-based; "poor fit" pattern-match bug diagnosed via cassette replay | `PROMPTS.md:169-205` (v2.2 rubric), `PROMPTS.md:77-134` (v2.3 "poor fit" diagnosis, fix, re-record), `PROMPTS.md:18-54` (Target A, NOT PURSUED). **Corrected 2026-11-01:** the earlier ranges (`162-192,79-128,7-56,248-251`) had drifted (`248-251` is now the SENT side-effect section, `7-56` starts with the reply-drafter v2.2 entry). "poor fit" was listed in v2.2's MEDIUM urgency examples (`PROMPTS.md:104-108`, "v2.2's MEDIUM bucket explicitly lists 'poor fit' as an example"), not in a few-shot example; the small model at the time of v2.3 (2026-07-06) was `llama-3.1-8b-instant` (`PROMPTS.md:95-97`, later retired); the v2.3 fix also rewrote the CRITICAL (harm) clause and added a second grounding example (`PROMPTS.md:112-125`). The bug was found by the Benchmark v0.1 URG adjudication (`PROMPTS.md:177`) and was in the shipped prompt (`spec.md:23`, "Extraction prompt v2.2 in prod"); ADR 0025 records that no real paying customer exists yet. At review-iq main sha 1950d81e2e1a10f9a397b6ffd96ae7ac67075386 (read 2026-11-01) |
| `reviewiq:authenticity` | The authenticity scorer has no published accuracy figure; an earlier 40-item fixture set (21 positive) was in-sample and is not cited as a measurement; the authenticity routes were removed because the flag is unmeasurable. **Correction 2026-10-18:** the earlier row ("P/R/F1 = 1.000 on 40 fixtures", "a starting calibration") was contradicted by this source and has been removed from the site | review-iq docs/compliance.md:76 ("The authenticity scorer has no published accuracy figure."; "An earlier 40-item fixture set (21 positive) was in-sample and its result is not reproducible ... is not cited as a measurement.") and README.md:424-427 ("Removed:" the /v2/authenticity routes "because the flag is unmeasurable"; "Not measured: no authenticity labels exist for the held-out set"), at review-iq main sha 48b00a6e122bcaf1adef45002c2bc34625f25b5a (read 2026-10-18) |
| `reviewiq:gold-label-caveat` | Devanagari Hindi is retired scope (not supported, ADR 0022); Hinglish gold labels LLM-generated, "not published-credible"; gap mostly benchmark-label noise | `spec.md:11-13`, `PROMPTS.md:47-54`, `README.md:457`, `docs/architecture/adr/0022-hindi-retirement.md`. **Corrected 2026-11-01:** `PROMPTS.md:38-43` lists individual bench-hien cases; the "substantially benchmark-label noise" summary is at `PROMPTS.md:47-54`. The Devanagari-retired claim ("Devanagari-script Hindi is NOT supported. This is a retired scope") is at `README.md:457`; Devanagari input is still detected as `hi` but only as an unvalidated best-effort path (`README.md:399`). At review-iq main sha 1950d81e2e1a10f9a397b6ffd96ae7ac67075386 (read 2026-11-01) |
| `reviewiq:heldout-exposure` | 36 of 106 held-out reviews had been seen during prompt development and are excluded; held-out figure 79.6% [76.2%, 82.8%] on the 70 unseen reviews where the judge panel agreed; exposed reviews 80.6%, +1.0 pp (95% CI -4.4 to +6.2), "absence of evidence, not proof of none". Added 2026-12-17 from the 2026-12-14 weekly content proposal (#413, item 7). The README says "three-judge panel" (`README.md:173`); review-iq #643 confirms three judges for the held-out labelling roster (its two-active-judge correction applies to the Wave 1 Section B run, and it deliberately leaves the "three-judge panel" wording at README 165/173/184/226 unchanged), so the site omits the count as the weaker statement | review-iq `README.md:173` (held-out figure, n=70, generated block measured 2026-10-07 at `831a45b`), `README.md:186` ("the 70 of 106 corpus reviews that the prompt-development process had **not** seen"), `README.md:195` (split-excluded table row: unseen only, split excluded, 79.6% [76.2%, 82.8%], 70), `README.md:197` ("Why 36 reviews are excluded"; "Exposed reviews score 80.6% vs 79.6% for unseen ones (difference +1.0 pp, 95% CI -4.4 to +6.2) ... absence of evidence, not proof of none"), `docs/architecture/adr/0032-held-out-exposure-and-split-gold.md`, at review-iq main sha 6ac3b5cee20c7da088f5820013e62b4790fad874 (read 2026-12-17) |

### Multimodal Fashion Recommender

| ID | Claim | Source |
|---|---|---|
| `mmfr:frozen-fusion` | Frozen CLIP+SBERT fusion transfers to new catalogues without retraining encoders | `README.md:82,178-180` |
| `mmfr:collapse-fix` | Original config caused total representation collapse; τ=0.1 + LR 3e-4 + 500-step warmup fixed it (warmup most critical) | `README.md:103,207-208` |
| `mmfr:faiss-adr` | FAISS IndexFlatIP over managed vector DB for ≤4 brands; scaling math + 4-phase migration path documented | `docs/architecture/adr/0001-multi-brand-scaling.md:30-36,96-156` |
| `mmfr:ndcg` | NDCG@10 0.0208, MRR 0.0172 (active pool) | `README.md:113-124` |
| `mmfr:cost` | ≈$0.001–$0.004 per 1,000 recommendations with warm cache | `COST.md:26-27,64` |
| `mmfr:brand-caveat` | New-brand /recommend is illustrative-only (synthetic users); /similar is the validated day-one capability | `README.md:178-190` |
| `mmfr:single-colour-browsers` | Users who browse one colour across many product types score lowest on fused similarity (0.33-0.38); model retrieves the right colour (5/5 Black for a Black-only buyer) with weak confidence; colour-aware re-ranking proposed, not built. Scope: the 30 pre-selected H&M demo users in the Hugging Face Space | `README.md:202` at multimodal-fashion-recommender@9f4cd7e1700903daf2878a9e4ae59bc783bf722c; scope `README.md:136-149` (Space demo, 30 pre-selected users at :146); the `README.md:182` "illustrative only" caveat is about the Indian-brand synthetic users, not these |
| `mmfr:q27-d5-tagline` | Card tagline: recommends from a shopper's purchase history (user tower over the last 20 purchases), finds more like any item (the /similar endpoint), using image (CLIP) and text (SBERT) signals. History: "from a photo of an outfit or a sentence describing one, and finds the same things either way"; the README describes no photo or sentence input and no same-results-either-way claim | multimodal-fashion-recommender `README.md:57,83` (last 20 purchases, user tower), `:188` (/similar more like this), `:180` (CLIP + SBERT item tower) @ `9f4cd7e`. Changed 2026-12-17 (Q27 D5, states-less). |
| `mmfr:q27-d40-brands` | Decision title: "for a handful of brands"; the body now says the last successful deploy (2026-07-11) enabled five. History: title "for up to 4 brands", body "the live deployment has since grown to five". The ADR scopes the decision to 4 brands (ADR-0001:30); `deploy.yml:125` sets BRANDS_ENABLED=snitch,fashor,powerlook,h_and_m,virgio and its last successful run is 2026-07-11 (workflow_dispatch, head b96fe30, same BRANDS_ENABLED line); whether five are live today was not verified, so no count is given for today | multimodal-fashion-recommender `docs/architecture/adr/0001-multi-brand-scaling.md:30`, `.github/workflows/deploy.yml:125` @ `9f4cd7e` and @ `b96fe30`; `gh run list -R gaurav-gandhi-2411/multimodal-fashion-recommender --workflow deploy.yml --status success --limit 1` on 2026-12-17. Changed 2026-12-17 (Q27 D40, states-less; narrower than the table's "(5 live today)"). |
| `mmfr:q27-d41-cost-label` | Results row label "Serving cost (estimate)" and detail: computed in COST.md from the June 2026 Groq llama-3.1-8b-instant list price, assuming 70-90% explanation-cache hits; no measured cache-hit rate is recorded in the repo. History: label "Serving cost", detail "with a warm explanation cache". The table's "retired llama-3.1-8b-instant price" was not applied: the repo does not state the model is retired | multimodal-fashion-recommender `COST.md:9-13,64`, `app/pricing.py:5-15` @ `9f4cd7e` (absence of a measurement, a sweep of README.md, COST.md and app/pricing.py only). Changed 2026-12-17 (Q27 D41, states-less). |
| `mmfr:q27-d42-fix-clause` | Story body drops "came from empirical iteration rather than a known formula"; the fix is stated as the three changes only. History: no source for the empirical-iteration framing | multimodal-fashion-recommender `README.md:103,207-208` (the fix: tau 0.07 to 0.1, LR 1e-3 to 3e-4, 500-step warmup) @ `9f4cd7e`. Changed 2026-12-17 (Q27 D42, states-less). |

**Wave 19 correction (2026-07-31):** the brand-catalogue enumeration in `content/case-studies/multimodal-fashion-recommender.ts` ("Snitch, Fashor, Powerlook") was missing **Virgio**, live since 2026-07-11 (`README.md:7`: "Snitch, Fashor, Powerlook, Virgio"). All numeric claims above (`mmfr:recall10`, `:ndcg`, `:cost`) were re-checked and are unchanged. Virgio brings the live count to 5 (4 Indian brands + the H&M sandbox), one past the ADR's ≤4 Phase-1 scope (`.github/workflows/deploy.yml:125` `BRANDS_ENABLED=snitch,fashor,powerlook,h_and_m,virgio`, `PROJECT_MEMORY.md:1743`, multimodal-fashion-recommender@9f4cd7e1700903daf2878a9e4ae59bc783bf722c).

### Gold Rate Tracker

| ID | Claim | Source |
|---|---|---|
| `gold:direction-baseline` | Direction baseline corrected 50% → true base rate 69.7–75.5% ("always predict up" in a bull regime); Chronos loses on every window (ADR 019). The `ml/direction` classifier (the harness only) is still DARK at both horizons: as of 2026-10-26, h=1 49.1% vs. 49.7% always-up (n=171); h=2 55.8% vs. 56.4% always-up (p=1.00, n=165). The separate next-fix up/down line has been on since 2026-10-02 (ADR 064) | `docs/adr/019-direction-signal-below-base-rate.md:16-35,62-72`, `data/direction_baseline.json@0dce95a` — pinned per this file's "Pinned refs" note above: the file is bot-refreshed weekly (`eval-direction.yml`). Commit `0dce95a` (`generated_at_utc` 2026-10-26T09:32:09Z): h=1 `n_test_folds` 171 (line 9), `accuracy` 0.4912 (line 55) vs. `always_up_accuracy` 0.4971 (line 58); h=2 `n_test_folds` 165 (line 291), `accuracy` 0.5576 (line 337) vs. `always_up_accuracy` 0.5636 (line 340), `p_value` 1.0 (line 342). The earlier cited figures (`DIRECTION_SIGNAL_STATUS.md` @ `fa9dfb6`, 2026-08-05: h=1 N=130, 48.5% vs. 50.8%, p=0.63; h=2 N=128, 60.9% vs. 57.8%, p=0.45) came from a walk-forward whose training window leaked future labels (`DIRECTION_SIGNAL_STATUS.md:29-37` @ `0dce95a`) and are no longer cited by the page. Re-cited at refresh-2026-11 (claim audit 2026-11-01) |
| `gold:promotion-gate` | Pre-registered promotion gate: ≥250-row backtest, MAE beat, Wilcoxon p<0.05 | `docs/adr/012-naive-headline-chronos-companion.md:50-58` |
| `gold:power-analysis` | Monte Carlo power analysis: at n=93 only ~21pp edge detectable at 80% power; revisit dates computed | `docs/DIRECTION_SIGNAL_STATUS.md:131-142,192-198@0dce95a` |
| `gold:zero-cost` | ₹0/month infra ("It costs nothing to run"); the stack is GitHub Actions, GitHub Pages, ntfy.sh, a Cloudflare Worker watchdog, GoatCounter and Sentry, plus a self-hosted runner on the owner's laptop | `README.md:44@0dce95a` |

**Corrected 2026-11-02 (owner decision, GG: "C. Gold-rate-tracker page: correct it to describe the live site's model forecast (shown since 2026-10-02), citing only already-sourced backtest numbers (file:line @ SHA). No new accuracy claims."; claim audit 2026-11-01, rows C2, C3, #4, #18, #22, P14).** The card tagline, the case-study dek, the architecture intro and the forecast stage said or implied the product ships a naive flat-hold and no forecast. All sources `gold-rate-tracker` @ `0dce95a8f655fbcdde138ed57670d2605f88ba94`: the live headline is P3 (`data/forecast.json:5` `"method": "nextfix_p3_v1"`, `:128` `"model_status": "nextfix_headline"`); P3 became the headline on 2026-10-07 and is "a slope ... least squares through the origin" on the world move over the decision day with a split-conformal range targeting 80% (`docs/adr/069-p3-live-forecast.md:3,18-22,28`); the next-day model took the headline on 2026-10-02 (`docs/adr/064-next-fix-model-and-direction-signal.md:3,44-46`), with flat-hold outside its window (`:44-46`); Chronos was "17% worse than flat-hold" (`docs/adr/064-next-fix-model-and-direction-signal.md:11`) and its price forecast is "not shown anywhere" (`app.js:2432-2433`); the stored backtest numbers are unchanged (`gold-rate-tracker:headline`, `data/backtest.json@ad42160`). **No accuracy figure for P3 or the next-day model is published on the page.** `docs/adr/069-p3-live-forecast.md:29-30` says forward and retrospective results are never mixed in any published claim, and P3's forward record is small (`data/forecast.json:135-147`); the page does not say the live model beats, or fails to beat, the baseline. The card's metric value ("Naive wins: ships the honest baseline, not the model", `gold-rate-tracker:headline`) is refreshed from the upstream `.portfolio/metrics.json`, so it still reads as before until the upstream file changes (follow-up, audit C7). The "F4" paragraph in the refresh-2026-09 step 2.4 note below ("the shipped headline forecast is a naive flat-hold ... not a prediction") is historical and no longer describes the product since ADR 064/069. `verifiedAt` is not bumped.

**Corrected 2026-11-03 (owner decision, GG, Q32 item 2): card metric value and case-study approach item.** (1) `gold-rate-tracker:headline` value is now "Naive beats Chronos-Bolt-Tiny: ₹249 vs ₹292/g avg error" (same string as upstream gold-rate-tracker PR #3519, `.portfolio/metrics.json:9`), citing only `data/backtest.json@ad42160` lines 7-8 (`mae_5d_avg_chronos` 292.14, `mae_5d_avg_naive` 249.24); the former "ships the honest baseline, not the model" no longer matched the product after P3 became the headline (ADR 069). (2) The approach item on Chronos previously said its output is suppressed because it "fails a pre-registered statistical bar". It now says only what the sources at `gold-rate-tracker@dc3da84e28af0a40338c620293d97c775d248db1` support: Chronos is "retained as a directional companion probe" and `data/chronos_probe.json` keeps being written each cycle (`docs/adr/012-naive-headline-chronos-companion.md:42-44`; `docs/ARCHITECTURE.md:67`), demoted to "recorded observation" and no longer gating alerts (`docs/adr/020-supersede-015-consensus-degenerate.md:53-59`); its price forecast is not shown ("the older Chronos median, which is not shown anywhere", `app.js:2433-2434`); and "DARK" names the outcome of the `ml/direction/` classifier harness gate, which neither the probability nor the timing gate passes (`docs/ARCHITECTURE.md:70`; `docs/DIRECTION_SIGNAL_STATUS.md:13,:18-19`). Second correction, same day: the page sentence "The separate direction signal stays off" conflicted with `docs/DIRECTION_SIGNAL_STATUS.md:5` ("the next-move signal is ON (ADR 064)"), so it now reads "The separate direction-classifier harness stays dark"; only the `ml/direction/` harness is dark (`DIRECTION_SIGNAL_STATUS.md:18-19`), the ADR 064 next-move signal is ON, and `:13` says only that there is still no buy/wait/sell signal (all @ `dc3da84`). The earlier wording that Chronos's own output was DARK because of a pre-registered bar is dropped, since `docs/ARCHITECTURE.md:70` attaches DARK to the direction gate, not to Chronos. `ADR 012:48` ("chronos_lean ... the only Chronos output surfaced to users") is a 2026-05-19 statement and is not relied on.

### AetherArt

| ID | Claim | Source |
|---|---|---|
| `aetherart:clip-blindness` | CLIP structurally blind to rendering-level changes: nine SD 2.1 experiments plus a seven-experiment SDXL replication; own SD 2.1 claim revised 9/9 → 4/9 under a stricter 1-SE threshold (SDXL replication 3/7). **Correction 2026-10-18:** the earlier "9 experiments (SD 2.1 + SDXL)" merged two separate counts | `README.md:71,91-105,111-123,199-211`; AetherArt README.md:97 ("7 experiments", SDXL), :105 ("structurally blind to rendering-level parameters"), :117-119 ("Original SD 2.1 claim | 9 / 9", "SD 2.1 recomputed (1-SE threshold) | 4 / 9", "SDXL replication (1-SE threshold) | 3 / 7"), at AetherArt main sha 10eb31cee0a3c2a608037bb3048968fddd69f967 (read 2026-10-18) |
| `aetherart:checkpoint` | Checkpoint 1000 over 500/1500 by visual comparison on four fixed prompts (seed 42), not lowest loss and not a metric score. **Corrected 2026-10-30:** was "multi-scorer + human review"; the source notebook says selection was visual (`docs/lab_notebook.md:37` @ `10eb31c`). **Corrected 2026-10-31:** the page's "loss jumped roughly 10× between checkpoint 1000 and checkpoint 1500 (0.008 → ~0.08)" mis-paired the readings; SDXL run per `reports/lora_training_summary_sdxl.md:56-63` @ `10eb31c` is step 1000 = 0.038, step 1250 = 0.008, step 1500 = ~0.08, described at :54 as "single-microbatch values … extremely noisy … **not** the checkpoint selection criterion". The same file (:113) and `README.md:240` still call the step-1500 jump "~10×" / "correlates with a visible quality regression" ("this is not pure microbatch noise"), so the source is internally mixed on whether it is noise; the page quotes both. The SD 2.1 run's separate 0.268 → 0.495 (`docs/lab_notebook.md:33`) is not on the page. The "CLIP could not separate the checkpoints" sentence is `docs/lab_notebook.md:37`, about the SD 2.1 run, and is now scoped as such | `README.md:234-243`; `docs/lab_notebook.md:33-37`; `reports/lora_training_summary_sdxl.md:54-63,113` |
| `aetherart:lora-quality` | Ukiyo-e LoRA: HPS 0.239, ImageReward 1.479, CLIP 0.359 comparison-only (GCP L4, seed 42) | `docs/lab_notebook.md:258-266` |
| `aetherart:360-sweep` | 360-run benchmark: prompt moves CLIP 18× more than scheduler (range 0.130 vs 0.007) | `README.md:248-252` |
| `aetherart:tests` | 229 tests, ~60s, no GPU required | `README.md:283` |
| `aetherart:caveats` | Underfitting paradox (CLIP rewards keyword matching); calligraphy-cartouche artifact, mitigated but not eliminated (**Corrected 2026-12-17, Q27 D33:** was "unresolved"). **Corrected 2026-10-31:** the rank-4-beats-rank-8 and data-20-beats-data-80 findings are now scoped to SD 2.1, per `README.md:256,258` @ `10eb31c` ("The underfitting paradox (SD 2.1 only)"; "the equivalent SDXL experiments (exp6/exp7) were not run"). **Resolved 2026-12-17 (Q27 D33):** the former "unresolved" artifact claim followed `reports/what_didnt_work.md:93-95` ("reduces it but does not eliminate it"), while `README.md:264` and `reports/lora_training_summary_sdxl.md:121` say at 1024 it is "something that reads as intentional style" / "a learned stylistic element rather than a failure mode" | `README.md:256-260`, `reports/what_didnt_work.md:93-95` |
| `aetherart:int8-surprise` | INT8 increased peak VRAM vs FP16 under CPU offload (2210 vs 1803MB); pipeline-cache eviction bug fixed with single-slot cache | `README.md:305-313`, `reports/what_didnt_work.md:9-19` |
| `aetherart:status-2026-12-17` | Offline: public demo down; card reads "Offline" with no Live link, code and HF adapters still linked | Health checks 2026-12-16 ~20:30-20:50 UTC (2026-12-17 IST): `aetherart.samidhareviews.xyz` DNS NXDOMAIN (dns.google Status 3 for the CNAME; authoritative nameservers for `samidhareviews.xyz` are now Cloudflare, `bayan`/`sara.ns.cloudflare.com`; `content/warmup.ts` records the CNAME as created in Namecheap DNS on 2026-08-11); `gcloud billing projects describe aetherart-prod-260814` billingEnabled=False; raw Cloud Run URL `aetherart-demo-iboxp2uueq-uc.a.run.app` HTTP 503 on 3 tries, then 500 and 503 on an independent re-check the same night. The bridge page `gaurav-gandhi.vercel.app/warmup/aetherart` itself returns 200, which is why the daily Live Link Latency check never flagged the outage. Data: `content/products.ts` `offline` field (exclusive with `liveUrl` by type); `content/warmup.ts` bridge config left in place, nothing links to it |
| `aetherart:status-archived-2026-12-17` | Archived (code available): public demo retired by owner decision, same pattern as Expense Tracker; card reads "Archived" with no Live link, case study, code and HF adapters still linked; live count unchanged | Owner decision 2026-12-17, relayed by GG: "AetherArt: retire the live demo. Status 'Archived (code available)' (same pattern as Expense Tracker), remove any remaining demo/bridge link, keep case study + code + weights link. Live count unchanged at 8. Do not restore billing or DNS." Health evidence is the `aetherart:status-2026-12-17` row above (DNS NXDOMAIN, billing disabled, Cloud Run 5xx). The `aetherart` entry was removed from `content/warmup.ts` and `/warmup/aetherart` now permanently redirects (308) to `/work/aetherart` via `next.config.ts` `redirects()`, because the resume data file still links the old bridge URL. Data: `content/products.ts` `archived` field (exclusive with `liveUrl`/`offline` by type) |
| `aetherart:q27-d16-offload` | Dek says the 8GB consumer-GPU budget is met "with CPU offload, per its README"; Peak VRAM row detail says "with CPU offload per the README (the run's notebook entry does not record the setting)". History: no qualifier, then "(CPU-offload setting not recorded)" (superseded after verifier review). The 6.22 GB figure comes from the 2026-06-01 L4 run whose notebook entry records the GPU, resolution, steps and VRAM but no offload setting; `README.md:291` says "VRAM measured on GCP L4 with `enable_model_cpu_offload()`", which is the source for the offload claim. `README.md:287` (~10 GB) carries no offload qualifier of its own, unlike `:289`, and the README does not say which setting it reflects; it is not used for the claim. `reports/experiments/exp1_sdxl/results.json` (the 2.6GB NF4 source) also records no offload setting. The problem paragraph and architecture lines that say "8GB" were not changed | AetherArt `README.md:291`, `docs/lab_notebook.md:11,65,200,252-266`, `reports/experiments/exp1_sdxl/results.json` @ `793359f`. Changed 2026-12-17 (Q27 D16, verifier wording fix). |
| `aetherart:q27-d33-artifact` | Honest caveats row: value "An underfitting paradox, plus a partly mitigated artifact"; the calligraphy-cartouche artifact "is mitigated, not eliminated, by negative prompting", and the README describes the remaining marks at 1024x1024 as reading like intentional style. History: "unresolved", "only mitigated by negative prompting" | AetherArt `reports/what_didnt_work.md:95` ("reduces it but does not eliminate it"), `README.md:264` ("something that reads as intentional style") @ `793359f`. Changed 2026-12-17 (Q27 D33, states-less). |

### AgentGauge

| ID | Claim | Source |
|---|---|---|
| `agentgauge:frozen-protocol` | Frozen pre-registered protocol: one judge (llama3.1:8b, seed 42), generator always a different family, nulls first-class | `docs/research/frozen_protocol.md:1-35` @ `7c9f2dd` |
| `agentgauge:mock-provider` | Provider protocol + deterministic MockProvider CI default — no network/cost/credentials | `README.md:202` (no-network/no-credentials), `README.md:406` (MockProvider) @ `7c9f2dd` |
| `agentgauge:regime-framing` | Regime-bounded framing; two-condition practitioner test instead of a blanket claim | `README.md:174-192` @ `7c9f2dd`, `docs/paper/paper.md:591-627` |
| `agentgauge:governance` | Judge/scorer/rubric changes require human-reviewed draft PRs; nothing auto-merges | `docs/paper/paper.md:725-729` |
| `agentgauge:t18` | Synthetic 60-tool catalog: oracle descriptions +34.5pp (62.9→97.4%, p<0.0001); +40.8pp on Llama-3.3-70B (different harness, not apples-to-apples) | `docs/paper/paper.md:251-256,300-310` |
| `agentgauge:prevalence-null` | Pre-registered N=10 pilot: 0/9 real servers showed the in-regime effect | `docs/paper/paper.md:471` |
| `agentgauge:localizer` | Localizer recall 1.00 but precision 0.167 under two framings | `docs/paper/paper.md:527-547` |
| `agentgauge:seed-bug` | Seed bug reversed two findings; false-positive/false-negative asymmetry stated as an epistemic bound | `docs/paper/paper.md:478-492,645-662` |

### tracegauge (token-efficiency-scorer)

| ID | Claim | Source |
|---|---|---|
| `tracegauge:pointwise-judge` | Reference-based pointwise judge over pairwise (35% vs 9% flip rate under perturbation) | `research/05-architecture-pivot.md:19,114-118` @ `1bdd0da21aad37720a82886478a570983feccd31`. **Corrected 2026-10-31:** the old cite `:19-21,253-258` pointed at the decision log and the p25-reference fallback; the 35% vs 9% flip rates are stated at `:114-116`: "Pairwise preference judgments flip in approximately 35% of cases under prompt perturbation (rewording, reordering), versus approximately 9% for absolute pointwise scores" (source says "approximately"). |
| `tracegauge:heuristic-pivot` | 3 of 4 heuristics failed inter-rater κ between two LLM labelers, GPT-OSS and Sonnet-4-6 (0.15/0.43/0.19 vs 0.60 bar; winner 0.825) → full pivot to 3-layer hybrid | `research/05-architecture-pivot.md:33-38,60-70,79-80` @ `1bdd0da21aad37720a82886478a570983feccd31`. **Corrected 2026-10-31:** the page called the raters "independent human annotators" / "independent raters". The source table header is `:60` "Cohen's kappa (GPT-OSS vs Sonnet-4-6)"; `:67-68` "Sonnet over-fired H4 on 72 of 310 turns (23%) versus the GPT-OSS bulk labeler — a systematic model-family effect, not random noise"; `:79-80` (H1) "reduces to "the annotator decides per instance" — which is what κ = 0.15 already measures." No human annotated these. The page also said the shipped hybrid used "human-gold calibration": `research/06-calibration.md:51` "The original B1 plan called for a 40-session human gold set" and `:49` "Decision: Deferred Human Gold"; `research/09-cross-model.md:23` "the planned 40-session human gold set was never collected"; `docs/METHODOLOGY.md:61` "coherence-validated against a reference LLM ... not calibrated to human expert labels". Page now says so. |
| `tracegauge:judge-independence` | Judge deliberately non-Anthropic (Qwen) — structural self-enhancement-bias prevention | `research/05-architecture-pivot.md:396-398` @ `1bdd0da21aad37720a82886478a570983feccd31`: "A Claude-family judge would risk self-enhancement bias ... All options below exclude Anthropic models." (old cite `:383-388` no longer resolves; lines moved) |
| `tracegauge:no-composite` | No composite score by design; three labeled signals with per-axis caveats | `README.md:116` @ `1bdd0da21aad37720a82886478a570983feccd31`: "Three readings, never blended into one score."; `docs/METHODOLOGY.md:73,417`: "No composite score. Three independent labeled signals" (old README cites no longer resolve; the README was rewritten) |
| `tracegauge:local-first` | Localhost-only bind by construction; redaction at ingestion; opt-in-only egress | `docs/METHODOLOGY.md:28,67` and `PRIVACY.md:210` @ `1bdd0da21aad37720a82886478a570983feccd31`: "The localhost bind is enforced by construction, not configuration"; "Secrets. Redacted at ingestion" (old README cites no longer resolve). The opt-in egress is the API judge; the community-corpus path is built but not active (`docs/METHODOLOGY.md:67`) |
| `tracegauge:q27-d35-problem-framing` | Problem text now reads "tracegauge reads a developer's Claude Code session transcripts on their own machine and shows where the tokens and dollars went and which retries were pure waste." History: the line before this read "Developers using Claude Code want to see where a session's tokens and dollars went, and which retries were pure waste.", which the README does not say (it describes what the tool shows, not what developers want); and before that, the earlier framing, "have no real visibility into whether a given session used tokens well ... Efficiency claims about coding agents are almost always anecdotal ... rather than measured against anything", and the "or similar coding agents" scope, have no source in the tracegauge README, which describes only what the tool shows for Claude Code transcripts. The dek's matching contrast ("replaces \"this agent felt efficient\" with a measurement") was cut to "A local, three-axis scorer for Claude Code sessions" so the old framing is not repeated; "three-axis" is the README's "three readings, never blended into one score" | tracegauge `README.md:10` (what it shows: tokens and dollars, retries that were pure waste, cache re-writes, subagent cost), `README.md:116` (three readings, never blended) @ `64c969047bc6b961b2fcc05c04fdaf28be08b09b` (master); absence of the dropped claims (a sweep of `README.md` only for anecdotal, visibility, felt); gg-portfolio `content/case-studies/tracegauge.ts:16,19` @ `a9e8b3c`. Changed 2026-12-17 (Q27 D35, states-less). |
| `tracegauge:tests` | 1,589 passing as of 2026-10-29; bundled baseline from 71 ungated sessions of one developer, 4 task types banded. **Corrected 2026-10-31:** the baseline clause read "75 quality-gated sessions, 5 task types", which is the B2 research pool, not the shipped baseline: `CHANGELOG.md:280` @ `1bdd0da21aad37720a82886478a570983feccd31` "Bundled baseline rebuilt from 71 sessions (was 75 quality-gated)"; `docs/METHODOLOGY.md:57` "71 Claude Code sessions of one developer (not quality-gated ...) ... Four task types have a band; feature-build (8 sessions, below the minimum of 10) has none yet"; `:427` "Since 0.15.0 the bundled baseline is a different, ungated 71-session re-baseline". | **Updated 2026-10-31 (owner decision: show the current count, dated):** GitHub Actions CI run [40867813997](https://github.com/gaurav-gandhi-2411/tracegauge/actions/runs/40867813997) on tracegauge master `1bdd0da21aad37720a82886478a570983feccd31` (0.17.1, 2026-10-29), where each of the 12 full-suite `tests` legs (ubuntu/windows/macos × Python 3.10–3.13) reported "1589 passed, 20 skipped". No file in the repo states the current total (the newest CHANGELOG total is 0.12.3's "755 passed, 20 skipped"), so the run is the source and the entry has no cited line. Previous value, kept for history: **Wave 19 correction (2026-07-31):** `CHANGELOG.md:946` (tracegauge@1c8941a; "643/643 tests green, up from 601 in 0.9.0; 43 new tests"), confirmed live via `pytest --collect-only` (643 collected). The prior 601 figure came from `README.md:20` — a scope-limited claim ("The code, the content-free guard, the consent flow, and `tes corpus withdraw` are all built and tested (601 tests green)") describing only the 0.9.0-era community-corpus feature, not the whole suite; it was misread as a whole-suite result. The old baselines citation (`README.md:207`) no longer resolves; see the correction in the claim column. |
| `tracegauge:judge-validation` | Two separate LLM-vs-LLM figures, no human gold labels: Qwen vs Gemma on 75 positive (MUCH_BETTER) verdicts, 84% strict / 96% top-2, with negative-verdict agreement 5.6%; ρ≈0.79 is Qwen3-30B vs Claude Sonnet as reference rater, N=53 | `research/09-cross-model.md:86-88,90` and `research/06-calibration.md:222,228` @ `1bdd0da21aad37720a82886478a570983feccd31`, plus `docs/METHODOLOGY.md:61,428`. **Corrected 2026-10-31:** the page read "Judge validation against a reference LLM: 84% strict agreement, 96% top-2, ρ≈0.79", which attached the Qwen-vs-Gemma figure to the reference-LLM claim and omitted the negative-verdict result. Sources: `09:86` "Positive: Qwen MUCH_BETTER → Gemma strict MUCH_BETTER | 75 sessions | 63/75 | 84.0%"; `09:87` top-2 "72/75 | 96.0%"; `09:88` "Negative: Qwen WORSE/MUCH_WORSE → Gemma also WORSE/MUCH_WORSE | 18 sessions | 1/18 | 5.6%"; `06:222` "(b) Empty-loop excluded | 53 | +0.792"; `06:228` "The judge agrees with the Sonnet reference rater at rho = 0.792 (cluster-excluded)"; `09:23` "against Claude Sonnet acting as an LLM reference rater — not human labels". (Old `README.md:67,208` cites no longer resolve.) |
| `tracegauge:generalization` | 1,053 real sessions with raw transcripts (from 58 attributed developers, plus 281 sessions with no user_id): repeated-failed-retry generalizes at ~1.4% vs 6.6% calibration pool (pool labeled a high-waste outlier) | `docs/METHODOLOGY.md:57,430` and `research/11-generalization.md:26,36,42-46,95` @ `1bdd0da21aad37720a82886478a570983feccd31` (old `README.md:65,126,210` cites no longer resolve). **Corrected 2026-10-23:** this row and the case-study label read "172 devs / 1,053 sessions". The source's own erratum, `CHANGELOG.md:402-403` (tracegauge@1c8941a14762bbf20fa643db29cb06888eb5027f), says that figure "was wrong. sessions.parquet lists 4,852 Claude Code sessions from 172 attributed developers (1,660 of those sessions have no user_id); only 1,053 have a raw transcript, from 58 attributed developers plus 281 sessions with no user_id." `DATA_SOURCES.md:24-31` (same SHA) states the 1.4% vs 6.6% rates were measured on those 1,053 transcripts and are "unchanged; only the developer count they were attributed to was wrong". Rates not changed here. |
| `tracegauge:pypi` | Installable from PyPI; the displayed version and release count are fetched live, not asserted here | Same live mechanism as `adk-tracegauge:pypi` above. **Corrected 2026-08-18:** this row read "Live on PyPI v0.10.0", cited to `pyproject.toml` and a `pip index versions` run on 2026-07-12. The registry now serves **0.12.0, 14 releases** (`pypi.org/pypi/tracegauge/json`, HTTP 200, fetched 2026-08-18), so the page had been two minor versions behind for over a month with nothing comparing the two. Found by putting a live version on the card and noticing it disagreed with the case-study body |
| `tracegauge:held-features` | Community corpus built but dormant; habit coach built then deliberately unshipped | `CHANGELOG.md:901-905,920,1024-1029` @ `1bdd0da21aad37720a82886478a570983feccd31`. **Corrected 2026-10-31:** the page put quotation marks around a paraphrase ("a community corpus with zero contributors delivers no user value"). Source `:1029`: "With zero contributors, a live corpus of one delivers no user value"; `:901-902` "The habit coach is BUILT but HELD"; `:920` "Pre-publish real-data review found the coach's surviving habits (H1-H3) were thin — held." The page now quotes `:1029` verbatim. |

### adk-tracegauge (added 2026-08-18)

Source repo `gaurav-gandhi-2411/adk-tracegauge` at commit
`8071a72987096373b9c683965214180069054143` (re-read 2026-10-31; first written against `4c62769`, 2026-08-18). The published surface is cited against the live PyPI JSON API rather
than the repo, deliberately: the working tree is at `0.5.0` and the registry's latest is
`0.4.1`, so citing `pyproject.toml` would have put a version on the site that nobody can
install. Every version and count on the case study comes from what the registry actually
serves.

| ID | Claim | Source |
|---|---|---|
| `adk-tracegauge:pypi` | Installable from PyPI; the displayed version, release count and weekly downloads are fetched live, not asserted here | `lib/live-data.ts`'s `getPypiStats` reads `pypi.org/pypi/adk-tracegauge/json` at ISR time (6h) for `info.version` and `Object.keys(releases).length`, and `pypistats.org/api/packages/adk-tracegauge/overall?mirrors=false` for the trailing 7 complete UTC days of the `without_mirrors` series (falls back to `pypistats.org/api/packages/adk-tracegauge/recent`'s `data.last_week` if that series is ever empty, labelled accordingly on the card, see F14 in the row above). **Why no version is written down here:** the same endpoint returned `0.4.1` / 8 releases at 2026-08-18T09:10Z and `0.5.0` / 9 releases at 09:16Z, six minutes apart, during the session that added this project. A hand-written version on a package that releases this often is stale on arrival, which is exactly what happened to `tracegauge:pypi` below. Snapshot at the time of writing, for the record only: v0.5.0, 9 releases, first release `0.1.0rc1` uploaded 2026-08-13T16:47Z, 589 without-mirrors downloads in the trailing week (2026-09-16 to 2026-09-22 UTC, verified live 2026-09-23) |
| `adk-tracegauge:quickstart` | 89.5s wall clock from an empty virtualenv to a printed regression verdict (83.2s of it `pip install`, 6.4s the demo), on a bundled demo agent, no API key and no network call | `README.md:228` @ `8071a72987096373b9c683965214180069054143`: "Re-measured on the published 0.10.1 wheel (2026-10-22, single run, Windows 11, Python 3.13, cold pip cache, resolved `google-adk==2.12.0`): 89.5s from an empty virtualenv to the printed verdict, 83.2s of it `pip install` and 6.4s the demo" (artifact: `reports/quickstart_wall_clock_2026-10-22/SUMMARY.md`). Replaces the earlier 78.2s (`README.md:228`), which the same README line now says "could not be reproduced". Releases up to 0.8.x measured a median of 438.5s (3 runs; about 88% of it was pip installing the `google-adk[eval]` tree, which 0.9.0 dropped). 89.5s is a single run, not a distribution. "No API key and no network call" is the heading of `README.md:221` @ `8071a72987096373b9c683965214180069054143` ("Try it right now — no ADK app, no API key, no network call"); the page now says "a single run", matching `README.md:228`. |
| `adk-cost-correctness:adk-tracegauge-0.11.1` | adk-cost-correctness (my 15-case correctness suite for ADK cost-tracking plugins) scores adk-tracegauge 0.11.1, published wheel, on google-adk 2.15.1: 7 PASS / 8 INCOMPLETE / 0 FAIL, run 2026-12-14. Shown with a disclosure that I wrote the suite and maintain adk-tracegauge (GG decision B, 2026-12-18: scorecards exactly as recorded, no other claims) | adk-cost-correctness `scorecards/2026-12-14_adk-tracegauge_0.11.1_adk-2.15.1_15cases.md` lines 1, 3 and 11 @ df21da3b8b98647f253523d12068fce6e2f02df3 (public repo; checked by scripts/lib/public-sources.mjs against the raw file at that commit, since CASE_STUDY_REPO points at adk-tracegauge) |
| `adk-cost-correctness:adk-finops-1.1.0` | Same suite, same lockfile and day, scores adk-finops 1.1.0 (another maintainer's ADK cost plugin) on google-adk 2.15.1: 8 PASS / 5 INCOMPLETE / 2 FAIL. Shown with the same disclosure. Quoted as recorded; the site makes no claim beyond the verdict counts | adk-cost-correctness `scorecards/2026-12-14_adk-finops_1.1.0_adk-2.15.1_15cases_2.5-cases-updated.md` lines 1, 3 and 7 @ df21da3b8b98647f253523d12068fce6e2f02df3 (public repo; checked by scripts/lib/public-sources.mjs) |
| `adk-tracegauge:achieved-power` | Every `check` run prints the smallest effect it could reliably (80% power) detect given that run's own observed variance and n, plus an explicit WARNING when the configured floor sits below it | `README.md:165,256,267,352,608` @ `8071a72987096373b9c683965214180069054143`; `src/adk_tracegauge/_regression.py`'s `minimum_detectable_effect_usd` and its "Achieved statistical power" section. **Corrected 2026-10-31:** the README line cites (`:41,52,129,338`) predated the 675-line README and no longer resolved; re-cited to where the printed `achieved power` line and the runtime WARNING are described today (`:267`, `:352`, `:608`) |
| `adk-tracegauge:power-retraction` | A published "99.22% at n=30" power figure was withdrawn after an audit found it rested on one unmeasured cost-variance assumption, and an equally plausible alternative put the same cell near 5%; replaced by two regime-labelled grids rather than a different single number | `README.md:299-305` @ `8071a72987096373b9c683965214180069054143`: "A previous version of this README stated one power figure (\"99.22% at n=30\") ... a plausible, equally-unmeasured alternative assumption put the same n=30 cell at ~5% power, not 99%"; `docs/audit/AC1_SKEW_SENSITIVITY.md:73,85` ("collapsed from the published 99.22% to 4.96% — an order-of-magnitude gap"); `docs/audit/Q1A_RECONCILIATION.md`. **Corrected 2026-10-31:** the README cite (`:81-83,88-90`) no longer resolved; re-cited to `:299-305`. The page said the two figures were "two orders of magnitude apart"; the source says "an order-of-magnitude gap" (`AC1_SKEW_SENSITIVITY.md:85`; 99.22 / 4.96 is about 20x), so the page now says an order-of-magnitude gap |
| `adk-tracegauge:real-cv` | Two real measurements on the same 36-case eval set, paired mode, power to detect a true 10% cost regression (Wilson 95% CIs). **Hosted model, `gemini-3.5-flash-lite` (the README's headline, "the actual deliverable"):** within-case CV 0.1307 (across-case CV 1.2326); power 37.85% [35.75%, 40.00%] at n=30 and 43.50% [41.34%, 45.68%] at n=36; 98.00% [97.29%, 98.53%] at n=30 and 99.35% [98.89%, 99.62%] at n=36 for a 25% effect. **Earlier local-model run, `ollama_chat/qwen2.5:7b` (same eval set run twice):** within-case CV 0.1566; 28.45% [26.52%, 30.47%] at n=30 and 32.25% [30.24%, 34.33%] at n=36, and 92.25%/96.35% for a 25% effect. The two runs are labelled separately everywhere on the page and are never blended into one figure | `README.md:354` @ `8071a72987096373b9c683965214180069054143` (local run: "28.45% [26.52%, 30.47%] at n=30 ... 32.25% [30.24%, 34.33%] at n=36"); `README.md:356,360` (hosted run: "within-case CV 0.1307"; "Paired mode's real-world number, computed directly at CV=0.1307 ..., is the actual deliverable: ... **37.85% [35.75%, 40.00%] at n=30** ... and **43.50% [41.34%, 45.68%] at n=36**"; "98.00% [97.29%, 98.53%] at n=30, 99.35% [98.89%, 99.62%] at n=36"); `README.md:297` (25% / 98.00% stated as the section's lead); `README.md:610-614` (the n=30 row of the sweep repeats 37.85% / 98.00%, "2,000-trial/cell + Wilson-CI convention"); `scripts/measure_within_case_cv_ollama.py`, `scripts/measure_q1_within_case_power.py`, `scripts/measure_al1_al2_extended_grids.py`; `docs/audit/Q1_WITHIN_CASE_CV.md:48-51`. Domain of validity stated at source: one eval set, one model per run, two repeats per case (`README.md:356`: "not a general claim about ADK cost variance across workloads"). **Corrected 2026-10-31:** the row and page previously presented only the local-model run (28.45% / 32.25%) as "the honest answer on a real workload"; the README now calls the hosted-model run "the actual deliverable" (`:360`) and says it is "meaningfully higher than Ollama's own real-CV figures (28.45%/32.25%)". The page now leads with the hosted-model figures and keeps the local-model ones as an explicitly labelled earlier measurement. The README cite `:131` no longer resolved; re-cited to `:354`, `:356` and `:360`. `content/data/adk-tracegauge-power-grid.json`'s `realMeasured` block is the local-model run only and is unchanged |
| `adk-tracegauge:not-evaluated` | An invocation whose cost could not be established reports `NOT_EVALUATED` rather than a fabricated pass or a silent $0.00; local-model prefixes are fail-closed behind an explicit opt-in because Ollama Cloud shares the prefix | `README.md:207,600,649` @ `8071a72987096373b9c683965214180069054143` (`:600`: "A local model (Ollama/vLLM) reports `NOT_EVALUATED` instead of `$0.00` ... Ollama Cloud (paid) shares the same prefix as local Ollama — set `ADK_TRACEGAUGE_ASSUME_LOCAL` to opt in"). **Corrected 2026-10-31:** the old cites (`:305,330,364,373`) no longer resolved; re-cited |
| `adk-tracegauge:dependency-drop` | The `tracegauge` PyPI dependency was removed at Phase 4 R5 after an audit found ~55 lines of arithmetic plus two internal-only dataclasses were the only things ever imported from it | `README.md:665` @ `8071a72987096373b9c683965214180069054143`: "As of Phase 4 R5, it no longer does — an audit found that arithmetic (~55 lines total) plus two internal-only dataclasses were the *only* things this package ever used from `tracegauge`"; `CHANGELOG.md:925-928`. **Corrected 2026-10-31:** the old cite (`:377`) no longer resolved; re-cited to `:665` |
| `adk-tracegauge:python-matrix` | CI runs the suite on Python 3.10, 3.11, 3.12, 3.13 and 3.14 (`lint-and-test`), against the `google-adk` the lockfile pins; the full suite also runs on the `google-adk` floor 2.6.0 (`full-suite-floor`, Python 3.11), and a bare-install smoke test (`bare-adk`, Python 3.11) runs against the legs listed in `.github/tested-adk-legs.json` (`bare_adk_legs`: 2.6.0, 2.9.2, 2.11.0, 2.12.0, 2.13.0 at this SHA) | `.github/workflows/ci.yml:30` (Python matrix), `:255-267` ("`lint-and-test` runs the suite on whatever the lockfile pins (2.9.2) and `bare-adk` only smoke-tests the base surface on 2.6.0"; `full-suite-floor` matrix `google-adk: ["2.6.0"]`), `:199-209` ("The floor of the supported range, the newest release verified against it, and 2.9.2") @ `8071a72987096373b9c683965214180069054143`; `pyproject.toml:71` (`"google-adk>=2.6.0"`, uncapped). **Corrected 2026-10-31:** this row and the page said "against both `google-adk` releases the version range admits", taken from the matrix comment at `ci.yml:28-29` ("both google-adk 2.6.3 and 2.7.0 -- the two versions the unpinned >=2.6.0,<2.8.0 range actually admits"). That comment is itself stale: `pyproject.toml` no longer caps the range and CI now has floor and bare-install legs, so the range admits more than two releases. The page now describes the jobs CI actually runs. The leg list lives in `.github/tested-adk-legs.json` (read at this SHA) |
| `adk-tracegauge:exit-codes` | `check` exits 0 pass, 1 regression, 3 insufficient data, 4 underpowered pass; `adk eval`'s own process exit code does not reflect PASSED/FAILED, verified live at source as 0 in both a passing and a failing run | `README.md:102,271,439,601,648` @ `8071a72987096373b9c683965214180069054143` (`:439` "check exit code: 1"; `:601` "`exit code 3` ... `--min-n`'s refusal"; `:102` `adk eval`'s own exit code "is `0` in both runs"); `src/adk_tracegauge/_cli.py:161-164,534-539` (`EXIT_PASS = 0`, `EXIT_REGRESSION = 1`, `EXIT_INSUFFICIENT_DATA = 3`, `EXIT_UNDERPOWERED_PASS = 4`). **Corrected 2026-10-31:** the old cites (`:36,56,190,363`) no longer resolved; re-cited. The page's "0 pass · 1 regression · 3 insufficient data" omitted a fourth `check` outcome present in the code: exit 4 for a pass whose configured floor could not be reliably (80% power) detected (`_cli.py:187-199`), which includes paired-mode passes. Exit 4 (`EXIT_UNDERPOWERED_PASS`, a pass whose configured floor this run could not reliably detect) is documented at `README.md:608` and defined at `src/adk_tracegauge/_cli.py:161-164`; the page lists it. `snapshot` additionally exits 5 / 6 (`README.md:447,516`), not `check` outcomes, and not listed on the page |

### Expense Tracker (added wave 12)

Overturns the wave-10 skip, which was made against the repo's stale top-level README;
`CURRENT_STATE.md` (post-Phase-3b.1) shows the actual state. Repo confirmed **public** via
`gh repo view` 2026-07-18.

| ID | Claim | Source |
|---|---|---|
| `expense-tracker:state` | Built + deployed: FastAPI on Cloud Run + Next.js 16 on Vercel; Supabase Auth (ES256/HS256 dual JWT), per-user isolation (cross-user → 404), Alembic migrations; 9/9 Playwright auth E2E. **Correction 2026-07-18 (caught by this repo's lychee CI on PR #20):** the documented demo deployment is currently DOWN — frontend `expense-tracker-tawny-eight-98.vercel.app` returns 404, backend `expense-tracker-242393598566.us-central1.run.app` returns 500 (curl-verified). Site treats the project as repo-only (no liveUrl, excluded from `liveProductCount`); the case-study page states the outage explicitly. **Root-caused 2026-07-26 (wave 14, read-only diagnosis — no GCP config/billing touched):** `gcloud run services describe`/`revisions describe` show the latest revision (`expense-tracker-00006-d4c`) reporting Ready, but `gcloud logging read` shows every cold start's Alembic-migration startup step crashing with `sqlalchemy.exc.OperationalError: could not translate host name "db.ckedawgfjwzefayhcybe.supabase.co" to address: Name or service not known` — DNS NXDOMAIN for the Supabase Postgres host, consistent with a paused (free-tier inactivity) or deleted Supabase project, not an application defect; the crashed startup fails Cloud Run's TCP probe, which is what serves the 500/503 to any request. Separately, `curl -I` on the frontend now returns `X-Vercel-Error: DEPLOYMENT_NOT_FOUND` — the Vercel project/deployment backing that domain no longer exists. Neither half is fixable from this session: no Vercel project access to `expense-tracker` (confirmed via `list_projects` against the accessible team — not present), and GCP deploy/billing actions on a separate project are outside this repo's standing exclusion. Numbered recovery steps for GG in `reports/wave14-verification-audit-2026-07-26.md`. **Backend fixed, frontend re-broke (wave 19, 2026-07-31):** the backend half of this outage was fixed the same day it was root-caused — `expense-tracker` commit `7f1e15c` (2026-07-26) migrated the app off the dead Supabase project onto a dedicated schema on a shared one (the same project `review-iq` already uses); live-verified this wave via `curl https://expense-tracker-242393598566.us-central1.run.app/health` → `{"status":"ok"}`, HTTP 200. The migration count grew to 3 in the same commit (`003_app_profiles.py`). The frontend is a **separate** outage: `curl -I https://expense-tracker-tawny-eight-98.vercel.app` → 404, `X-Vercel-Error: DEPLOYMENT_NOT_FOUND`, live-verified this wave — and this is a *second* frontend outage, distinct from the original: wave 16 (2026-07-26, same day) confirmed this exact URL returned HTTP 200 with a live login page (see the wave-16 `expense-tracker:liveurl-correction` entry below), so the Vercel deployment went down again sometime between 2026-07-26 and 2026-07-31. No frontend-redeploy commit exists in the repo to explain it — root cause not investigated this wave (out of scope; flagged for a future pass). `content/products.ts`'s `liveUrl` field was removed rather than left pointing at a 404. **Backend down again, billing disabled (note dated 2026-11-01):** the 2026-07-31 live check above is superseded. The upstream commit message of `96fe738` (PR #17, 2026-08-22) records that the backend was "already returning 503 on every request due to billing being disabled on its GCP project", and a `curl` of the backend `/health` on 2026-11-01 returned HTTP 503 while `gcloud billing projects describe` reported billing disabled on the project. As of 2026-11-01 the backend is down and the registered frontend URL (`expense-tracker-tawny-eight-98.vercel.app`, the previously documented demo URL) returns 404 `DEPLOYMENT_NOT_FOUND`; the older `expense-tracker-eight-xi-93.vercel.app` URL recorded dead on 2026-07-26 (`expense-tracker:liveurl-correction`) now redirects to a sign-in page (200). | `expense-tracker/CURRENT_STATE.md:6-26,233-236`; outage: curl checks 2026-07-18; root cause: `gcloud logging read` + `gcloud run services/revisions describe`, `curl -I`, 2026-07-26; wave-19 fix verification: `git log` on `expense-tracker` + live `curl` checks, 2026-07-31 |
| `expense-tracker:tests` | 143/143 backend tests, ruff clean, mypy clean | `expense-tracker/CURRENT_STATE.md:228-231` |
| `expense-tracker:status-2026-11-01` | Offline: backend and frontend both down; card reads "Offline" with no Live link, code still linked | Health checks 2026-11-01: `expense-tracker-242393598566.us-central1.run.app/health` 503 (04:2x IST) then 500 (11:51 IST); registered frontend `expense-tracker-tawny-eight-98.vercel.app` 404 `DEPLOYMENT_NOT_FOUND`. The repo's own commit `96fe738` (2026-08-22) records "503 on every request due to billing being disabled on its GCP project". The older URL `expense-tracker-eight-xi-93.vercel.app` now redirects to a sign-in page but cannot reach the down backend, so it is not linked. Data: `content/products.ts` `offline` field (exclusive with `liveUrl` by type) |
| `expense-tracker:status-2026-11-02` | Archived (code available): by owner decision (2026-11-02) the product is archived rather than restored; card pill reads "Archived", code still linked, no Live link, not counted in "N live". Supersedes the "Offline" label of `expense-tracker:status-2026-11-01`, whose evidence stands | Owner decision, GG, 2026-11-02. Data: `content/products.ts` `archived` field (exclusive with `liveUrl` by type) |
| `expense-tracker:ml-features` | Groq NL parsing + 3 local ML features (embedding categorizer, IsolationForest anomaly, Prophet forecast), documented fallbacks, manual non-CI evals | `expense-tracker/CURRENT_STATE.md:69-71,76-77`; fallbacks: `app/ml/categorizer.py:176-192`, `app/ml/anomaly.py:131-139`, `app/ml/forecast.py:90-119` @ `96fe738` |
| `expense-tracker:q27-d45-categories` | Card categories narrowed from retrieval, forecasting and llm-agents to forecasting only (`content/products.ts`); the archived status and note are untouched. History: the README and CURRENT_STATE describe a Groq LLM that parses free-text entries and writes narrative insights, a sentence-embedding categorizer, an IsolationForest anomaly detector and a Prophet forecaster; they describe no retrieval system (no document or vector search over a corpus) and no agent (no tool-calling loop). Embeddings are used only to categorise an expense, so the retrieval and agent tags were dropped. No replacement category was added: of the registry's ids, only forecasting fits (Prophet, IsolationForest), so the table's "a new fit" was left out | expense-tracker `README.md:324` (three local ML capabilities: embedding categorizer, IsolationForest, Prophet), `README.md:470` (manual eval script), `CURRENT_STATE.md:53-92` (module layout) @ `96fe738011c7f3cde556137b9bdddb6a895bf791` (master); absence of retrieval or agent machinery (a sweep of `README.md` and `CURRENT_STATE.md` for agent, retriev, rag, langgraph and tool; the code under `app/` was not read in full); gg-portfolio `content/products.ts:237,254` @ `a9e8b3c`. Changed 2026-12-17 (Q27 D45, states-less). |
| `expense-tracker:q27-d45-closing` | Case-study closing drops "to something that could hold real user data" (and the same phrase in the problem text, now "practice production discipline"). The closing now ends "the boring production discipline a screenshot can't show you." Problem text punctuation tidied so the four disciplines sit in one parenthesis. History: the closing implied the app was fit to hold real user data; no committed source in the repo supports that, so the phrase was dropped as unsourced, and no replacement claim was added | removal of an unsourced claim, so no source is cited; gg-portfolio `content/case-studies/expense-tracker.ts:23,72` @ `a9e8b3c`. Changed 2026-12-17 (Q27 D45, states-less). |
| `expense-tracker:llm-category` | Card categories forecasting and llm-agents: llm-agents restored (GG decision D, 2026-12-18). Retrieval stays off for the reason in `expense-tracker:q27-d45-categories`. The card makes no agent claim; the category is the site's "LLM & Agents" filter, and the app's core entry path is an LLM call | free-text expense entry is parsed into a structured expense by an LLM: `expense-tracker/app/parser.py:35-36` (`parse_expense_text`, "Parse free-form expense text into a structured ParsedExpense via an LLM") and `:59` (`llm.chat(messages, json_mode=True, temperature=0.0)`), the client being the Groq wrapper at `app/llm.py:8,55` @ `96fe738`. Changed 2026-12-18 in `content/products.ts`. |

**Not added — reclaim:** the wave-12 inventory re-check found `reclaim` substantially more
complete than its README suggests (all 7 build stages done, real sign-off-gated runs), but the
repo has **no git remote** (local-only, verified `git remote -v` 2026-07-18) — nothing public a
visitor could open or verify, so it stays off the site until GG publishes it. **Update, Wave 14:**
GG made the repo public; see the Wave 14 section below for the full case study now shipped.

### HuggingFace account (wave 12 verification)

Fetched https://huggingface.co/gauravgandhi2411 on 2026-07-18: profile exists ("Gaurav
Gandhi"), 2 public models (`aetherart-ukiyo-sd21`: 6 downloads; `aetherart-ukiyo-sdxl`: 106
downloads), 4 public Spaces (ReviewIQ, AetherArt, Agentic Shopping Assistant, Multimodal
Fashion Recommender), 0 followers. **Decision per the wave-12 brief:** profile linked in the
hero button row and Contact; NO download stat shown anywhere — 112 cumulative downloads is
real but too small to present as a headline number.

## Wave 13 (2026-07-25) — machine metric layer + drift corrections

### The metrics.json layer

Every product-card metric now lives in `content/metrics.json`, keyed by the provenance IDs
in this file, with per-entry `source_file`, `source_line`, `commit_sha`, and `measured_at`
mirroring a `.portfolio/metrics.json` manifest committed to each source repo (11 PRs opened
this wave, one per repo; the Warmer manifest lives in the public `mindmeld-payloads` repo
because `mindmeld` is private). A weekly workflow diffs the store against those manifests
and opens a reviewed PR — this file remains the narrative record; metrics.json is the
machine layer. Verification of every initial value was done against each repo's artifact at
HEAD on 2026-07-25 (three executor passes + orchestrator spot-checks); three real drifts
were found and corrected on the site:

| ID | Change | Source |
|---|---|---|
| `warmer:hinglish-fix` | hi-en Spearman 0.639 → **0.813** (a LoRA fine-tune took 0.639 → 0.800 — `mindmeld/PLAN.md:706` — and an eval-harness RNG fix took 0.800 → 0.813, EN 0.837 → 0.842 — `mindmeld/PLAN.md:1624`); current table read directly from `mindmeld/generator/evals/reports/baseline_report.md:24` @ `16f35d16`. Cross-language pass rate 5.1% → **78.0%**: 5.1% is the shipped baseline, public copy `mindmeld-payloads/evals/warmer/baseline_report_pre-fix.md:31` (origin `mindmeld/generator/evals/reports/baseline_report.md:31` @ `675994db`); 78.0% is the final fine-tune, `mindmeld-payloads/evals/warmer/baseline_report.md:31` (origin same path @ `16f35d16`). The intermediate off-the-shelf E2 model scored 54.2% (private: `mindmeld/generator/evals/reports/baseline_report.md:31` @ `2559457e`, `mindmeld/PLAN.md:1473`) and is not the baseline the page compares against. Corrected 2026-10-12: this row previously read "54.2% → 78.0%", which did not match the page's 5.1% → 78.0% |
| `gold-rate-tracker:headline` | backtest grew 194 → **199 folds**; naive still wins (MAE 255.28 vs 297.84, Wilcoxon p≈0, run 2026-07-19) — `gold-rate-tracker/data/backtest.json` @ `a4d892c` |
| `agentgauge:scoring-dimensions` | **retired** — see below |

**Wave 19 continuation (2026-07-31):** backtest grew again, 199 → **204 folds** (naive still wins:
MAE 251.99 vs 293.10, Wilcoxon p=0.0001) — `gold-rate-tracker/data/backtest.json` @ `d41372a`
(run 2026-07-26T05:22:51Z, tracked, not gitignored). **Architecture also corrected:** the
case-study's data-source description had Tanishq as primary with IBJA as calibration —
inverted since `docs/adr/025-ibja-primary-source-decision.md` (2026-07-18): Tanishq's
Cloudflare protection now blocks most automated access, so IBJA (the national benchmark) is
primary and Tanishq is opportunistic confirmation. **Investigated: the "165-fold, 10.4% worse,
p=0.0089" figure in `decisions[0]`, initially flagged by an audit as matching no known backtest
snapshot.** It is NOT orphaned — it traces cleanly to `docs/adr/012-naive-headline-chronos-companion.md`
(committed, main tree, `3ec3660d`, 2026-05-19), the *original* decision-triggering backtest, run
before the 194/199/204-fold series existed. The earlier audit's "no known snapshot" conclusion
was a search-depth miss (the ADR file wasn't checked), not a real provenance failure — this repo
also has a stray, gitignored `.claude/worktrees/` directory containing duplicate copies of these
same docs, which can make a shallow repo-wide grep look more ambiguous than the actual git
history is. The case-study text now explicitly dates this as the original 2026-05-19 backtest,
distinct from the current 204-fold figure in Results, to prevent the same "orphaned-looking"
confusion recurring.

**Wave 20 correction (2026-07-31), caught by the extended claim-coverage check:** the "Chronos
direction accuracy" results row still said 52.06% after the 204-fold backtest refresh above —
missed in that same pass because it wasn't re-checked at the time. Live `data/backtest.json`
(`dir_acc_5d_chronos`) is 0.5196 (51.96%), not 0.5206. Corrected, and the row's `sourceRef`
changed from `gold:direction-baseline` (which cites the ADR/STATUS docs, not backtest.json) to
`gold-rate-tracker:headline` (which does) — the wrong sourceRef is very likely why this
specific number wasn't re-checked when the fold count was updated in wave 19.

New ID `warmer:lora-reframe` (case-study decision + story): full-parameter fine-tunes v1/v2
both regressed (v2 worse after adding more training data: 543 pairs, then 756/1028 pairs); a 13-config capacity sweep holding data fixed
showed every LoRA config beating baseline, 3 CI-significantly; shipped model is
`gauravgandhi2411/hinglish-relatedness-sbert` with a public benchmark, leading 7 comparators
— `mindmeld/PLAN.md:590-600` ("The reframe: method was the fault, not data"), `:560-572`,
`:1634-1667`. Held-out honest number 0.4350 → 0.7044 reported alongside the full-set 0.813
(`PLAN.md:706-710` states the distinction; the case study carries both).

### AgentGauge — stale claim caught and replaced

The wave-10 card claim ("8 scoring dimensions, all implemented",
`agentgauge:scoring-dimensions`) went stale: the repo's own predictive-validity study
(`agentgauge/reports/predictive_validity_study.md`) found none of the 8 axes predicts real
task success after multiple-comparison correction and length control, and the project
rebuilt as a statistical regression harness (v2–v2.5). Caught by this wave's
manifest-verification pass — exactly the drift class the weekly pipeline exists for. All
claims below verified against `agentgauge` README.md @ `939abbf` (2026-07-25), which cites
the named report files:

| ID | Claim | Source |
|---|---|---|
| `agentgauge:predictive-validity` | v1's 8-axis LLM-judged score does not predict task success (survives neither multiple-comparison correction nor length control) | `reports/predictive_validity_study.md`; README v2.2 note |
| `agentgauge:icc-mde` | ICC 0.793 across trial repeats → reallocate to 1 trial/task × 100 tasks/arm; MDE 8.5pp at 80% power, ship target (10pp) met | `reports/v2_1_estimator_rebuild.md`, `reports/v2_2_optimal_allocation.md` |
| `agentgauge:blocking-causal-gemma2` / `-llama3.1` / `-qwen2.5` (split 2026-08-13) | one BLOCKING defect (type/enum contradiction) causes a task-success drop of −25.2pp (gemma2:9b, line 95), −28.9pp (llama3.1:8b, line 96) and −13.3pp (qwen2.5:7b, line 97). Each family has its own CI and each excludes zero. The "−13.3 to −28.9pp" figure shown on the page is the observed SPREAD across those three point estimates — **not a confidence interval** — and is derived, so it is not cited as a value. | `reports/v2_4_task1_blast_radius_audit.md` @ `78fff2f` (re-verified on a rebuilt instance) |
| `agentgauge:false-alarm` | false-alarm <5% in every cluster-count stratum; 21.6% abstention under the null | `reports/v2_2_few_clusters_correction.md`, `reports/v2_1_estimator_rebuild.md` |
| `agentgauge:judge-baseline` | single-prompt LLM-judge baseline: 97.1% false-alarm rate | `reports/v2_1_cross_model_validation.md` §Task 2e |
| `agentgauge:retiering` | severity tiers re-set by measured causal impact; `required_references_missing_property` demoted BLOCKING→INFO on a measured null | `reports/v2_3_task2_retiering.md` |
| `agentgauge:audit-gate` | `agentgauge audit` — standing pre-report gate (leakage/ceiling/degenerate/scoring-consistency), wired into diff/eval | `agentgauge/README.md:137-140` @ `7c9f2dd` — wave-20 fix: previously cited as "README v2.4 note" with no extractable path, so it never resolved for any automated check |
| `agentgauge:v23-scoring-artifact` | the reported −76.7 to −80.0pp ADVISORY effect was a scoring bug (pre-rename param looked up against post-rename args); corrected = clean null for gemma2:9b (+0.0pp), CI includes zero for llama3.1:8b (−13.3pp) and qwen2.5:7b (+6.7pp) — **wave-18 correction:** the wave-13 text here read "clean null in all 3 models," which does not match the source table (`v2_3_task1_advisory_audit.md:109-111` labels only gemma2:9b "clean null"); blast radius audited — the 5,535-trial calibration corpus untouched | `reports/v2_3_task1_advisory_audit.md`, `reports/v2_4_task1_blast_radius_audit.md` |
| task pool | 62 → 253 gold-constraint tasks across 10 real-API domains | README v2.4 note, `reports/v2_4_task4_corpus_expansion.md` |

The paper-layer refs from wave 12 (`agentgauge:frozen-protocol`, `:t18`,
`:prevalence-null`, `:localizer`, `:seed-bug`, `:regime-framing`, `:mock-provider`,
`:governance`) remain valid for the paper, which is unchanged; the case study now leads
with the v2 harness and keeps the paper connection.

### HuggingFace re-check (wave-13 brief item 6)

Fetched via API 2026-07-25: **3** public models now — `hinglish-relatedness-sbert` is new
(459 all-time; it's Warmer's shipped LoRA fine-tune) + `aetherart-ukiyo-sdxl` (249) +
`aetherart-ukiyo-sd21` (31) = **739 cumulative downloads** (was 112 on 2026-07-18).
**Decision:** still below the low-thousands bar → still no download stat on the site. The
count is tracked in `metrics.json`'s informational block; the weekly PR flags it if it
crosses 1,000.

## Wave 14 (2026-07-26) — reclaim added

GG made the `reclaim` repo public (confirmed via `git remote -v` and `git tag -l` this session:
`origin` is `https://github.com/gaurav-gandhi-2411/reclaim.git`, real tags `v1.0.0`–`v1.3.0`,
`pyproject.toml` at `version = "1.3.0"`). Reads in full this session:
`reclaim/README.md`, `reclaim/docs/CASE_STUDY.md` (776 lines, read start to end), `reclaim/PLAN.md`,
`reclaim/reclaim-spec.md`, `reclaim/reclaim-ai-features-spec.md`,
`reclaim/docs/architecture/adr/0001-category-tiered-retention.md`,
`0002-sql-pushdown-candidate-generation.md`,
`0006-hardlink-aware-reclaimable-size-estimate.md`,
`0008-model-cache-and-environment-exclusion-from-exact-duplicate.md`,
`0009-standalone-python-installation-exclusion.md`,
`0010-structural-python-environment-detection.md`,
`0023-stage2-safe-mode-safety-boundary.md`, `0024-stage2-installer-and-ai-bundle-size.md`,
`reclaim/evals/test_safe_mode_gate.py`, `reclaim/tests/frontend/xss.test.mjs`. All paths below
are relative to `C:\Users\gaura\ml-projects\reclaim`.

### reclaim

| ID | Claim | Source |
|---|---|---|
| `reclaim:architecture` | Rules-first, no ML in the deletion path; SafetyValidator deny-first gate (protected roots, git repos, protected extensions, DB/VM files, Docker/WSL roots, cloud-sync placeholders — BLOCKED excludes, never downgrades); dry-run by default; retention is a per-category property (rebuild-recoverable caches delete permanently, everything else vault-/Recycle-Bin-recoverable) | `docs/CASE_STUDY.md:31-58`; `docs/architecture/adr/0001-category-tiered-retention.md:28-51` |
| `reclaim:honesty-arc` | exact_duplicate reclaimable estimate corrected downward 3 times, never up: ~48GB (unexamined logical size) → 23.09GB (hardlink-aware accounting) → 4.26GB (model-cache/environment exclusion) → 3.92GB (net of 186 restored files, post-incident) | `docs/CASE_STUDY.md:60-76` (honesty-arc table); `docs/architecture/adr/0006-hardlink-aware-reclaimable-size-estimate.md`, `0008-model-cache-and-environment-exclusion-from-exact-duplicate.md`, `0009-standalone-python-installation-exclusion.md` |
| `reclaim:label-correctness-bugs` | `reclaim:honesty-arc`'s label now reads "corrected as real correctness bugs were found" (was "safety bugs"); value, source line and SHA unchanged. Q27 D13: the bugs the source describes are correctness bugs in the reclaimable-space accounting, so "safety" overstated them | reclaim `.portfolio/metrics.json` label changed at source in reclaim PR #258 (merge `18ff8c0`, 2026-12-18) so the weekly refresh keeps this wording; site label edited the same day in `content/metrics.json`. |
| `reclaim:bug-trail` | 11-bug trail across observability/scalability/selectivity/honesty themes; capstone incident 11 — exact_duplicate apply recycle-binned 186 files across 3 shared Python installs (none recognized as an "environment" — no `conda-meta/`, no `pyvenv.cfg`), breaking the project's own `.venv` (`import socket` failed); first keyword-driven recovery pass found 71/186; systematic re-audit against all 10,134 applied files found the true 186; all recovered by parsing the Windows Recycle Bin's own `$I`/`$R` index format directly; fixed twice — marker-based check (ADR-0009), then structural detection by default (ADR-0010) after finding Windows venvs put `python.exe` in `Scripts/`, not the venv root | `docs/CASE_STUDY.md:78-171` |
| `reclaim:xss-finding` | Filename-driven XSS in `renderClusterTable` (`src/reclaim/api/static/app.js`) — a file/directory literally named `<img src=x onerror=...>` was interpolated into `.innerHTML`, reachable because the dashboard's CSRF token sits in the same page's DOM; fixed by rewriting to `textContent` (0 `innerHTML` assignments carry a path field anywhere in the codebase today); regression test feeds the exact function an `<img onerror>` and `<script>` payload and asserts the DOM contains zero parsed `<img>`/`<script>` elements | `docs/CASE_STUDY.md:173-205`; `tests/frontend/xss.test.mjs:1-60`; `README.md:321-324` (@ `3e0c5c1`) |
| `reclaim:security-audit` | Same audit pass: `--host` hard-gated to `127.0.0.1`/`::1` at argparse parse time; per-process CSRF token + Host/Origin check against the exact loopback authority (DNS-rebinding defense); `restore_batch` refuses any manifest entry whose vault path doesn't resolve inside the configured vault dir or whose original path is a protected root; every mutating command refuses to run under an elevated token; `pip-audit` added to CI | `docs/CASE_STUDY.md:207-215`; `README.md:305-329` (@ `3e0c5c1`) |
| `reclaim:ai-layer-boundary` | AI layer's `AICluster`/`AIClusterMember` share zero field names with the deterministic engine's `Candidate` — `apply_batch` accesses `candidate.safety_verdict` unconditionally, so an AI object raises `AttributeError` before any filesystem call; a static AST scan re-checks every `src/reclaim/ai/` file on every CI run for an import of the executor/delete library; `pydantic` `extra="forbid"` rejects any config-injected AI-named category | `docs/CASE_STUDY.md:217-240` |
| `reclaim:phash-measurement` | Feature 1a (pHash near-dup images) measured on INRIA Copydays' `strong` (adversarial) split: precision 0.9600, recall 0.0764 at Hamming distance 14 — real but answering the wrong question. Remeasured on a realistic distribution (5 deterministic transforms — light resave, moderate resize+recompress, PNG round-trip, WhatsApp/Instagram-style resave — applied to Copydays' own 157 real photos): recall 1.0000, precision 0.9987 across 785 pairs, at the identical threshold | `docs/CASE_STUDY.md:309-321,345-384` |
| `reclaim:track-b-clip` | Track B (semantic image grouping): OpenCLIP ViT-B/32 (`"ViT-B-32-quickgelu"` checkpoint variant), MIT end-to-end, chosen over Apple MobileCLIP (non-commercial ToS on pretrained weights); measured BCubed precision 0.7897, recall 0.7143 at similarity threshold 0.82, across 98 real images; gated on precision ≥0.70 AND recall ≥0.20, both cleared | `docs/CASE_STUDY.md:628-658`; `reclaim-ai-features-spec.md:55,72` |
| `reclaim:ranker-consensus` | Generic clutter-likelihood ranker: labels from 3 independent local LLMs via Ollama (`qwen3:8b`, `llama3.1:8b`, `gemma2:9b`), zero paid API calls; Fleiss' κ=0.6768 (N=120, "substantial agreement"); trained on the 79/120 (65.8%) unanimous-only subset (41 non-unanimous records excluded from training, not majority-voted); LightGBM LambdaMART on a grouped (no-leakage) split scored NDCG@5=0.9763 (floor 0.70) / precision@3=1.0000 (floor 0.50) on held-out batches; `_DISTRIBUTION.is_synthetic_only=True` — `assert_safe_to_promote_to_measured` raises by construction, permanently PROVISIONAL | `docs/CASE_STUDY.md:582-626` |
| `reclaim:pooling-bug` | Templated-document remeasurement: pooling a large prose tier (7,140 negatives) with a small templated tier (459 negatives) reported 0.9524 precision; the templated tier alone at the same threshold was actually 0.8634 precision — a real failure the pooled number hid (the earlier shipped thresholds had produced 71% false positives on that tier). Fixed with `select_operating_point_per_tier`/`select_joint_operating_point_per_tier`, which have no code path capable of concatenating counts across tiers before computing a ratio; the incident became a permanent regression test | `docs/CASE_STUDY.md:421-459` |
| `reclaim:safe-mode-installer` | Public installer safe mode: 3 independent structural guarantees — (1) permanent-delete unreachable when `mode=SAFE` (proven by monkeypatching `os.unlink`/`shutil.rmtree` to raise if called, then running a real `apply=True` batch); (2) `duplicates`/`model_caches`/`dev_artifacts` force-disabled regardless of `config.toml`; (3) every apply requires explicit human-picked paths, no blanket tier/category apply. Proven twice against the compiled `reclaim.exe` (raw Nuitka `--standalone` build + real silent install→run→uninstall cycle), not just the source tree. Core-only installer: 13.6MB installed / 18.2MB installer vs. the `[ai]` extra's 1,041.8MB (`torch` alone 464.3MB, shared by document-dedup and CLIP features) | `docs/CASE_STUDY.md:660-719`; `docs/architecture/adr/0023-stage2-safe-mode-safety-boundary.md`; `docs/architecture/adr/0024-stage2-installer-and-ai-bundle-size.md`; `evals/test_safe_mode_gate.py:83-196`, `:236-262`, `:283-360`; `README.md:54-68`, `:331-341`, `:422-428` (@ `3e0c5c1`) |
| `reclaim:honest-metrics` | Real disk-free reclaimed (measured `shutil.disk_usage` before/after, 3 real applies, independently cross-checked byte-for-byte against the filesystem): 36,216,430,592 bytes = 33.73GB. exact_duplicate candidates applied: 10,134 succeeded / 10,247 selected / 113 failed (all explained: access-denied, file-in-use, long-path, vanished-in-race) | `docs/CASE_STUDY.md:753-767` (honest-metrics table) |
| `reclaim:releases` | Public repo confirmed (`git remote -v`); real GitHub Releases `v1.0.0`–`v1.3.0` (`reclaim-setup.exe`), matching `pyproject.toml`'s `version = "1.3.0"` | `git tag -l`, `git remote -v` (this session); `README.md`'s Download section |
| `reclaim:q27-d6-tagline` | Card tagline: shows you why each item is safe before it cleans; only a fixed list of rebuildable caches is cleaned without a review (covers both the one-click clean and the opt-in weekly clean, shorter than the previous wording). History: "shows you exactly what it will remove before it removes anything, so a safe cleanup stays safe", then "shows you what it found, and why it is safe, before it cleans, except for a one-click clean ... and an optional weekly one that is off until you turn it on" (verifier: too long); the one-click clean runs with no scan or preview first, and the weekly clean is off by default. "so a safe cleanup stays safe" has no source and was dropped | reclaim `README.md:7-12`, `:38` (one click, no scan first), `:86-91` (the opt-in weekly clean is the one exception to "nothing applies automatically"), `:98` (weekly clean off by default) and `docs/architecture/adr/0034-regenerable-tier-auto-clean.md:54-56`, all @ `594f813`. Changed 2026-12-17 (Q27 D6, verifier wording fix). |
| `reclaim:q27-d18-dek-title` | Dek and story title: "was saved by its own safety net" and "replaced marker-based detection with structural detection by default". History: "proved its own safety net by surviving..." and "rebuilt detection so it wouldn't depend on knowing what to look for"; the source says the project is standing only because the destructive operation was chosen to be reversible, and that nothing proves the class of risk is closed | reclaim `docs/CASE_STUDY.md:14-18` (still standing only because the destructive operation was reversible), `:153-161` (all 186 recovered; marker-based check then structural detection by default, ADR-0010; class of risk not proven closed) @ `594f813`. Changed 2026-12-17 (Q27 D18, states-less). |
| `reclaim:q27-d38-problem` | Problem text drops "Most cleanup tools resolve that tension by either being too conservative to free real space, or by trusting a model's 'this looks safe' score" and the follow-on "resolves it a different way", which depended on it. History: both unsourced; no comparison with other cleanup tools exists in the repo (docs/CASE_STUDY.md and README.md searched for conservative, other tools, competitor, most cleanup, cleanup tools: one unrelated hit at CASE_STUDY.md:686) | reclaim `docs/CASE_STUDY.md` and `README.md` @ `594f813` (absence, a sweep of those terms only). Changed 2026-12-17 (Q27 D38, states-less). |

**Metric-store deviation, resolved same-wave:** the executor agent that wrote this section
correctly flagged that `reclaim`'s product-card metric was hand-typed rather than routed through
`refreshableMetric()`, since adding `.portfolio/metrics.json` sat outside its assigned file
scope. Closed before this wave shipped: `reclaim:honesty-arc` now has a `content/metrics.json`
entry (source `docs/CASE_STUDY.md:761`, commit `b7d1aa4`) and the product card reads it via
`refreshableMetric("reclaim:honesty-arc")`, same as every other product; a `.portfolio/
metrics.json` manifest PR is open on the reclaim repo (gaurav-gandhi-2411/reclaim#29, GG
merges) so the weekly refresh picks it up from here on — no exception remains. The honesty-arc
value itself was also corrected to include the missing intermediate step (23.09GB, ADR-0006)
that the case study's first draft had compressed out — the source table has four values across
three corrections, not three.

**Categories:** tagged `tooling` (primary — an end-user Windows desktop tool, the same precedent
as tracegauge), `vision` (Track B's OpenCLIP semantic grouping), `retrieval` (MinHash + sentence-
embedding document near-dup, the closest fit to "Retrieval & Embeddings" among the fixed six).
`evals-research` was considered — the safety-testing rigor is the strongest in the whole
portfolio — but left off to keep the tag count at 3 and because rigorous testing is present
across every project on this site rather than being reclaim's distinguishing *category* signal;
GG can add it back if the judgment call should go the other way.

**Depth-ordering placement:** scored against the wave-13 four-axis rubric (A model/representation,
B eval rigor, C applied-AI system depth, D novel technique) from `reports/wave13-autonomy-density-2026-07-25.md`
— not re-scoring the other 12 products, just placing reclaim among them: A=1 (a real trained
LightGBM LambdaMART ranker, but on 79 labeled records, and every image/doc-similarity model used
is off-the-shelf, not trained from scratch), B=3 (the strongest eval-rigor story on the site:
distribution-trust gating, per-tier pooling prevention, real dataset sourcing across 3 license
audits, a 3.1M-file real-disk validation), C=2 (a genuine multi-stage applied-AI system — 4
features plus a ranker — but deliberately decoupled from the core product as recommend-only,
never in the public installer, weighed honestly per the wave-14 brief rather than scored as if it
were load-bearing), D=1 (no published research, but the self-invented distribution-trust/
per-tier-gating infrastructure has real methodological originality). Σ=7, tying ShelfSense/
AetherArt/AgentGauge — placed last in that tied group (after AgentGauge, before ReviewIQ) because
its A axis is the weakest of the four ties and its C axis is capped by the AI layer's own
recommend-only, not-in-the-installer framing.

**Not verified, left out:** the case study's `.portfolio/`-style dataset-hunt narrative (Copydays
mirror history, AVA rejection) is real but not load-bearing enough to cite as a numbered claim on
the portfolio site — mentioned only in passing in the case-study prose, not as a sourced result
row. No number from `docs/CASE_STUDY.md` was used without a direct line-range read; nothing was
rounded beyond what the source document itself already rounds to (e.g. "~48GB" is the source's own
approximation, not this pass's).

## Wave 16 (2026-07-26) — ReviewIQ rebrand + expense-tracker liveUrl correction

### ReviewIQ → "Samidha Reviews"

| ID | Claim | Source |
|---|---|---|
| `reviewiq:rebrand` | Product's live display name is now "Samidha Reviews" (repo/slug/URLs unchanged) | Live Swagger UI title at the existing `liveUrl` (`https://review-iq-ajjrytb3na-el.a.run.app/docs`) reads "Samidha Reviews API - Swagger UI"; `review-iq/.env.example` sets `RESEND_FROM_NAME=Samidha Reviews` — both confirmed live 2026-07-26. **Corrected 2026-11-01:** the run.app `liveUrl` and the "no custom domain" statement below are stale. `api.samidhareviews.xyz` (Firebase Hosting rewrite to Cloud Run) and `app.samidhareviews.xyz` (Vercel) now exist (`ARCHITECTURE.md:21-29`), the card's `liveUrl` is `https://app.samidhareviews.xyz/` (owner decision 2026-10-30) and the case study links `https://api.samidhareviews.xyz/docs`; `.env.example:51` still resolves. At review-iq main sha 1950d81e2e1a10f9a397b6ffd96ae7ac67075386 (read 2026-11-01) |

**Correction:** `content/products.ts`'s `reviewiq` entry and `content/case-studies/reviewiq.ts`'s
`title` field both said "ReviewIQ" — stale against the live product's own rebrand. Renamed both
to "Samidha Reviews." Explicitly **not** changed (as of Wave 16; **superseded 2026-11-01**, see the corrected row above): no custom domain existed then (`homepageUrl` was empty,
no CNAME file in the repo — verified this wave), so no domain claim was added; the then-`liveUrl` was unchanged (was the correct, live Swagger UI URL); no "demo retired" language was
added — the repo's own README states "v1 remains live for demo purposes." Repo path, slug, and
GitHub links stay `review-iq`/`reviewiq` throughout (technical identifiers, not the product's
display name) — only the product-facing name changed.

### Expense Tracker — liveUrl corrected

| ID | Claim | Source |
|---|---|---|
| `expense-tracker:liveurl-correction` | Live URL is `https://expense-tracker-tawny-eight-98.vercel.app` — confirmed HTTP 200, live login page | Matches the repo's own registered `homepageUrl`; HTTP 200 check performed this wave (2026-07-26) |

**Correction:** wave 15's report (see `expense-tracker:state` above, dated 2026-07-18) cited
`https://expense-tracker-eight-xi-93.vercel.app` as the (then-down) demo deployment. That URL is
now confirmed **dead (404)** — it is not the project's real deployment. The correct, live
deployment is `expense-tracker-tawny-eight-98.vercel.app`, which matches the repo's own
`homepageUrl` field and returns a working login page (200). `content/products.ts`'s
`expense-tracker` entry now carries this `liveUrl`, and the stale "found down on 2026-07-18 /
no liveUrl" comment (which pointed at the wrong URL's outage, not this one) was replaced with a
short note citing this correction.

**Superseded, wave 19 (2026-07-31):** this same URL 404s again as of this wave — see the
`expense-tracker:state` addendum above. `liveUrl` was removed from `content/products.ts`.

## Wave 17 (2026-07-30) — AetherArt: HF models live, weight-sweep reversal, measurement-defect methodology

AetherArt's cross-family model-verdict audit (`AetherArt/docs/MODEL_VERDICT.md`, HEAD
`eeb5f3a` as of this wave) closed since wave 12's case-study entries were written. Five new
sourced claims added to `content/case-studies/aetherart.ts`; the existing wave-12 rows
(`aetherart:clip-blindness`, `:checkpoint`, `:lora-quality`, `:360-sweep`, `:tests`,
`:caveats`, `:int8-surprise`) are untouched and remain valid — this is the SDXL-era LoRA audit,
a separate (later) body of work from the SD 2.1 CLIP-blindness project those rows describe.

| ID | Claim | Source |
|---|---|---|
| `aetherart:validated-recipe` | Recipe: curated dataset → rank-8 LoRA → pre-registered A/B → adapter-weight sweep, sweep not optional — evaluating only at the library-default weight would have ended the Pattachitra adapter's evaluation with a "loses to base" verdict | `AetherArt/docs/MODEL_VERDICT.md` §7 (827-834), §7.4 (1298-1347); `AetherArt/docs/WEIGHT_SWEEP_PREREGISTRATION.md` |
| `aetherart:pattachitra-weight-sweep` | At `weight=1.0` both checkpoints regress figure_preservation −5.5 to −7.8×SEM vs. `sdxl_base`, no style lift; at `weight=0.3–0.5` (4 operating points, both checkpoints) style_adherence lifts up to +3.622×SEM (ckpt-500/0.3) and +3.482×SEM (ckpt-1000/0.5), figure_preservation improves up to +2.080×SEM (ckpt-500/0.5), no regression | `AetherArt/docs/MODEL_VERDICT.md` §7.3 (1227-1297, table incl. −7.768 row), §7.4 (1298-1332) |
| `aetherart:ukiyo-promotion-withdrawn` | Curated-retrain promotion (+0.0400, 3.182×SEM under correlated single-call judging) withdrawn once independent-axis scoring reran the same n=90 paired comparison (+0.0078, 0.583×SEM) — below the pre-registered 2×SEM bar. 95% CI [−0.0184, +0.0339]; MDE 0.0374 at 80% power; resolving the observed effect to that precision would need ≈1,963 paired samples (~22× n=90) | `AetherArt/docs/MODEL_VERDICT.md` §4.6 (443-541, table at 487-491), §4.7 (542-576, MDE table at 549-555) |
| `aetherart:measurement-defects` | 5 silent measurement-validity defects found and fixed over the project's life (judge context-window truncation, phantom VRAM counter, CUDA context corruption, hardcoded judge question, stale reused reference arm); 3 caught only by re-auditing an already-accepted conclusion; the 4th invisible to every automated check built after the first 3. Standalone writeup drafted, not submitted anywhere. **Corrected 2026-10-31:** the page now says the linked writeup counts five confirmed and a sixth as a "candidate", while the verdict doc counts six: `docs/paper/measurement_defects.md:1` @ `10eb31c` ("Five Silent Measurement-Validity Failures …"), :12-13 ("five independent, silent measurement-validity failures"), :29-30 ("candidate, not a sixth confirmed defect"), :73 ("explicitly not a sixth/seventh/eighth entry in the five-defect count"); `docs/MODEL_VERDICT.md:1419,1423` ("six silent measurement failures across one evaluation project", "six independent measurement failures were found"; table row 6 "Candidate: …"). Note: the audit's cite of measurement_defects.md:37 was not the line carrying these quotes | `AetherArt/docs/MODEL_VERDICT.md` §7.7 (1419-1483); `AetherArt/docs/paper/measurement_defects.md` (full draft, commit `eeb5f3a`) |
| `aetherart:hf-models` | 3 published, live HF LoRA adapters: `gauravgandhi2411/aetherart-ukiyo-sdxl`, `gauravgandhi2411/aetherart-ukiyo-sd21`, `gauravgandhi2411/aetherart-pattachitra-sdxl` | Confirmed live via `curl https://huggingface.co/api/models/<id>` for all three, 2026-07-30 (each returns `private: false`) |
| `aetherart:hf-downloads` | **Generated, not hand-typed** (2026-10-10; the earlier hand-typed 124 · 14 · 0 was a stale 30-day window). HF API `downloads` field = HF's own rolling **last-30-days** count, not all-time; shown as "last 30 days, as of <fetch date>", never relabeled cumulative. Order: ukiyo-e SDXL · ukiyo-e SD 2.1 · Pattachitra SDXL (the third was published most recently, so its count starts near 0). If a weekly refresh cannot reach the API the job fails loudly and the site keeps showing the last committed snapshot under its own as-of date. | `https://huggingface.co/api/models?author=gauravgandhi2411` → `.downloads` per model (rolling 30 days), generated weekly into `content/generated/hf-downloads.json` by `scripts/refresh-hf-downloads.mjs`; "measured" below is that snapshot's fetch date |

**Not shown as a headline number:** HF's `downloads` field is a 30-day rolling count (confirmed
by comparing this wave's 124/14 against wave 13's 2026-07-25 API pull of 249/31 for the same two
models — a drop that only a rolling window explains, not a cumulative counter). Reported as-is,
labeled precisely ("last 30 days, live via HF API"), rather than presented ambiguously as if it
were a lifetime total.

## Wave 18 (2026-07-31) — AgentGauge rewrite: estimator + attribution work, v0.5.2

Wave 13's rewrite reflected the `agentgauge` repo @ `939abbf` (2026-07-25); the estimator and
attribution work in `v0.5.x` (all committed after that snapshot) is a second falsification-and-
pivot the site hadn't caught up to. All claims below verified against `agentgauge` @ `ab62677`
(2026-07-31, tag `v0.5.2`) directly, cross-checked against the repo's own consolidated
`docs/paper2/provenance.md` (34-claim ledger, `b86831b`), which resolves this same repo's three
mid-project number corrections explicitly — see its §0 supersession ledger for the full chain on
each. `agentgauge:predictive-validity`, `:blocking-causal`, `:judge-baseline`, `:retiering`,
`:audit-gate` (wave 13) are reused as-is below; only their case-study prose changed, not their
sourceRef or underlying claim.

| ID | Claim | Source |
|---|---|---|
| `agentgauge:mde-curve` | Minimum-detectable-effect curve at 80% power: naive trial-level (n=20) 0.433 → paired+CUPED (n=20) 0.188 → reallocated to full 253-task corpus 0.0537; false-alarm rate under the null 0.59% (13/2200, paired+CUPED estimator, v2.1, before the few-clusters correction); after it, <5% in every stratum (1.57% / 0.08% / 0.00%) | `reports/v2_1_estimator_rebuild.md` (ablation table + false-alarm) @ `78fff2f`, `reports/v2_2_few_clusters_correction.md:34-38` @ `7c9f2dd`, `reports/v2_5_task3_mde_completion.md:17-23` (n=253 point, independently re-verified to 4 decimals) @ `78fff2f` |
| `agentgauge:replay-determinism` | 100% cassette-replay determinism, all 6 model-provider adapters, seed=42, zero live network calls — distinct from a separate, also-100% bootstrap/verdict-replay claim in `v2_harness_evaluation.md` (a different subsystem); this ID cites the cassette-replay claim only | `reports/v0_5_wave1_report.md:136` @ `3d79172` |
| `agentgauge:q27-d20-title` | Story title: "Two of its own inflated numbers, caught and corrected in the open". History: "...caught before they shipped"; the repo says the ADVISORY effect was "reported" in an earlier report before the audit corrected it, so "before they shipped" has no source | agentgauge `reports/v2_3_task1_advisory_audit.md:10,106-116` @ `ae4869f`. Changed 2026-12-17 (Q27 D20, states-less). |
| `agentgauge:q27-d22-diff-estimator` | The paired, CUPED estimator behind the 5.37pp detection floor and the false-alarm rates ships as library code (`diff_server_level`); the `agentgauge diff` command reports a trial-level bootstrap CI via `diff_from_trials`. History: page and README attached the paired estimator's floor to `agentgauge diff` without that distinction (option b; wiring the estimator into the CLI would be option a, a code change) | agentgauge `agentgauge/cli.py:47,441` (`diff_from_trials`), `agentgauge/harness.py:204,626` (`diff_from_trials`, `diff_server_level`), `scripts/v2_1_false_alarm_new_estimator.py:27,77` (the 2,200-comparison false-alarm run uses `diff_server_level`) @ `ae4869f`. Changed 2026-12-17 (Q27 D22, states-less). |
| `agentgauge:q27-d23-nobody-measures` | Problem text no longer says "Almost nobody measures whether a description change actually moves agent success". History: sentence dropped; the repo's own landscape note names Arcade Evals as an existing agent/tool eval harness that scores tool selection and argument quality | agentgauge `docs/research/phase1-buyer-and-landscape.md:80-82` @ `ae4869f`. Changed 2026-12-17 (Q27 D23, states-less). |
| `agentgauge:homogenization-falsified` | Pre-registered mechanism hypothesis (LLM-rewritten descriptions "homogenize" toward each other, reducing discriminability) tested against 4 pre-registered falsifiers; 2 triggered outright, 2 partially (PVS:290-302) — measured similarity decreased (not increased) in 6/7 pairs, similarity-delta/outcome-delta correlations point the wrong sign. Verdict: falsified as stated | `reports/predictive_validity_study.md` §"Phase 3 mechanism test", lines 247-329 @ `78fff2f` |
| `agentgauge:attribution-kill` | `greedy_bisection` regression-attribution accuracy at the below-detection-floor band (3.0-5.0pp): 58.33% top-1 — does not clear the pre-registered 70% ship bar; measured cost 1.01x-20.24x a full 253-task re-evaluation depending on candidate-set size, crossover to cheaper-than-re-evaluating at ~2-4 changed tools; shipped as unreleased research, disabled behind `--experimental` (`agentgauge/cli.py` `attribute()` command, `_ATTRIBUTION_COST_FINDING`) | `reports/v0_5_mde_discrepancy.md` §4b (accuracy) @ `3d79172`, `reports/v0_5_probe_power_fix.md` §5 cost (lines 160-211) and §6 ship/kill recommendation (lines 213-253) @ `7c9f2dd`; shipped state confirmed directly in `agentgauge/cli.py` lines 1364-1412 @ `7c9f2dd` |
| `agentgauge:artifact-taxonomy` | 10 distinct measurement-artifact classes found and fixed across this project, each with a named automated detector/regression test (taxonomy table, §4 of the ledger) | `docs/paper2/provenance.md` §4 @ `b86831b` |
| `agentgauge:pypi` | Live on PyPI as `agentgauge-harness`, v0.5.3 (released 2026-08-21). **Corrected 2026-11-01:** was v0.5.2 (current on 2026-07-31) | `agentgauge/pyproject.toml:7` @ `7c9f2dd` (`version = "0.5.3"`); `https://pypi.org/pypi/agentgauge-harness/json` (checked 2026-11-01: info.version 0.5.3) |
| `agentgauge:paper2` | Second paper (methods paper): "Powering Agent Evaluations: Variance Structure, Measurement Artifacts, and Minimum Detectable Effects in Tool-Use Benchmarks" — variance structure, the artifact taxonomy, the MDE estimator, and a falsification record | `agentgauge/docs/paper2/main.tex`, `agentgauge/docs/paper2/SUBMISSION.md` @ `78fff2f` (main.tex last touched) |

**Two spec numbers deliberately not shipped — decided by GG, not guessed:**

- **Total cloud spend.** The draft spec cited $29.19; the only sourced total in the repo is
  `reports/v2_2_task_c_gcp_teardown.md`'s $28.39 (GCP compute), and a repo-wide grep for "29.19"
  returns zero matches outside the spec file itself. GG's call: drop the total-spend line from
  the case study entirely rather than cite either an unsourced or a reconstructed number.
- **"4 hypotheses falsified."** Two doctrine reports (`v0_5_eval_doctrine.md:93`,
  `v2_eval_doctrine.md:91`) and the paper2 abstract itself assert this count in passing, but no
  report enumerates all four by name. Three are individually sourced and enumerable: the 8-axis
  quality-score thesis (`agentgauge:predictive-validity`), the homogenization mechanism
  (`agentgauge:homogenization-falsified`), and attribution's economic viability
  (`agentgauge:attribution-kill`, tested against a pre-registered 70% ship bar rather than a
  correlational decision rule, but the same falsify-and-kill pattern). GG's call: cite exactly
  the three that are individually sourced; the case study does not state a headline count of 4.

## Wave 18 (2026-08-05) — site-vs-repo reconciliation

GG's brief: the site had drifted from the repos and the resume; every mismatch is a credibility
risk since the portfolio URL sits in the resume header. 8 parallel research agents independently
verified every numeric/factual claim in all 13 case studies against each project's primary repo
(read-only research passes; all edits below applied directly from their findings, cross-checked
against the cited file:line before writing). Two premises in GG's brief didn't hold under
verification: tracegauge was **not** mis-derived the same way AgentGauge was (already correctly
`surface: "pypi"`), and several fixes below were found independently, not named in the brief —
reported per the explicit "report every discrepancy found, including ones I haven't named"
instruction.

| Project | Claim | Correction | Source |
|---|---|---|---|
| TriageIQ | `triageiq:classifier-top3-k8s` / `-vscode` (split 2026-08-13) | Corrected 82.5%/90.4% (top-3 only, pre-ADR-0036) → 87.1%/60.5% (k8s top-3/top-1), 89.8%/76.5% (vscode top-3/top-1) | `triage-iq/README.md:79-82`; `triage-iq/docs/architecture/adr/0036-classifier-multilabel-supervision-fix.md:58-67` |
| TriageIQ | `triageiq:cqr-coverage-k8s` / `-vscode` (new; split 2026-08-13) | Conformal Quantile Regression coverage — never surfaced before — 76.2% (k8s) / 74.6% (vscode) vs. 80% nominal target; matches the live-serving artifact, not just a report | `triage-iq/README.md:94,98` @ the then-current SHA (no longer resolves); the committed snapshot of the cited artifact is `triage-iq/reports/cqr_conformal_adjustments.snapshot.json:11,40` @ `81bf315` (0.7617 / 0.7459); `data/models/cqr_conformal_adjustments.json` is not in the tree at `81bf315` (2026-10-31) |
| TriageIQ | `triageiq:retrieval-recall5-k8s` / `-vscode` (split 2026-08-13) | Corrected 23.5% (k8s) / "vscode retired" → 18.0% (k8s) / 50.5% (vscode) — two eval-harness corrections deep (ADR-0033 found the original vscode gold pairs ~80% noise; ADR-0035 supersedes both ADR-0031's lever numbers and ADR-0033's baselines) | `triage-iq/README.md:86-89`; `triage-iq/docs/architecture/adr/0035-retrieval-harness-correction.md:1-18` |
| TriageIQ | Top-3-vs-top-1 gap framing | Recomputed 21–31pp → 13–27pp to match the corrected classifier numbers above. **Corrected 2026-10-31:** 13–27pp → 16–31pp (85.82 − 69.98 = 15.84; 85.99 − 54.84 = 31.15), since the 13–27pp was derived from the superseded 89.8/76.5 and 87.1/60.5 | Derived from `triage-iq/docs/EVALUATION.md:7-10` @ `81bf315` |
| TriageIQ | LLM synthesis shot count | Corrected "3-shot" → "4-shot" (ADR-0037 appended a 4th few-shot example; the repo's own README hadn't caught up either) | `triage-iq/docs/architecture/adr/0037-classifier-confidence-framing-judge-regression.md:103-114,172-174`; `triage-iq/src/triage_iq/prompts/triage_prompt.py:540` @ `81bf315` (`build_few_shot_examples()`; was :607) |
| Style Maitri | `style-maitri:intent-accuracy` | Corrected 93.8% (n=211, 2026-07-12) → 94.4% (n=378) — a same-day (2026-08-05) eval report supersedes the cited one | `agentic-shopping-assistant/reports/model_eval_20260805T070638Z.md:7`. **Corrected 2026-11-01:** this correction was reverted 2026-08-05 (that report is gitignored and not in the tree); the current value is 93.8% (n=211), see the `style-maitri:intent-accuracy` row above. |
| Style Maitri | `style-maitri:catalogue-size` | Corrected 52,494 items/8 stores → 112,425 items/42 stores; also corrected the specific 8-store list, which conflated a single-brand demo config table with the real unified-catalogue roster (H&M was dropped from the unified index over a month before this content was written) | `agentic-shopping-assistant/data/processed/unified/catalogue.parquet` (112,425 rows, 42 stores, built 2026-07-24); commit `ec55efb` (H&M drop). **Corrected 2026-11-01:** the 112,425-item / 42-store part was reverted 2026-08-05 (the parquet is gitignored and not in the tree); the site shows 52,494 items / 8 stores, see the `style-maitri:catalogue-size` row above. |
| Style Maitri | DistilBERT-only router cost | Corrected "$0" → "~$0.05 per 1,000 queries" (the reranker downstream still makes one LLM call) | `agentic-shopping-assistant/reports/router_comparison.md:9-16` |
| Warmer | Hi-en payload size | Corrected "~146 KB/day" → "~150 KB/day" — the repo's own README figure was itself stale relative to actual deployed payloads | `mindmeld-payloads/manifest.json`; e.g. `mindmeld-payloads/hi-en/2026-08-18.json.gz` = 154,347 bytes |
| Warmer | `metrics.json` `repo` field | Fixed metadata bug: field said `mindmeld-payloads`, but the cited `source_file`/`commit_sha` are both from `mindmeld` | `mindmeld` git history contains commit `16f35d1`; `mindmeld-payloads` does not |
| MMFR | FAISS→Qdrant migration path | Corrected — "a shared FAISS shard server" is not a real roadmap phase, it's a rejected alternative (ADR §4, Option B); the actual §5 roadmap is lazy-loading+LRU → Qdrant → per-brand instances | `multimodal-fashion-recommender/docs/architecture/adr/0001-multi-brand-scaling.md:96-104` (rejected alternative) vs. `:132-156` (actual roadmap) |
| MMFR | H&M scaling-budget claim | Corrected "would blow past an 8GiB instance" → "pushes the current 4GiB instance over budget; scaling to include it needs a tight ~8GiB, not comfortable headroom" | `multimodal-fashion-recommender/docs/architecture/adr/0001-multi-brand-scaling.md:48,75` |
| Reclaim | AI-layer bundling | Corrected — ADR-0030 (2026-08-05) supersedes ADR-0024: the AI layer is now bundled into the public installer by default (torch dropped for ONNX-converted CLIP+MiniLM, 199.4MB total; installer 309.3MB / installed 884.0MB), not a source-only `[ai]` extra as the site said | `reclaim/README.md:351-360` (@ `3e0c5c1`); `reclaim/docs/architecture/adr/0030-onnx-conversion-and-bundled-ai-installer.md:1-16,57-78` |
| Gold Rate Tracker | Backtest results row | Fixed an internal-consistency bug: the Wilcoxon p-value (0.0003) and direction-accuracy figure (52.06%) shown alongside the 199-fold MAE numbers actually belonged to a different, earlier 194-fold snapshot — no single commit has all four numbers together. Repinned both to the same commit (`a4d892c`) already cited for the MAE/fold-count: p≈0, direction accuracy 50.75% | `gold-rate-tracker` commit `a4d892c` (`data/backtest.json`, wilcoxon 0.0) vs. commit `06ea421` (194-fold, wilcoxon 0.0003, dir_acc 0.5206) |
| Gold Rate Tracker | Scraper primary-source framing | Corrected — ADR-025 flipped the roles: IBJA is now the primary source and Tanishq is opportunistic secondary confirmation (Tanishq's site blocks automated access behind Cloudflare most of the time), the reverse of what the site said | `gold-rate-tracker/docs/adr/025-ibja-primary-source-decision.md`; historical: the claim was read from README line 7 on 2026-07-31, and that line is now the one-line product summary; the IBJA-primary statement is now at `gold-rate-tracker/README.md:46@0dce95a` |
| DealHunter | LLM provider fallback chain | Corrected "a fallback chain across five LLM providers" → the actual live-traffic chain is two hops (Groq → OpenRouter); the other three adapters (Anthropic, NVIDIA NIM, Ollama) serve eval/demo/local-dev purposes, and NIM was tried as a third production profile and abandoned (**corrected 2026-11-01:** NIM was a fourth demo profile, dropped because its credit pool could not sustain it; Anthropic and NIM are eval-only; six adapters including vLLM) | `agentic-travel-booking-system/docs/architecture/adr/0027-llm-fallback-chain.md:1,50-54`; `CURRENT_STATE.md:635` @ `c1b6d86` |
| tracegauge | `tracegauge:tests` | Corrected "601/601 passing" → "643/643 passing" — the cited line was inside a superseded 0.9.0 sub-section of `CURRENT_STATE.md`; the CHANGELOG and a live `pytest` collection both confirm 643/643 is current for the shipped 0.10.0 release | `token-efficiency-scorer/CHANGELOG.md:92`; live `pytest --collect-only` (643 tests, 2026-08-05) |

**Confirmed clean, no changes needed:** ShelfSense, ReviewIQ/Samidha Reviews, Expense Tracker —
every numeric/factual claim independently verified against the repo with no discrepancies found.
AetherArt had one additional fix beyond the table above: a factual sign inversion (the site said
training loss "dipped further" at checkpoint 1500, implying a naive heuristic would pick it; the
repo says loss **jumped** ~10× at step 1500 — corrected in `content/case-studies/aetherart.ts`'s
`aetherart:checkpoint` decision).

**AgentGauge surface fix (already applied same session, documented in the resume-variant-
generator's amendment 4 log above):** `content/products.ts`'s AgentGauge entry was missing a
`pypi` field despite being published (`agentgauge-harness` v0.5.2) — added, which also moved the
site's own live-product-count hero stat 11→12 (computed via `liveProductCount()`, not hardcoded,
so no separate site edit was needed for that number).

**AgentGauge findings from this pass, superseded during the `main` rebase (2026-08-05):** this
session independently found the 45-tool-sets/10-artifacts/MDE-update facts above; the rebase onto
`main` surfaced that `main` already carried a more thorough, independently-produced AgentGauge
rewrite (the **Wave 18 (2026-07-31)** section immediately above this one — same underlying repo
state, cross-checked against the repo's own `docs/paper2/provenance.md` 34-claim ledger, with a
fuller MDE derivation chain and the killed regression-attribution pivot this pass never surfaced).
GG's explicit call: take `main`'s AgentGauge content wholesale, discard this session's version.
The two duplicate rows this pass had added to the table above were removed accordingly; nothing
in `main`'s section conflicted with this pass's other 9 projects, so those stand unchanged.

## Wave 19 (2026-08-05) — PR #32 evidentiary audit, pipeline fail-closed fix

Follow-up to Wave 18. GG flagged that this branch was stale relative to `main` — PR #32
("fix(content): correct 5 drifted numbers across case studies") had already merged, reaching
nearly identical numbers to Wave 18's independently for TriageIQ, tracegauge, and (partially)
Style Maitri/DealHunter. GG also flagged an open automation PR (#44) that would have reverted
those correct values back to stale ones. Full resolution, in order:

- **PR #44 closed, not merged** (2026-08-05T09:56:41Z) — it proposed reverting 4 metrics
  gg-portfolio's own weekly refresh had already corrected via PR #32, because the source repos'
  `.portfolio/metrics.json` manifests were never updated after PR #32's hand-verified fix. Root
  cause fixed below (items 9-10), not just the symptom.
- **Style Maitri accuracy/catalogue-size: reverted.** PR #32's 94.4%/n=378 and 112,425/42-stores
  values come from `agentic-shopping-assistant`'s `reports/model_eval_*.md` and
  `data/processed/unified/catalogue.parquet` — both **gitignored, never committed**, confirmed by
  `git ls-files` returning empty for every candidate file. No git commit date exists for either
  number. The prior values (93.8%/n=211, 52,494/8 stores) are git-committed:
  `reports/final_scorecard_2026-07-12.txt:109` (commit `57e7e60`, a pre-squash branch commit; on master the same file is at `db4a6ed`; titled "final honest scorecard
  — supersedes the 2026-07-11 versions") and `reports/soldout_filter_fix_2026-07-12.txt:28`
  (commit `5996226`). Per GG's explicit rule — a number without a dated, auditable artifact behind
  it doesn't ship, and PR #32 is not evidence for itself — reverted `content/case-studies/
  style-maitri.ts` and `content/resume-data.json` to the git-verified numbers. The 8-store list
  itself WAS corrected (Snitch/Fashor/Virgio/Powerlook/Myntra/Flipkart/GlobalRepublic/Libas,
  replacing an original list that conflated a different single-brand demo table) — that
  correction comes from the same committed report as the store count, so it stands.
- **DealHunter test count: 597 → 727, kept.** Independently re-confirmed via a live
  `pytest --collect-only` run this session (`agentic-travel-booking-system`, 2026-08-05T09:59:47Z,
  727 tests collected, matching PR #32's figure exactly) — a reproducible live measurement, not a
  claim in a stale doc (`CURRENT_STATE.md:645`'s 597 was a frozen 2026-06-09 snapshot). Site
  updated; resume already had its raw count purged (see Wave 18/amendment 6) so no resume change
  needed.
- **Gold Rate Tracker: unchanged from Wave 18** — that fix was already pinned to a real,
  git-committed single snapshot (commit `a4d892c`, 2026-07-19T10:46:27+05:30), so no reversion
  applies.
- **Retrieval precision@5 (Style Maitri): reverted to the original site text.** Both the old and
  new numbers for this specific claim came from gitignored reports (`model_eval_20260712T091248Z.md`
  and `model_eval_20260805T070638Z.md`, neither tracked) — with neither side git-verifiable, kept
  the pre-existing baseline rather than swap one unverifiable number for another.
- **DistilBERT router cost (Style Maitri): kept.** `reports/router_comparison.md` IS git-tracked
  (commit `1487811c`, 2026-04-28) — real evidence, unaffected by the reversion above.

**Pipeline fix (`scripts/refresh-metrics.mjs`), items 9-10:**
1. **Fail-closed on a stale manifest**: a repo's `.portfolio/metrics.json` is now checked for its
   own freshest `measured_at` before any of its values are propagated; if the freshest entry is
   more than `MANIFEST_STALE_DAYS` (21) old, the whole repo's changes are held and reported, not
   opened as a PR. The script has no way to see "the repo's newest eval artifact" directly (it
   only fetches one file via `raw.githubusercontent.com`) — this is a proxy, not a perfect signal,
   and produces real false positives (AetherArt/ReviewIQ/Expense Tracker's manifests are all
   correct in value but old by this clock — see the table below) as well as real catches
   (tracegauge, DealHunter). Documented as a known tradeoff in the script's own comments, not
   hidden.
2. **Regression guard**: a manifest may only move a metric's `measured_at` forward. An incoming
   value with a `measured_at` that isn't strictly newer than what's already recorded is rejected
   outright and reported — this is exactly the shape of PR #44's attempted revert, and would have
   blocked it mechanically rather than requiring a human to notice and close it.

**Manifest staleness audit (report only, per GG's instruction — no repo manifests regenerated this
session):**

| Repo | Manifest metric | Value | measured_at | Age (2026-08-05) | Status |
|---|---|---|---|---|---|
| token-efficiency-scorer | tracegauge:tests | 601/601 | 2026-07-04 | 32d | **Stale — wrong value** (real: 643/643); now held by the 21d gate |
| agentic-travel-booking-system | dealhunter:test-coverage | 597 tests | 2026-06-09 | 57d | **Stale — wrong value** (real: 727); now held |
| AetherArt | aetherart:vram | 6.2GB | 2026-06-01 | 65d | Value still correct; held anyway (false positive — old manifest, right answer) |
| review-iq | reviewiq:extraction-eval | 83.8% | 2026-07-06 | 30d | Value still correct; held anyway (false positive) |
| expense-tracker | expense-tracker:tests | 143/143 | 2026-06-01 | 65d | Value still correct; held anyway (false positive) |
| gold-rate-tracker | gold-rate-tracker:headline | qualitative | 2026-07-19 | 17d | Under the 21d gate, propagates normally |
| reclaim | reclaim:honesty-arc | chain | 2026-07-23 | 13d | Under the 21d gate, propagates normally |
| agentgauge | agentgauge:blocking-causal-gemma2 / -llama3.1 / -qwen2.5 (split 2026-08-13) | −25.2 / −28.9 / −13.3pp (spread −13.3 to −28.9pp, not a CI) | 2026-07-25 | 11d | Under the 21d gate; value unchanged, but manifest's single-value schema can't express the 45-tool-sets/10-artifacts/5.37pp-MDE facts the Wave 18 (2026-07-31) AgentGauge rewrite added |
| triage-iq, agentic-shopping-assistant, mindmeld, multimodal-fashion-recommender | — | — | — | — | **No `.portfolio/metrics.json` at all** — structural gap, pipeline can never refresh these regardless of manifest age |

Not implemented this session (out of scope per GG's "report only" instruction): regenerating any
individual repo's manifest, or building the 4 missing manifests from scratch. GG to decide backfill
order.

## Wave 20 (2026-08-06) — Style Maitri homepage card drift, root cause + fix

Wave 19's revert (above) fixed `content/case-studies/style-maitri.ts`'s case-study body back to
the git-committed 93.8%/n=211 and 52,494/8-store figures. It did **not** fix two other places that
independently carried the same stale, gitignored-sourced numbers, because neither ever appeared in
a rebase conflict — git conflict detection only flags lines two branches both touched, and nothing
in Wave 18/19's diff touched these:

- `content/products.ts`'s Style Maitri entry: `tagline` claimed "42 store catalogues"; `figure`
  hardcoded `{ pct: 94.4, valueText: "94.4% (n=378)" }` — the homepage/projects-grid card value,
  entirely independent of the case-study body's own text.
- `content/metrics.json`'s `style-maitri:intent-accuracy` and `style-maitri:catalogue-size`
  entries: both still cited `reports/model_eval_20260731T060759Z.md` and the gitignored
  `catalogue.parquet` read — the exact same inadmissible-evidence class Wave 19 already rejected
  for the case-study body, just never applied here.

Net effect, live in production for the length of one deploy cycle: the case-study page
(`/work/style-maitri`) showed the correct, reverted numbers while the homepage/projects-grid card
for the same project showed the old, unverifiable ones — a same-project internal contradiction,
not a stale-vs-current split between two different sources.

**Fixed**, both files, cited to the same committed sources already established in Wave 19:

| Field | Old value | New value | Source |
|---|---|---|---|
| `style-maitri:intent-accuracy` | 94.4% (n=378) | 93.8% (n=211) | `reports/final_scorecard_2026-07-12.txt:109` (commit `db4a6edf4e1d45ac6f075c44f17f6aad47db5c78`): `intent all-exact    93.8%  (min 88.0%, n=211) PASS`. **Corrected 2026-11-01:** was cited at `57e7e607…`, a pre-squash branch commit not on master. |
| `style-maitri:catalogue-size` | ~112K items / 42 stores | 52,494 items / 8 stores | `reports/soldout_filter_fix_2026-07-12.txt:28` (commit `db4a6edf4e1d45ac6f075c44f17f6aad47db5c78`): `Catalogue size: 61,883 -> 52,494 items`. **Corrected 2026-11-01:** was cited at `59962265…`, a pre-squash branch commit not on master; the "across all 8 stores" fragment is on line 29 and qualifies the cleaning variance, so it was dropped from the quote. |
| `products.ts` tagline | "42 store catalogues" | "8 store catalogues" | same as catalogue-size above |
| `products.ts` figure | `{ pct: 94.4, valueText: "94.4% (n=378)" }` | `{ pct: 93.8, valueText: "93.8% (n=211)" }` | same as intent-accuracy above |

**Process gap this exposes:** a control that only fires on a git conflict is structurally blind to
a same-project internal contradiction across files that no single commit touched together — the
failure mode (this incident, plus the case-study-body reversion itself, plus dealhunter's stray
coverage-value carryover caught the same way during Wave 19) has now recurred three times, always
outside marked conflicts. `scripts/check-card-consistency.mjs` (added this wave) closes this class
directly: it compares `products.ts`/`metrics.json` claims against each project's own case-study
body, entirely within this repo (no network fetch, no dependence on a rebase ever happening), and
fails closed on any per-project internal disagreement — see that script's own header comment.

## Known gaps / not shipped

- **Headshot:** none provided. Site ships without one (optional per spec).
- **arXiv IDs for both AgentGauge papers:** not yet assigned for either, and neither paper has
  been submitted anywhere — Research section ships both entries with `status: "working-paper"`,
  rendered as "Working paper (draft, not yet submitted)", no live arXiv/Scholar link. Flip each
  independently when assigned (separate from Wave 3 "Living portfolio," which is the current
  wave — the original spec's post-arXiv wave 3 is still pending on GG getting real IDs).
- **Uber-metric confidentiality:** no override received from GG — default applied (publish only
  what's already in the resume; nothing beyond the resume's own Indium/Uber bullets is used).

## Wave 21 (2026-08-08) — DealHunter test count retired, same rule as Style Maitri's 94.4%

`dealhunter:test-coverage`'s "727 tests collected" was never actually admissible: it's a live
`pytest --collect-only` count, and no committed artifact anywhere in the repo states it (checked:
both files it cited, 4 root docs, 5 `docs/` files, `CONTRIBUTING.md`, `WORKFLOW.md`, GitHub
commit/PR search). It had been passing the metric-freshness check via a false-positive substring
match (`"727"` inside an unrelated `"727160"` URL marker in `CURRENT_STATE.md`) — see the
2026-08-07 checker-hardening entry that caught and fixed this.

Same principle already applied to Style Maitri's case-study body (Wave 19's revert: a number
without a dated, auditable artifact behind it doesn't ship) — retired the number from the
case-study page, the homepage/projects-grid card (`content/products.ts`, which now carries no
`metric` field for DealHunter — nothing quantifiable to show), and `content/metrics.json`.
Replaced with the qualitative claim already used on the resume (`content/resume-data.json`,
`proj:dealhunter`): "a deterministic replay suite with per-run cost accounting" — this text
predates this wave and was already correct; the site was the one out of sync.

**Resume-drift-guard cleanup:** `content/resume-metrics.json`'s `dealhunter:test-coverage` entry
claimed the resume states "597 tests, ≥87.65% coverage" — stale relative to the resume's own
actual current text (qualitative, no numbers, confirmed directly in `resume-data.json`), most
likely left over from before the resume copy was last revised. Removed; a purely qualitative
resume claim has no store-comparable value to guard, per this manifest's own stated exemption for
claims with no store id.

New sourceRef `dealhunter:ci-gates` cites `README.md:115-120` (the actual lint/typecheck/test
commands and the VCR-replay eval harness) — real, current, checkable, and asserts no specific
count.

## Wave 22 (2026-08-15) — TriageIQ retrieval Recall@5, stale by two more corrections

`triageiq:retrieval-recall5-k8s` / `-vscode` (site claims and `content/metrics.json`) still stated
18.0% (k8s) / 50.5% (vscode) — the Wave 18/19 numbers, from ADR-0035 (2026-07-24). Re-verified from
scratch against `triage-iq`'s current `README.md` (HEAD `77bebccb`, unchanged since a prior audit's
2026-08-12 snapshot) rather than trusting that prior audit's own figures blindly, per rule 101c.

Two corrections had landed in `triage-iq` since Wave 19 and neither had reached this site:

| Project | Claim | Correction | Source |
|---|---|---|---|
| TriageIQ | `triageiq:retrieval-recall5-vscode` | 50.5% → **53.50%** [46.5, 60.5] — ADR-0040 (2026-08-10): the retrieval corpus was truncated at 512 *characters* instead of BGE's real 512-*token* limit; the truncation fix (Lever 1) shipped unconditionally for both repos. vscode does not get Lever 2 (the query-instruction prefix) — it tested directionally negative for vscode's duplicate-matching task — so 53.50% is vscode's current, unchanged-since figure | `triage-iq/README.md:103` @ `6cb695ab` (2026-08-11) |
| TriageIQ | `triageiq:retrieval-recall5-k8s` | 18.0% → 24.67% [18.0, 31.3] (ADR-0040, same truncation + query-instruction fixes, k8s gets both levers) → **39.39%** [27.3, 51.5] (n=66) — a 2026-08-11 eval-population audit (PR #81) hand-categorized misses in the 150-pair eval population and found ~56% structurally invalid as a content-similarity test: umbrella/tracking issues that reference many unrelated sub-issues at once, and citations where the target is background/precedent rather than the actual topic. A clean 66-pair subset was built the honest way — two exclusion criteria written down *before* any pair was scored against outcomes, applied blind to hit/miss by 5 independent reviewers, joined to results only afterward. This clean-subset number is triage-iq's own bolded/primary headline figure in both its README table and architecture diagram, not a caveated alternative to the unfiltered 24.67% | `triage-iq/README.md:100` @ `1433b287` (2026-08-11) |

Both numbers are three-and-four corrections deep respectively from the figures originally sourced
at Wave 12 (2026-07-18); full chain preserved in the `triageiq:retrieval` narrative entry above,
not repeated here. Updated `content/case-studies/triageiq.ts` (both `results` row `value`/`detail`
fields), `content/metrics.json` (`value`, `source_line`, `commit_sha`, `measured_at`, `note` — both
entries re-pointed from the stale `4614dd1b`/2026-08-05 snapshot to `77bebccb`/2026-08-11, the SHA
and date at which these specific lines were last touched in `triage-iq`), and this file.

Separately: auditing `scripts/check-metric-freshness.mjs` while re-verifying this claim found the
gap that let it stay stale through two whole-file re-scans — see that script's own
`findChangelogTransitionRanges` comment for the mechanism and PR body for before/after checker
output.

## BL-9 round 5 (2026-08-15) — project search methodology section, `/projects`

New sourceRefs backing the short "How this search was built" methodology section rendered on
`/projects` (`components/search-methodology.tsx`), a non-product write-up (project search is a
feature of this site, not one of the 13 `content/products.ts` entries it searches over, so it
does not get a `/work/[slug]` case-study page — see that component's own header for the reasoning).
All four cite `reports/BL-9-round5-static-embedding-and-decision.md`, this repo's own committed
report — a same-repo citation, not an external one, so no `repo`/`commit_sha` structured entry in
`content/metrics.json` applies; these are prose-tier rows, same as most of this file.

| ID | Claim | Source |
|---|---|---|
| `search:decision-keyword` | Keyword-only (shipped): 0 additional bytes, 0ms cold start, Recall@1 85.7% [68.5%, 94.3%], Recall@3 96.4% [82.3%, 99.4%] | `reports/BL-9-round5-static-embedding-and-decision.md:282-288` (Task A5 comparison table) |
| `search:decision-static-matrix` | Self-built static-embedding matrix (built, not shipped): 427,150 bytes (0.407 MiB), 9,570ms cold start, Recall@1 78.6% [60.5%, 89.8%], Recall@3 89.3% [72.8%, 96.3%] | `reports/BL-9-round5-static-embedding-and-decision.md:282-288` |
| `search:decision-potion` | potion-base-8M (evaluated, not shipped): 30,920,426 bytes (29.5 MiB), 612,342ms cold start, Recall@1 89.3% [72.8%, 96.3%], Recall@3 92.9% [77.4%, 98.0%] | `reports/BL-9-round5-static-embedding-and-decision.md:282-288` |
| `search:decision-minilm` | MiniLM (original tier, removed): 47,299,486 bytes (45.1 MiB), 570,121ms cold start, Recall@1 89.3% [72.8%, 96.3%], Recall@3 100.0% [87.9%, 100.0%] | `reports/BL-9-round5-static-embedding-and-decision.md:282-288` |
| `search:ci-overlap` | Every tier's Wilson 95% CI overlaps every other tier's at both Recall@1 and Recall@3; McNemar's exact test on MiniLM vs. potion-base-8M returns p=1.0000 (Recall@1) and p=0.5000 (Recall@3) — statistically indistinguishable at n=28 | `reports/BL-9-round5-static-embedding-and-decision.md:71-96` (Task A1, McNemar's test + CI-overlap table + conclusion) |
| `search:decision-rationale` | Decision rule applied mechanically: eliminate any tier with a multi-minute cold start (kills MiniLM and potion-base-8M), then ship the smallest option among what remains whose CI overlaps the best performer's — keyword-only (0 bytes) over the purpose-built static matrix (427,150 bytes), even though the matrix was built specifically to solve the cold-start problem and did (9.6s vs. MiniLM's 9.5min) | `reports/BL-9-round5-static-embedding-and-decision.md:275-321` (Task A5, decision rule + "surprising result" paragraph) |
| `search:eval-limitations` | n=28 queries over the 13 candidate projects the catalog held at the time; random 3-guess baseline Recall@3 ≈ 23.08%, every tier clears it by 60+ points (real signal) but near-100% scores don't by themselves prove sophisticated retrieval on a catalog this distinct; the 28 queries are LLM-generated, not sourced from real recruiters/search logs/usage; and the catalog has since grown without the comparison being re-run | `evals/project-search/README.md` (both limitations stated in full, with the exact random-baseline arithmetic). **Third limitation added 2026-08-18**, when adk-tracegauge took the catalog to 14: the surface copy read "runs on 28 queries against 13 candidate projects" in the present tense, which would have quietly become a wrong statement about the current catalog rather than a right one about a past run. Re-running the comparison is not cheap (two of its four tiers need multi-megabyte models), so the honest move was to date the claim, not restate it over a denominator it never measured |

## Wave 15 pipeline proposals — 2026-07-31 (LLM-consensus, pending human review)

Each proposal below passed all three stages (curator score against `docs/content-pipeline-rubric.md`, framer draft, verifier cross-check from a different model family) but is **not yet reflected in any case study** — this is LLM-consensus judgment, not a human-reviewed claim. Fold into the relevant case study by hand if you agree; delete this section once actioned or rejected.

- **gaurav-gandhi-2411/triage-iq** (curator 5/5 — The candidate fact demonstrates a measured result with a clear comparison to a baseline, is verifiable from the provided source text, and is not redundant with the current case-study copy.; verifier: The draft accurately reflects all numerical values, technical terms, and the comparative improvement stated in the source table without adding unsupported claims or altering the tone.)
  Source: `README.md:93`
  Draft: "Improved the accuracy of a resolution predictor by 3.27 percentage points, from 29.97% to 33.24%, using a bucket classifier in a Kubernetes environment."
  Suggested provenance ID: `triage-iq:resolution-predictor-accuracy`
- **gaurav-gandhi-2411/triage-iq** (curator 5/5 — This fact proves a skill by demonstrating a measured result of the LLM synthesis, is verifiable as it is present in the README, is current as there is no date mentioned to suggest otherwise, and isn't redundant as it provides a specific metric not mentioned in the current case-study copy.; verifier: The draft accurately and neutrally translates all numerical values and contextual details from the source table row without adding unsupported claims or tonal shifts.)
  Source: `README.md:101`
  Draft: "Achieved a mean-band score of 8.36/15 (55.8%) for LLM synthesis using a regression detector in a vscode environment."
  Suggested provenance ID: `triage-iq:llm-synthesis-score`
- **gaurav-gandhi-2411/shelfsense-m5** (curator 5/5 — This fact demonstrates a skill by showcasing the ability to handle a large dataset, apply stratified sampling, and achieve a competitive result on a Kaggle submission, with specific metrics and numbers that are verifiable from the source text.; verifier: The draft accurately reflects all numerical values, claims, and neutral tone from the source without introducing unsupported information or tone drift.)
  Source: `README.md:109`
  Draft: "Built a stratified 1,000-series sample from 30,490 series to enable rapid iteration, achieving an ETS WRMSSE of 0.6541 on the sample and a public score of 0.8377 on Kaggle."
  Suggested provenance ID: `shelfsense-m5:rapid-iteration-sample`
  Status: folded 2026-10-30 (with this PR) into the `shelfsense:global-model` decision body, with the 0.6541 sample caveat and 0.8377 = baseline.
- **gaurav-gandhi-2411/multimodal-fashion-recommender** (curator 5/5 — This fact proves a skill by demonstrating the model's performance on a specific user archetype and providing insights into its strengths and weaknesses, and is verifiable as it is literally present in the source text.; verifier: The draft accurately reflects the source's specific metrics, user behavior description, and model performance observation without introducing unsupported claims or tone drift.)
  Source: `README.md:202`
  Draft: "Identified the lowest fused similarity scores (0.33–0.38) in users who browse a single colour across many product types, demonstrating the model's ability to retrieve the correct colour with weak confidence."
  Suggested provenance ID: `multimodal-fashion-recommender:colour-browsing-patterns`
  Status: folded 2026-10-30 (with this PR) into the `mmfr:single-colour-browsers` results row, with the 30-demo-user / illustrative-only scope caveat.

## Wave 15 pipeline proposals — 2026-08-03 (LLM-consensus, pending human review)

Each proposal below passed all three stages (curator score against `docs/content-pipeline-rubric.md`, framer draft, verifier cross-check from a different model family) but is **not yet reflected in any case study** — this is LLM-consensus judgment, not a human-reviewed claim. Fold into the relevant case study by hand if you agree; delete this section once actioned or rejected.

- **gaurav-gandhi-2411/triage-iq** (curator 5/5 — This fact proves a skill by demonstrating a measured result with a comparison to a naive approach, is verifiable as it is present in the README, is current as there is no date information to suggest otherwise, and is not redundant as it provides new information not reflected in the current case-study copy.; verifier: The draft accurately translates the tabular metrics and context into a factual sentence, preserving all numerical values and technical terms without introducing unsupported claims or tone shifts.)
  Source: `README.md:93`
  Draft: "Improved the accuracy of a resolution predictor by 3.27 percentage points, from 29.97% to 33.24%, using a bucket classifier in a Kubernetes environment."
  Suggested provenance ID: `triage-iq:resolution-predictor-accuracy`
- **gaurav-gandhi-2411/triage-iq** (curator 5/5 — This fact proves a skill by demonstrating a measured result of the LLM synthesis, is verifiable as it is present in the README, is current as there is no date mentioned, and isn't redundant as it provides a specific metric not mentioned in the current case-study copy.; verifier: The draft accurately translates all numerical values and specific terms from the source table row into a neutral, factual sentence without adding unsupported claims or tone drift.)
  Source: `README.md:101`
  Draft: "Achieved a mean-band score of 8.36/15 (55.8%) on LLM synthesis using a regression detector in a vscode environment."
  Suggested provenance ID: `triage-iq:llm-synthesis-score`
- **gaurav-gandhi-2411/shelfsense-m5** (curator 5/5 — This fact proves a skill by demonstrating a measured result and an architectural decision with a stated trade-off, is verifiable from the source text, is current, and isn't redundant to the existing case-study copy.; verifier: The draft accurately reflects all numerical values and claims from the source without introducing unsupported information or tone drift.)
  Source: `README.md:109`
  Draft: "Built a stratified 1,000-series sample from 30,490 series to enable rapid iteration, achieving an ETS WRMSSE of 0.6541 on the sample and a public score of 0.8377 on Kaggle."
  Suggested provenance ID: `shelfsense-m5:README.md-109`
  Status: folded 2026-10-30 (with this PR) into the `shelfsense:global-model` decision body, with the 0.6541 sample caveat and 0.8377 = baseline.

## Wave 15 pipeline proposals — 2026-08-10 (LLM-consensus, pending human review)

Each proposal below passed all three stages (curator score against `docs/content-pipeline-rubric.md`, framer draft, verifier cross-check from a different model family) but is **not yet reflected in any case study** — this is LLM-consensus judgment, not a human-reviewed claim. Fold into the relevant case study by hand if you agree; delete this section once actioned or rejected.

- **gaurav-gandhi-2411/triage-iq** (curator 5/5 — This fact proves a skill by demonstrating a measured result with a specific accuracy improvement, is verifiable as it is literally present in the source text, is current with no age-related concerns, and is not redundant as it provides new information not reflected in the current case-study copy.; verifier: The draft accurately reflects all numerical values, technical terms, and the neutral tone of the source table without adding unsupported claims or tonal shifts.)
  Source: `README.md:100`
  Draft: "Improved the accuracy of a resolution predictor by 3.27 percentage points, from 29.97% to 33.24%, using a bucket classifier in a Kubernetes environment."
  Suggested provenance ID: `triage-iq:resolution-predictor-accuracy`
- **gaurav-gandhi-2411/shelfsense-m5** (curator 5/5 — This fact proves a skill by demonstrating a measured result and an architectural decision with a stated trade-off, is verifiable from the provided source text, and is not redundant with the current case-study copy.; verifier: All numerical values and claims in the draft are directly supported by the source text, with no tone drift or unsupported inferences.)
  Source: `README.md:109`
  Draft: "Built a stratified 1,000-series sample from 30,490 series to enable rapid iteration, achieving an ETS WRMSSE of 0.6541 on the sample and a public score of 0.8377 on Kaggle."
  Suggested provenance ID: `shelfsense-m5:rapid-iteration-sample`
  Status: folded 2026-10-30 (with this PR) into the `shelfsense:global-model` decision body, with the 0.6541 sample caveat and 0.8377 = baseline.

## Wave refresh-2026-09 Phase C, step 2.4 (2026-09-23) — Gold Rate Tracker cross-surface repin (F3/F4)

**F3 — the fold count disagreed across every surface citing it.** `content/metrics.json`
(`gold-rate-tracker:headline`) was pinned at 199 folds (its own note already flagged it as
stale relative to the live file); the case study said 204 folds and "naive wins by ~16%"; the
profile README said 204 folds with MAE 251.99 vs. 293.10; the product repo's own README had
moved on to a FROZEN, SHA-pinned citation of 209 walk-forward folds @ commit
`ad4216086d10a63bb93ed3107c9ccee429cb5fa0` (naive flat-hold ₹249/g avg error vs.
Chronos-Bolt-Tiny ₹292/g, 17% worse, p≈0). Fetched that exact artifact
(`data/backtest.json` @ `ad42160`, `backtest_run_at` 2026-08-02T05:18:28Z) directly via the
GitHub contents API and confirmed it matches the repo README's frozen citation exactly:
`n_folds: 209`, `mae_5d_avg_naive: 249.24`, `mae_5d_avg_chronos: 292.14` (a 17.21% gap, rounds
to the README's "17%"), `wilcoxon_signed_rank_p: 0.0`. No discrepancy found, so every site
surface (`content/metrics.json`, this file's Gold Rate Tracker section above, the case study's
Results row and inline comment) is now repinned to this same commit with identical numbers —
the same fix wave-18 (2026-07-31 entry above) applied once already for an internal p-value/
direction-accuracy mismatch, now applied across surfaces instead of within one file. Left the
profile README's own 204-fold citation unedited — out of scope for this PR, tracked separately
for the next profile-README pass, which should reuse the canonical citation block from this
PR's description verbatim.

**F4 — the site tagline claimed the product predicts prices; it deliberately doesn't.** The
product repo's README says "No price prediction… Refuses to predict tomorrow's direction" and
its GitHub description reads "honest flat-hold range (no fake predictions)" — the shipped
headline forecast is a naive flat-hold (tomorrow = today), not a prediction. `content/products.ts`'s
tagline said "…tracks 22K gold rates in India and predicts tomorrow's, shipping the plain
baseline because the model I trained never beat it," which contradicts the product's own
documented behavior. Reworded to lead with what it does for the user (today's price, tracked)
and keep the honest-negative-result framing, with no "predicts". Site-wide grep for
`predicts tomorrow`, `199-fold`, `204-fold`, and the `~16%` gold figure found no other
occurrences outside the three files fixed here — see this PR's description for the exact grep
commands and their (clean) output.

## refresh-2026-09 Phase C — Open source contributions

New `content/open-source.ts`, rendered on the homepage's Open source section and on the
dedicated `/open-source` page. Every "landed" claim is checked against the upstream repo's
default-branch commit history directly (the GitHub API's `/commits/<sha>` endpoint), not against
the PR's own merged/closed status — two of the three entries below land via Google's Copybara
import pipeline, which closes the PR on GitHub without ever marking it "Merged" even though the
change is live in the repo under a different commit. Checked 2026-09-23.

| ID | Claim | Source |
|---|---|---|
| `oss:adk-python-6681` | google/adk-python PR #6681, "fix(cli): resolve NameError in legacy create-eval-set route", landed via Copybara as commit `023f45c3e5846c3e72525b53f16ef018b5ecdaa6`, first released in v2.8.0 | `https://github.com/google/adk-python/commit/023f45c3e5846c3e72525b53f16ef018b5ecdaa6` (commit message and content confirmed via `GET /repos/google/adk-python/commits/023f45c...`); release containment confirmed via `GET /repos/google/adk-python/compare/v2.8.0...023f45c...` returning `status: behind, ahead_by: 0` (the commit is an ancestor of the v2.8.0 tag) |
| `oss:adk-python-6939` | google/adk-python PR #6939, "fix(evaluation): reject num_samples=0 in JudgeModelOptions at construction time", landed via Copybara as commit `85e08686f8310e00b2b031a042db86405920b4b2`, not yet in a tagged release | `https://github.com/google/adk-python/commit/85e08686f8310e00b2b031a042db86405920b4b2` (commit message and content confirmed via `GET /repos/google/adk-python/commits/85e0868...`) |
| `oss:keras-23420` | keras-team/keras PR #23420, "fix: R2Score returns NaN instead of 1.0 for a perfect prediction on zero-variance data", merged as commit `f3b31e4f4667849d98c1e230e142c9f445f2eed0`, not yet in a tagged release | `https://github.com/keras-team/keras/commit/f3b31e4f4667849d98c1e230e142c9f445f2eed0`; `GET /repos/keras-team/keras/pulls/23420` returns `state: closed, merged: true, merge_commit_sha` matching this commit exactly |
| `oss:adk-python-in-review` | google/adk-python #6739 ("fix(evaluation): honor each metric's own eval_status in AgentEvaluator.evaluate()") and #6740 ("fix(cli): adk eval process exit code now reflects PASSED/FAILED"), both OPEN, not counted as landed | `GET /repos/google/adk-python/pulls/6739` and `.../pulls/6740` both return `state: open` |
| `oss:tracegauge-repo` | tracegauge's source repo is `gaurav-gandhi-2411/tracegauge` (the PyPI package name differs from the repo name) | `https://pypi.org/pypi/tracegauge/json`, `info.project_urls.Repository` |
| `oss:adk-tracegauge-repo` | adk-tracegauge's source repo is `gaurav-gandhi-2411/adk-tracegauge` | `https://pypi.org/pypi/adk-tracegauge/json`, `info.project_urls.Repository` |
| `oss:agentgauge-harness-repo` | agentgauge-harness's source repo is `gaurav-gandhi-2411/agentgauge` | `https://pypi.org/pypi/agentgauge-harness/json`, `info.project_urls.Repository` |

Own-package version and release-count figures shown on the site are **not** in this table on
purpose: they are live numbers fetched from the PyPI JSON API at build/ISR time
(`getPypiStats()` in `lib/live-data.ts`, the same function and fetch already used by every
product card's PyPI badge), never hand-typed, so there is no static claim here to source — the
fetch itself is the provenance, and it fails soft to no number rather than a stale one.

## F12 (2026-09-23) — Hinglish SBERT linked to Warmer; eval-defect-bench added

Two entries missing from the site (finding F12), added following the wave-14 reclaim precedent
(add, source strictly to what was actually read, disclose what wasn't).

### Warmer — Hinglish SBERT model + public benchmark linked, not duplicated

`gauravgandhi2411/hinglish-relatedness-sbert` (the LoRA fine-tune the warmer case study's story
already narrates — see `warmer:lora-reframe` above) and its companion dataset
`gauravgandhi2411/hinglish-relatedness-benchmark` are the same model/benchmark already covered by
Warmer's case study, so no new product card was created — the two Hugging Face pages were added to
`content/case-studies/warmer.ts`'s `links`, and one new result row cites a claim from the model
card that wasn't yet on the site: the model's comparison against 7 off-the-shelf alternatives on
the public benchmark (superseding the older, smaller-sample "leading 7 comparators" mention already
in `warmer:lora-reframe` with the actual field-leading numbers).

Sources read in full this session: `gauravgandhi2411/hinglish-relatedness-sbert`'s model card
(`https://huggingface.co/gauravgandhi2411/hinglish-relatedness-sbert/raw/main/README.md`, fetched
2026-09-23) and `gauravgandhi2411/hinglish-relatedness-benchmark`'s dataset card
(`https://huggingface.co/datasets/gauravgandhi2411/hinglish-relatedness-benchmark/raw/main/README.md`,
fetched 2026-09-23). No other file in either repo was read.

| ID | Claim | Source |
|---|---|---|
| `warmer:hinglish-public-benchmark` | The model card's own field-leading claim: `hinglish-relatedness-sbert` leads all 7 tested off-the-shelf alternatives (including 2 released after the project's original bake-off) on both metrics, CI-significant in all 14 comparisons, on what the model card itself describes as a "public, scrubbed, 50-secret held-out set" (42 dim1-eligible secrets): dim1 semantic-ranking Spearman **0.675** [95% CI 0.601, 0.741], dim2 cross-language pass-rate **0.740** [0.62, 0.86] | Model card `README.md:50-56,82` ("Evaluation" section, field-leading claim) — fetched 2026-09-23 (verified: 2026-09-23) |

**Model card vs. dataset card — a genuine source discrepancy, disclosed, not reconciled:** the model
card's "Evaluation" section attributes its field-leading 0.675/0.740 numbers to a "public, scrubbed,
50-secret held-out set" (`README.md:52`, 42 dim1-eligible secrets per `README.md:82`). The published
dataset it names as that benchmark, `hinglish-relatedness-benchmark`, describes its own contents as
**34 secret words across 7 domains** (`README.md:21,36`) and states its own headline dim1 Spearman for
the same reference model as **0.657** [95% CI 0.569, 0.736] (`README.md:88-90`), not 0.675 — a
different set size AND a different number, not just a rounding difference. Both cards were fetched in
full this session (2026-09-23) and neither was edited or reconciled; this row reports the model card's
own field-leading claim as it states it, and flags rather than resolves the mismatch against the
dataset card's self-description, since resolving it would have required reading the benchmark's own scoring
script and possibly an unpublished 50-secret superset — out of scope for that addition.
**Resolved 2026-11-01** by `mindmeld/PLAN.md:1625-1626,1642-1644` @ `ff8a537`: the 50 held-out secrets are the 16 original test secrets (live game words, withheld from the public set) plus 34 new ones that were never game words, and only those 34 are published; 0.657 [0.569, 0.736] is the model's score on the published 34 (`README.md:88-90`), 0.675 on the 42 dim1-eligible of the 50 and 0.740 on the 50-secret set (model card `README.md:50-54,82`). The result row now says so.

**Not added:** the model card's "Production wrapper" section (a build-time, non-fine-tuning generator
mitigation layered on top of the raw model, already summarized in `mindmeld`'s own docs) was read but
not added as a new claim — Warmer's case study already covers the fine-tune's story at case-study
depth, and the wrapper is an implementation detail of the generator pipeline, not a new claim this
site doesn't already make in substance.

### eval-defect-bench (new project card + case study)

`gaurav-gandhi-2411/eval-defect-bench` — "A held-out benchmark for a class of silent-verdict-
degradation bugs, plus 3 detection baselines (AST, local LLM consensus, frontier judge) that all
failed a pre-registered viability gate." Given a project card (repo-only, no liveUrl/pypi, so it
never counts toward `liveProductCount()`) and a full case study, the same treatment every other
product gets, rather than folding it into the Research section — the Research section's card is
hardcoded to a paper's arXiv/abstract shape and a single `/work/agentgauge` case-study link
(`components/sections/research.tsx`), neither of which fits a GitHub benchmark repo with no paper.

Source read in full this session: the repo's `README.md`
(`gh api repos/gaurav-gandhi-2411/eval-defect-bench/readme --jq .content | base64 -d`, fetched
2026-09-23). `METHODOLOGY.md`, `TAXONOMY.md`, and the `benchmark/`/`results/` files it references
were **not** independently read this session — every number below is exactly as the README states
it, including numbers the README itself attributes to those other files.

| ID | Claim | Source |
|---|---|---|
| `eval-defect-bench:gate` | Two pass/fail gates pre-registered before the frontier-judge baseline ran: mechanism-naming (EXACT localization ≥40% AND adjudicated FPR ≤20%) and triage (balanced accuracy ≥70% AND adjudicated FPR ≤15%); 0 of 3 detectors passed either | `README.md:35-38` |
| `eval-defect-bench:ast` | AST scanner (5 hand-built detectors): 0% recall (0/30 held-out positives), never run against the control set; its 75% training-set recall (the 4 examples it was hand-built from) is explicitly flagged by the README as not a valid generalization comparison | `README.md:25,29-33` |
| `eval-defect-bench:llm-consensus` | Local LLM consensus (llama3.1:8b + gemma2:9b + qwen2.5:7b, majority vote): 53.3% recall, 36.7% adjudicated FPR, 58.3% balanced accuracy, d-prime 0.42 | `README.md:26` (leaderboard table) |
| `eval-defect-bench:q27-d43-consensus-caveat` | Local-consensus result row gains a detail line: one of the three models answered NO on all 60 items (Fleiss' kappa -0.128 across the three raters), and the methodology notes call this recall not comparable to the frontier judge's because it reflects a majority vote dominated by two high-false-alarm raters, not genuine discrimination. The table proposed naming qwen2.5:7b as the always-NO model; the source says only "one of the three models" and never names it, so the model name was left out | eval-defect-bench `METHODOLOGY.md:72-73` (one model answered NO on all 60 items), `:72-79` (kappa -0.128; two correlated high-false-alarm raters), `:248-250` (recall not comparable to the frontier judge's) @ `663de18e3481ee63cf833f1588883d5757eae94b` (master); the 53.3% figure itself is unchanged (`eval-defect-bench:llm-consensus`); gg-portfolio `content/case-studies/eval-defect-bench.ts:45-48` @ `a9e8b3c`. Changed 2026-12-17 (Q27 D43, states-less). |
| `eval-defect-bench:frontier-judge` | Frontier single judge (blind, isolated function body): 13.3% recall, 6.7% adjudicated FPR, 53.3% balanced accuracy, d-prime 0.39; raw numbers (13.3%/10.0% raw FPR/51.7%/0.17) independently reproduced by transforming `frontier_judge_answers.jsonl` into `scripts/score.py`'s input format and re-running it | `README.md:27` (leaderboard), `README.md:85-107` ("Verification" section, reproduced output block) |
| `eval-defect-bench:taxonomy` | In-class coverage of the benchmark's own target class (silent verdict degradation): 15/30 (50%), across 3 primary shapes (silent accumulation loss n=6, value not consulted n=5, boundary strips attached data n=4), two of them (silent accumulation loss, value not consulted) cross-referenced against real external `google/adk-python` PRs/issues, the third has no external match (`README.md:128-130` @ `663de18`); separately, `keras#23420` (a `keras-team/keras` PR, one of the five external PRs behind the taxonomy's cross-references, not attached to any of the three shapes: `README.md:139-146` @ `663de18`), merged 2026-09-15 after a contested review resolved with a cross-backend regression test | `README.md:109-135` (defect taxonomy table), `README.md:145-157` (keras#23420 merge detail) |

**Categories:** `evals-research` (primary — the whole repo is a benchmark/methodology artifact),
`llm-agents` (the evaluated codebase is `google/adk-python`'s agent-evaluation module and two of the
three baselines are LLM-based detectors), `tooling` (ships a standalone, reusable `scripts/score.py`)
— the same three-tag pattern AgentGauge already uses for a comparable meta-evaluation/research repo.

**Not scored against the wave-13 four-axis depth rubric** (`reports/wave13-autonomy-density-2026-07-25.md`)
— appended at the end of `content/products.ts` rather than re-running that comparative exercise
against the other 14 products, which is out of scope for this addition; a future wave can place it
properly if the ordering should reflect it.

**Resume pool:** `content/resume-data.json` gained a `proj:eval-defect-bench` entry (not in the
current docx, same pattern as `shelfsense`/`reclaim`/`agentgauge`/`expense-tracker`/`adk-tracegauge`)
so `scripts/check-resume-project-coverage.mjs` stays green against the 15-product pool.

**`scripts/refresh-metrics.mjs`:** `eval-defect-bench` is no longer flagged as a new/untracked repo
now that `content/products.ts` references its `github.com` URL (the script's own
`referencedRepoSlugs` scan). Separately, `gaurav-gandhi-2411` (the GitHub profile README repo) was
added to `KNOWN_NON_PRODUCT_REPOS` — it was a real, public, non-product repo the inventory check
would otherwise have started flagging.

## Correction 2026-10-23 — TriageIQ classifier and CQR figures superseded at source

`triageiq:classifier-top3-k8s` / `-vscode` and `triageiq:cqr-coverage-k8s` / `-vscode` still
displayed the 2026-08-05 figures. Re-read from `triage-iq` HEAD `3bcd086` (`docs/EVALUATION.md`,
which carries the full table since triage-iq 91282bb, 2026-10-17):

- Top-3: k8s 87.1% → 85.99% [83.16, 88.41] (n=671), vscode 89.8% → 85.82% [82.17, 88.82] (n=423)
  (`docs/EVALUATION.md:9`, `:7`). Top-1: k8s 60.5% → 54.84%, vscode 76.5% → 69.98% (`:10`, `:8`).
  The k8s top-3 is now marginally above vscode's; the intervals overlap.
- Conformal (CQR v2) coverage: k8s 76.2% → 79.71% [77.94, 81.38], vscode 74.6% → 82.7% [78.5, 86.2]
  (`docs/EVALUATION.md:30`, `:35`). The old figures were measured on the pre-D7 served state.
- Retrieval Recall@5 values are unchanged (39.39% / 53.50%); only their line refs moved, to
  `README.md:40` / `README.md:41`.
- Inference stage latency label on the vscode classifier row: p50 4.9ms → 7.0ms
  (`docs/EVALUATION.md:16`, both repos, production n=5, 2026-10-11).

Not changed here: the resolution-time row (the served behaviour changed under ADR-0064 and needs
its own re-verification) and `content/resume-data.json` / `content/resume-metrics.json` /
`public/resume.pdf`, which remain on the old figures until the owner regenerates the résumé.

## Correction 2026-12-17 — Style Maitri catalogue figure superseded at source

`style-maitri:catalogue-size` displayed 52,494 items across 8 stores (a 2026-07-12 snapshot,
`reports/soldout_filter_fix_2026-07-12.txt:28` @ `db4a6ed`). Owner decision (GG, 2026-12-17): update it
to the current served-index figure, **88,947 items across 38 indexed stores**.

| Field | Old value | New value | Source |
|---|---|---|---|
| `style-maitri:catalogue-size` | 52,494 items / 8 stores | 88,947 items / 38 indexed stores | `agentic-shopping-assistant/README.md:46` @ `3052a8e` (master): `The live product searches 88,947 items from 38 indexed stores (89,407 indexed, 460 excluded as`. Primary measurement `agentic-shopping-assistant/reports/served_index_2026-12-05.md:8-9` @ `0941e6c` (#146 squash commit on master). |

- Source, committed on `master` of `gaurav-gandhi-2411/agentic-shopping-assistant`:
  `reports/served_index_2026-12-05.md:8` @ `0941e6ca401d943197eb607ca0afa0e4ea6651de` (squash commit
  of #146): "Indexed rows: 89,407 ... Excluded by the fashion allowlist at query time: 460 (0.51 %).
  Searchable (eligible): 89,407 - 460 = 88,947." `:9`: "Stores: 38 indexed stores ... The per-store
  eligible counts were NOT measured ... so '38 stores' means indexed stores". The cited line in
  `content/metrics.json` is `README.md:46` @ `3052a8ee51e975ef1018965709dce931e6da3c94`, the only
  single line carrying both numbers. `b9c3dc9` (the pre-squash branch commit of #146) is not an
  ancestor of master and is deliberately not cited.
- This does NOT reopen the 2026-08-05 revert. That revert rejected ~112,425 items / 42 stores because
  its source (`data/processed/unified/catalogue.parquet`, a local `model_eval` report) was gitignored
  and never committed. The 2026-12-05 source is a committed report with the Cloud Run log line it was
  read from quoted in it.
- Wording: "indexed stores", never "stores" alone, because the per-store eligible counts were not
  measured. The old eight-brand list (Snitch, Fashor, Virgio, Powerlook, Myntra, Flipkart,
  GlobalRepublic, Libas) is no longer asserted in the case-study problem paragraph: the source README
  lists only Snitch, Powerlook, Fashor and Virgio as live Shopify demo brands, and marks Myntra and
  Flipkart "local development only (not in the live product)". The card tagline now says "38 indexed
  store catalogues" (was "eight store catalogues").
- Not changed here: `content/resume-data.json`, `content/resume-metrics.json` and `public/resume.pdf`,
  which still say ~52K items / 8 stores until the owner regenerates the resume. The earlier rows above
  and the Wave 18/19/20 ledgers keep their historical values on purpose.

## Wave 15 pipeline proposals — 2026-12-21 (LLM-consensus, pending human review)

Each proposal below passed all three stages (curator score against `docs/content-pipeline-rubric.md`, framer draft, verifier cross-check from a different model family) but is **not yet reflected in any case study** — this is LLM-consensus judgment, not a human-reviewed claim. Fold into the relevant case study by hand if you agree; delete this section once actioned or rejected.

- **gaurav-gandhi-2411/triage-iq** (curator 4/5 — Demonstrates a verifiable 80.6% performance metric for the LLM judge, proving a skill, but lacks a recent timestamp.; verifier: The draft accurately reflects all numerical values (12.09/15, 80.6%, n=64, CI [11.64, 12.52]) and the methodological context (LLM synthesis, judge score) present in the source text without adding unsupported claims or altering the tone.)
  Source: `README.md:52`
  Draft: "Measured LLM synthesis quality with a judge score of 12.09 / 15 (80.6%) across 64 cases, 95% CI [11.64, 12.52]."
  Suggested provenance ID: `triage-iq-llm-synthesis`
- **gaurav-gandhi-2411/triage-iq** (curator 4/5 — Demonstrates a measurable LLM accuracy metric verifiable in the README, but lacks a date so its recency is unclear.; verifier: The draft accurately reflects the specific metrics (68.8%, 44/64, Wilson 95% CI [56.6, 78.8]) and context (LLM synthesis, component accuracy, exact string match) provided in the source text without adding unsupported claims or altering the tone.)
  Source: `README.md:53`
  Draft: "Measured component accuracy for LLM synthesis, achieving 68.8% (44/64) exact matches with a 95% Wilson confidence interval of 56.6%–78.8%."
  Suggested provenance ID: `triage-iq-llm-synthesis-accuracy`
- **gaurav-gandhi-2411/triage-iq** (curator 4/5 — The fact demonstrates a measurable evaluation skill and is directly supported in the README, though it lacks a clear recent timestamp, and it adds new detail not present in the current copy.; verifier: The draft accurately reflects the source text's specific metrics (2000 resamples, seed 42, 64-issue set, 44/64 exact matches) and correctly summarizes the CI behavior (cassette-based, no live calls) without introducing unsupported claims or tone drift.)
  Source: `README.md:61`
  Draft: "Measured each stage on held‑out data using Wilson or bootstrap confidence intervals (2,000 resamples, seed 42). Evaluated LLM quality with a local qwen3:8b judge on a 64‑issue gold set (44/64 exact matches) in CI, which runs entirely from a recorded cassette and makes no live LLM calls."
  Suggested provenance ID: `triage-iq:evaluation`
- **gaurav-gandhi-2411/triage-iq** (curator 3/5 — The fact shows a measurable ML performance gain and is directly quoted from the README, but lacks a date making its currency uncertain.; verifier: The draft accurately reflects the specific metric (+6.95pp), model (LightGBM), and context (k8s bucket vs majority) found in the source text without adding unsupported claims or tone drift.)
  Source: `README.md:91`
  Draft: "Improved LightGBM performance by 6.95 pp over the majority baseline in the k8s bucket."
  Suggested provenance ID: `triage-iq-readme-k8s-bucket`
- **gaurav-gandhi-2411/shelfsense-m5** (curator 4/5 — Demonstrates substantial modeling and production pipeline skills and is directly quoted from the README, but lacks a recent date and adds new detail not covered in the current copy.; verifier: All specific numbers (7 variants, 34 commits, 22 assets, 20 checks, 111 tests, 60% coverage) and technical claims are literally present in the source text, and the tone remains neutral and factual without introducing unsupported boastful language.)
  Source: `README.md:17`
  Draft: "Engineered a modeling pipeline that explored seven distinct LightGBM variants across classical baselines, per‑series vs cross‑series setups, and Tweedie vs RMSE loss, uncovering counter‑intuitive insights on ensemble diversity and evaluation design. Refactored the entire experiment history into a production‑grade `shelfsense` Python package in 34 commits, adding Dagster orchestration with 22 data assets and 20 asset checks, MLflow tracking, Hydra configs, DVC versioning, Pandera schema enforcement, Docker, and GitHub Actions CI with 111 unit tests enforcing a 60%+ coverage floor."
  Suggested provenance ID: `shelfsense-modelling-refactor`
- **gaurav-gandhi-2411/shelfsense-m5** (curator 4/5 — The fact demonstrates modeling skill and is directly quoted in the README, but lacks a recent timestamp, so it’s not current though not redundant with existing copy.; verifier: The draft accurately reflects the source text's claims regarding the loss function, features, hierarchy encodings, and specific statistical predictions (68% zero rate, 55% lumpy/erratic) without introducing unsupported numbers or tone drift.)
  Source: `README.md:43`
  Draft: "Diagnosed that a compound‑Poisson (Tweedie) loss is the appropriate objective, identified SNAP flags and 7‑, 14‑, and 28‑day lags as high‑value features, and required hierarchy encodings for store, category, and department. The analysis predicted a 68 % zero rate and 55 % lumpy/erratic series, indicating that per‑series classical methods would fail and that a cross‑series global model with the right loss would recover the signal."
  Suggested provenance ID: `readme-eda-implication`
- **gaurav-gandhi-2411/shelfsense-m5** (curator 4/5 — Shows concrete forecasting skill with a stratified sample and WRMSSE result, directly quoted in the README, but lacks a clear recent date, and adds new detail not in current copy.; verifier: All numerical values (1,000, 334, 333, 0.6541, 0.8377, 30,490) and specific claims (stratification breakdown, ETS performance, Kaggle score match) are literally present in and supported by the source text.)
  Source: `README.md:109`
  Draft: "Built a stratified sample of 1,000 series (334 FOODS‑top, 333 HOUSEHOLD‑mid, 333 HOBBIES‑low) to enable rapid model iteration, achieving ETS WRMSSE 0.6541 on the sample and matching the public Kaggle score of 0.8377 despite covering only a fraction of the 30,490‑series catalog."
  Suggested provenance ID: `readme-ets-sample`
- **gaurav-gandhi-2411/multimodal-fashion-recommender** (curator 4/5 — The fact demonstrates analytical skill with measurable scores and is directly quoted in the README, but lacks a recent timestamp, though it adds new detail not covered in existing copy.; verifier: The draft accurately reflects the specific metrics (0.33–0.38, 5/5) and conclusions from the source text without introducing unsupported claims or tone drift.)
  Source: `README.md:202`
  Draft: "Measured that users who browse a single colour across many product types produced the lowest fused similarity scores (0.33–0.38); the model still retrieved the correct colour (5/5 Black recommendations for a Black‑only buyer) but with weak confidence, suggesting a colour‑aware re‑ranking step would improve this archetype."
  Suggested provenance ID: `readme-202`
- **gaurav-gandhi-2411/AetherArt** (curator 4/5 — Demonstrates a concrete model‑training skill and is directly sourced, not duplicated in the case study, but lacks an explicit recent timestamp.; verifier: The draft accurately reflects the source's description of the visual selection process, specific parameters (500/1000/1500 steps, 4 prompts, seed 42), and the recording method (grid image) without introducing unsupported claims or tone drift.)
  Source: `README.md:59`
  Draft: "Selected the best model checkpoint by visually comparing sweeps at 500, 1000, and 1500 steps using four fixed prompts (seed 42), and recorded the winning checkpoint in a grid image."
  Suggested provenance ID: `checkpoint-selection-visual`
