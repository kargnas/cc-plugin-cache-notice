import fs from "node:fs";
import http from "node:http";
import { errorText } from "../data.mjs";
import { writeFileAtomic } from "../files.mjs";
import { advertise, lanAddress } from "../mdns.mjs";
import { readSettings } from "../settings.mjs";
import { addServe, removeServe, serveInstalled, tailnetStatus } from "../tailscale.mjs";
import { close, listen, requestUrl, send } from "./http.mjs";
import { PEER_PREFIX } from "./peer-api.mjs";

const OFF = Object.freeze({ enabled: false, active: false, url: null, error: null });

const outcome = (steady, text, change = false) => ({ steady, text, change });
const failed = (reason) => outcome(`failed, ${reason}`, `failed, ${reason}`);

export function createExposure({ paths, identity, port, lanPort, lanHost, mdns, run, handlePeer, log }) {
  const state = { tailnet: OFF, lan: OFF };
  let lan = null;
  let queue = Promise.resolve();
  let started = false;
  const reported = { tailnet: null, lan: null };

  function report(kind, result) {
    if (!result.change && reported[kind] === result.steady) return;
    reported[kind] = result.steady;
    log(`cache-notice ${kind} exposure: ${result.text}`);
  }

  async function openLan() {
    const server = http.createServer((request, response) => {
      const url = requestUrl(request);
      if (url?.pathname.startsWith(PEER_PREFIX)) return handlePeer(request, response, url);
      return send(response, 404, { error: "not found" });
    });
    const bound = await listen(server, lanPort, lanHost);
    const advert = advertise({
      id: identity.id,
      name: identity.name,
      port: bound,
      options: mdns,
      onError: (error) => {
        log(`cache-notice mDNS advertisement failed: ${errorText(error)}`);
        state.lan = { ...state.lan, error: { code: "fleet.exposure.mdnsFailed", params: { reason: error.message } } };
      },
    });
    lan = { server, advert };
    const address = lanAddress(lanHost);
    state.lan = { enabled: true, active: true, url: address ? `http://${address}:${bound}` : null, error: null };
    return outcome("on", `applied, listening on ${lanHost}:${bound}`, true);
  }

  async function closeLan() {
    const current = lan;
    lan = null;
    state.lan = OFF;
    await current.advert.stop();
    await close(current.server);
    return outcome("off", "removed", true);
  }

  function applyLan(wanted) {
    if (wanted !== (lan !== null)) return wanted ? openLan() : closeLan();
    return wanted ? outcome("on", "already present") : outcome("off", "off");
  }

  async function applyTailnet(wanted) {
    if (!wanted) {
      state.tailnet = OFF;
      if (!fs.existsSync(paths.tailnetServe)) return outcome("off", "off");
      await removeServe(run, port);
      fs.rmSync(paths.tailnetServe, { force: true });
      return outcome("off", `removed, tailscale serve for port ${port} is off`, true);
    }
    const status = await tailnetStatus(run);
    if (!status.available) {
      state.tailnet = { ...OFF, enabled: true, error: { code: `fleet.source.${status.reason}`, params: { detail: status.detail ?? "" } } };
      return failed(`tailscale is ${status.reason}${status.detail ? `: ${status.detail}` : ""}`);
    }
    const present = await serveInstalled(run, port);
    if (!present) await addServe(run, port);
    writeFileAtomic(paths.tailnetServe, `${JSON.stringify({ port })}\n`);
    state.tailnet = { enabled: true, active: true, url: status.self ? `https://${status.self}:${port}` : null, error: null };
    return present ? outcome("on", `already present, tailscale serve for port ${port}`) : outcome("on", `applied, tailscale serve for port ${port}`, true);
  }

  async function step(kind, wanted, action, failure) {
    try {
      report(kind, await action());
    } catch (error) {
      report(kind, failed(error.message));
      state[kind] = { ...state[kind], enabled: wanted, active: kind === "lan" && lan !== null, error: { code: failure, params: { reason: error.message } } };
    }
  }

  async function apply() {
    let wanted;
    try {
      wanted = readSettings(paths.settings).server;
    } catch (error) {
      log(`cache-notice could not read the settings to apply network exposure: ${errorText(error)}`);
      return;
    }
    const atStart = !started;
    started = true;
    if (atStart) log(`cache-notice network exposure: applying the saved settings at start (tailnet ${wanted.tailnet ? "on" : "off"}, LAN ${wanted.lan ? "on" : "off"})`);
    await step("lan", wanted.lan, () => applyLan(wanted.lan), "fleet.exposure.lanFailed");
    await step("tailnet", wanted.tailnet, () => applyTailnet(wanted.tailnet), "fleet.exposure.tailscaleFailed");
    if (atStart) log("cache-notice network exposure: finished applying the saved settings at start");
  }

  return {
    reconcile() {
      queue = queue.then(apply).catch((error) => log(`cache-notice could not apply network exposure: ${errorText(error)}`));
      return queue;
    },
    settled: () => queue,
    state: () => ({ tailnet: { ...state.tailnet }, lan: { ...state.lan } }),
    ownUrls: () => Object.fromEntries(Object.entries(state).filter(([, kind]) => kind.active && kind.url).map(([name, kind]) => [name, kind.url])),
    async removeTailnetForUninstall() {
      try {
        await removeServe(run, port);
      } catch (error) {
        log(`cache-notice could not remove its tailscale serve entry: ${errorText(error)}`);
      }
    },
    async stop() {
      await queue;
      if (lan) await closeLan();
    },
  };
}
