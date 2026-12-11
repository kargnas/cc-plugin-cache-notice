import { randomBytes, randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { readJsonFile, stageFile } from "./files.mjs";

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
    tailnetServe: path.join(data, "tailnet-serve.json"),
    currentRoot: path.join(data, "current-root"),
    bin,
    serverLauncher: path.join(bin, "server"),
    t3Launcher: path.join(bin, "t3-claude"),
    log: path.join(data, "server.log"),
    serverState: path.join(data, "server.json"),
    t3State: path.join(data, "t3.json"),
  });
}

export const errorText = (error) => (error instanceof Error ? error.stack ?? error.message : String(error));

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
  if (existing) return existing;
  fs.mkdirSync(paths.data, { recursive: true });
  const temporary = stageFile(paths.device, `${JSON.stringify({ id: randomUUID(), urlKey: randomBytes(32).toString("base64url") }, null, 2)}\n`, 0o600);
  try {
    fs.linkSync(temporary, paths.device);
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  } finally {
    fs.rmSync(temporary, { force: true });
  }
  return readJsonFile(paths.device);
}
