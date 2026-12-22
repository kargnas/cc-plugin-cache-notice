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
- The binary path can be another program that starts Claude, such as the zgap gateway client in a two-line script (`exec zgap claude "$@"`). The relay can run that program in place of `claude`: zgap starts Claude with inherited stdio, so Claude's stdout still reaches the relay. zgap finds `claude` by searching `PATH` and resolving the real path, so a `claude` shim placed first on `PATH` would make zgap start the shim, and so itself, again. zgap starts with `#!/usr/bin/env bun`, so it needs `bun` on the `PATH` that T3 gives Claude, which T3 takes from the login shell. Measured on 2026-12-16 with Claude Code 2.1.347 and zgap 0.1.0 on macOS: the `PATH` of a Claude process that T3 started (`ps eww`) held `~/.bun/bin`, and `node dist/t3-claude.mjs <zgap script> --resume <id> -p … --output-format stream-json --verbose` printed the Stop line as `🟢 91.2% ｜ …`, without `Stop says: `.
- T3 adds `%USERPROFILE%\.local\bin`, where the Windows Claude Code installer puts `claude.exe`, and other CLI folders to the `PATH` it gives Claude. Code read in the server bundle on 2026-12-11.
- T3 compares the real path of the executable to tell whether a running session started on an older Claude version. With a wrapper, that path is the wrapper, so T3 does not notice a Claude update. Start a new thread after updating Claude. Code read.
- T3 watches its settings file and restarts the Claude sessions of an instance whose settings change. Every turn running in that instance fails at that moment with `Provider error` / "The provider event stream closed unexpectedly", not only the session that changed the setting. Measured 2026-12-11: switching `binaryPath` failed 12 running threads on one Mac and 2 on another in the same second as the settings write; each continued when it got a new message.

## Windows launcher resolution and provider updates

On 2026-12-22, checked [T3 Nightly 0.1.18-nightly.20261222.9005](https://github.com/kargnas/t3code/blob/v0.1.18-nightly.20261222.9005/apps/server/src/provider/Drivers/ClaudeExecutable.ts) and [upstream 87ee0c965](https://github.com/pingdotgg/t3code/commit/87ee0c965) by reading the source and running both resolvers against temporary wrapper files with the platform set to Windows.

- The nightly runs `--version` through the shell for a `.cmd`. The account probe in `ClaudeProvider.ts` and the session adapter in `ClaudeAdapter.ts` both call `resolveClaudeSdkExecutablePath`. The adapter stores the result when it starts.
- Both resolvers look for a script target matching npm's `"%_prog%" "%dp0%\<script>.js" %*` and check that the file exists. Only a launcher named `claude.cmd` gets the stock package search. For `cache-notice-t3.cmd`, both selected the wrapper's `cli.js` using the npm syntax. Only the upstream revision also recognized `node "%~dp0\<script>.js" %*`.

Checked on Windows on 2026-12-16 with T3 Code (Nightly) **0.1.17-nightly.20261215.6275** (`t3 --version`), bundled Claude Agent SDK **0.3.321**, Node 20.11.0 and Claude Code 2.1.339. Read `apps/server/dist/` in the installed `resources/server.asar` and ran isolated servers as described below.

- **Sessions use the path selected when T3 creates the adapter.** In `runtimeLayer-*.mjs`, `ClaudeAdapterDriver.create` calls `resolveClaudeSdkExecutablePath` and stores its result in the adapter settings. For a `.cmd`, `.bat` or `.ps1` it takes the first existing file in order from `node_modules/@anthropic-ai/claude-code/bin/claude.exe`, `node_modules/@anthropic-ai/claude-code/cli.js` and the WinGet package. Then it checks for an existing native package target named in the launcher (`readLauncherTarget`). With none of these it logs a warning and passes the shim to the SDK. In `sdk-*.mjs` the SDK launches `.js` with Node and `.exe` directly.
- **A passing version check can coexist with a broken session.** `checkClaudeProviderStatus` in `server-*.mjs` runs the configured `.cmd` with `--version`. With both `cli.js` and a native test executable present at startup, moving the test executable away after `ClaudeAdapterDriver.create` made `t3 thread start --wait` fail with `Claude Code native binary not found` (ENOENT). Restarting the isolated server with the same settings and only `cli.js` completed a turn. A `.cmd` that calls `node` on that file handled the version check in both runs.
- **A manifest beside `cli.js` makes the wrapper an npm update target.** In `WorkflowStore-*.mjs`, `resolveNpmGlobalPrefix` checks for `node_modules/@anthropic-ai/claude-code/package.json` relative to the command directory. Its presence is enough for `resolvePackageManagedProviderMaintenance` to select `npm install -g --prefix <directory> … @anthropic-ai/claude-code@latest`. That puts Claude Code where the wrapper needs its own entry point. In isolated `server.trace.ndjson` runs, a manifest containing only `{"type":"module"}` there triggered `runNpmGlobalLatestVersions`. With the marker in `node_modules/@anthropic-ai/` instead, the npm lookup disappeared, Node still ran `cli.js` as an ES module, and `checkClaudeProviderStatus` logged no failure. The Stop hook produced two separate `system_notice` items in T3, one response line and one turn summary.

## Environment variables go through instance settings

`ANTHROPIC_BASE_URL` given to the `t3 serve` process did not reach the Claude process: requests never reached the mock and only `api_retry` repeated. Set in the instance setting `environment` (`[{name, value}]`), it did.

## Isolated test

- Pass `--base-dir <dir>` to every `t3` command to keep user data out of the test. Write settings to `<dir>/userdata/settings.json` under `providerInstances.<id>.config` (`binaryPath`, `environment`) before starting.
- `t3 project add --base-dir <dir> <path>` works only while the server is stopped; with the server running it ends with `ServerAlreadyRunningError`. Add the project first, start `t3 serve --base-dir <dir> --port <n> --no-browser`, then run `t3 thread start --base-dir <dir> --provider <id> --model <slug> --wait --json <path> <message>`.
- `t3 thread show` returns only chat messages. Activity items such as `system_notice` are in `<dir>/userdata/statev2.sqlite`, and the raw SDK messages from Claude are in `<dir>/userdata/logs/provider/events.*.log`.
