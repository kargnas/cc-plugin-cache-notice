import { optionValue } from "./args.mjs";
import { appendLog, dataPaths, errorText } from "./data.mjs";
import { findPluginRoot, moduleDir } from "./plugin.mjs";
import { sessionStart } from "./session.mjs";

const data = optionValue(process.argv, "--data");
if (data === null) {
  process.stderr.write("cache-notice SessionStart: --data is missing\n");
} else {
  const paths = dataPaths(data);
  try {
    sessionStart({ paths, root: findPluginRoot(moduleDir(import.meta.url)) });
  } catch (error) {
    appendLog(paths, `SessionStart hook: ${errorText(error)}`);
  }
}
