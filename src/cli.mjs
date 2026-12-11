import { optionValue, withoutOption } from "./args.mjs";
import { runCli } from "./commands.mjs";
import { dataPaths } from "./data.mjs";
import { findPluginRoot, moduleDir } from "./plugin.mjs";
import { systemContext } from "./session.mjs";

const data = optionValue(process.argv, "--data");
if (data === null) {
  console.error("usage: cli.mjs --data <dir> dashboard [stop | status | url] | pair | t3 [install | uninstall | status]");
  process.exitCode = 2;
} else {
  try {
    process.exitCode = await runCli(withoutOption(process.argv.slice(2), "--data"), {
      paths: dataPaths(data),
      root: findPluginRoot(moduleDir(import.meta.url)),
      system: systemContext(),
    });
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
