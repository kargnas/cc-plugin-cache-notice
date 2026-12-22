import os from "node:os";
import { appendLog, errorText, runningServer } from "./data.mjs";
import { readCurrentRoot, SHELL_LAUNCHER_PLATFORMS, writeCurrentRoot, writeLaunchers } from "./launchers.mjs";
import { pluginVersion } from "./plugin.mjs";
import { createService } from "./service.mjs";
import { readSettings } from "./settings.mjs";
import { migrateWindowsT3Launcher } from "./t3.mjs";

export function runsOldCode(paths, running) {
  const root = readCurrentRoot(paths);
  return running.root !== root || running.version !== pluginVersion(root);
}

export function refreshInstall({ paths, root, platform, node = process.execPath }) {
  const current = writeCurrentRoot(paths, root);
  if (SHELL_LAUNCHER_PLATFORMS.includes(platform)) writeLaunchers({ paths, node });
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
  if (system.platform === "win32") {
    try {
      migrateWindowsT3Launcher(system.home);
    } catch (error) {
      appendLog(paths, `T3 launcher: ${errorText(error)}`);
    }
  }
  const service = createService({ ...system, paths });
  if (!service) return "unsupported";
  if (!readSettings(paths.settings).server.autoStart) {
    service.unregister();
    return "unregistered";
  }
  return startService({ paths, service });
}
