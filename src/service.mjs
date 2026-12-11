import { execFile, spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { readServerState, runningServer } from "./data.mjs";
import { stageFile, writeFileAtomic } from "./files.mjs";
import { shQuote } from "./launchers.mjs";
import { serveCleanupScript } from "./tailscale.mjs";

export const SERVICE_LABEL = "as.kargn.cache-notice";
export const SYSTEMD_UNIT = "cache-notice.service";
export const SERVER_PORT = 47830;
export const LAN_PORT = 47831;
export const SERVICE_PLATFORMS = Object.freeze(["darwin", "linux", "win32"]);

export function runCommand(command, args, { detached = false } = {}) {
  if (detached) {
    const child = spawn(command, args, { detached: true, stdio: "ignore", windowsHide: true });
    child.on("error", () => {});
    child.unref();
    return { status: 0, stdout: "", stderr: "" };
  }
  const result = spawnSync(command, args, { encoding: "utf8", windowsHide: true });
  if (result.error) return { status: null, stdout: "", stderr: result.error.message };
  return { status: result.status, stdout: result.stdout, stderr: result.stderr };
}

export function runCommandAsync(command, args, { timeoutMs, env } = {}) {
  return new Promise((resolve) => {
    execFile(command, args, { encoding: "utf8", timeout: timeoutMs, maxBuffer: 16 * 1024 * 1024, env: { ...process.env, ...env }, windowsHide: true }, (error, stdout, stderr) => {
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

const xmlText = (value) => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const xmlString = (value) => `<string>${xmlText(value)}</string>`;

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

// conhost.exe passes its arguments on only as separate quoted words, so this code holds no double quote, and it reads the data directory from its argument.
export const WINDOWS_BOOTSTRAP = [
  "const fs=require('fs'),path=require('path'),data=process.argv[1],rootFile=path.join(data,'current-root'),log=path.join(data,'server.log');",
  "if(fs.existsSync(rootFile)){",
  "const root=fs.readFileSync(rootFile,'utf8').trim(),server=path.join(root,'dist','server.mjs');",
  "if(!root||!fs.existsSync(server)){fs.appendFileSync(log,'cache-notice: no usable plugin root in '+rootFile+'\\n');process.exit(78)}",
  "process.argv=[process.execPath,server,'--data',data,'--log',log];",
  "import(require('url').pathToFileURL(server).href).catch((error)=>{fs.appendFileSync(log,String(error&&error.stack||error)+'\\n');process.exit(1)})",
  "}else{",
  "const run=(command,args)=>require('child_process').spawnSync(command,args,{encoding:'utf8',windowsHide:true});",
  "const serve=run('tailscale',['serve','status','--json']);",
  `if(serve.status===0&&/\\x22Proxy\\x22: *\\x22http:\\/\\/127\\.0\\.0\\.1:${SERVER_PORT}\\x22/.test(serve.stdout))run('tailscale',['serve','--https=${SERVER_PORT}','off']);`,
  `run('schtasks',['/Delete','/TN','${SERVICE_LABEL}','/F'])`,
  "}",
].join("");

const marker = (kind, value) => `${kind} ${createHash("sha256").update(value).digest("hex").slice(0, 16)}`;

const windowsDataMarker = (paths) => marker("data", paths.data);

export function windowsTask({ paths, sid, node }) {
  const action = `--headless "${node}" -e "${WINDOWS_BOOTSTRAP}" "${paths.data}"`;
  const body = `  <Principals>
    <Principal id="Author">
      <UserId>${sid}</UserId>
      <LogonType>InteractiveToken</LogonType>
      <RunLevel>LeastPrivilege</RunLevel>
    </Principal>
  </Principals>
  <Settings>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <ExecutionTimeLimit>PT0S</ExecutionTimeLimit>
    <MultipleInstancesPolicy>Parallel</MultipleInstancesPolicy>
  </Settings>
  <Triggers>
    <LogonTrigger>
      <UserId>${sid}</UserId>
    </LogonTrigger>
  </Triggers>
  <Actions Context="Author">
    <Exec>
      <Command>%SystemRoot%\\System32\\conhost.exe</Command>
      <Arguments>${xmlText(action)}</Arguments>
    </Exec>
  </Actions>
`;
  // A task that an elevated process registers can be deleted only by elevated processes unless its descriptor grants the user, and the server runs without elevation.
  const access = `    <SecurityDescriptor>D:(A;;FA;;;BA)(A;;FA;;;SY)(A;;FA;;;${sid})</SecurityDescriptor>
  </RegistrationInfo>
${body}`;
  const definition = marker("definition", access);
  // schtasks prints a task in the console code page, so the task is recognized by these ASCII markers rather than by its paths.
  const xml = `<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo>
    <Description>cache-notice dashboard for Claude Code, ${windowsDataMarker(paths)}, ${definition}</Description>
${access}</Task>
`;
  return { xml, definition };
}

const psQuote = (value) => `'${String(value).replaceAll("'", "''")}'`;

function taskSchedulerService({ paths, node, run }) {
  const query = () => {
    const result = run("schtasks", ["/Query", "/TN", SERVICE_LABEL, "/XML", "ONE"]);
    return result.status === 0 ? result.stdout : null;
  };
  const sid = () => {
    const found = /S-1-[0-9-]+/.exec(must(run("whoami", ["/user", "/fo", "csv", "/nh"]), "whoami").stdout)?.[0];
    if (!found) throw new Error("whoami printed no security identifier");
    return found;
  };
  const register = (xml) => {
    // schtasks rejects a task file in UTF-8 with "The task XML is malformed".
    const file = stageFile(path.join(paths.data, "task.xml"), Buffer.from(`\ufeff${xml}`, "utf16le"), 0o600);
    try {
      must(run("schtasks", ["/Create", "/TN", SERVICE_LABEL, "/XML", file, "/F"]), "schtasks /Create");
    } finally {
      fs.rmSync(file, { force: true });
    }
  };
  const start = () => must(run("schtasks", ["/Run", "/TN", SERVICE_LABEL]), "schtasks /Run");
  // Ending the task stops conhost.exe and leaves node running, and Windows reuses process IDs, so only a process whose command line names this data directory is stopped.
  const stopServer = () => {
    const running = runningServer(paths);
    if (!running) return;
    const script = `$p = Get-CimInstance Win32_Process -Filter 'ProcessId = ${running.pid}'; if (-not $p -or -not $p.CommandLine -or -not $p.CommandLine.Contains(${psQuote(paths.data)})) { exit 0 }; Stop-Process -Id ${running.pid} -Force; Wait-Process -Id ${running.pid} -Timeout 10 -ErrorAction SilentlyContinue`;
    must(run("powershell.exe", ["-NoProfile", "-NonInteractive", "-EncodedCommand", Buffer.from(script, "utf16le").toString("base64")]), "stopping the dashboard server");
    if (readServerState(paths)?.pid === running.pid) fs.rmSync(paths.serverState, { force: true });
  };
  return {
    registered: () => query() !== null,
    owned: () => (query() ?? "").includes(windowsDataMarker(paths)),
    ensure() {
      const { xml, definition } = windowsTask({ paths, sid: sid(), node });
      const current = query();
      const state = current === null ? "registered" : current.includes(definition) ? "unchanged" : "updated";
      if (state !== "unchanged") register(xml);
      if (runningServer(paths)) return state;
      start();
      return state === "unchanged" ? "started" : state;
    },
    restart() {
      stopServer();
      start();
    },
    unregister({ self = false } = {}) {
      if (query() !== null) must(run("schtasks", ["/Delete", "/TN", SERVICE_LABEL, "/F"]), "schtasks /Delete");
      if (!self) stopServer();
    },
  };
}

export function createService({ platform, home, env, uid, paths, node = process.execPath, run = runCommand, wait = sleepSync }) {
  if (platform === "darwin") return launchdService({ home, uid, paths, run, wait });
  if (platform === "linux") return systemdService({ home, env, paths, run });
  if (platform === "win32") return taskSchedulerService({ paths, node, run });
  return null;
}
