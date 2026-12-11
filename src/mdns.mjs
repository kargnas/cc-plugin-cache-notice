import net from "node:net";
import os from "node:os";
import { Bonjour } from "bonjour-service";
import { APP, PROTOCOL } from "./peers.mjs";

const BROWSE_MS = 2_000;

const instanceName = (id) => `${APP}-${id}`;

function closeQuietly(bonjour) {
  return new Promise((resolve) => {
    try {
      bonjour.destroy(() => resolve());
    } catch {
      resolve();
    }
  });
}

function open(options, onError) {
  const bonjour = new Bonjour(options, onError);
  bonjour.server.mdns.on("error", onError);
  return bonjour;
}

export function advertise({ id, name, port, options = {}, onError }) {
  const bonjour = open(options, onError);
  bonjour.publish({ name: instanceName(id), type: APP, port, host: `${instanceName(id)}.local`, txt: { id, v: String(PROTOCOL), name }, disableIPv6: true, probe: false });
  return {
    stop: () => new Promise((resolve) => bonjour.unpublishAll(() => closeQuietly(bonjour).then(resolve))),
  };
}

export function browse({ options = {}, durationMs = BROWSE_MS } = {}) {
  return new Promise((resolve, reject) => {
    let failure = null;
    const bonjour = open(options, (error) => {
      failure ??= error;
    });
    const browser = bonjour.find({ type: APP });
    setTimeout(async () => {
      browser.stop();
      const found = browser.services.map((service) => ({
        id: service.txt?.id ?? null,
        port: service.port,
        addresses: [...new Set([service.referer?.address, ...service.addresses].filter((address) => net.isIPv4(address ?? "")))],
      }));
      await closeQuietly(bonjour);
      if (failure) reject(failure);
      else resolve(found);
    }, durationMs);
  });
}

export function lanAddress(host) {
  if (host !== "0.0.0.0") return host;
  for (const addresses of Object.values(os.networkInterfaces())) {
    const found = addresses?.find((address) => address.family === "IPv4" && !address.internal && address.mac !== "00:00:00:00:00:00");
    if (found) return found.address;
  }
  return null;
}
