// Wave 13 — autonomous metric refresh (runs weekly via
// .github/workflows/metrics-refresh.yml, or locally: node scripts/refresh-metrics.mjs).
//
// Reads content/metrics.json (the site's machine-refreshable metric store),
// fetches each source repo's .portfolio/metrics.json from its default
// branch, and rewrites content/metrics.json with any drifted values. The
// workflow turns a non-empty diff into a PR — NEVER a direct commit — so a
// human reviews every number before it reaches the site (rule 65b's gate).
//
// Fail-soft by design: an unreachable repo or malformed manifest skips that
// project with a note; nothing is ever blanked. Metrics not re-measured in
// 90+ days are flagged in the summary rather than silently re-asserted.
//
// Zero dependencies; Node 20+ (global fetch).

import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { githubApiGet, formatApiErrorLines } from "./lib/github-api.mjs";
import { evaluateConsistency } from "./check-card-consistency.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
// Overridable (was hardcoded) so a forced-error test can point the read/write store at a scratch
// fixture — see refresh-metrics.forced-error.smoketest.mjs.
const METRICS_PATH = process.env.METRICS_PATH ?? join(ROOT, "content", "metrics.json");
const PRODUCTS_PATH = join(ROOT, "content", "products.ts");
const RESUME_MANIFEST_PATH = join(ROOT, "content", "resume-metrics.json");
const RESUME_PDF_PATH = join(ROOT, "public", "resume.pdf");
const SUMMARY_PATH = process.env.SUMMARY_PATH ?? join(ROOT, "metrics-refresh-summary.md");
const NEW_REPOS_PATH = process.env.NEW_REPOS_PATH ?? join(ROOT, "new-repos.json");
// Where the hold logic reads the site's copy (products.ts + case studies) from. Overridable so the
// pending-hold smoketest can plant a fixture tree (and a deliberately unparseable one) -- see
// refresh-metrics.pending-hold.smoketest.mjs.
const CONSISTENCY_ROOT = process.env.CONSISTENCY_ROOT ?? ROOT;

const STALE_DAYS = 90;
// Wave 19 (2026-08-05) — manifest-staleness fail-closed gate. A `.portfolio/
// metrics.json` manifest is a hand-maintained snapshot, not itself auto-
// generated from the repo's tests/reports, so it can go stale exactly like
// any other hand-maintained value. Incident: PR #44 (closed, not merged)
// proposed reverting 4 already-corrected metrics on gg-portfolio's main back
// to stale values, because the source repos' manifests were never updated
// after a same-day hand correction (PR #32) used fresher, directly-verified
// evidence the manifest didn't have. This script cannot see "the repo's
// newest eval artifact" directly (it only has read access to one file via
// raw.githubusercontent.com) — MANIFEST_STALE_DAYS is a proxy: a manifest
// whose own freshest `measured_at` is older than this is presumed stale and
// its changes are held rather than propagated. Not a substitute for a real
// per-repo freshness signal, but strictly better than trusting an
// arbitrarily old manifest forever.
const MANIFEST_STALE_DAYS = 21;
const FETCH_TIMEOUT_MS = 20_000;
// Default HEAD = each repo's default branch. Overridable for testing the
// pipeline against not-yet-merged manifest branches
// (METRICS_REF=refs/heads/chore/portfolio-metrics node scripts/refresh-metrics.mjs).
const METRICS_REF = process.env.METRICS_REF ?? "HEAD";
const HF_AUTHOR = "gauravgandhi2411";
// The agreed bar (wave 13) below which the HF download count is tracked
// but not shown on the site; crossing it is worth a PR on its own.
const HF_DISPLAY_BAR = 1000;
const GITHUB_AUTHOR = "gaurav-gandhi-2411";
// Wave 14: repos that are real, public, and deliberately NOT their own
// product card — supporting/companion repos for a project already listed,
// or this site's own repo. New public repos not in this list and not
// already linked from a product get flagged, not silently skipped — this
// is what makes GG's "reclaim" wave-14 catch (published, un-told) a one-
// time fix instead of a recurring one.
const KNOWN_NON_PRODUCT_REPOS = new Set([
  "gg-portfolio", // this site
  "mindmeld-payloads", // Warmer's public data mirror; mindmeld itself is private
  "triage-iq-ui", // triage-iq's frontend companion, same product/live URL
  // adk-tracegauge's companion correctness suite (GG decision B, 2026-12-18): shown as two
  // scorecard rows + a link on adk-tracegauge's case study, not as its own card.
  "adk-cost-correctness",
  "gaurav-gandhi-2411", // GitHub profile README repo: support repo, not a product (issue #122)
]);

// Owner decision D3: some real repos are deliberately not named on any
// public surface of this repo. Unlike KNOWN_NON_PRODUCT_REPOS above (a
// committed allowlist — fine for non-sensitive support repos), these names
// must never land in a public commit OR a public log, so they're read at
// runtime from a GitHub Actions REPOSITORY SECRET (not a repo variable —
// GitHub Actions auto-masks `secrets.*` in every log, including the
// workflow step's own auto-echoed `env:` block; a repo variable does NOT
// get that masking and leaked both names in plaintext into this exact
// workflow's public Actions log on first attempt) rather than from source.
// Set via `gh secret set PORTFOLIO_EXCLUDED_REPOS --body "name1,name2"`;
// missing or empty is a valid, silent-safe state (no exclusions) — but
// "silent" here only means "no names printed," not "unlogged": see the
// count-only log line right after this Set is built, so an empty/
// misconfigured secret is still visible in the job log.
const EXCLUDED_REPOS = new Set(
  (process.env.PORTFOLIO_EXCLUDED_REPOS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
);
console.log(
  EXCLUDED_REPOS.size > 0
    ? `PORTFOLIO_EXCLUDED_REPOS: ${EXCLUDED_REPOS.size} repo(s) excluded from new-repo discovery this run (names withheld from logs by design).`
    : "PORTFOLIO_EXCLUDED_REPOS: not set (or empty) — 0 exclusions active this run."
);

const changes = []; // { id, field, old, new, source }
const notes = []; // free-form markdown bullets
const staleFlags = []; // { id, measured_at }
const staleManifests = []; // { repo, ids, freshestMeasuredAt, ageDays } — wave 19, item 9
const heldMetrics = new Map(); // id -> { id, oldValue, oldMeasuredAt, newValue, source, contradictions: [] } — G4
const rejectedRegressions = []; // { id, repo, currentValue, currentMeasuredAt, incomingValue, incomingMeasuredAt } — wave 19, item 10
// GitHub REST API (api.github.com) failures only — R3. `.portfolio/metrics.json` manifest
// fetches above are raw.githubusercontent.com (not the REST API) and stay note-only, as-is.
const apiErrors = []; // { context, message }

async function fetchWithTimeout(url, init = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    return await fetch(url, { ...init, signal: controller.signal, redirect: "follow" });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchJson(url) {
  const res = await fetchWithTimeout(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// Wave 21 fix (issue #122) — api.github.com is rate-limited to 60 req/hr
// unauthenticated, shared across every concurrent job in this same
// workflow run (this script's repo-inventory call below, plus
// check-metric-freshness.mjs's SHA-reachability and cited-line checks, plus
// identity-drift.mjs's repo-metadata fetches, all in the same scheduled
// run). An authenticated call raises the ceiling to 5,000 req/hr.
// GITHUB_TOKEN is always present in Actions (the default token, no extra
// secret needed); a local run without one just falls back to the same
// unauthenticated limit as before. Auth + the fetch itself now live in
// scripts/lib/github-api.mjs's githubApiGet, shared with identity-drift.mjs
// and content-pipeline/extractor.mjs.

function daysSince(iso) {
  return Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
}

// ── 1. Refresh repo-sourced metrics ─────────────────────────────────────

const store = JSON.parse(readFileSync(METRICS_PATH, "utf8"));
// Pristine copy for the G4 hold step below: a held metric is restored from this, field for field.
const originalMetrics = structuredClone(store.metrics);

const repos = [...new Set(Object.values(store.metrics).map((m) => m.repo))];
for (const repo of repos) {
  const ids = Object.entries(store.metrics)
    .filter(([, m]) => m.repo === repo)
    .map(([id]) => id);

  let manifest;
  try {
    manifest = await fetchJson(
      `https://raw.githubusercontent.com/${repo}/${METRICS_REF}/.portfolio/metrics.json`
    );
  } catch (err) {
    notes.push(
      `**Skipped \`${repo}\`** (${ids.join(", ")}): could not fetch \`.portfolio/metrics.json\` — ${err.message}. Site keeps its current values.`
    );
    continue;
  }
  if (!Array.isArray(manifest?.metrics)) {
    notes.push(
      `**Skipped \`${repo}\`**: manifest malformed (no \`metrics\` array). Site keeps its current values.`
    );
    continue;
  }

  // Fail-closed gate (wave 19, item 9): a manifest is only as trustworthy as
  // its own freshest entry. If every metric in it was last measured more
  // than MANIFEST_STALE_DAYS ago, hold ALL of this repo's changes rather
  // than propagate a snapshot that's plausibly out of date — report it for
  // a human to regenerate, don't silently open a PR off it.
  const manifestDates = manifest.metrics.map((m) => m.measured_at).filter(Boolean);
  const manifestAgeDays = manifestDates.length > 0 ? Math.min(...manifestDates.map(daysSince)) : Infinity;
  if (manifestAgeDays > MANIFEST_STALE_DAYS) {
    staleManifests.push({ repo, ids, freshestMeasuredAt: manifestDates.sort().at(-1) ?? null, ageDays: manifestAgeDays });
    notes.push(
      `**Held \`${repo}\`** (${ids.join(", ")}): manifest's freshest entry is ${manifestAgeDays}d old (> ${MANIFEST_STALE_DAYS}d gate) — presumed stale, not propagated. Regenerate \`.portfolio/metrics.json\` in that repo, then re-run.`
    );
    continue;
  }

  const byId = new Map(manifest.metrics.map((m) => [m.id, m]));
  for (const id of ids) {
    const incoming = byId.get(id);
    const current = store.metrics[id];
    if (!incoming) {
      notes.push(
        `**\`${id}\`**: no longer present in \`${repo}\`'s manifest — the claim may be retired upstream. Kept current value; needs a human look.`
      );
      continue;
    }

    // Regression guard (wave 19, item 10): a manifest is only allowed to
    // move a metric FORWARD in time. An incoming measured_at older than (or
    // equal to) what's already recorded is rejected outright, not merged
    // field-by-field — this is exactly the shape of PR #44's attempted
    // revert (a stale manifest proposing an older, already-superseded
    // value). Equal dates are also rejected: same measured_at with a
    // different value is a same-day conflict, not a legitimate refresh, and
    // needs a human, not an autonomous overwrite either way.
    const currentMeasuredAt = current.measured_at ?? null;
    const incomingMeasuredAt = incoming.measured_at ?? null;
    if (currentMeasuredAt && incomingMeasuredAt && incomingMeasuredAt <= currentMeasuredAt) {
      const wouldChange = ["value", "label", "source_file", "source_line", "commit_sha"].some(
        (f) => (current[f] ?? null) !== (incoming[f] ?? null)
      );
      if (wouldChange) {
        rejectedRegressions.push({
          id,
          repo,
          currentValue: current.value,
          currentMeasuredAt,
          incomingValue: incoming.value,
          incomingMeasuredAt,
        });
        notes.push(
          `**Rejected \`${id}\`**: \`${repo}\`'s manifest proposes "${incoming.value}" (measured_at ${incomingMeasuredAt}), but the site already has "${current.value}" (measured_at ${currentMeasuredAt}) — incoming is not newer. Not applied.`
        );
      }
      continue;
    }

    for (const field of ["value", "label", "source_file", "source_line", "commit_sha", "measured_at"]) {
      const oldVal = current[field] ?? null;
      const newVal = incoming[field] ?? null;
      if (oldVal !== newVal) {
        changes.push({
          id,
          field,
          old: oldVal,
          new: newVal,
          source: `${repo}/${incoming.source_file ?? "?"}`,
        });
        current[field] = newVal;
      }
    }
  }
}

// ── 1b. Hold values that would contradict the site's own copy (G4) ──────
//
// A drifted value that the hand-written copy ALSO states (a card tagline, a case-study results
// row or prose) makes scripts/check-card-consistency.mjs fail on the refresh PR, which used to
// fail the whole weekly job. Updating the copy needs GG's decision, so until then the value is
// HELD: the old value stays in the store, the summary lists it with the contradicting file:line,
// and a ::warning:: is printed. Non-contradicting drifts still apply. The check itself is NOT
// weakened -- this runs the very same evaluateConsistency() against the CANDIDATE store, and the
// real check still runs on the PR.
//
// Fail closed: if the evaluation throws (unparseable products.ts, case-study barrel out of sync),
// ALL drifted values are held and the job exits non-zero. It never applies on "could not verify".
const METRIC_FIELDS = ["value", "label", "source_file", "source_line", "commit_sha", "measured_at"];

function holdMetric(id, contradiction) {
  let held = heldMetrics.get(id);
  if (!held) {
    const original = originalMetrics[id];
    held = {
      id,
      oldValue: original.value,
      oldMeasuredAt: original.measured_at ?? null,
      newValue: store.metrics[id].value,
      source: changes.find((c) => c.id === id)?.source ?? "?",
      contradictions: [],
    };
    heldMetrics.set(id, held);
    for (const f of METRIC_FIELDS) {
      if (f in original) store.metrics[id][f] = original[f];
      else delete store.metrics[id][f];
    }
  }
  held.contradictions.push(contradiction);
}

// Only a changed `value` can create a contradiction (the checks compare values), so a drift in
// label/sha/measured_at alone is never held.
const valueDriftIds = new Set(changes.filter((c) => c.field === "value").map((c) => c.id));
if (valueDriftIds.size > 0) {
  try {
    let settled = false;
    // Holding one metric can matter to another (a figure's metric and its baseline_ref), so
    // re-evaluate until a pass finds nothing; each pass holds at least one more id, so
    // valueDriftIds.size + 1 passes always suffices.
    for (let pass = 0; pass <= valueDriftIds.size && !settled; pass++) {
      const { findings } = await evaluateConsistency({ metrics: store.metrics, root: CONSISTENCY_ROOT });
      const hits = findings.filter(
        (f) =>
          f.status === "DRIFT" &&
          f.metricIds.some((id) => valueDriftIds.has(id) && !heldMetrics.has(id))
      );
      if (hits.length === 0) {
        settled = true;
        break;
      }
      for (const f of hits) {
        for (const id of f.metricIds) {
          if (valueDriftIds.has(id) && !heldMetrics.has(id)) holdMetric(id, `${f.where} — ${f.detail}`);
        }
      }
    }
    if (!settled) throw new Error("hold loop did not converge");
  } catch (err) {
    // Could not verify => apply nothing. Restore every drifted metric, not just value drifts.
    for (const id of new Set(changes.map((c) => c.id))) {
      holdMetric(id, `consistency evaluation failed, so this value was not applied: ${err.message.split("\n")[0]}`);
    }
    console.log(
      `::warning::Consistency evaluation FAILED (${err.message.split("\n")[0]}) — holding ALL ${heldMetrics.size} drifted metric value(s); nothing applied.`
    );
    console.error(
      "::error::scripts/refresh-metrics.mjs could not evaluate card consistency; fail-closed (G4): every drifted value held, exiting non-zero."
    );
    process.exitCode = 1;
  }
  for (let i = changes.length - 1; i >= 0; i--) {
    if (heldMetrics.has(changes[i].id)) changes.splice(i, 1);
  }
  for (const h of heldMetrics.values()) {
    console.log(
      `::warning::Held ${h.id}: new value "${h.newValue}" (from ${h.source}) not applied, site keeps "${h.oldValue}" — pending approval; contradicts ${h.contradictions.map((c) => c.split(" — ")[0]).join(", ")}`
    );
  }
}

// Stale-data guard — flag, never silently re-assert.
for (const [id, m] of Object.entries(store.metrics)) {
  if (!m.measured_at || daysSince(m.measured_at) > STALE_DAYS) {
    staleFlags.push({ id, measured_at: m.measured_at ?? "unknown" });
  }
}

// ── 2. Hugging Face cumulative downloads (informational) ────────────────

try {
  const models = await fetchJson(
    `https://huggingface.co/api/models?author=${HF_AUTHOR}&expand[]=downloadsAllTime`
  );
  const total = models.reduce((sum, m) => sum + (m.downloadsAllTime ?? 0), 0);
  const entry = store.informational?.["hf:downloads-alltime"];
  if (entry && total !== entry.value) {
    const crossedBar = entry.value < HF_DISPLAY_BAR && total >= HF_DISPLAY_BAR;
    changes.push({
      id: "hf:downloads-alltime",
      field: "value",
      old: entry.value,
      new: total,
      source: "huggingface.co API",
    });
    entry.value = total;
    entry.measured_at = new Date().toISOString().slice(0, 10);
    if (crossedBar) {
      notes.push(
        `**Hugging Face downloads crossed ${HF_DISPLAY_BAR.toLocaleString()}** (now ${total.toLocaleString()}) — the agreed bar for considering a visible site stat. Worth a decision this review.`
      );
    }
  }
} catch (err) {
  notes.push(`Hugging Face download count unavailable this run (${err.message}).`);
}

// ── 3. Live-link health (report-only — a downed demo is a human call) ───

const productsSrc = readFileSync(PRODUCTS_PATH, "utf8");
const liveUrls = [...productsSrc.matchAll(/liveUrl:\s*"([^"]+)"/g)].map((m) => m[1]);
const linkResults = [];
for (const url of liveUrls) {
  // Two attempts: serverless demos (Cloud Run) cold-start past the first
  // timeout and answer the retry — a known false-positive class since the
  // wave-2 link audit. Only a double failure is reported.
  let result = null;
  for (let attempt = 0; attempt < 2 && !result?.ok; attempt++) {
    try {
      const res = await fetchWithTimeout(url, { method: "GET" });
      result = { url, ok: res.ok, status: res.status };
    } catch (err) {
      result = { url, ok: false, status: err.name === "AbortError" ? "timeout" : err.message };
    }
  }
  linkResults.push(result);
}
const brokenLinks = linkResults.filter((r) => !r.ok);

// ── 4. Repo inventory (wave 14: GG published "reclaim" and the site found
//       out from him, not from us — the exact gap this closes). Enumerates
//       every public repo under the author, diffs against repoUrl/liveUrl
//       hosts already referenced in products.ts plus the known-supporting
//       list above, and flags anything new. Report-only: adding a project
//       to the site is a content/case-study decision, not something this
//       script should attempt on its own. ─────────────────────────────────

const referencedRepoSlugs = new Set(
  [...productsSrc.matchAll(/github\.com\/[^/"]+\/([^/"]+)/g)].map((m) => m[1])
);
const newRepos = [];
// Wave 21 fix (issue #122, rule 98a shape): this used to fetch
// unauthenticated and, on a 403 (rate limit), fall into the catch below
// while `newRepos` stayed at its initial `[]` — indistinguishable
// downstream from "checked, found nothing new." That's exactly what
// happened: a rate-limited run silently produced a clean-looking empty
// result, the "new repos" issue step took `[]` at face value, and
// two unlisted repos (owner decision D3, both real, both
// already existing) went unreported for weeks. `newRepoCheckFailed` makes
// that failure loud: NEW_REPOS_PATH is written as JSON `null` (never `[]`)
// on failure, and the workflow step that reads it treats `null` as "could
// not verify," never as "empty" — see that step's own comment.
let newRepoCheckFailed = false;
try {
  const repos = await githubApiGet(`/users/${GITHUB_AUTHOR}/repos?per_page=100&type=public`);
  if (!Array.isArray(repos)) {
    throw new Error("GitHub API did not return an array of repos (malformed or error response)");
  }
  for (const repo of repos) {
    if (repo.fork || repo.archived) continue;
    if (KNOWN_NON_PRODUCT_REPOS.has(repo.name)) continue;
    if (EXCLUDED_REPOS.has(repo.name)) continue;
    if (referencedRepoSlugs.has(repo.name)) continue;
    newRepos.push({ name: repo.name, url: repo.html_url, description: repo.description ?? "" });
  }
} catch (err) {
  newRepoCheckFailed = true;
  apiErrors.push({ context: "repo inventory (GET /users/.../repos)", message: err.message });
  notes.push(
    `**Repo inventory check COULD NOT VERIFY this run** (${err.message}) — this is NOT the same as "no new repos found"; a repo published since the last successful run may be silently missing from this report. See issue #122's resolution for the incident this guards against.`
  );
}

// ── 5. Resume drift (wave-13 follow-up: the resume shouldn't silently rot
//       while the site self-heals). content/resume-metrics.json records,
//       per resume claim, the STORE value at the last resume sync — so
//       drift detection is an exact string compare against site truth, no
//       PDF parsing. The recorded PDF hash catches the inverse failure: a
//       resume swap that skipped the manifest. Both are report-only; fixing
//       the resume is a human job (it's a designed document). ─────────────

const resumeDrift = []; // { id, resume_says, at_sync, now }
let resumeHashNote = null;
try {
  const manifest = JSON.parse(readFileSync(RESUME_MANIFEST_PATH, "utf8"));
  const pdfHash = createHash("sha256").update(readFileSync(RESUME_PDF_PATH)).digest("hex");
  if (pdfHash !== manifest.resume_pdf_sha256) {
    resumeHashNote = `public/resume.pdf changed (sha256 ${pdfHash.slice(0, 12)}…) without a content/resume-metrics.json re-sync (manifest expects ${String(manifest.resume_pdf_sha256).slice(0, 12)}…, synced ${manifest.synced_at}). Re-run the resume sync so drift tracking stays truthful.`;
  }
  for (const [id, claim] of Object.entries(manifest.claims ?? {})) {
    const current = store.metrics[id]?.value ?? null;
    if (current === null) {
      resumeDrift.push({ id, resume_says: claim.resume_says, at_sync: claim.store_value_at_sync, now: "(id no longer in metrics.json)" });
    } else if (current !== claim.store_value_at_sync) {
      resumeDrift.push({ id, resume_says: claim.resume_says, at_sync: claim.store_value_at_sync, now: current });
    }
  }
} catch (err) {
  notes.push(`Resume drift check unavailable this run (${err.message}).`);
}

// ── 6. Write store + summary ─────────────────────────────────────────────

const metricChanges = changes.filter((c) => c.id !== "hf:downloads-alltime");
const hfOnlyChange = changes.length > 0 && metricChanges.length === 0;
const hfCrossedBar = notes.some((n) => n.includes("crossed"));

// An HF-count tick alone isn't worth a weekly PR — it changes every week
// by design. It rides along with real changes, or triggers on bar-cross.
const shouldWrite = metricChanges.length > 0 || (hfOnlyChange && hfCrossedBar);

if (shouldWrite) {
  store.updated_at = new Date().toISOString().slice(0, 10);
  writeFileSync(METRICS_PATH, JSON.stringify(store, null, 2) + "\n");
}

const lines = [];
lines.push(`## Weekly metric refresh — ${new Date().toISOString().slice(0, 10)}`);
lines.push("");
if (metricChanges.length > 0) {
  lines.push("### Changed metrics (old → new)");
  lines.push("");
  lines.push("| Metric | Field | Old | New | Source |");
  lines.push("|---|---|---|---|---|");
  for (const c of changes) {
    lines.push(`| \`${c.id}\` | ${c.field} | ${c.old ?? "—"} | ${c.new ?? "—"} | ${c.source} |`);
  }
  lines.push("");
  lines.push(
    "> Review each value against its source artifact before merging — this PR is the human gate. If a changed metric has a drawn figure on the site (`figure:` in content/products.ts), update the figure's numbers in this PR too; they mirror the metric by rule."
  );
} else {
  lines.push("No repo-sourced metric changes this week.");
}
if (heldMetrics.size > 0) {
  lines.push("");
  lines.push("### Held, pending approval (NOT applied)");
  lines.push("");
  lines.push("| Metric | Old (kept on site) | New (held) | Source | Why held |");
  lines.push("|---|---|---|---|---|");
  const cell = (v) => String(v ?? "—").replace(/\|/g, "\\|").replace(/\n/g, " ");
  for (const h of heldMetrics.values()) {
    lines.push(
      `| \`${h.id}\` | ${cell(h.oldValue)} | ${cell(h.newValue)} | ${cell(h.source)} | ${cell(h.contradictions.join("; "))} |`
    );
  }
  lines.push("");
  lines.push(
    "> Applying these would make the site's own copy contradict the metric (scripts/check-card-consistency.mjs). Decide, update the listed copy and the value together in a follow-up PR, or leave the old value. The weekly job stays green meanwhile; the same drift is re-proposed (and re-held) each run until resolved."
  );
}
if (staleFlags.length > 0) {
  lines.push("");
  lines.push(`### Stale metrics (not re-measured in ${STALE_DAYS}+ days)`);
  lines.push("");
  for (const s of staleFlags) {
    lines.push(`- \`${s.id}\` — last measured ${s.measured_at}. Re-run its eval or consciously re-affirm it.`);
  }
}
if (staleManifests.length > 0) {
  lines.push("");
  lines.push(`### Stale manifests, held (not propagated) — freshest entry older than ${MANIFEST_STALE_DAYS}d`);
  lines.push("");
  for (const s of staleManifests) {
    lines.push(
      `- \`${s.repo}\` (${s.ids.join(", ")}) — freshest manifest entry ${s.freshestMeasuredAt ?? "unknown"} (${s.ageDays}d old). Regenerate \`.portfolio/metrics.json\` in that repo, then re-run this workflow.`
    );
  }
  lines.push("");
  lines.push("> Fail-closed by design (wave 19): this workflow no longer opens a PR off a manifest this old.");
}
if (rejectedRegressions.length > 0) {
  lines.push("");
  lines.push("### Regressions rejected (incoming value not newer than what's live)");
  lines.push("");
  for (const r of rejectedRegressions) {
    lines.push(
      `- \`${r.id}\` (\`${r.repo}\`): manifest proposed **"${r.incomingValue}"** (measured_at ${r.incomingMeasuredAt}) vs. the site's current **"${r.currentValue}"** (measured_at ${r.currentMeasuredAt}). Not applied — a manifest may only move a metric forward in time.`
    );
  }
  lines.push("");
  lines.push(
    "> If the incoming value is actually correct and the site's current value is wrong, that's a human call — fix `content/metrics.json` by hand (rule 65b) rather than backdating the manifest to force it through."
  );
}
if (brokenLinks.length > 0) {
  lines.push("");
  lines.push("### Live links failing right now");
  lines.push("");
  for (const b of brokenLinks) {
    lines.push(`- ${b.url} → ${b.status}`);
  }
  lines.push("");
  lines.push("> Report-only: taking a live link off the site is a human decision (see wave 12's expense-tracker precedent).");
}
if (resumeDrift.length > 0 || resumeHashNote) {
  lines.push("");
  lines.push("### Resume drift (public/resume.pdf vs site metrics)");
  lines.push("");
  if (resumeHashNote) lines.push(`- ⚠ ${resumeHashNote}`);
  for (const d of resumeDrift) {
    lines.push(
      `- \`${d.id}\`: the site now says **${d.now}**, but the resume was synced when it said "${d.at_sync}" (resume claims: "${d.resume_says}"). Regenerate the resume or consciously accept the gap.`
    );
  }
  lines.push("");
  lines.push(
    "> Report-only: the resume is a designed 2-page document — a human regenerates it (see .assets/resume-sources/ + content/resume-metrics.json's _readme)."
  );
}
if (newRepos.length > 0) {
  lines.push("");
  lines.push("### New public repos not yet on the site");
  lines.push("");
  for (const r of newRepos) {
    lines.push(`- [\`${r.name}\`](${r.url})${r.description ? ` — ${r.description}` : ""}`);
  }
  lines.push("");
  lines.push(
    "> Report-only: adding a project is a content/case-study decision (depth, categories, honest metrics), not something this script does automatically. If this is a real product, it needs a case study at the same depth as the other 12 (see reports/wave14-verification-audit-2026-07-26.md's reclaim addition for the process). If it's a support repo or not ready to show, add its name to KNOWN_NON_PRODUCT_REPOS in scripts/refresh-metrics.mjs so it stops appearing here."
  );
}
if (notes.length > 0) {
  lines.push("");
  lines.push("### Notes");
  lines.push("");
  for (const n of notes) lines.push(`- ${n}`);
}
lines.push("");
lines.push(
  "_Generated by scripts/refresh-metrics.mjs. Sources: each repo's `.portfolio/metrics.json` (see the portfolio README's “Autonomous metric refresh” section)._"
);

writeFileSync(SUMMARY_PATH, lines.join("\n") + "\n");
// `null` (not `[]`) when the check itself failed — see newRepoCheckFailed's
// definition above for why that distinction matters (issue #122).
writeFileSync(
  NEW_REPOS_PATH,
  (newRepoCheckFailed ? "null" : JSON.stringify(newRepos, null, 2)) + "\n"
);
console.log(lines.join("\n"));
console.log(
  `\n--> ${shouldWrite ? "content/metrics.json updated" : "no store change"}; ${metricChanges.length} metric change(s), ${staleFlags.length} stale flag(s), ${staleManifests.length} manifest(s) held, ${heldMetrics.size} value(s) held pending approval, ${rejectedRegressions.length} regression(s) rejected, ${brokenLinks.length} broken link(s), ${resumeDrift.length} resume drift(s)${resumeHashNote ? " + resume-hash mismatch" : ""}.`
);

// R3: the run above always finishes and writes its summary/store (a transient failure must not
// blank the report) — but a GitHub API failure must never be silent. Exit non-zero and name every
// failed call, after everything else is already written.
if (apiErrors.length > 0) {
  for (const line of formatApiErrorLines(apiErrors)) console.error(line);
  process.exitCode = 1;
}
