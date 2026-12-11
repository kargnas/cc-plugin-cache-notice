# Claude Code facts

How Claude Code behaves where the code depends on it. Each fact names the version and how it was confirmed. "Docs" means the Claude Code documentation fetched on 2026-12-11 (hooks reference and plugins reference).

## Hook notices

- **A hook's `systemMessage` reaches SDK clients as an informational message, and every line gets the hook name.** A Stop hook that returned `systemMessage: "ZZA line1\nZZB line2"` produced `{"type":"system","subtype":"informational","level":"notice","content":"Stop says: ZZA line1\nStop says: ZZB line2"}` in `--output-format stream-json`. Claude Code 2.1.337, measured on 2026-12-11 with `claude -p --settings <file>` and a Stop hook. The T3 wrapper relies on this: it strips `<Event> says: ` from each line and emits one notice per line (`src/relay.mjs`).
- **`SessionStart` plain stdout is added to Claude's context**, so the SessionStart hook prints nothing. Docs (hooks reference, SessionStart decision control).
- **A command hook runs for up to 600 seconds unless it sets `timeout`.** Every hook in `hooks/hooks.json` sets 10 seconds. Docs (hooks reference, Timeouts).

## Hook input fields used

| Event | Fields |
|---|---|
| `PostToolBatch` | `transcript_path`, `prompt_id`, `session_id`, `cwd`, `agent_id`, `tool_calls[].tool_use_id` |
| `Stop` | `transcript_path`, `prompt_id`, `stop_hook_active`, `session_id`, `cwd`, `agent_id` |
| `SessionStart` | none (the hook reads only its arguments) |

`agent_id` is present when the hook fires inside a subagent; those responses are not in the main transcript, so the hook skips them. `last_assistant_message` and `tool_response` carry response text and tool output, and the hook never reads them. Docs (hooks reference, common input fields, PostToolBatch input, Stop input).

## The transcript

- **The transcript is written asynchronously.** When a hook fires, the response it fired for may not be in the file yet, so the hook polls the file for up to 2 seconds (`waitForResponse` in `src/transcript.mjs`). Docs (common input fields, `transcript_path`) and observed with the earlier version of this hook.
- **Every user entry carries `promptId`; assistant entries do not.** Prompts, tool results, meta entries, and compaction summaries all had it: 14,684 tool results, 894 prompts, 239 meta entries, and 15 compaction summaries in the transcripts of 3 days. Claude Code 2.1.3xx, counted on 2026-12-11 over local transcripts.
- **One response is written as several lines, one per content block, with the same `message.id` and `usage`.** Lines of one response can be interleaved with the tool result of an earlier block (parallel tool calls). Every line carries the final `stop_reason`: it was missing on 2 of about 30,000 main assistant lines. Counted on 2026-12-11.
- **`perTurnEffort` on an assistant entry is the effort level that request used.** Entries written before that field existed lack it, and the effort cause is not reported against them.
- **`usage.cache_creation.ephemeral_1h_input_tokens > 0` means the response wrote a 1-hour cache;** otherwise the cache lives 5 minutes.
- **`{"type":"system","subtype":"compact_boundary"}` marks a compaction,** and entries with `isSidechain: true` belong to a subagent.
- **Loading or removing deferred tools is written as an `attachment` line right before the request it changes.** `{"type":"attachment","attachment":{"type":"deferred_tools_record","entries":[{"name":…,"description":…,"input_schema":…}],"toolInputCopies":[…]}}` lists tools loaded into the request; `entries` is often empty. `{"type":"deferred_tools_delta","addedNames":[…],"removedNames":[…],"readdedNames":[…],…}` reports MCP and built-in tools that appeared, disappeared, or came back; the arrays are often empty. The hook reads only the names. On 2026-12-11 a record with the single entry `SendMessage` at 04:27:26 UTC was the line just before a response that read 24,785 and wrote 192,635 cache tokens, while the responses around it read about 220,000 to 287,000. Claude Code 2.1.326–2.1.337, seen in local transcripts on 2026-12-11; replaying the hook on that transcript gave `cache broke: tools +SendMessage`.
- **Claude Code writes some responses itself with model `<synthetic>`** (API errors, "No response requested."). They are not requests, so they are never judged or used as the previous response.

## Finding the Stop hook's response without reading text

The Stop input has no response ID, only the final text, which the hook must not read. The hook therefore picks the latest main response when all of these hold (`hookTarget` in `src/transcript.mjs`):

1. The nearest user entry before it has the Stop input's `prompt_id`.
2. It has a `text` block and no `tool_use` block.
3. Its `stop_reason` is not one that continues the turn: `tool_use`, `max_tokens`, or `pause_turn`. Claude Code continues after `max_tokens` responses and after thinking-only `end_turn` responses by writing a meta user entry.
4. No user entry with the same `promptId` comes after it, ignoring meta entries unless `stop_hook_active` is true. Another plugin's Stop hook feedback is written as a meta user entry (`isMeta: true`, `rowSource: "hook"`) right after the final response, while the Stop hooks run: 39 of 829 Stops on 2026-12-11. When `stop_hook_active` is true, Claude is answering such feedback, so the new final response comes after it.

Replay on 2026-12-11 over 17,888 Stops in 2,189 local transcripts from 60 days (Claude Code 2.1.3xx): for every prefix of the transcript between the last prompt or tool result and the Stop, the rule picked either the true final response or nothing (the hook waits). It never picked a wrong response. In 2 re-Stops, a second hook's feedback was written after the new final response, and the rule waits until the hook times out; the line is then missing and the reason is in `server.log`.

## Plugins

- `${CLAUDE_PLUGIN_ROOT}` and `${CLAUDE_PLUGIN_DATA}` are substituted in hook `command` and `args` and in command Markdown bodies. Commands Claude runs with the Bash tool do not get them as environment variables, so the slash commands pass them as arguments. Docs (plugins reference, Environment variables).
- `${CLAUDE_PLUGIN_ROOT}` is a new directory after every update, and `${CLAUDE_PLUGIN_DATA}` (`~/.claude/plugins/data/<id>/`, with every character other than a letter, digit, `_`, or `-` replaced by `-`) survives updates and is deleted when the plugin is uninstalled. Docs (plugins reference).
- Exec-form hooks (`command` plus `args`) pass each argument unchanged, so paths with spaces need no quoting. Docs (hooks reference, Exec form and shell form).
- **Claude Code installs a plugin's `package.json` `dependencies` into the cached version directory, not into `${CLAUDE_PLUGIN_DATA}`,** when the plugin root has `package.json` and a lockfile. It runs at install, at update, and at session start on a machine without the cached copy, with `--ignore-scripts`, frozen to the lockfile, and a 60 s limit. A plugin loaded in place from a marketplace added by local path gets no install. Docs (plugin loading, Node.js package dependencies). With 0.1.0, which listed its bundled packages under `dependencies`, `claude plugin install` from GitHub printed "The packages it lists were not installed, because its package-lock.json entry "node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/core" is a folder link or a bundled copy…", and `claude plugin list` kept that note on the plugin. The same install from a local-path marketplace printed nothing, because it loads in place. With 0.1.1, which lists every package under `devDependencies`, the GitHub install printed no warning, `claude plugin list` showed no note, the cached copy had no `node_modules`, and its `dist/hook.mjs` and `dist/server.mjs` ran. Claude Code 2.1.337, measured on 2026-12-11 with an empty `CLAUDE_CONFIG_DIR`.
- **`claude plugin update <plugin>@<marketplace>` installs a newer version into a new cached version directory and keeps the old one.** After `claude plugin marketplace update <marketplace>`, the update from 0.1.1 to 0.1.2 created `~/.claude/plugins/cache/<marketplace>/<plugin>/0.1.2`, `installed_plugins.json` pointed `installPath` at it, and the 0.1.1 directory still existed right after the update. Whether hooks of sessions that were already open keep running from it was not checked. Its help text says "restart required to apply": open sessions keep the old hooks until they restart. Claude Code 2.1.345 over SSH on a macOS device, measured on 2026-12-11 by `npm run deploy`; the update from 0.1.2 to 0.2.0 kept the 0.1.2 directory the same way.
- **A plugin loaded in place from a local-path marketplace keeps the same root after `git pull`,** so the plugin's version changes while `${CLAUDE_PLUGIN_ROOT}` does not. The dashboard server compares both the root and the version to decide that it runs old code. Measured on 2026-12-11: after the checkout moved from 0.1.1 to 0.1.2, SessionStart with the 0.1.2 code from `main` left the 0.1.1 server running, because it compared only the root.
- **A response that calls the advisor is written as several transcript lines with one message ID, and its top-level `usage` adds up the main model's requests only.** When `advisorModel` is set, the first line has a `server_tool_use` block with `name: "advisor"` and the next has an `advisor_tool_result` block; with the advisor run by Anthropic its `content.type` is `advisor_redacted_result`. Every line of the message carries the same `usage`, whose `iterations` lists `message` (the request before the advisor), `advisor_message` (with the advisor `model`, here `claude-fable-5-2`, and its own token counts), and `message` (the request after it). The top-level `cache_read_input_tokens`, `cache_creation_input_tokens`, and `input_tokens` equal the sums of the two `message` entries; the advisor's tokens are not in them. In one response the first request wrote a 1-hour cache and the second a 5-minute cache. Claude Code 2.1.337, 8 advisor lines (4 calls) in one local transcript, measured on 2026-12-11.
