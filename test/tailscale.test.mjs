import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { shQuote } from "../src/launchers.mjs";
import { runCommandAsync } from "../src/service.mjs";
import { addServe, tailnetStatus } from "../src/tailscale.mjs";
import { tempDir } from "./helpers.mjs";

const SUFFIX = "example.ts.net";
const SELF = `this.${SUFFIX}`;

function guiLikeTailscale() {
  const bin = tempDir("cache-notice-bin-");
  const calls = path.join(bin, "calls");
  const status = JSON.stringify({ BackendState: "Running", MagicDNSSuffix: SUFFIX, Self: { DNSName: `${SELF}.` }, Peer: {} });
  const script = `#!/bin/sh
printf '%s\\n' "$* TAILSCALE_BE_CLI=$TAILSCALE_BE_CLI MARK=$CACHE_NOTICE_TEST_MARK" >> ${shQuote(calls)}
if [ "$TAILSCALE_BE_CLI" != 1 ]; then echo "The Tailscale GUI failed to start: Cannot run Tailscale GUI. Another instance is already running." >&2; exit 1; fi
if [ "$*" = "status --json" ]; then printf '%s\\n' ${shQuote(status)}; fi
`;
  fs.writeFileSync(path.join(bin, "tailscale"), script, { mode: 0o755 });
  return { bin, calls: () => fs.readFileSync(calls, "utf8").trim().split("\n") };
}

test("every tailscale command from the server runs as the CLI and keeps the rest of the environment", async (t) => {
  const fake = guiLikeTailscale();
  const saved = { PATH: process.env.PATH, TAILSCALE_BE_CLI: process.env.TAILSCALE_BE_CLI, CACHE_NOTICE_TEST_MARK: process.env.CACHE_NOTICE_TEST_MARK };
  t.after(() => {
    for (const [name, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });
  process.env.PATH = `${fake.bin}:${saved.PATH}`;
  process.env.CACHE_NOTICE_TEST_MARK = "kept";
  delete process.env.TAILSCALE_BE_CLI;

  assert.deepEqual(await tailnetStatus(runCommandAsync), { available: true, self: SELF, hosts: [] });
  assert.equal(await addServe(runCommandAsync, 4242), true);
  assert.deepEqual(fake.calls(), ["status --json TAILSCALE_BE_CLI=1 MARK=kept", "serve --bg --https=4242 http://127.0.0.1:4242 TAILSCALE_BE_CLI=1 MARK=kept"]);
  assert.equal(process.env.TAILSCALE_BE_CLI, undefined, "the server's own environment is not changed");
});
