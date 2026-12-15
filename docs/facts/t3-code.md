# T3 Code facts

How T3 Code shows Claude Code sessions, where the T3 wrapper depends on it. Confirmed with T3 Code (Nightly) 0.1.15-nightly.20261206.5799 and Claude Code 2.1.337, in two ways: by reading the Claude adapter in the app bundle (`T3 Code (Nightly).app/Contents/Resources/app.asar`), and by measuring an isolated T3 server against a mock Anthropic API (see "Isolated test" below), on 2026-12-11.

## T3 drops `Stop says:` notices

- The Claude adapter turns SDK messages `{type: "system", subtype: "informational"}` whose `level` is not `info` into `system_notice` items in the thread. It draws them like the sign-in notice of an MCP server, with an exclamation icon.
- Exception: a message whose `level` is `notice`, whose content starts with `Stop says: `, and that has no `prevent_continuation` is dropped. A Claude Code Stop hook `systemMessage` has exactly that shape, so it never appears in T3. A Stop hook that returns `continue: false` is dropped too, because the SDK message gets no `prevent_continuation`.
- Measured: with Binary path `claude`, only the `PostToolBatch says: …` notice became a `system_notice` and the Stop notice was missing. With a wrapper that removes `<Event> says: ` from both, both appeared, each right after its response.

## Notice items are keyed by the SDK message `uuid`

The adapter emits `turn_item.updated` with an item ID derived from `message.uuid`. Two messages with the same `uuid` update one item, so the later one replaces the earlier one. When the wrapper splits one notice into several, every message after the first gets a new `uuid`. Code read on 2026-12-11.

## T3 compacts idle threads by sending `/compact`

With the idle compaction setting "When you return" (`onReturn`) or "Before the cache expires (beta)" (`beforeCacheExpires`), T3 sends a user message whose text is `/compact`, marked with `idleCompaction`, and shows the compaction as "Context compacted before sending" or "Auto-compacted before cache expiry". Claude Code runs no Stop hook for `/compact` (`claude-code.md`), so the cache line for that compaction comes from the `SessionStart:compact` notice, which T3 does not drop; the wrapper removes its `SessionStart:compact says: ` prefix like the others. Code read in the app bundle of T3 Code (Nightly) 0.1.16-nightly.20261211.6042 on 2026-12-14.

## A multi-line notice renders as one row

T3 shows the newline inside one notice as a space, so a two-line notice reads as one long row, for example `…opus-5-5 Stop says: 📊 …`. Observed in T3 on 2026-12-11 (screenshot). The wrapper therefore emits one notice per line.

## Claude Binary path

- On macOS T3 runs the instance setting `binaryPath` as it is (only Windows resolves shims). A `sh` script without a file extension works: T3 passes it to the SDK as `pathToClaudeCodeExecutable`. A path with an extension makes the Claude Agent SDK treat it as a script and run it differently, so the wrapper has no extension.
- On Windows T3 uses `binaryPath` in two ways, and only a `.cmd` with a Claude Code `cli.js` next to it, or an `.exe`, works for both. Code read in the server bundle of T3 Code (Nightly) 0.1.16-nightly.20261211.6042 on 2026-12-12.
  - For sessions, T3 looks up `binaryPath` on `PATH` with `PATHEXT` (`resolveClaudeSdkExecutablePath`). A `.cmd`, `.bat`, or `.ps1` result is replaced by the first file that exists next to it among `node_modules/@anthropic-ai/claude-code/bin/claude.exe`, `node_modules/@anthropic-ai/claude-code/cli.js`, and the winget package; with none of them T3 logs "the Claude Agent SDK cannot spawn launcher scripts directly" and the session cannot start. Any other result goes to the SDK unchanged. The SDK runs a path that ends in `.js`, `.mjs`, `.ts`, `.tsx`, or `.jsx` as `node <path> <arguments>` and starts anything else directly.
  - For the provider health check, T3 runs `binaryPath --version` through its own command builder: a `.cmd` or `.bat` runs through the shell, and anything else is started directly. Started directly, an `.mjs` failed with error code `UNKNOWN`, and T3 showed Claude as "Unavailable · Failed to execute Claude Agent CLI health check" (measured on Windows 11, 2026-12-12).
  - So on Windows the wrapper is the folder `cache-notice-t3` with `cache-notice-t3.cmd`, which runs `node` on `node_modules\@anthropic-ai\claude-code\cli.js` in the same folder, and that `cli.js` is the wrapper itself. Measured on 2026-12-12 with an isolated T3 server: the health check passed, T3 logged no launcher warning, and the session started `claude.exe` through `node cli.js`. T3 adds `%USERPROFILE%\.local\bin`, where the Claude Code installer puts `claude.exe`, and other CLI folders to the `PATH` it gives Claude. Code read in the server bundle on 2026-12-11. Measured on Windows 11 with Claude Code 2.1.345 the same day: `node cache-notice-t3.mjs -p … --output-format stream-json --verbose` started `claude.exe` from `PATH` and printed each cache line as its own notice, without `Stop says: `.
- The binary path can be another program that starts Claude, such as the zgap gateway client in a two-line script (`exec zgap claude "$@"`). The relay can run that program in place of `claude`: zgap starts Claude with inherited stdio, so Claude's stdout still reaches the relay. zgap finds `claude` by searching `PATH` and resolving the real path, so a `claude` shim placed first on `PATH` would make zgap start the shim, and so itself, again. zgap starts with `#!/usr/bin/env bun`, so it needs `bun` on the `PATH` that T3 gives Claude, which T3 takes from the login shell. Measured on 2026-12-16 with Claude Code 2.1.347 and zgap 0.1.0 on macOS: the `PATH` of a Claude process that T3 started (`ps eww`) held `~/.bun/bin`, and `node dist/t3-claude.mjs <zgap script> --resume <id> -p … --output-format stream-json --verbose` printed the Stop line as `🟢 91.2% ｜ …`, without `Stop says: `.
- T3 compares the real path of the executable to tell whether a running session started on an older Claude version. With a wrapper, that path is the wrapper, so T3 does not notice a Claude update. Start a new thread after updating Claude. Code read.
- T3 watches its settings file and restarts the Claude sessions of an instance whose settings change. Every turn running in that instance fails at that moment with `Provider error` / "The provider event stream closed unexpectedly", not only the session that changed the setting. Measured 2026-12-11: switching `binaryPath` failed 12 running threads on one Mac and 2 on another in the same second as the settings write; each continued when it got a new message.

## Environment variables go through instance settings

`ANTHROPIC_BASE_URL` given to the `t3 serve` process did not reach the Claude process: requests never reached the mock and only `api_retry` repeated. Set in the instance setting `environment` (`[{name, value}]`), it did.

## Isolated test

- Pass `--base-dir <dir>` to every `t3` command to keep user data out of the test. Write settings to `<dir>/userdata/settings.json` under `providerInstances.<id>.config` (`binaryPath`, `environment`) before starting.
- `t3 project add --base-dir <dir> <path>` works only while the server is stopped; with the server running it ends with `ServerAlreadyRunningError`. Add the project first, start `t3 serve --base-dir <dir> --port <n> --no-browser`, then run `t3 thread start --base-dir <dir> --provider <id> --model <slug> --wait --json <path> <message>`.
- `t3 thread show` returns only chat messages. Activity items such as `system_notice` are in `<dir>/userdata/statev2.sqlite`, and the raw SDK messages from Claude are in `<dir>/userdata/logs/provider/events.*.log`.
