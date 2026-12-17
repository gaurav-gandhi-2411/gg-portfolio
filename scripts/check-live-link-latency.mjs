#!/usr/bin/env node
// Live-link latency gate — checks time-to-first-byte, not just status code.
//
// WHY THIS EXISTS: .lychee.toml's own comment says it best — "Cloud Run demos
// (e.g. AetherArt) cold-start after idle... generous timeout/retries above
// absorb that instead of flagging it as broken every run." That's exactly
// the gap: a link check that retries past a cold start treats a 20-90s stall
// as a pass, because it only ever asks "did it eventually return 200" — the
// thing a real visitor feels (how long they stared at a spinner) was never
// measured. Found 2026-08-11 auditing Style Maitri's backend (asa-stylist-api),
// whose cold start turned out to be 60s+ — undetected by link-check.yml for
// as long as the card had a raw Cloud Run/Vercel-frontend link, because it
// only ever checked the status code.
//
// This script measures wall-clock time to first byte for every liveUrl in
// content/products.ts, PLUS every link annotation actually embedded in the
// deployed public/resume.pdf, and fails if any exceeds its budget. The fix
// for a genuinely slow backend is content/warmup.ts's bridge page (a static
// page that always responds fast, and explicitly asks the visitor to wait
// rather than silently stalling) — so this gate gets to use ONE tight
// budget for every link instead of a patchwork of per-service exceptions.
//
// 2026-08-11 addendum: public/resume.pdf's links went stale TWICE with no
// gate ever catching it (once for a pre-ADR-0036 TriageIQ metric — see
// check-resume-pdf-consistency.mjs's own header — and again when three
// Live links kept pointing at raw Cloud Run/Vercel-frontend URLs after
// products.ts had already moved to the /warmup/* bridge). Both scripts
// existed by then; neither one read the PDF's actual link ANNOTATIONS
// (the clickable /URI targets embedded in its link objects) — only its
// text. A number can match resume-data.json while a link still points at
// last month's URL, because the two are stored completely separately
// inside the PDF's object graph. This is a distinct, narrower surface than
// check-resume-pdf-consistency.mjs's number check, so it's checked here
// alongside every other live link's latency, not folded into that script.
//
// Run: node scripts/check-live-link-latency.mjs

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// The LIVE_LINK_* env vars are test seams for check-live-link-latency.backend-probe.smoketest.mjs
// (fixtures + 127.0.0.1 servers). Unset, every default below is the production value.
const PRODUCTS_PATH = process.env.LIVE_LINK_PRODUCTS_PATH ?? path.join(ROOT, "content", "products.ts");
const WARMUP_PATH = process.env.LIVE_LINK_WARMUP_PATH ?? path.join(ROOT, "content", "warmup.ts");
const RESUME_PDF_PATH = process.env.LIVE_LINK_RESUME_PDF_PATH ?? path.join(ROOT, "public", "resume.pdf");

// Origins whose /warmup/<slug> path is a bridge page (the site's own deployment).
const BRIDGE_ORIGINS = [
  "https://gaurav-gandhi.vercel.app",
  ...(process.env.LIVE_LINK_BRIDGE_ORIGINS ? process.env.LIVE_LINK_BRIDGE_ORIGINS.split(",") : []),
];

// Generous enough that normal network jitter never flags a false positive,
// tight enough that a silent multi-second stall (the actual failure class
// this exists to catch) still fails loudly. /warmup/* pages and every
// remaining direct liveUrl (Vercel frontends already kept warm, HF Spaces,
// GitHub Pages, PyPI) all comfortably clear this in normal operation.
const BUDGET_MS = 5000;
const FETCH_TIMEOUT_MS = 15000;

// Mirrors .lychee.toml's `accept` list: LinkedIn returns 999 to any
// non-browser client as its standard anti-scraping response, not a real
// break — treated as ok here for the same reason link-check.yml does.
const ACCEPTED_STATUSES = new Set([200, 201, 202, 203, 204, 206, 301, 302, 303, 307, 308, 999]);

async function measure(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  const start = performance.now();
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      // Cache-busting: a CDN-cached fast response would hide a slow origin,
      // which is exactly the case (a cold backend) this gate exists to catch.
      headers: { "Cache-Control": "no-cache" },
    });
    const ttfbMs = performance.now() - start;
    return { url, ok: ACCEPTED_STATUSES.has(res.status), status: res.status, ttfbMs };
  } catch (err) {
    const ttfbMs = performance.now() - start;
    return {
      url,
      ok: false,
      status: err.name === "AbortError" ? "timeout" : err.message,
      ttfbMs,
    };
  } finally {
    clearTimeout(timer);
  }
}

// Extracts every clickable link TARGET from a PDF's link annotations — the
// actual /URI values a click resolves to, not the page's visible text. A
// naive text scrape would miss exactly the failure mode this exists to
// catch (a visible label that's fine while its href silently rotted).
function extractPdfLinkUrls(pdfPath) {
  const bytes = readFileSync(pdfPath);
  const matches = [...bytes.toString("latin1").matchAll(/\/URI\s*\(([^)]*)\)/g)];
  const urls = matches.map((m) => m[1]);
  return [...new Set(urls)];
}

// ------------------------------------------------------------ bridge backends
//
// WHY: a /warmup/<slug> bridge is a static page that returns 200 whether or not the backend
// behind it is alive (AetherArt's public demo was down for an unknown time while the site said
// "Live", 2026-12-17: this check covered the bridge, not the product). So for every bridge link
// we also probe the warmup config's healthUrl.
//
// "Alive" here means a final status below 400 (2xx/3xx, after redirects). DNS failure, connection
// error, timeout, 4xx and 5xx are dead. This is STRICTER than components/warmup-client.tsx's probe():
// the bridge polls healthUrl with mode "no-cors", cannot see status codes, and so counts any
// completed round trip as up. The monitor can see them and must: a deleted or migrated Cloud Run
// service answers 404 at the Google Front End (content/warmup.ts documents that exact failure for
// the old style-maitri and dealhunter URLs), and a broken one answers 5xx. healthUrl must therefore
// be an endpoint that returns 2xx when the service is healthy (see style-maitri's /readyz).
//
// Timeout = the bridge's own give-up window: failAfterMs = expectedWakeSeconds * 2 * 1000
// (warmup-client.tsx line "failAfterMs"; WarmupConfig has no failAfterSeconds field). Cold starts
// are real (min-instances=0), so this is NOT BUDGET_MS.
function parseWarmupConfigs(src) {
  const configs = new Map();
  // Split on each entry's `slug: "..."` line; the block runs to the next one.
  const parts = src.split(/^\s*slug:\s*"/m).slice(1);
  for (const part of parts) {
    const slug = part.match(/^([\w-]+)"/)?.[1];
    const healthUrl = part.match(/healthUrl:\s*"([^"]+)"/)?.[1];
    const wake = Number(part.match(/expectedWakeSeconds:\s*(\d+(?:\.\d+)?)/)?.[1]);
    if (slug) configs.set(slug, { healthUrl, expectedWakeSeconds: wake });
  }
  return configs;
}

function bridgeSlug(url) {
  for (const origin of BRIDGE_ORIGINS) {
    const prefix = `${origin}/warmup/`;
    if (url.startsWith(prefix)) return url.slice(prefix.length).replace(/\/$/, "").split(/[?#]/)[0];
  }
  return null;
}

async function probeBackend(healthUrl, timeoutMs) {
  const start = performance.now();
  try {
    const res = await fetch(healthUrl, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(timeoutMs),
      headers: { "Cache-Control": "no-cache" },
    });
    const ms = Math.round(performance.now() - start);
    return { ok: res.status < 400, status: res.status, ms };
  } catch (err) {
    const ms = Math.round(performance.now() - start);
    return { ok: false, status: err.name === "TimeoutError" || err.name === "AbortError" ? "timeout" : err.cause?.code ?? err.message, ms };
  }
}

function sourceLabel(sources) {
  return sources.map((s) => `[${s}]`).join("");
}

const productsSrc = readFileSync(PRODUCTS_PATH, "utf8");
const productsUrls = [...productsSrc.matchAll(/liveUrl:\s*"([^"]+)"/g)].map((m) => m[1]);
const pdfUrls = extractPdfLinkUrls(RESUME_PDF_PATH).filter((u) => !u.startsWith("mailto:"));

if (productsUrls.length === 0) {
  console.error("check-live-link-latency: no liveUrl entries found in content/products.ts — parser broken?");
  process.exit(1);
}
if (pdfUrls.length === 0) {
  console.error("check-live-link-latency: no link annotations found in public/resume.pdf — parser broken?");
  process.exit(1);
}

// One check per unique URL, tagged with every surface that references it —
// a URL both products.ts and the PDF link to is checked once, not twice.
const bySource = new Map();
for (const u of productsUrls) bySource.set(u, [...(bySource.get(u) ?? []), "products.ts"]);
for (const u of pdfUrls) bySource.set(u, [...(bySource.get(u) ?? []), "resume.pdf"]);
const entries = [...bySource.entries()].map(([url, sources]) => ({ url, sources }));

console.log(
  `check-live-link-latency: checking ${entries.length} unique link(s) ` +
    `(${productsUrls.length} from products.ts, ${pdfUrls.length} from resume.pdf), budget ${BUDGET_MS}ms\n`
);

const results = await Promise.all(entries.map(async (e) => ({ ...(await measure(e.url)), sources: e.sources })));

const overBudget = [];
for (const r of results) {
  const ms = Math.round(r.ttfbMs);
  const verdict = !r.ok ? "FAIL (status)" : ms > BUDGET_MS ? "FAIL (slow)" : "ok";
  console.log(
    `  [${verdict.padEnd(13)}] ${ms.toString().padStart(6)}ms  status=${r.status}  ${sourceLabel(r.sources)}  ${r.url}`
  );
  if (!r.ok || ms > BUDGET_MS) overBudget.push({ ...r, ms });
}

// ------------------------------------------------------------ backend probes
// Fail closed: an unparseable warmup.ts, or a bridge slug with no usable config, is a failure.
// Product slug owning a liveUrl, for the failure message only.
function productSlugForUrl(url) {
  const block = productsSrc.split(/\r?\n {2}\{\r?\n/).slice(1).find((b) => b.includes(`liveUrl: "${url}"`));
  return block?.match(/slug:\s*"([\w-]+)"/)?.[1];
}
const warmupConfigs = parseWarmupConfigs(readFileSync(WARMUP_PATH, "utf8"));
const bridgeEntries = entries.map((e) => ({ ...e, slug: bridgeSlug(e.url) })).filter((e) => e.slug);
// A /warmup/ path on an origin we do not recognise would otherwise go silently unprobed.
const isWarmupPath = (u) => { try { return new URL(u).pathname.startsWith("/warmup/"); } catch { return false; } };
const unrecognisedBridges = entries.filter((e) => isWarmupPath(e.url) && !bridgeSlug(e.url));
const backendProblems = []; // { bridgeUrl, slug, reason, healthUrl? }
const deadBridgeUrls = new Set();
if (bridgeEntries.length > 0 && warmupConfigs.size === 0) {
  console.error("check-live-link-latency: parsed 0 configs from content/warmup.ts — parser broken?");
  process.exit(1);
}
for (const e of unrecognisedBridges) {
  backendProblems.push({ bridgeUrl: e.url, slug: new URL(e.url).pathname, reason: "unrecognised bridge origin (not in BRIDGE_ORIGINS), backend not probed" });
  deadBridgeUrls.add(e.url);
}
const backendResults = new Map(); // healthUrl -> probe result, so a shared backend is hit once
for (const b of bridgeEntries) {
  const cfg = warmupConfigs.get(b.slug);
  if (!cfg || !cfg.healthUrl || !(cfg.expectedWakeSeconds > 0)) {
    backendProblems.push({ bridgeUrl: b.url, slug: b.slug, reason: "no usable warmup config (healthUrl/expectedWakeSeconds) for this slug" });
    deadBridgeUrls.add(b.url);
    continue;
  }
  const timeoutMs = cfg.expectedWakeSeconds * 2 * 1000;
  if (!backendResults.has(cfg.healthUrl)) {
    backendResults.set(cfg.healthUrl, await probeBackend(cfg.healthUrl, timeoutMs));
  }
  const r = backendResults.get(cfg.healthUrl);
  console.log(
    `  [${(r.ok ? "ok" : "FAIL (backend)").padEnd(13)}] ${String(r.ms).padStart(6)}ms  status=${r.status}  backend of ${b.url}  ${cfg.healthUrl}  (window ${timeoutMs / 1000}s)`
  );
  if (!r.ok) {
    backendProblems.push({ bridgeUrl: b.url, slug: b.slug, healthUrl: cfg.healthUrl, status: r.status, reason: `backend dead (status=${r.status})` });
    deadBridgeUrls.add(b.url);
  }
}

// Collected rather than exited on, so the live-count reconciliation below
// still runs and still reports. The first cut exited here, which meant the
// count check could only ever run on a build where every link already passed,
// so the one thing it exists to notice was unreachable in exactly the
// situation that produces it. Both sections report; the exit code at the end
// reflects either failing.
let failed = false;

if (backendProblems.length > 0) {
  failed = true;
  console.error(`\nFAIL: ${backendProblems.length} /warmup bridge(s) respond but the backend behind them is not alive:\n`);
  for (const p of backendProblems) {
    const prod = productSlugForUrl(p.bridgeUrl);
    console.error(
      `  - product=${prod ?? p.slug} bridge=${p.bridgeUrl} backend=${p.healthUrl ?? "(none)"} ${p.reason}`
    );
  }
  console.error(
    "\nThe bridge page returns 200 whether or not its backend is up, so a 200 there proves nothing. " +
      "Fix the backend (or drop the liveUrl) — do not point the link at a bridge to hide a dead service."
  );
}

if (overBudget.length > 0) {
  failed = true;
  console.error(
    `\nFAIL: ${overBudget.length} link(s) failed on status or exceeded the ${BUDGET_MS}ms budget:\n`
  );
  for (const r of overBudget) {
    console.error(`  - ${r.url} (${r.ms}ms, status=${r.status}) ${sourceLabel(r.sources)}`);
  }
  console.error(
    "\nIf this is a genuinely slow backend (a Cloud Run service that scales to zero), " +
      "point the link at a /warmup/<service> bridge page instead of the raw URL — " +
      "see content/warmup.ts. Don't raise BUDGET_MS to make a slow link pass.\n" +
      "If a [resume.pdf] link is stale, that's a source-file problem, not a code one — " +
      "public/resume.pdf is a hand-built export from a private, gitignored .docx master " +
      "(see check-resume-pdf-consistency.mjs's header); it needs a manual re-export."
  );
} else {
  console.log(`\nOK: all ${entries.length} unique link(s) responded within ${BUDGET_MS}ms.`);
}

// ---------------------------------------------------------------- live count
//
// The homepage renders "N projects · M live" straight from
// liveProductCount(), which returns `liveUrl || pypi` — a count of what the
// content file DECLARES, never of what is actually up. Nothing re-derived it,
// so the number could only ever have been wrong in the direction that
// flatters: a dead demo keeps its liveUrl and keeps being counted, and the
// site goes on claiming it.
//
// This script already pays the cost of reaching every one of those URLs, so
// it is the one place that can answer the question from evidence. It now
// recomputes the same count from the responses it just measured, plus a
// resolve check per PyPI package, and fails when the two disagree.
//
// It compares against the rule liveProductCount() implements rather than
// against a hardcoded number, so adding a product cannot silently drift the
// two apart. A divergence means one of two things and the message says both:
// either a link died, or the declaration is wrong.
// \r?\n, not \n: content/products.ts is CRLF on this machine, and a splitter
// that assumes LF returns one giant block and then zero parsed products. It
// failed closed the first time it ran, which is the only reason this is a
// footnote rather than a silent "0 live" that would have looked like a real
// finding.
const productBlocks = productsSrc.split(/\r?\n {2}\{\r?\n/).slice(1);
const declared = productBlocks
  .map((b) => ({
    slug: b.match(/slug:\s*"([\w-]+)"/)?.[1],
    liveUrl: b.match(/liveUrl:\s*"([^"]+)"/)?.[1],
    pypiPackage: b.match(/packageName:\s*"([^"]+)"/)?.[1],
  }))
  .filter((p) => p.slug);

if (declared.length === 0) {
  console.error("check-live-link-latency: parsed 0 product blocks — the block splitter is broken.");
  process.exit(1);
}

const declaredLive = declared.filter((p) => p.liveUrl || p.pypiPackage);
const byUrl = new Map(results.map((r) => [r.url, r]));

// A package is live if PyPI serves its JSON metadata. 404 means it was never
// published or was removed, which is exactly the case a declaration cannot
// notice on its own.
const pypiChecks = await Promise.all(
  declaredLive
    .filter((p) => p.pypiPackage)
    .map(async (p) => {
      try {
        const res = await fetch(`https://pypi.org/pypi/${p.pypiPackage}/json`, {
          signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
        });
        return { slug: p.slug, package: p.pypiPackage, ok: res.ok, status: res.status };
      } catch (err) {
        return { slug: p.slug, package: p.pypiPackage, ok: false, status: String(err?.name ?? err) };
      }
    })
);
const pypiOk = new Map(pypiChecks.map((c) => [c.slug, c]));

const observed = declaredLive.filter((p) => {
  if (p.liveUrl) {
    const r = byUrl.get(p.liveUrl);
    return Boolean(r?.ok) && Math.round(r.ttfbMs) <= BUDGET_MS && !deadBridgeUrls.has(p.liveUrl);
  }
  return Boolean(pypiOk.get(p.slug)?.ok);
});

console.log(
  `\ncheck-live-link-latency: live count — ${declared.length} products, ` +
    `${declaredLive.length} declared live, ${observed.length} confirmed live by this run` +
    (pypiChecks.length > 0
      ? ` (${pypiChecks.map((c) => `${c.package}=${c.ok ? "ok" : c.status}`).join(", ")})`
      : "")
);

if (observed.length !== declaredLive.length) {
  failed = true;
  const missing = declaredLive.filter((p) => !observed.includes(p));
  console.error(
    `\nFAIL: the homepage renders "${declared.length} projects · ${declaredLive.length} live", ` +
      `but only ${observed.length} of those are actually reachable right now.\n`
  );
  for (const p of missing) {
    const r = p.liveUrl ? byUrl.get(p.liveUrl) : null;
    console.error(
      `  - ${p.slug}: ${p.liveUrl ?? `pypi:${p.pypiPackage}`} ` +
        (r ? `status=${r.status} ttfb=${Math.round(r.ttfbMs)}ms` : `pypi status=${pypiOk.get(p.slug)?.status}`)
    );
  }
  console.error(
    "\nEither the service is down, or it is gone and content/products.ts still declares it. " +
      "Fix the service or drop the declaration. Do not leave the site counting it."
  );
} else {
  console.log(
    `OK: the rendered live count (${declaredLive.length}) matches what responded (${observed.length}).`
  );
}

// exitCode, not process.exit(): on Windows a hard exit while undici sockets are still closing
// aborts with a libuv assertion (status 3221226505) instead of the intended 0/1.
process.exitCode = failed ? 1 : 0;
