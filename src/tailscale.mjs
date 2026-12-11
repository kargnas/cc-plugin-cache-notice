import { shQuote } from "./launchers.mjs";

// launchd starts services with PATH=/usr/bin:/bin:/usr/sbin:/sbin, which holds neither the macOS app's CLI nor Homebrew's.
const TAILSCALE_COMMANDS = Object.freeze(["tailscale", "/Applications/Tailscale.app/Contents/MacOS/Tailscale", "/opt/homebrew/bin/tailscale", "/usr/local/bin/tailscale"]);
const TAILSCALE_TIMEOUT_MS = 15_000;
// Without it the macOS app's binary starts its GUI and exits with "The Tailscale GUI failed to start" while the app is running.
const CLI_ENV = Object.freeze({ TAILSCALE_BE_CLI: "1" });

async function tailscale(run, args) {
  for (const command of TAILSCALE_COMMANDS) {
    const result = await run(command, args, { timeoutMs: TAILSCALE_TIMEOUT_MS, env: CLI_ENV });
    if (!result.missing) return result;
  }
  return null;
}

const output = (result) => [result.stderr, result.stdout].map((text) => (text ?? "").trim()).filter(Boolean).join(" ");

function must(result, step) {
  if (result.status !== 0) throw new Error(`${step} failed (exit ${result.status}): ${output(result)}`);
  return result;
}

function json(result, step) {
  must(result, step);
  try {
    return JSON.parse(result.stdout.trim() || "{}");
  } catch {
    throw new Error(`${step} did not print JSON: ${output(result).slice(0, 200)}`);
  }
}

export async function tailnetStatus(run) {
  const result = await tailscale(run, ["status", "--json"]);
  if (!result) return { available: false, reason: "missing" };
  let status;
  try {
    status = json(result, "tailscale status");
  } catch (error) {
    return { available: false, reason: "failed", detail: error.message };
  }
  if (status.BackendState !== "Running") return { available: false, reason: "stopped", detail: String(status.BackendState) };
  const suffix = status.MagicDNSSuffix ? `.${status.MagicDNSSuffix}.` : null;
  const hosts = Object.values(status.Peer ?? {})
    .filter((peer) => peer.Online === true && suffix !== null && typeof peer.DNSName === "string" && peer.DNSName.endsWith(suffix))
    .map((peer) => peer.DNSName.slice(0, -1));
  return { available: true, self: status.Self?.DNSName?.replace(/\.$/, "") || null, hosts };
}

const proxyTarget = (port) => `http://127.0.0.1:${port}`;

export async function serveInstalled(run, port) {
  const result = await tailscale(run, ["serve", "status", "--json"]);
  if (!result) return null;
  const config = json(result, "tailscale serve status");
  return config.TCP?.[port]?.HTTPS === true && Object.entries(config.Web ?? {}).some(([host, web]) => host.endsWith(`:${port}`) && web?.Handlers?.["/"]?.Proxy === proxyTarget(port));
}

export async function addServe(run, port) {
  const result = await tailscale(run, ["serve", "--bg", `--https=${port}`, proxyTarget(port)]);
  if (!result) return false;
  must(result, "tailscale serve");
  return true;
}

export async function removeServe(run, port) {
  if (!(await serveInstalled(run, port))) return false;
  must(await tailscale(run, ["serve", `--https=${port}`, "off"]), "tailscale serve off");
  return true;
}

export function serveCleanupScript(port) {
  const pattern = shQuote(`"Proxy": *"${proxyTarget(port).replaceAll(".", "\\.")}"`);
  const cli = `TAILSCALE_BE_CLI=${CLI_ENV.TAILSCALE_BE_CLI} "$t"`;
  const serveOff = `${cli} serve status --json 2>/dev/null | grep -q ${pattern} && ${cli} serve --https=${port} off >/dev/null 2>&1`;
  return `for t in ${TAILSCALE_COMMANDS.map(shQuote).join(" ")}; do if command -v "$t" >/dev/null 2>&1; then ${serveOff}; break; fi; done`;
}
