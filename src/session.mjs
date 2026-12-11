import os from "node:os";
import { readJsonFile } from "./files.mjs";
import { readCurrentRoot, writeCurrentRoot, writeLaunchers } from "./launchers.mjs";
import { pluginVersion } from "./plugin.mjs";
import { createService, SERVICE_PLATFORMS } from "./service.mjs";
import { readSettings } from "./settings.mjs";

function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

export const readServerState = (paths) => readJsonFile(paths.serverState);

export function runningServer(paths) {
  const state = readServerState(paths);
  return state && Number.isInteger(state.pid) && isAlive(state.pid) ? state : null;
}

export function runsOldCode(paths, running) {
  const root = readCurrentRoot(paths);
  return running.root !== root || running.version !== pluginVersion(root);
}

export function refreshInstall({ paths, root, platform, node = process.execPath }) {
  const current = writeCurrentRoot(paths, root);
  if (SERVICE_PLATFORMS.includes(platform)) writeLaunchers({ paths, node });
  return current.root;
}

export function startService({ paths, service }) {
  const result = service.ensure();
  const running = runningServer(paths);
  if (running && runsOldCode(paths, running)) {
    service.restart();
    return "restarted";
  }
  return result;
}

export function systemContext({ platform = process.platform, home = os.homedir(), env = process.env, uid = process.getuid?.(), run, wait, node } = {}) {
  return { platform, home, env, uid, run, wait, node };
}

export function sessionStart({ paths, root, system = systemContext() }) {
  refreshInstall({ paths, root, platform: system.platform, node: system.node });
  const service = createService({ ...system, paths });
  if (!service) return "unsupported";
  if (!readSettings(paths.settings).server.autoStart) {
    service.unregister();
    return "unregistered";
  }
  return startService({ paths, service });
}
