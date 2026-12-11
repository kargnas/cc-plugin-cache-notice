import fs from "node:fs";
import path from "node:path";
import { ensureDevice, errorText } from "../data.mjs";
import { writeFileAtomic } from "../files.mjs";
import { pluginVersion } from "../plugin.mjs";
import { createService } from "../service.mjs";
import { readServerState, systemContext } from "../session.mjs";
import { t3Status } from "../t3.mjs";
import { createLocalServer } from "./app.mjs";

export const DATA_POLL_MS = 60_000;

function listen(server, port) {
  return new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, "127.0.0.1", () => {
      server.off("error", reject);
      resolve(server.address().port);
    });
  });
}

const logLine = (message) => console.error(`${new Date().toISOString()} ${message}`);

export async function startServer({ paths, root, port, system = systemContext(), pollMs = DATA_POLL_MS, onGone = () => {}, log = logLine }) {
  const device = ensureDevice(paths);
  const version = pluginVersion(root);
  const server = createLocalServer({
    device,
    paths,
    webRoot: path.join(root, "dist", "web"),
    status: () => ({ version, root, data: paths.data, t3: t3Status({ home: system.home }) }),
  });
  const bound = await listen(server, port);
  writeFileAtomic(paths.serverState, `${JSON.stringify({ pid: process.pid, root, version, port: bound, startedAt: new Date().toISOString() }, null, 2)}\n`);

  let watcher = null;
  const stop = () =>
    new Promise((resolve) => {
      clearInterval(watcher);
      if (readServerState(paths)?.pid === process.pid) fs.rmSync(paths.serverState, { force: true });
      server.close(() => resolve());
      server.closeAllConnections();
    });
  watcher = setInterval(async () => {
    if (fs.existsSync(paths.currentRoot)) return;
    try {
      createService({ ...system, paths })?.unregister({ self: true });
    } catch (error) {
      log(`cache-notice self-cleanup failed, trying again in ${pollMs / 1000} s: ${errorText(error)}`);
      return;
    }
    await stop();
    onGone();
  }, pollMs);
  return { port: bound, urlKey: device.urlKey, version, stop };
}
