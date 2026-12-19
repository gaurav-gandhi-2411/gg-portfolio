// Preview lookup + live /api/chat probe for the /ask live-preview guard (ask-live-guard.yml).
// Pure decision functions are exported for ask-guard.smoketest.mjs; the CLI does the I/O:
//
//   GITHUB_TOKEN=.. REPO=owner/name SHA=.. node scripts/ask-guard/preview.mjs wait-preview
//   node scripts/ask-guard/preview.mjs probe <preview-origin>
//
// Everything here FAILS CLOSED (rule 98a): a timeout, an ambiguous deployment, a non-https/non-
// vercel.app URL, a non-200, a non-JSON body, a refusal, an empty answer or zero citations all
// exit non-zero. "Could not verify" is never a pass.

import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { computeVerdict } from "../chatbot/canary-verdict.mjs";

// Same question as chat-canary.yml: genuinely answerable, so a refusal is a real failure.
export const PROBE_QUESTION = "What is Gaurav's current role and background?";

/**
 * Pick the preview deployment to probe from the GitHub Deployments API for one SHA.
 * @param {Array<{id:number,environment:string,created_at:string}>} deployments
 * @param {Record<string, Array<{state:string,environment_url?:string,target_url?:string}>>} statusesById
 *   statuses per deployment id, newest first (the API's order)
 * @returns {{kind:"success",url:string}|{kind:"pending",detail:string}|{kind:"failed",detail:string}}
 */
export function pickPreviewDeployment(deployments, statusesById) {
  const previews = deployments
    .filter((d) => /^preview/i.test(d.environment ?? ""))
    .sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  if (previews.length === 0) return { kind: "pending", detail: "no Preview deployment exists for this SHA yet" };
  // Newest deployment wins even if an older one for the same SHA succeeded: ambiguity must not
  // resolve to the more favourable record.
  const newest = previews[0];
  const latest = (statusesById[newest.id] ?? [])[0];
  if (!latest) return { kind: "pending", detail: `deployment ${newest.id} has no status yet` };
  if (latest.state === "success") {
    const url = latest.environment_url || latest.target_url;
    return url ? { kind: "success", url } : { kind: "failed", detail: `deployment ${newest.id} succeeded but has no URL` };
  }
  if (latest.state === "failure" || latest.state === "error") {
    return { kind: "failed", detail: `deployment ${newest.id} state=${latest.state}` };
  }
  return { kind: "pending", detail: `deployment ${newest.id} state=${latest.state}` };
}

/**
 * The build-relevant pathspecs, read from scripts/vercel-ignore.sh's WATCHED line so the guard
 * and the ignore step can never disagree about which files can change the built site.
 * Throws unless there is exactly one non-empty WATCHED="..." assignment (rule 98a).
 * @param {string} shText
 * @returns {string[]}
 */
export function parseWatchedPathspecs(shText) {
  const matches = [...shText.matchAll(/^WATCHED="([^"]*)"\s*$/gm)];
  if (matches.length !== 1) throw new Error(`expected one WATCHED= line in vercel-ignore.sh, found ${matches.length}`);
  const specs = matches[0][1].split(/\s+/).filter(Boolean);
  if (specs.length === 0) throw new Error("WATCHED in vercel-ignore.sh is empty");
  return specs;
}

/**
 * True when the newest "Vercel" commit status says the build was skipped by the Ignored Build
 * Step (vercel-ignore.sh exited 0). Statuses are newest first, as the API returns them.
 * @param {Array<{context?:string,state?:string,description?:string}>} statuses
 */
export function isIgnoredBuildSkip(statuses) {
  const newest = statuses.find((s) => s.context === "Vercel");
  return Boolean(newest && newest.state === "success" && /Ignored Build Step/i.test(newest.description ?? ""));
}

/**
 * Whether every WATCHED file is identical between two commits (`git diff --quiet` exit 0).
 * Exit 1 = they differ; any other outcome (unknown commit, git failure) throws: never "identical".
 */
export function watchedTreeIdentical(cwd, a, b, pathspecs) {
  try {
    execFileSync("git", ["-C", cwd, "diff", "--quiet", a, b, "--", ...pathspecs], { stdio: "pipe" });
    return true;
  } catch (err) {
    if (err.status === 1) return false;
    throw new Error(`git diff ${a} ${b} failed (exit ${err.status}): ${String(err.stderr ?? "").trim()}`);
  }
}

/**
 * Candidates newest first: {sha, identical, pick}. The first one whose WATCHED tree is identical
 * to the head AND whose own preview succeeded wins; a non-identical commit is never reused.
 * @returns {{kind:"success",url:string,sha:string}|{kind:"failed",detail:string}}
 */
export function chooseReusablePreview(candidates) {
  for (const c of candidates) {
    if (c.identical && c.pick?.kind === "success") return { kind: "success", url: c.pick.url, sha: c.sha };
  }
  return {
    kind: "failed",
    detail: `no earlier commit in this PR has both an identical build-relevant tree and a successful preview (${candidates.length} checked)`,
  };
}

/** Accept only an https *.vercel.app origin; returns the origin or throws. */
export function validatePreviewUrl(raw) {
  let u;
  try {
    u = new URL(raw);
  } catch {
    throw new Error(`preview URL is not a URL: ${raw}`);
  }
  if (u.protocol !== "https:" || !u.hostname.endsWith(".vercel.app")) {
    throw new Error(`refusing to probe non-https / non-vercel.app URL: ${raw}`);
  }
  return u.origin;
}

/**
 * @param {number} status HTTP status (0 for network failure/timeout)
 * @param {string} body raw response body
 * @returns {{ok:boolean, lines:string[]}}
 */
export function evaluateProbe(status, body) {
  const v = computeVerdict(body);
  if (status !== 200) return { ok: false, lines: [`non-200 status: ${status}`, ...v.stderr] };
  if (!v.ok) return { ok: false, lines: v.stderr };
  const parsed = JSON.parse(body);
  if (typeof parsed.answer !== "string" || parsed.answer.trim() === "") {
    return { ok: false, lines: ["200 but `answer` is empty or not a string"] };
  }
  return { ok: true, lines: v.stdout };
}

async function waitForPreview() {
  const { GITHUB_TOKEN, REPO, SHA } = process.env;
  if (!GITHUB_TOKEN || !REPO || !SHA) throw new Error("GITHUB_TOKEN, REPO and SHA are required");
  const timeoutMs = Number(process.env.WAIT_TIMEOUT_MS ?? 15 * 60 * 1000);
  const intervalMs = Number(process.env.WAIT_INTERVAL_MS ?? 20 * 1000);
  const api = async (path) => {
    const res = await fetch(`https://api.github.com/repos/${REPO}/${path}`, {
      headers: { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: "application/vnd.github+json" },
    });
    if (!res.ok) throw new Error(`GitHub API ${path} -> HTTP ${res.status}`);
    return res.json();
  };
  const deadline = Date.now() + timeoutMs;
  const previewFor = async (sha) => {
    const deployments = await api(`deployments?sha=${sha}&per_page=100`);
    const statusesById = {};
    for (const d of deployments) {
      if (/^preview/i.test(d.environment ?? "")) {
        statusesById[d.id] = await api(`deployments/${d.id}/statuses?per_page=10`);
      }
    }
    return { deployments, pick: pickPreviewDeployment(deployments, statusesById) };
  };
  const emit = (origin) => {
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `preview_url=${origin}\n`);
  };
  let last = "";
  for (;;) {
    const { deployments, pick } = await previewFor(SHA);
    if (pick.kind === "success") {
      const origin = validatePreviewUrl(pick.url);
      console.log(`preview ready: ${origin}`);
      emit(origin);
      return;
    }
    if (pick.kind === "failed") throw new Error(`PREVIEW_FAILED: ${pick.detail}`);
    // Vercel will never build this head: vercel-ignore.sh skipped it because no build-relevant
    // file changed since the branch's previous deployment. Reuse an earlier preview of this PR
    // only if its build-relevant tree is identical to the head's; the live probe still runs.
    if (deployments.length === 0 && isIgnoredBuildSkip(await api(`commits/${SHA}/statuses?per_page=100`))) {
      const reused = await reuseIdenticalPreview(SHA, previewFor);
      if (reused.kind !== "success") throw new Error(`PREVIEW_REUSE_FAILED: head skipped by Ignored Build Step; ${reused.detail}`);
      const origin = validatePreviewUrl(reused.url);
      console.log(`head ${SHA} skipped by Ignored Build Step; REUSING preview of ${reused.sha} (build-relevant tree identical to head): ${origin}`);
      emit(origin);
      return;
    }
    if (pick.detail !== last) console.log(`waiting: ${pick.detail}`);
    last = pick.detail;
    if (Date.now() + intervalMs > deadline) {
      throw new Error(
        `PREVIEW_TIMEOUT: no successful Preview deployment for ${SHA} within ${timeoutMs / 1000}s (${last}); failing closed`
      );
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
}

/**
 * Candidates are this PR's own commits (first-parent, merge-base..head, newest first, at most
 * 30), compared against the head with vercel-ignore.sh's WATCHED pathspecs. Needs BASE_SHA and a
 * full-history checkout (the workflow uses fetch-depth: 0).
 */
async function reuseIdenticalPreview(headSha, previewFor) {
  const { BASE_SHA } = process.env;
  if (!BASE_SHA) return { kind: "failed", detail: "BASE_SHA is not set, so the PR's commits cannot be bounded" };
  const root = fileURLToPath(new URL("../..", import.meta.url));
  const watched = parseWatchedPathspecs(readFileSync(new URL("../vercel-ignore.sh", import.meta.url), "utf8"));
  const git = (...a) => execFileSync("git", ["-C", root, ...a], { encoding: "utf8" }).trim();
  const mb = git("merge-base", BASE_SHA, headSha);
  const shas = git("rev-list", "--first-parent", "--max-count=31", `${mb}..${headSha}`)
    .split("\n")
    .filter((s) => s && s !== headSha);
  const candidates = [];
  for (const sha of shas) {
    const identical = watchedTreeIdentical(root, sha, headSha, watched);
    candidates.push({ sha, identical, pick: identical ? (await previewFor(sha)).pick : { kind: "pending", detail: "not identical" } });
    console.log(`candidate ${sha}: build-relevant tree ${identical ? "IDENTICAL" : "differs"}${identical ? `, preview ${candidates.at(-1).pick.kind}` : ""}`);
  }
  return chooseReusablePreview(candidates);
}

async function probe(origin) {
  const url = `${validatePreviewUrl(origin)}/api/chat`;
  const attempts = 2; // a cold function may time out once; a real break fails both
  for (let i = 1; i <= attempts; i++) {
    let status = 0;
    let body = "";
    let headers = [];
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: PROBE_QUESTION }),
        signal: AbortSignal.timeout(60_000),
      });
      status = res.status;
      body = await res.text();
      headers = ["x-vercel-id", "x-vercel-mitigated", "server", "content-type"]
        .map((h) => [h, res.headers.get(h)])
        .filter(([, v]) => v)
        .map(([h, v]) => `${h}: ${v}`);
    } catch (err) {
      body = `fetch failed: ${err.message}`;
    }
    console.log(`attempt ${i}/${attempts}: POST ${url} -> ${status}`);
    // Body dump bounded to 2 KB, like chat-canary.yml, so a failure is diagnosable from the log.
    if (headers.length) console.log(`response headers (selected):\n${headers.join("\n")}`);
    console.log(`response body (first 2 KB):\n${body.slice(0, 2048)}`);
    const result = evaluateProbe(status, body);
    for (const l of result.lines) console.log(result.ok ? l : `::error::${l}`);
    if (result.ok) return;
  }
  throw new Error("LIVE_ASK_FAILED: /api/chat on the PR preview did not return a well-formed answer");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const [cmd, arg] = process.argv.slice(2);
  const run =
    cmd === "wait-preview"
      ? waitForPreview()
      : cmd === "probe"
        ? probe(arg)
        : Promise.reject(new Error(`unknown command: ${cmd}`));
  run.catch((err) => {
    console.error(`::error::${err.message}`);
    process.exit(1);
  });
}
