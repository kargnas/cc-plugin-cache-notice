import { optionValue, parseHookInput, readStdin } from "./args.mjs";
import { appendLog, dataPaths, errorText } from "./data.mjs";
import { runNotice } from "./notice.mjs";

const data = optionValue(process.argv, "--data");
if (data === null) {
  process.stderr.write("cache-notice hook: --data is missing\n");
} else {
  const paths = dataPaths(data);
  let event = "unknown";
  try {
    const input = parseHookInput(await readStdin());
    event = input.hook_event_name ?? event;
    const output = await runNotice(input, { paths });
    if (output) process.stdout.write(`${JSON.stringify(output)}\n`);
  } catch (error) {
    appendLog(paths, `${event} hook: ${errorText(error)}`);
  }
}
