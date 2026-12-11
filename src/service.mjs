import { execFile, spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { writeFileAtomic } from "./files.mjs";
import { shQuote } from "./launchers.mjs";
import { serveCleanupScript } from "./tailscale.mjs";

export const SERVICE_LABEL = "as.kargn.cache-notice";
export const SYSTEMD_UNIT = "cache-notice.service";
export const SERVER_PORT = 47830;
export const LAN_PORT = 47831;
export const SERVICE_PLATFORMS = Object.freeze(["darwin", "linux"]);

export function runCommand(command, args, { detached = false } = {}) {
  if (detached) {
    const child = spawn(command, args, { detached: true, stdio: "ignore" });
    child.on("error", () => {});
    child.unref();
    return { status: 0, stdout: "", stderr: "" };
  }
  const result = spawnSync(command, args, { encoding: "utf8" });
  if (result.error) return { status: null, stdout: "", stderr: result.error.message };
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

export function runCommandAsync(command, args, { timeoutMs, env } = {}) {
  return new Promise((resolve) => {
    execFile(command, args, { encoding: "utf8", timeout: timeoutMs, maxBuffer: 16 * 1024 * 1024, env: { ...process.env, ...env } }, (error, stdout, stderr) => {
      if (error?.code === "ENOENT") resolve({ status: null, stdout: "", stderr: error.message, missing: true });
      else if (error && typeof error.code !== "number") resolve({ status: null, stdout, stderr: stderr || error.message });
      else resolve({ status: error ? error.code : 0, stdout, stderr });
    });
  });
}

export const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function must(result, step) {
  if (result.status === 0) return result;
  throw new Error(`${step} failed (exit ${result.status}): ${(result.stderr || result.stdout).trim()}`);
}

const readText = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null);

const xmlString = (value) => `<string>${value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</string>`;

const launchdTarget = (uid) => `gui/${uid}/${SERVICE_LABEL}`;

// The script opens server.log itself: systemd refuses to start a unit whose output file's directory is gone (status 209/STDOUT), so the removal branch would never run.
const serviceProgram = (paths, removeService) =>
  `if [ -x ${shQuote(paths.serverLauncher)} ]; then exec ${shQuote(paths.serverLauncher)} >>${shQuote(paths.log)} 2>&1; fi; ${serveCleanupScript(SERVER_PORT)}; ${removeService}; exit 0`;

export function launchAgentPlist({ paths, file, uid }) {
  // bootout stops this shell, so the plist is removed first.
  const program = serviceProgram(paths, `rm -f ${shQuote(file)}; launchctl bootout ${shQuote(launchdTarget(uid))}`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>${xmlString(SERVICE_LABEL)}
  <key>ProgramArguments</key>
  <array>${xmlString("/bin/sh")}${xmlString("-c")}${xmlString(program)}</array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key>
  <dict>
    <key>SuccessfulExit</key><false/>
  </dict>
</dict>
</plist>
`;
}

const systemdQuote = (value) => `"${value.replaceAll("\\", "\\\\").replaceAll('"', '\\"').replaceAll("%", "%%").replaceAll("$", () => "$$")}"`;

export function systemdUnit({ paths, file }) {
  const program = serviceProgram(paths, `systemctl --user disable ${SYSTEMD_UNIT}; rm -f ${shQuote(file)}; systemctl --user daemon-reload`);
  return `[Unit]
Description=cache-notice dashboard for Claude Code

[Service]
ExecStart=/bin/sh -c ${systemdQuote(program)}
Restart=on-failure
RestartSec=10

[Install]
WantedBy=default.target
`;
}

function launchdService({ home, uid, paths, run, wait }) {
  const file = path.join(home, "Library", "LaunchAgents", `${SERVICE_LABEL}.plist`);
  const domain = `gui/${uid}`;
  const target = launchdTarget(uid);
  const loaded = () => run("launchctl", ["print", target]).status === 0;
  return {
    file,
    registered: loaded,
    owned: () => (readText(file) ?? run("launchctl", ["print", target]).stdout ?? "").includes(paths.serverLauncher),
    ensure() {
      const want = launchAgentPlist({ paths, file, uid });
      const same = readText(file) === want;
      const wasLoaded = loaded();
      if (same && wasLoaded) return "unchanged";
      if (!same) writeFileAtomic(file, want, 0o644);
      if (wasLoaded) {
        must(run("launchctl", ["bootout", target]), "launchctl bootout");
        for (let waited = 0; loaded() && waited < 5_000; waited += 100) wait(100);
      }
      must(run("launchctl", ["bootstrap", domain, file]), "launchctl bootstrap");
      return wasLoaded ? "reloaded" : "registered";
    },
    restart() {
      must(run("launchctl", ["kickstart", "-k", target]), "launchctl kickstart");
    },
    unregister({ self = false } = {}) {
      fs.rmSync(file, { force: true });
      if (!loaded()) return;
      if (self) run("launchctl", ["bootout", target], { detached: true });
      else must(run("launchctl", ["bootout", target]), "launchctl bootout");
    },
  };
}

function systemdService({ home, env, paths, run }) {
  const file = path.join(env.XDG_CONFIG_HOME || path.join(home, ".config"), "systemd", "user", SYSTEMD_UNIT);
  const systemctl = (...args) => run("systemctl", ["--user", ...args]);
  const enabled = () => systemctl("is-enabled", SYSTEMD_UNIT).status === 0;
  const active = () => systemctl("is-active", SYSTEMD_UNIT).status === 0;
  return {
    file,
    registered: enabled,
    owned: () => (readText(file) ?? systemctl("cat", SYSTEMD_UNIT).stdout ?? "").includes(paths.serverLauncher),
    ensure() {
      const want = systemdUnit({ paths, file });
      const changed = readText(file) !== want;
      if (changed) {
        writeFileAtomic(file, want, 0o644);
        must(systemctl("daemon-reload"), "systemctl daemon-reload");
      }
      if (!enabled() || !active()) {
        must(systemctl("enable", "--now", SYSTEMD_UNIT), "systemctl enable");
        return "registered";
      }
      if (!changed) return "unchanged";
      must(systemctl("restart", SYSTEMD_UNIT), "systemctl restart");
      return "reloaded";
    },
    restart() {
      must(systemctl("restart", SYSTEMD_UNIT), "systemctl restart");
    },
    unregister({ self = false } = {}) {
      if (enabled()) must(systemctl("disable", SYSTEMD_UNIT), "systemctl disable");
      if (fs.existsSync(file)) {
        fs.rmSync(file, { force: true });
        must(systemctl("daemon-reload"), "systemctl daemon-reload");
      }
      if (!active()) return;
      if (self) run("systemctl", ["--user", "stop", SYSTEMD_UNIT], { detached: true });
      else must(systemctl("stop", SYSTEMD_UNIT), "systemctl stop");
    },
  };
}

export function createService({ platform, home, env, uid, paths, run = runCommand, wait = sleepSync }) {
  if (platform === "darwin") return launchdService({ home, uid, paths, run, wait });
  if (platform === "linux") return systemdService({ home, env, paths, run });
  return null;
}
