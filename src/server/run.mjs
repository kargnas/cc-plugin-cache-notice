import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ensureDevice, errorText, readServerState } from "../data.mjs";
import { writeFileAtomic } from "../files.mjs";
import { createPairing } from "../pairing.mjs";
import { deviceName } from "../peers.mjs";
import { pluginVersion } from "../plugin.mjs";
import { createService, LAN_PORT, runCommandAsync } from "../service.mjs";
import { systemContext } from "../session.mjs";
import { saveSettings } from "../settings.mjs";
import { t3Status } from "../t3.mjs";
import { createZgap } from "../zgap.mjs";
import { createLocalServer } from "./app.mjs";
import { createExposure } from "./exposure.mjs";
import { createFleet } from "./fleet.mjs";
import { close, listen } from "./http.mjs";
import { createPeerApi } from "./peer-api.mjs";

export const DATA_POLL_MS = 60_000;

const logLine = (message) => console.error(`${new Date().toISOString()} ${message}`);

const hostDeviceName = (hostname = os.hostname()) => deviceName(hostname.replace(/\.local$/i, "")) ?? "cache-notice";

export async function startServer({
  paths,
  root,
  port,
  lanPort = LAN_PORT,
  lanHost = "0.0.0.0",
  name = hostDeviceName(),
  system = systemContext(),
  pollMs = DATA_POLL_MS,
  onGone = () => {},
  log = logLine,
  fetch = globalThis.fetch,
  mdns = {},
  browseMs,
  now = Date.now,
}) {
  const device = ensureDevice(paths);
  const version = pluginVersion(root);
  const identity = { id: device.id, name, version };
  const run = system.run ?? runCommandAsync;
  const pairing = createPairing({ now });
  let exposure = null;
  const save = (patch, response) => {
    const settings = saveSettings(paths.settings, patch);
    response.once("finish", () => exposure.reconcile());
    return settings;
  };
  const ownUrls = () => exposure.ownUrls();
  const status = () => ({ version, root, settings: paths.settings, t3: t3Status({ home: system.home, platform: system.platform }) });
  const handlePeer = createPeerApi({ identity, paths, pairing, ownUrls, save, status, now });
  const zgap = createZgap({ paths, fetch, now, log });
  const fleet = createFleet({ identity, paths, pairing, ownUrls, exposureState: () => exposure.state(), save, run, fetch, mdns, browseMs, zgap, now });
  const server = createLocalServer({
    device,
    paths,
    webRoot: path.join(root, "dist", "web"),
    status,
    handlePeer,
    fleet,
    zgap,
    save,
    now,
  });
  const bound = await listen(server, port, "127.0.0.1");
  exposure = createExposure({ paths, identity, port: bound, lanPort, lanHost, mdns, run, handlePeer, log });
  writeFileAtomic(paths.serverState, `${JSON.stringify({ pid: process.pid, root, version, port: bound, startedAt: new Date().toISOString() }, null, 2)}\n`);
  exposure.reconcile();

  let watcher = null;
  let cleaning = false;
  const stop = async () => {
    clearInterval(watcher);
    zgap.stop();
    await exposure.stop();
    if (readServerState(paths)?.pid === process.pid) fs.rmSync(paths.serverState, { force: true });
    await close(server, { force: true });
  };
  watcher = setInterval(async () => {
    if (cleaning || fs.existsSync(paths.currentRoot)) return;
    cleaning = true;
    try {
      const service = createService({ ...system, paths });
      if (service?.owned()) {
        await exposure.removeTailnetForUninstall();
        service.unregister({ self: true });
      } else log(`cache-notice self-cleanup: the registered service does not run ${paths.serverLauncher}, so the service and the tailscale serve entry are left alone`);
    } catch (error) {
      log(`cache-notice self-cleanup failed, trying again in ${pollMs / 1000} s: ${errorText(error)}`);
      cleaning = false;
      return;
    }
    await stop();
    onGone();
  }, pollMs);
  return { port: bound, urlKey: device.urlKey, id: device.id, version, stop, settled: () => exposure.settled() };
}
