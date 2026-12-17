// Forced-error smoketest for scripts/check-live-link-latency.mjs's backend probe.
//
// ASSERTION (written before reading the checker's internals): when a declared-live /warmup/<slug>
// bridge returns 200 but the healthUrl backend behind it is dead (closed port, or 503), the
// checker exits 1 and its output names the product, the bridge URL and the backend URL; when
// bridge and backend both return 200 it exits 0. Without the backend probe the planted cases
// would exit 0 (the bridge is a static 200), which is the AetherArt incident of 2026-12-17.
//
// Drives the real checker against fixtures and 127.0.0.1 servers only (no external network),
// through its LIVE_LINK_* env seams. Run: node scripts/check-live-link-latency.backend-probe.smoketest.mjs

import assert from "node:assert";
import { spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CHECKER = join(dirname(fileURLToPath(import.meta.url)), "check-live-link-latency.mjs");

function listen(status) {
  return new Promise((resolve) => {
    const server = createServer((_req, res) => {
      res.statusCode = status;
      res.end("x");
    });
    server.listen(0, "127.0.0.1", () => resolve(server));
  });
}

async function closedPort() {
  const s = await listen(200);
  const { port } = s.address();
  await new Promise((r) => s.close(r));
  return port;
}

/** Runs the real checker against a bridge on `site` whose backend is `healthUrl`. */
async function runChecker(dir, site, healthUrl, opts = {}) {
  const products = join(dir, "products.ts");
  const warmup = join(dir, "warmup.ts");
  const pdf = join(dir, "resume.pdf");
  writeFileSync(
    products,
    `export const products = [\n  {\n    slug: "demo-product",\n    liveUrl: "${site}/warmup/demo",\n  },\n];\n`
  );
  writeFileSync(
    warmup,
    opts.warmupSrc ??
      `export const warmupConfigs = {\n  demo: {\n    slug: "demo",\n    healthUrl: "${healthUrl}",\n    expectedWakeSeconds: 2,\n  },\n};\n`
  );
  // Only a link to the always-200 local site, so the résumé check never leaves 127.0.0.1.
  writeFileSync(pdf, `%PDF-1.4\n/URI (${site}/)\n`, "latin1");
  // Async spawn, not spawnSync: the fixture servers live in THIS process, and a blocked event
  // loop would make every probe time out (the first cut did, and the clean case failed on it).
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [CHECKER], {
      timeout: 60000,
      env: {
        ...process.env,
        LIVE_LINK_PRODUCTS_PATH: products,
        LIVE_LINK_WARMUP_PATH: warmup,
        LIVE_LINK_RESUME_PDF_PATH: pdf,
        LIVE_LINK_BRIDGE_ORIGINS: opts.bridgeOrigins ?? site,
      },
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (d) => (stdout += d));
    child.stderr.on("data", (d) => (stderr += d));
    child.on("close", (status) => resolve({ status, stdout, stderr }));
  });
}

const dir = mkdtempSync(join(tmpdir(), "live-link-backend-probe-"));
const bridge = await listen(200); // the "bridge": static 200
const site = `http://127.0.0.1:${bridge.address().port}`;
const backendOk = await listen(200);
const backend503 = await listen(503);
const okUrl = `http://127.0.0.1:${backendOk.address().port}/health`;
const url503 = `http://127.0.0.1:${backend503.address().port}/health`;
const backend404 = await listen(404);
const url404 = `http://127.0.0.1:${backend404.address().port}/health`;
const deadUrl = `http://127.0.0.1:${await closedPort()}/health`;

try {
  for (const [label, healthUrl] of [["closed port", deadUrl], ["503", url503]]) {
    const r = await runChecker(dir, site, healthUrl);
    const out = `${r.stdout}\n${r.stderr}`;
    assert.strictEqual(r.status, 1, `planted (${label}): expected exit 1, got ${r.status}\n${out}`);
    assert.ok(out.includes("demo-product"), `planted (${label}): product not named\n${out}`);
    assert.ok(out.includes(`${site}/warmup/demo`), `planted (${label}): bridge URL not named\n${out}`);
    assert.ok(out.includes(healthUrl), `planted (${label}): backend URL not named\n${out}`);
    assert.ok(/0 confirmed live/.test(out), `planted (${label}): dead backend was counted as live\n${out}`);
    console.log(`ok: planted dead backend (${label}) -> exit 1, product/bridge/backend named, not counted live`);
  }
  // 4xx is dead: a deleted/migrated Cloud Run service 404s at the GFE (the monitor can see status
  // codes, unlike the bridge's no-cors poll).
  {
    const r = await runChecker(dir, site, url404);
    const out = `${r.stdout}\n${r.stderr}`;
    assert.strictEqual(r.status, 1, `planted (404): expected exit 1, got ${r.status}\n${out}`);
    assert.ok(out.includes(url404) && out.includes("demo-product"), `planted (404): not named\n${out}`);
    assert.ok(/0 confirmed live/.test(out), `planted (404): counted as live\n${out}`);
    console.log("ok: planted 404 backend -> exit 1, named, not counted live");
  }
  // Fail closed: unparseable warmup.ts, a bridge slug with no config, and an unrecognised origin.
  for (const [label, opts] of [
    ["unparseable warmup.ts", { warmupSrc: "this is not the warmup config\n" }],
    ["slug with no config", { warmupSrc: `export const c = {\n  other: {\n    slug: "other",\n    healthUrl: "${okUrl}",\n    expectedWakeSeconds: 2,\n  },\n};\n` }],
    ["unrecognised bridge origin", { bridgeOrigins: "http://bridge-origin-not-listed.invalid" }],
  ]) {
    const r = await runChecker(dir, site, okUrl, opts);
    const out = `${r.stdout}\n${r.stderr}`;
    assert.strictEqual(r.status, 1, `planted (${label}): expected exit 1, got ${r.status}\n${out}`);
    console.log(`ok: planted ${label} -> exit 1`);
  }
  const clean = await runChecker(dir, site, okUrl);
  assert.strictEqual(clean.status, 0, `clean: expected exit 0, got ${clean.status}\n${clean.stdout}\n${clean.stderr}`);
  assert.ok(/1 confirmed live/.test(clean.stdout), `clean: live count not 1\n${clean.stdout}`);
  console.log("ok: clean (bridge 200 + backend 200) -> exit 0");
} finally {
  for (const s of [bridge, backendOk, backend503, backend404]) s.close();
}
console.log("check-live-link-latency.backend-probe.smoketest: all assertions passed");
