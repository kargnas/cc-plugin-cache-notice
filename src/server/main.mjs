import fs from "node:fs";
import { optionValue } from "../args.mjs";
import { dataPaths, errorText } from "../data.mjs";
import { findPluginRoot, moduleDir } from "../plugin.mjs";
import { LAN_PORT, SERVER_PORT } from "../service.mjs";
import { startServer } from "./run.mjs";

const data = optionValue(process.argv, "--data");
const port = Number(optionValue(process.argv, "--port") ?? SERVER_PORT);
const lanPort = Number(optionValue(process.argv, "--lan-port") ?? LAN_PORT);
const logFile = optionValue(process.argv, "--log");
const validPort = (value) => Number.isInteger(value) && value >= 0 && value <= 65_535;
if (data === null || !validPort(port) || !validPort(lanPort)) {
  console.error("usage: server.mjs --data <dir> [--port <port>] [--lan-port <port>] [--log <file>]");
  process.exit(2);
}

const appendLine = (line) => {
  try {
    fs.appendFileSync(logFile, `${line}\n`, { mode: 0o600 });
    return true;
  } catch (error) {
    if (error.code === "ENOENT") return false;
    throw error;
  }
};
const output = (print) => (message) => {
  const line = `${new Date().toISOString()} ${message}`;
  if (logFile === null || !appendLine(line)) print(line);
};
const info = output(console.log);
const fail = output(console.error);
if (logFile !== null) process.on("uncaughtExceptionMonitor", (error) => fail(errorText(error)));

const root = findPluginRoot(moduleDir(import.meta.url));
try {
  const running = await startServer({ paths: dataPaths(data), root, port, lanPort, log: fail, onGone: () => process.exit(0) });
  info(`cache-notice ${running.version} listening on 127.0.0.1:${running.port}`);
  const shutdown = () => running.stop().then(() => process.exit(0));
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
} catch (error) {
  fail(`cache-notice could not start on 127.0.0.1:${port}: ${error.message}`);
  process.exit(1);
}
