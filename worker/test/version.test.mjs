// node --test test/version.test.mjs: the Worker's realm-sigil /api/version (CHECK sigil-coverage).
import { test } from "node:test";
import assert from "node:assert/strict";
import { build } from "esbuild";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = mkdtempSync(path.join(tmpdir(), "summon-sigil-"));
const out = path.join(dir, "index.mjs");
await build({ entryPoints: [path.join(here, "..", "src", "index.ts")], bundle: true, format: "esm", platform: "neutral",
  mainFields: ["module", "main"], outfile: out, logLevel: "silent", external: ["cloudflare:*", "node:*"] });
const { handleVersion } = await import(out);
rmSync(dir, { recursive: true, force: true });

const stamped = { GIT_HASH: "4ce2afc", GIT_BRANCH: "main", GIT_DIRTY: "false", BUILT: "2026-12-05T00:09:13Z" };

test("a stamped deploy serves '<Name> · <hash>' for that commit, public and uncached", async () => {
  const r = handleVersion(stamped);
  const v = await r.json();
  assert.equal(r.status, 200);
  assert.equal(r.headers.get("cache-control"), "no-store");
  assert.match(v.version, /^.+ · 4ce2afc$/);
  assert.equal(v.hash, "4ce2afc");
  assert.equal(v.branch, "main");
  assert.equal(v.built, "2026-12-05T00:09:13Z");
  assert.equal(v.dirty, false);
  assert.equal(v.realm, "stellar");
  assert.equal(v.commit_url, "https://github.com/jphein/starcharts/commit/4ce2afc");
});

test("no stamp, or junk, says dev (and dirty) instead of inventing a hash", async () => {
  for (const env of [{}, { GIT_HASH: "$(rm -rf)" }, { GIT_HASH: "ABCDEF1" }, { GIT_HASH: "abc" }]) {
    const v = await handleVersion(env).json();
    assert.equal(v.hash, "dev", JSON.stringify(env));
    assert.equal(v.dirty, true, JSON.stringify(env));
    assert.equal(v.built, "", "an unstamped build time is empty, never invented");
  }
});

test("a deploy from a dirty tree is reported dirty; only the exact string 'true' counts", async () => {
  assert.equal((await handleVersion({ ...stamped, GIT_DIRTY: "true" }).json()).dirty, true);
  for (const d of ["false", "", "1", "TRUE", undefined]) {
    assert.equal((await handleVersion({ ...stamped, GIT_DIRTY: d }).json()).dirty, false, String(d));
  }
});

test("a malformed build stamp or an over-long branch falls back instead of passing through", async () => {
  const v = await handleVersion({ ...stamped, BUILT: "yesterday", GIT_BRANCH: "x".repeat(101) }).json();
  assert.equal(v.built, "");
  assert.equal(v.branch, "unknown");
});
