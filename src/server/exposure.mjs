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

export function createExposure({ paths, identity, port, lanPort, lanHost, mdns, run, handlePeer, log }) {
  const state = { tailnet: OFF, lan: OFF };
  let lan = null;
  let queue = Promise.resolve();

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
  }

  async function closeLan() {
    const current = lan;
    lan = null;
    state.lan = OFF;
    await current.advert.stop();
    await close(current.server);
  }

  async function applyTailnet(wanted) {
    if (!wanted) {
      if (fs.existsSync(paths.tailnetServe)) {
        await removeServe(run, port);
        fs.rmSync(paths.tailnetServe, { force: true });
      }
      state.tailnet = OFF;
      return;
    }
    const status = await tailnetStatus(run);
    if (!status.available) {
      state.tailnet = { ...OFF, enabled: true, error: { code: `fleet.source.${status.reason}`, params: { detail: status.detail ?? "" } } };
      return;
    }
    if (!(await serveInstalled(run, port))) await addServe(run, port);
    writeFileAtomic(paths.tailnetServe, `${JSON.stringify({ port })}\n`);
    state.tailnet = { enabled: true, active: true, url: status.self ? `https://${status.self}:${port}` : null, error: null };
  }

  async function step(kind, wanted, action, failure) {
    try {
      await action();
    } catch (error) {
      log(`cache-notice could not apply ${kind} exposure: ${errorText(error)}`);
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
    await step("lan", wanted.lan, () => (wanted.lan === (lan !== null) ? null : wanted.lan ? openLan() : closeLan()), "fleet.exposure.lanFailed");
    await step("tailnet", wanted.tailnet, () => applyTailnet(wanted.tailnet), "fleet.exposure.tailscaleFailed");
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
