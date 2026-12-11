import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { writeFileAtomic } from "./files.mjs";

export const SERVICE_LABEL = "as.kargn.cache-notice";
export const SYSTEMD_UNIT = "cache-notice.service";
export const SERVER_PORT = 47830;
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

export const sleepSync = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function must(result, step) {
  if (result.status === 0) return result;
  throw new Error(`${step} failed (exit ${result.status}): ${(result.stderr || result.stdout).trim()}`);
}

const readText = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null);

const xmlString = (value) => `<string>${value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</string>`;

export function launchAgentPlist(paths) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>${xmlString(SERVICE_LABEL)}
  <key>ProgramArguments</key>
  <array>${xmlString(paths.serverLauncher)}</array>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>StandardOutPath</key>${xmlString(paths.log)}
  <key>StandardErrorPath</key>${xmlString(paths.log)}
</dict>
</plist>
`;
}

const systemdQuote = (value) => `"${value.replaceAll("\\", "\\\\").replaceAll('"', '\\"').replaceAll("%", "%%").replaceAll("$", () => "$$")}"`;

export function systemdUnit(paths) {
  const log = paths.log.replaceAll("%", "%%");
  return `[Unit]
Description=cache-notice dashboard for Claude Code

[Service]
ExecStart=${systemdQuote(paths.serverLauncher)}
Restart=always
RestartSec=10
StandardOutput=append:${log}
StandardError=append:${log}

[Install]
WantedBy=default.target
`;
}

function launchdService({ home, uid, paths, run, wait }) {
  const file = path.join(home, "Library", "LaunchAgents", `${SERVICE_LABEL}.plist`);
  const domain = `gui/${uid}`;
  const target = `${domain}/${SERVICE_LABEL}`;
  const loaded = () => run("launchctl", ["print", target]).status === 0;
  return {
    file,
    registered: loaded,
    ensure() {
      const want = launchAgentPlist(paths);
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
    ensure() {
      const changed = readText(file) !== systemdUnit(paths);
      if (changed) {
        writeFileAtomic(file, systemdUnit(paths), 0o644);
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
