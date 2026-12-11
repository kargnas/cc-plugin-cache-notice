import { ensureDevice, readDevice } from "./data.mjs";
import { DEFAULT_LANGUAGE, translator } from "./i18n.mjs";
import { readCurrentRoot } from "./launchers.mjs";
import { createService, runCommand, SERVER_PORT, SERVICE_PLATFORMS } from "./service.mjs";
import { refreshInstall, runningServer, startService } from "./session.mjs";
import { readSettings } from "./settings.mjs";
import { installT3, t3Status, uninstallT3 } from "./t3.mjs";

const SERVER_WAIT_MS = 10_000;
const SERVER_POLL_MS = 200;
const OPENERS = Object.freeze({ darwin: "open", linux: "xdg-open" });

const dashboardUrl = (paths, port) => {
  const device = readDevice(paths);
  return device ? `http://127.0.0.1:${port}/${device.urlKey}/` : null;
};

async function answers(url) {
  try {
    return (await fetch(`${url}api/status`, { signal: AbortSignal.timeout(1_000) })).ok;
  } catch {
    return false;
  }
}

async function waitForServer(url, waitMs) {
  const deadline = Date.now() + waitMs;
  while (!(await answers(url))) {
    if (Date.now() >= deadline) return false;
    await new Promise((resolve) => setTimeout(resolve, SERVER_POLL_MS));
  }
  return true;
}

function dashboard(sub, { paths, root, system, settings, t, out, port, waitMs, open }) {
  if (!SERVICE_PLATFORMS.includes(system.platform)) {
    out(t("cli.unsupported"));
    return 1;
  }
  const service = createService({ ...system, paths });
  if (sub === "stop") {
    service.unregister();
    out(t(settings.server.autoStart ? "cli.dashboard.stopped" : "cli.dashboard.stoppedManual"));
    return 0;
  }
  if (sub === "url") {
    const url = dashboardUrl(paths, port);
    out(url ?? t("cli.dashboard.noAddress"));
    return url ? 0 : 1;
  }
  if (sub === "status") {
    const running = runningServer(paths);
    const url = dashboardUrl(paths, port);
    out(t("cli.status.autoStart", { value: t(settings.server.autoStart ? "cli.on" : "cli.off") }));
    out(t("cli.status.service", { value: t(service.registered() ? "cli.status.registered" : "cli.status.notRegistered") }));
    if (!running) out(t("cli.status.server", { value: t("cli.status.stopped") }));
    else if (running.root !== readCurrentRoot(paths)) out(t("cli.status.server", { value: t("cli.status.runningOld", { pid: running.pid }) }));
    else out(t("cli.status.server", { value: t("cli.status.running", { pid: running.pid, version: running.version }) }));
    if (url) out(t("cli.status.address", { url }));
    return 0;
  }
  return (async () => {
    refreshInstall({ paths, root, platform: system.platform, node: system.node });
    const { urlKey } = ensureDevice(paths);
    startService({ paths, service });
    const url = `http://127.0.0.1:${port}/${urlKey}/`;
    if (!(await waitForServer(url, waitMs))) {
      out(t("cli.dashboard.notAnswering", { seconds: waitMs / 1000, log: paths.log }));
      return 1;
    }
    out(t("cli.dashboard.url", { url }));
    if (!open(url)) out(t("cli.dashboard.openFailed"));
    return 0;
  })();
}

function t3(sub, { paths, system, t, out }) {
  if (sub === "install") {
    const result = installT3({ home: system.home, paths });
    if (!result.found) {
      out(t("cli.t3.notFound", { path: result.settingsPath }));
      return 1;
    }
    out(t(result.changed.length ? "cli.t3.installed" : "cli.t3.unchanged", { wrapper: result.wrapper, instances: result.changed.join(", ") }));
    if (result.skipped.length) out(t("cli.t3.custom", { instances: result.skipped.join(", ") }));
    return 0;
  }
  if (sub === "uninstall") {
    const result = uninstallT3({ home: system.home, paths });
    out(t(result.restored.length ? "cli.t3.uninstalled" : "cli.t3.nothing", { instances: result.restored.join(", ") }));
    return 0;
  }
  const status = t3Status({ home: system.home });
  out(t("cli.t3.wrapper", { path: status.wrapper, state: t(status.wrapperInstalled ? "cli.t3.present" : "cli.t3.absent") }));
  if (status.instances === null) {
    out(t("cli.t3.notFound", { path: status.settingsPath }));
    return 0;
  }
  for (const instance of status.instances) {
    const name = t(instance.enabled ? "page.status.t3" : "page.status.t3Off", { name: instance.name });
    out(`${instance.wrapped ? "✓" : "✗"} ${name}: ${instance.binaryPath}`);
  }
  return 0;
}

const COMMANDS = Object.freeze({ dashboard: [undefined, "stop", "status", "url"], t3: ["install", "uninstall", "status"] });

function messageLanguage(file) {
  try {
    return readSettings(file).language;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export async function runCli(args, { paths, root, system, out = (line) => console.log(line), port = SERVER_PORT, waitMs = SERVER_WAIT_MS, open }) {
  const t = translator(messageLanguage(paths.settings));
  const [command, sub, ...extra] = args;
  if (!COMMANDS[command]?.includes(sub) || extra.length) {
    out(t("cli.usage"));
    return 2;
  }
  const opener = open ?? ((url) => runCommand(OPENERS[system.platform], [url]).status === 0);
  const context = { paths, root, system, t, out, port, waitMs, open: opener };
  return command === "dashboard" ? dashboard(sub, { ...context, settings: readSettings(paths.settings) }) : t3(sub, context);
}
