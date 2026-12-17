import { ensureDevice, readDevice, runningServer } from "./data.mjs";
import { DEFAULT_LANGUAGE, translator } from "./i18n.mjs";
import { createService, runCommand, SERVER_PORT, SERVICE_PLATFORMS } from "./service.mjs";
import { refreshInstall, runsOldCode, startService } from "./session.mjs";
import { isSessionId, readSessionOverrides, writeSessionOverrides } from "./sessions.mjs";
import { applySessionOverrides, readSettings, RESPONSE_LINES } from "./settings.mjs";
import { installT3, t3Status, uninstallT3 } from "./t3.mjs";

const SERVER_WAIT_MS = 10_000;
const SERVER_POLL_MS = 200;
const OPENERS = Object.freeze({ darwin: "open", linux: "xdg-open", win32: "explorer.exe" });
// explorer.exe hands the address to the signed-in shell, which opens it without the caller's elevation, and exits with 1 after handing it on.
const opened = (platform, status) => (platform === "win32" ? status !== null : status === 0);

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

async function startedServer({ paths, root, system, service, t, out, port, waitMs }) {
  refreshInstall({ paths, root, platform: system.platform, node: system.node });
  const { urlKey } = ensureDevice(paths);
  startService({ paths, service });
  const url = `http://127.0.0.1:${port}/${urlKey}/`;
  if (await waitForServer(url, waitMs)) return url;
  out(t("cli.dashboard.notAnswering", { seconds: waitMs / 1000, log: paths.log }));
  return null;
}

function dashboard(sub, { paths, root, system, settings, t, out, port, waitMs, open }) {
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
    else if (runsOldCode(paths, running)) out(t("cli.status.server", { value: t("cli.status.runningOld", { pid: running.pid }) }));
    else out(t("cli.status.server", { value: t("cli.status.running", { pid: running.pid, version: running.version }) }));
    if (url) out(t("cli.status.address", { url }));
    return 0;
  }
  return (async () => {
    const url = await startedServer({ paths, root, system, service, t, out, port, waitMs });
    if (!url) return 1;
    out(t("cli.dashboard.url", { url }));
    if (!open(url)) out(t("cli.dashboard.openFailed"));
    return 0;
  })();
}

async function pair({ paths, root, system, t, out, port, waitMs }) {
  const url = await startedServer({ paths, root, system, service: createService({ ...system, paths }), t, out, port, waitMs });
  if (!url) return 1;
  const response = await fetch(`${url}api/pairing-code`, { method: "POST", headers: { origin: `http://127.0.0.1:${port}`, "content-type": "application/json" }, body: "{}", signal: AbortSignal.timeout(waitMs) });
  const answer = await response.json();
  if (!response.ok) throw new Error(answer.error);
  out(t("cli.pair.code", { name: answer.name, code: answer.code }));
  out(t("cli.pair.expires", { count: Math.ceil((Date.parse(answer.expiresAt) - Date.now()) / 60_000) }));
  if (!answer.exposed) out(t("cli.pair.hidden"));
  return 0;
}

function t3(sub, { paths, system, t, out }) {
  if (sub === "install") {
    const result = installT3({ home: system.home, paths, platform: system.platform });
    if (!result.found) {
      out(t("cli.t3.notFound", { path: result.settingsPath }));
      return 1;
    }
    const shared = result.changed.filter(({ program }) => program === null).map(({ id }) => id);
    if (!result.changed.length) out(t("cli.t3.unchanged"));
    if (shared.length) out(t("cli.t3.installed", { wrapper: result.wrapper, instances: shared.join(", ") }));
    for (const { id, wrapper, program } of result.changed) if (program !== null) out(t("cli.t3.installedProgram", { wrapper, instance: id, program }));
    if (result.changed.length) out(t("cli.t3.restarts"));
    if (result.skipped.length) out(t("cli.t3.custom", { instances: result.skipped.join(", ") }));
    return 0;
  }
  if (sub === "uninstall") {
    const result = uninstallT3({ home: system.home, paths, platform: system.platform });
    out(t(result.restored.length ? "cli.t3.uninstalled" : "cli.t3.nothing", { instances: result.restored.join(", ") }));
    if (result.restored.length) out(t("cli.t3.restarts"));
    return 0;
  }
  const status = t3Status({ home: system.home, platform: system.platform });
  out(t("cli.t3.wrapper", { path: status.wrapper, state: t(status.wrapperInstalled ? "cli.t3.present" : "cli.t3.absent") }));
  if (status.instances === null) {
    out(t("cli.t3.notFound", { path: status.settingsPath }));
    return 0;
  }
  for (const instance of status.instances) {
    const name = t(instance.enabled ? "cli.t3.instance" : "cli.t3.instanceOff", { name: instance.name });
    out(`${instance.wrapped ? "✓" : "✗"} ${name}: ${instance.binaryPath}`);
  }
  return 0;
}

const SESSION_OPTIONS = Object.freeze({
  lines: { key: "responseLines", allowed: [...RESPONSE_LINES, "default"], parse: (value) => (value === "default" ? null : RESPONSE_LINES.includes(value) ? value : undefined) },
  tools: { key: "notifyOnToolResponses", allowed: ["on", "off", "default"], parse: (value) => ({ on: true, off: false, default: null })[value] },
  final: { key: "notifyOnFinalResponse", allowed: ["on", "off", "default"], parse: (value) => ({ on: true, off: false, default: null })[value] },
});

function parseSessionPatch(args, t, out) {
  if (args.length === 0) return { kind: "status" };
  if (args.length === 1 && args[0] === "reset") return { kind: "reset", patch: { responseLines: null, notifyOnToolResponses: null, notifyOnFinalResponse: null } };
  const patch = {};
  for (let index = 0; index < args.length; index += 2) {
    const name = args[index];
    const option = SESSION_OPTIONS[name];
    if (!option) {
      out(t("cli.session.unknownOption", { name }));
      out(t("cli.session.usage"));
      return null;
    }
    const raw = args[index + 1];
    const parsed = raw === undefined ? undefined : option.parse(raw);
    if (parsed === undefined) {
      out(t("cli.session.invalidValue", { name, allowed: option.allowed.join(", ") }));
      out(t("cli.session.usage"));
      return null;
    }
    patch[option.key] = parsed;
  }
  return { kind: "patch", patch };
}

function session(args, { paths, sessionId, t, out }) {
  if (!isSessionId(sessionId)) {
    out(t("cli.session.noSession"));
    return 1;
  }
  const parsed = parseSessionPatch(args, t, out);
  if (!parsed) return 2;
  const settings = readSettings(paths.settings);
  const overrides = parsed.kind === "status" ? readSessionOverrides(paths.sessions, sessionId) : writeSessionOverrides(paths.sessions, sessionId, parsed.patch);
  const effective = applySessionOverrides(settings, overrides);
  const source = (key) => t(Object.hasOwn(overrides, key) ? "cli.session.sourceSession" : "cli.session.sourceDefault");
  out(t("cli.session.header", { id: sessionId }));
  out(t("cli.session.line", { label: t("dash.settings.field.responseLines.label"), value: t(`dash.settings.field.responseLines.option.${effective.responseLines}`), source: source("responseLines") }));
  out(t("cli.session.line", { label: t("dash.settings.field.notifyOnToolResponses.label"), value: t(effective.notifyOnToolResponses ? "dash.common.on" : "dash.common.off"), source: source("notifyOnToolResponses") }));
  out(t("cli.session.line", { label: t("dash.settings.field.notifyOnFinalResponse.label"), value: t(effective.notifyOnFinalResponse ? "dash.common.on" : "dash.common.off"), source: source("notifyOnFinalResponse") }));
  if (!settings.enabled) out(t("cli.session.globalOff"));
  return 0;
}

const COMMANDS = Object.freeze({ dashboard: [undefined, "stop", "status", "url"], pair: [undefined], t3: ["install", "uninstall", "status"] });

function messageLanguage(file) {
  try {
    return readSettings(file).language;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export async function runCli(args, { paths, root, system, sessionId = null, out = (line) => console.log(line), port = SERVER_PORT, waitMs = SERVER_WAIT_MS, open }) {
  const t = translator(messageLanguage(paths.settings));
  const [command, sub, ...extra] = args;
  if (command === "session") return session(args.slice(1), { paths, sessionId, t, out });
  if (!COMMANDS[command]?.includes(sub) || extra.length) {
    out(t("cli.usage"));
    return 2;
  }
  const opener = open ?? ((url) => opened(system.platform, runCommand(OPENERS[system.platform], [url]).status));
  const context = { paths, root, system, t, out, port, waitMs, open: opener };
  if (command === "t3") return t3(sub, context);
  if (!SERVICE_PLATFORMS.includes(system.platform)) {
    out(t("cli.unsupported"));
    return 1;
  }
  return command === "pair" ? pair(context) : dashboard(sub, { ...context, settings: readSettings(paths.settings) });
}
