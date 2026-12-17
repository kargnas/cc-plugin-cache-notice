import { randomBytes, randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { readJsonFile, stageFile, writeFileAtomic } from "./files.mjs";

export const ZGAP_DEVICE_ID = /^[A-Za-z0-9_-]{43}$/;

const newZgapDeviceId = () => randomBytes(32).toString("base64url");

const deviceJson = (device) => `${JSON.stringify(device, null, 2)}\n`;

export function dataPaths(data) {
  const bin = path.join(data, "bin");
  return Object.freeze({
    data,
    settings: path.join(data, "settings.json"),
    history: path.join(data, "history.jsonl"),
    counts: path.join(data, "counts.json"),
    ntfyToken: path.join(data, "ntfy.token"),
    device: path.join(data, "device.json"),
    peers: path.join(data, "peers.json"),
    zgap: path.join(data, "zgap.json"),
    zgapLock: path.join(data, "zgap.lock"),
    sessions: path.join(data, "sessions"),
    tailnetServe: path.join(data, "tailnet-serve.json"),
    currentRoot: path.join(data, "current-root"),
    bin,
    serverLauncher: path.join(bin, "server"),
    t3Launcher: path.join(bin, "t3-claude"),
    t3Relay: path.join(bin, "t3-relay"),
    log: path.join(data, "server.log"),
    serverState: path.join(data, "server.json"),
    t3State: path.join(data, "t3.json"),
  });
}

export const errorText = (error) => (error instanceof Error ? error.stack ?? error.message : String(error));

function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

export const readServerState = (paths) => readJsonFile(paths.serverState);

export function runningServer(paths) {
  const state = readServerState(paths);
  return state && Number.isInteger(state.pid) && isAlive(state.pid) ? state : null;
}

export function appendLog(paths, message) {
  fs.mkdirSync(paths.data, { recursive: true });
  fs.appendFileSync(paths.log, `${new Date().toISOString()} ${message}\n`, { mode: 0o600 });
}

export function readDevice(paths) {
  try {
    return readJsonFile(paths.device);
  } catch (error) {
    appendLog(paths, `device.json could not be read, so this device gets a new identity: ${error.message}`);
    fs.rmSync(paths.device, { force: true });
    return null;
  }
}

export function ensureDevice(paths) {
  const existing = readDevice(paths);
  if (existing && ZGAP_DEVICE_ID.test(existing.zgapDeviceId ?? "")) return existing;
  if (existing) {
    const migrated = { ...existing, zgapDeviceId: newZgapDeviceId() };
    writeFileAtomic(paths.device, deviceJson(migrated));
    return migrated;
  }
  fs.mkdirSync(paths.data, { recursive: true });
  const temporary = stageFile(paths.device, deviceJson({ id: randomUUID(), urlKey: randomBytes(32).toString("base64url"), zgapDeviceId: newZgapDeviceId() }), 0o600);
  try {
    fs.linkSync(temporary, paths.device);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  } finally {
    fs.rmSync(temporary, { force: true });
  }
  return readJsonFile(paths.device);
}
