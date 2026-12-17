import { optionValue, withoutOption } from "./args.mjs";
import { runCli } from "./commands.mjs";
import { dataPaths } from "./data.mjs";
import { findPluginRoot, moduleDir } from "./plugin.mjs";
import { systemContext } from "./session.mjs";

const data = optionValue(process.argv, "--data");
const sessionId = optionValue(process.argv, "--session");
if (data === null) {
  console.error("usage: cli.mjs --data <dir> [--session <id>] dashboard [stop | status | url] | pair | t3 [install | uninstall | status] | session [...]");
  process.exitCode = 2;
} else {
  try {
    const args = withoutOption(withoutOption(process.argv.slice(2), "--data"), "--session");
    process.exitCode = await runCli(args, {
      paths: dataPaths(data),
      root: findPluginRoot(moduleDir(import.meta.url)),
      system: systemContext(),
      sessionId,
    });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
