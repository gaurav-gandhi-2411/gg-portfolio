// Pending-hold smoke test for scripts/refresh-metrics.mjs — run with
// `node scripts/refresh-metrics.pending-hold.smoketest.mjs`. No framework, same posture as
// scripts/refresh-metrics.forced-error.smoketest.mjs.
//
// G4 (owner rule): "a metrics value awaiting a decision must not fail the weekly build." When an
// upstream value changes a number the site's hand-written copy also states, refresh-metrics.mjs
// must HOLD that value (keep the old one, list it in the summary, ::warning::) instead of writing
// a store that makes scripts/check-card-consistency.mjs fail on the refresh PR. And it must fail
// closed: if the consistency evaluation itself cannot run, hold everything and exit non-zero.
//
// Hermetic by construction: every path (store, summary, new-repos, and the fixture "site" the
// consistency check reads via CONSISTENCY_ROOT) lives under one mkdtemp dir, and fetch is stubbed
// (upstream manifest served from memory; nothing touches the network or the real content/).
//
// Scenario (a): one metric's new value contradicts a fixture copy line, another drifts harmlessly.
// Scenario (b): same drift, but the fixture site is unparseable, so the consistency evaluator
//   genuinely throws (a real PARSE_ERROR, not a mocked one).

import assert from "node:assert";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const scratch = mkdtempSync(join(tmpdir(), "refresh-metrics-pending-hold-"));
const today = new Date().toISOString().slice(0, 10);

const OLD = {
  catalogue: "52,494 items across 8 stores",
  harmless: "5 widgets",
};
const NEW = {
  catalogue: "88,947 items across 38 stores",
  harmless: "6 widgets",
};

function entry(label, value) {
  return {
    label,
    value,
    repo: "octocat/fixture-repo",
    source_file: "README.md",
    source_line: 1,
    commit_sha: "abc123",
    measured_at: "2020-01-01",
  };
}

const storeJson =
  JSON.stringify(
    {
      version: 1,
      updated_at: "2020-01-01",
      metrics: {
        "fixture:catalogue": entry("Catalogue size", OLD.catalogue),
        "fixture:harmless": entry("Harmless counter", OLD.harmless),
      },
    },
    null,
    2
  ) + "\n";

// What the upstream repo's .portfolio/metrics.json now says: both values drifted, freshly measured.
const upstreamManifest = {
  metrics: [
    { ...entry("Catalogue size", NEW.catalogue), id: "fixture:catalogue", measured_at: today },
    { ...entry("Harmless counter", NEW.harmless), id: "fixture:harmless", measured_at: today },
  ],
};

// A tiny stand-in for the site: products.ts (card tagline) + one case study whose results row
// cites fixture:catalogue. Only the catalogue number appears in copy; fixture:harmless is cited
// nowhere, so changing it cannot contradict anything.
function plantSite(root, { parseable }) {
  mkdirSync(join(root, "content", "case-studies"), { recursive: true });
  writeFileSync(join(root, "package.json"), JSON.stringify({ type: "module" }));
  writeFileSync(
    join(root, "content", "products.ts"),
    parseable
      ? [
          "export const products = [",
          "  {",
          '    slug: "fixture",',
          `    tagline: "Searches ${OLD.catalogue}",`,
          '    metric: refreshableMetric("fixture:catalogue"),',
          "  },",
          "];",
          "",
        ].join("\n")
      : // Everything on one line: the block split finds no product while the flat slug scan finds
        // one, which evaluateConsistency() reports as a PARSE_ERROR (throws).
        'export const products = [{ slug: "fixture", tagline: "x" }];\n'
  );
  writeFileSync(
    join(root, "content", "case-studies", "index.ts"),
    'import { fixtureStudy } from "./fixture";\n'
  );
  writeFileSync(
    join(root, "content", "case-studies", "fixture.ts"),
    [
      "export const fixtureStudy = {",
      '  slug: "fixture",',
      '  dek: "Fixture case study",',
      "  problem: [], approach: [], closing: [], decisions: [],",
      "  results: [",
      `    { sourceRef: "fixture:catalogue", value: "${OLD.catalogue}", detail: "" },`,
      "  ],",
      "};",
      "",
    ].join("\n")
  );
}

const realFetch = globalThis.fetch;
const realLog = console.log;
const realError = console.error;
const realExitCode = process.exitCode;
let stdout = [];
let stderr = [];

globalThis.fetch = async (url) => {
  const u = String(url);
  if (u.includes("raw.githubusercontent.com/octocat/fixture-repo/")) {
    return { ok: true, status: 200, json: async () => upstreamManifest };
  }
  // Repo inventory: succeed with nothing new, so a clean run really does exit 0.
  if (u.includes("api.github.com")) return { ok: true, status: 200, json: async () => [] };
  // Hugging Face + the real products.ts live links: unreachable, harmlessly fail-soft.
  return { ok: false, status: 503, json: async () => ({}), text: async () => "" };
};

async function runRefresh(name, siteRoot) {
  const metricsPath = join(scratch, `${name}-metrics.json`);
  const summaryPath = join(scratch, `${name}-summary.md`);
  writeFileSync(metricsPath, storeJson);
  process.env.METRICS_PATH = metricsPath;
  process.env.SUMMARY_PATH = summaryPath;
  process.env.NEW_REPOS_PATH = join(scratch, `${name}-new-repos.json`);
  process.env.CONSISTENCY_ROOT = siteRoot;
  stdout = [];
  stderr = [];
  console.log = (...args) => stdout.push(args.join(" "));
  console.error = (...args) => stderr.push(args.join(" "));
  process.exitCode = 0;
  try {
    await import(`./refresh-metrics.mjs?scenario=${name}&t=${Date.now()}`);
  } finally {
    console.log = realLog;
    console.error = realError;
  }
  const exitCode = process.exitCode ?? 0;
  process.exitCode = 0;
  return {
    exitCode,
    store: JSON.parse(readFileSync(metricsPath, "utf8")),
    storeText: readFileSync(metricsPath, "utf8"),
    summary: readFileSync(summaryPath, "utf8"),
  };
}

try {
  // ── (a) contradiction held, harmless drift applied, job stays green ──────────────────────
  const siteA = join(scratch, "site-a");
  plantSite(siteA, { parseable: true });
  const a = await runRefresh("a", siteA);

  assert.strictEqual(a.exitCode, 0, "(a) a pending (held) value must NOT fail the job");
  assert.strictEqual(
    a.store.metrics["fixture:catalogue"].value,
    OLD.catalogue,
    "(a) the contradicting metric must keep its OLD value in the written store"
  );
  assert.strictEqual(
    a.store.metrics["fixture:catalogue"].measured_at,
    "2020-01-01",
    "(a) the held metric keeps its old measured_at too (no half-applied entry)"
  );
  assert.strictEqual(
    a.store.metrics["fixture:harmless"].value,
    NEW.harmless,
    "(a) a non-contradicting drift must still be applied"
  );
  assert.ok(
    a.summary.includes("Held, pending approval") &&
      a.summary.includes("fixture:catalogue") &&
      a.summary.includes(NEW.catalogue) &&
      a.summary.includes(OLD.catalogue),
    "(a) the summary must list the held metric with its old and new values"
  );
  assert.ok(
    /content\/case-studies\/fixture\.ts:\d+/.test(a.summary),
    "(a) the summary must name the contradicting copy as file:line"
  );
  assert.ok(
    !a.summary.split("### Held, pending approval")[1]?.includes("fixture:harmless"),
    "(a) the harmless metric must not be listed as held"
  );
  assert.ok(
    stdout.some((l) => l.startsWith("::warning::") && l.includes("fixture:catalogue")),
    "(a) stdout must carry a ::warning:: line for the held metric"
  );

  // ── (b) evaluator throws: fail closed — hold everything, warn, exit non-zero ─────────────
  const siteB = join(scratch, "site-b");
  plantSite(siteB, { parseable: false });
  const b = await runRefresh("b", siteB);

  assert.strictEqual(b.exitCode, 1, "(b) must exit non-zero when the consistency evaluation throws");
  assert.strictEqual(
    b.storeText,
    storeJson,
    "(b) nothing may be applied: the store must be byte-identical to the input (not even the harmless drift)"
  );
  assert.ok(
    stdout.some((l) => l.startsWith("::warning::") && l.includes("Consistency evaluation FAILED")),
    "(b) a ::warning:: must say the evaluation failed and everything was held"
  );
  assert.ok(
    stderr.some((l) => l.startsWith("::error::") && l.includes("fail-closed")),
    "(b) an ::error:: annotation must name the fail-closed exit"
  );
  assert.ok(
    b.summary.includes("fixture:catalogue") && b.summary.includes("fixture:harmless"),
    "(b) the summary must list every drifted value as held"
  );
} finally {
  console.log = realLog;
  console.error = realError;
  globalThis.fetch = realFetch;
  process.exitCode = realExitCode ?? 0;
  for (const k of ["METRICS_PATH", "SUMMARY_PATH", "NEW_REPOS_PATH", "CONSISTENCY_ROOT"]) {
    delete process.env[k];
  }
  rmSync(scratch, { recursive: true, force: true });
}

console.log("refresh-metrics.pending-hold.smoketest.mjs: all assertions passed");
