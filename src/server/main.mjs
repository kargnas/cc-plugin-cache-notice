import { optionValue } from "../args.mjs";
import { dataPaths } from "../data.mjs";
import { findPluginRoot, moduleDir } from "../plugin.mjs";
import { LAN_PORT, SERVER_PORT } from "../service.mjs";
import { startServer } from "./run.mjs";

const data = optionValue(process.argv, "--data");
const port = Number(optionValue(process.argv, "--port") ?? SERVER_PORT);
const lanPort = Number(optionValue(process.argv, "--lan-port") ?? LAN_PORT);
const validPort = (value) => Number.isInteger(value) && value >= 0 && value <= 65_535;
if (data === null || !validPort(port) || !validPort(lanPort)) {
  console.error("usage: server.mjs --data <dir> [--port <port>] [--lan-port <port>]");
  process.exit(2);
}

const root = findPluginRoot(moduleDir(import.meta.url));
try {
  const running = await startServer({ paths: dataPaths(data), root, port, lanPort, onGone: () => process.exit(0) });
  console.log(`${new Date().toISOString()} cache-notice ${running.version} listening on 127.0.0.1:${running.port}`);
  const shutdown = () => running.stop().then(() => process.exit(0));
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
} catch (error) {
  console.error(`${new Date().toISOString()} cache-notice could not start on 127.0.0.1:${port}: ${error.message}`);
  process.exit(1);
}
