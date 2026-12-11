import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { readJsonFile, writeFileAtomic } from "./files.mjs";

export const APP = "cache-notice";
export const PROTOCOL = 1;
export const ROUTE_KINDS = Object.freeze(["tailnet", "lan"]);
const ROUTE_PROTOCOLS = Object.freeze({ tailnet: "https:", lan: "http:" });
const DEVICE_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const NAME_MAX = 64;
const TOKEN = /^[A-Za-z0-9_-]{43}$/;

export const newToken = () => randomBytes(32).toString("base64url");

const digest = (value) => createHash("sha256").update(String(value)).digest();

export const sameSecret = (given, expected) => typeof given === "string" && timingSafeEqual(digest(given), digest(expected));

export const isDeviceId = (value) => typeof value === "string" && DEVICE_ID.test(value);

export const isToken = (value) => typeof value === "string" && TOKEN.test(value);

export function deviceName(value) {
  if (typeof value !== "string") return null;
  const name = value.replace(/\p{Cc}/gu, "").trim().slice(0, NAME_MAX);
  return name || null;
}

function routeUrl(kind, value) {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return url.protocol === ROUTE_PROTOCOLS[kind] && !url.username && !url.password ? url.origin : null;
  } catch {
    return null;
  }
}

export function routesFrom(value) {
  const routes = {};
  if (typeof value !== "object" || value === null) return routes;
  for (const kind of ROUTE_KINDS) {
    const url = routeUrl(kind, value[kind]);
    if (url) routes[kind] = url;
  }
  return routes;
}

export function selectRoute(routes) {
  const kind = ROUTE_KINDS.find((candidate) => routes?.[candidate]);
  return kind ? { kind, url: routes[kind] } : null;
}

export const readPeers = (file) => readJsonFile(file) ?? [];

const writePeers = (file, peers) => writeFileAtomic(file, `${JSON.stringify(peers, null, 2)}\n`);

export const findPeer = (file, id) => readPeers(file).find((peer) => peer.id === id) ?? null;

export function savePeer(file, { id, name, urls, token, pairedAt }) {
  const peer = { id, name, urls, token, pairedAt };
  writePeers(file, [...readPeers(file).filter((existing) => existing.id !== id), peer]);
  return peer;
}

export function forgetPeer(file, id) {
  const peers = readPeers(file);
  const kept = peers.filter((peer) => peer.id !== id);
  if (kept.length === peers.length) return false;
  writePeers(file, kept);
  return true;
}
