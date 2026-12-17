import { optionValue, readStdin } from "./args.mjs";
import { appendLog, dataPaths, errorText } from "./data.mjs";
import { findPluginRoot, moduleDir } from "./plugin.mjs";
import { sessionStart } from "./session.mjs";
import { pruneSessions, touchSession } from "./sessions.mjs";

async function readOptionalInput() {
  if (process.stdin.isTTY) return null;
  const text = (await readStdin()).trim();
  if (!text) return null;
  try {
    const parsed = JSON.parse(text);
    return typeof parsed === "object" && parsed !== null && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

const data = optionValue(process.argv, "--data");
if (data === null) {
  process.stderr.write("cache-notice SessionStart: --data is missing\n");
} else {
  const paths = dataPaths(data);
  try {
    sessionStart({ paths, root: findPluginRoot(moduleDir(import.meta.url)) });
    const input = await readOptionalInput();
    if (input && !input.agent_id) touchSession(paths.sessions, { sessionId: input.session_id, cwd: input.cwd, model: input.model });
    pruneSessions(paths.sessions);
  } catch (error) {
    appendLog(paths, `SessionStart hook: ${errorText(error)}`);
  }
}
